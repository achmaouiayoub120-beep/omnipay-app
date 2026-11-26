#Requires -Version 7.0
# Applique la NetworkPolicy qui restreint l'acces a Vault (infra/network-policies/vault-restrict.yaml)
# avec le CIDR administrateur de votre reseau.   $env:VAULT_ADMIN_CIDR = "192.168.56.0/24"
$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$file = Join-Path $root "infra\network-policies\vault-restrict.yaml"
$defaultCidr = "192.168.56.0/24"
$cidr = if ($env:VAULT_ADMIN_CIDR) { $env:VAULT_ADMIN_CIDR } else { $defaultCidr }

if (-not (Get-Command kubectl -ErrorAction SilentlyContinue)) { throw "kubectl introuvable" }
if ($cidr -notmatch '^(\d{1,3}\.){3}\d{1,3}/(\d|[12]\d|3[0-2])$') { throw "VAULT_ADMIN_CIDR invalide : $cidr" }
if ($cidr -eq "0.0.0.0/0") { throw "0.0.0.0/0 ouvrirait Vault a tout le monde : refuse." }

(Get-Content $file -Raw).Replace("cidr: $defaultCidr", "cidr: $cidr") | kubectl apply -f -
if ($LASTEXITCODE -ne 0) { throw "kubectl apply a echoue" }
Write-Host "Politique appliquee : Vault accepte External Secrets et $cidr sur le port 8200, rien d'autre."
Write-Host "Verification : ./infra/scripts/test-vault-network-policy.ps1"
