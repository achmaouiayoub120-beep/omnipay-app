#Requires -Version 7.0
# Prouve que Vault n'est joignable QUE par External Secrets Operator (matrice Zero-Trust 1.6).
#   Test A : pod dans omnipay-dev          -> BLOQUE
#   Test B : pod dans un namespace neutre  -> BLOQUE (prouve la NetworkPolicy du namespace vault seule)
#   Test C : pod dans external-secrets     -> AUTORISE
# Prerequis : infra/vault/apply-vault-network-policy.ps1 applique. Variables : NS_APP, ESO_NS, IMAGE.
# Sortie : 0 = conforme, 1 = non conforme, 2 = prerequis manquant.
$ErrorActionPreference = "Stop"

$nsApp = if ($env:NS_APP) { $env:NS_APP } else { "omnipay-dev" }
$esoNs = if ($env:ESO_NS) { $env:ESO_NS } else { "external-secrets" }
$nsNeutral = "np-test-neutral"
$image = if ($env:IMAGE) { $env:IMAGE } else { "busybox:1.36" }
$runId = "np-vault-$PID"
$timeout = 3
$script:failed = $false

if (-not (Get-Command kubectl -ErrorAction SilentlyContinue)) { Write-Error "kubectl introuvable"; exit 2 }
kubectl get networkpolicy -n vault vault-restrict-ingress 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Error "NetworkPolicy vault-restrict-ingress absente : lancer infra/vault/apply-vault-network-policy.ps1"; exit 2 }
$vaultIp = kubectl get pod -n vault vault-0 -o jsonpath='{.status.podIP}' 2>$null
if (-not $vaultIp) { Write-Error "vault-0 introuvable ou sans IP"; exit 2 }

function New-Overrides([string]$name, [string]$cmd) {
  @{ spec = @{
      securityContext = @{ runAsNonRoot = $true; runAsUser = 10001; runAsGroup = 10001; seccompProfile = @{ type = "RuntimeDefault" } }
      containers = @(@{
          name = $name; image = $image; command = @("sh", "-c", $cmd)
          securityContext = @{ allowPrivilegeEscalation = $false; readOnlyRootFilesystem = $true; capabilities = @{ drop = @("ALL") } }
          resources = @{ requests = @{ cpu = "10m"; memory = "16Mi" }; limits = @{ cpu = "50m"; memory = "32Mi" } }
        })
    } } | ConvertTo-Json -Depth 8 -Compress
}
function Start-Probe([string]$ns, [string]$pod) {
  kubectl -n $ns run $pod --image=$image --restart=Never --labels="np-test=$runId" `
    --overrides=(New-Overrides $pod "sleep 10; echo | nc -w $timeout $vaultIp 8200") | Out-Null
}
function Assert-Probe([string]$desc, [string]$want, [string]$ns, [string]$pod) {
  $phase = ""
  for ($i = 0; $i -lt 120; $i++) {
    $phase = kubectl -n $ns get pod $pod -o jsonpath='{.status.phase}' 2>$null
    if ($phase -in "Succeeded", "Failed") { break }
    Start-Sleep -Seconds 1
  }
  # "blocage" seulement si le conteneur a reellement tourne puis echoue
  $code = kubectl -n $ns get pod $pod -o jsonpath='{.status.containerStatuses[0].state.terminated.exitCode}' 2>$null
  $got = if ($phase -eq "Succeeded") { "succes" } elseif ($phase -eq "Failed" -and $code) { "blocage" } else { "indetermine" }
  if ($got -eq $want) { Write-Host "[OK]   $desc -> $got (attendu : $want)" -ForegroundColor Green }
  else { Write-Host "[FAIL] $desc -> $got (attendu : $want, phase : $phase)" -ForegroundColor Red; $script:failed = $true }
}

try {
  @"
apiVersion: v1
kind: Namespace
metadata:
  name: $nsNeutral
  labels:
    purpose: network-policy-test
    pod-security.kubernetes.io/enforce: restricted
"@ | kubectl apply -f - | Out-Null

  Write-Host "== Vault : vault-0 ${vaultIp}:8200"
  Start-Probe $nsApp "$runId-a"
  Start-Probe $nsNeutral "$runId-b"
  Start-Probe $esoNs "$runId-c"
  Assert-Probe "Test A  pod $nsApp -> Vault" "blocage" $nsApp "$runId-a"
  Assert-Probe "Test B  pod namespace neutre -> Vault" "blocage" $nsNeutral "$runId-b"
  Assert-Probe "Test C  pod $esoNs -> Vault" "succes" $esoNs "$runId-c"
}
finally {
  foreach ($ns in $nsApp, $esoNs, $nsNeutral) { kubectl -n $ns delete pod -l "np-test=$runId" --ignore-not-found --wait=false 2>$null | Out-Null }
  kubectl delete namespace $nsNeutral --ignore-not-found --wait=false 2>$null | Out-Null
}

Write-Host ""
if (-not $script:failed) { Write-Host "RESULTAT : acces a Vault restreint a External Secrets (et au CIDR administrateur)." -ForegroundColor Green; exit 0 }
Write-Host "RESULTAT : NON CONFORME. Verifier la politique et le controleur NetworkPolicy de K3s." -ForegroundColor Red
exit 1
