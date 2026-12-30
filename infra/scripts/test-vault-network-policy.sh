#!/usr/bin/env bash
# Prouve que Vault n'est joignable QUE par External Secrets Operator (matrice Zero-Trust 1.6).
# Des pods ephemeres tentent de joindre vault-0:8200 par son IP :
#
#   Test A : pod dans omnipay-dev            -> BLOQUE (egress deny-all du namespace ET ingress Vault)
#   Test B : pod dans un namespace neutre    -> BLOQUE (prouve la NetworkPolicy du namespace vault seule)
#   Test C : pod dans external-secrets       -> AUTORISE (le consommateur legitime passe)
#
# Prerequis : vault-restrict.yaml applique (infra/vault/apply-vault-network-policy.sh), Vault deploye.
# Usage : ./infra/scripts/test-vault-network-policy.sh
# Variables : NS_APP (omnipay-dev), ESO_NS (external-secrets), IMAGE (busybox:1.36 ; autorisee par Kyverno)
# Sortie : 0 = conforme, 1 = non conforme, 2 = prerequis manquant.
set -uo pipefail

NS_APP="${NS_APP:-omnipay-dev}"
ESO_NS="${ESO_NS:-external-secrets}"
NS_NEUTRAL="np-test-neutral"
IMAGE="${IMAGE:-busybox:1.36}"
RUN_ID="np-vault-$$"
TIMEOUT_S=3
PROBE_DELAY_S="${PROBE_DELAY_S:-10}"  # K3s applique les regles a un nouveau pod avec un leger delai
FAILED=0

command -v kubectl >/dev/null 2>&1 || { echo "kubectl introuvable" >&2; exit 2; }
kubectl get networkpolicy -n vault vault-restrict-ingress >/dev/null 2>&1 \
  || { echo "NetworkPolicy vault-restrict-ingress absente : lancer infra/vault/apply-vault-network-policy.sh" >&2; exit 2; }
VAULT_IP="$(kubectl get pod -n vault vault-0 -o jsonpath='{.status.podIP}' 2>/dev/null)"
[ -n "$VAULT_IP" ] || { echo "vault-0 introuvable ou sans IP" >&2; exit 2; }

overrides() { # $1 = nom du conteneur (= nom du pod), $2 = commande
  cat <<JSON
{"spec":{"securityContext":{"runAsNonRoot":true,"runAsUser":10001,"runAsGroup":10001,"seccompProfile":{"type":"RuntimeDefault"}},
"containers":[{"name":"$1","image":"${IMAGE}","command":["sh","-c","$2"],
"securityContext":{"allowPrivilegeEscalation":false,"readOnlyRootFilesystem":true,"capabilities":{"drop":["ALL"]}},
"resources":{"requests":{"cpu":"10m","memory":"16Mi"},"limits":{"cpu":"50m","memory":"32Mi"}}}]}}
JSON
}

cleanup() {
  for ns in "$NS_APP" "$ESO_NS" "$NS_NEUTRAL"; do
    kubectl -n "$ns" delete pod -l "np-test=${RUN_ID}" --ignore-not-found --wait=false >/dev/null 2>&1
  done
  kubectl delete namespace "$NS_NEUTRAL" --ignore-not-found --wait=false >/dev/null 2>&1
}
trap cleanup EXIT

kubectl apply -f - >/dev/null <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: ${NS_NEUTRAL}
  labels:
    purpose: network-policy-test
    pod-security.kubernetes.io/enforce: restricted
EOF

# run_pod <namespace> <nom>  : tente de joindre Vault:8200
run_pod() {
  kubectl -n "$1" run "$2" --image="$IMAGE" --restart=Never --labels="np-test=${RUN_ID}" \
    --overrides="$(overrides "$2" "sleep ${PROBE_DELAY_S}; echo | nc -w ${TIMEOUT_S} ${VAULT_IP} 8200")" >/dev/null
}

# expect <description> <succes|blocage> <namespace> <pod>
expect() {
  local desc="$1" want="$2" ns="$3" pod="$4" phase=""
  for _ in $(seq 1 120); do
    phase="$(kubectl -n "$ns" get pod "$pod" -o jsonpath='{.status.phase}' 2>/dev/null)"
    if [ "$phase" = "Succeeded" ] || [ "$phase" = "Failed" ]; then break; fi
    sleep 1
  done
  # "blocage" seulement si le conteneur a reellement tourne puis echoue : un pod refuse
  # ou encore en pull d'image ne prouve rien.
  local got="indetermine" code=""
  code="$(kubectl -n "$ns" get pod "$pod" -o jsonpath='{.status.containerStatuses[0].state.terminated.exitCode}' 2>/dev/null)"
  [ "$phase" = "Succeeded" ] && got="succes"
  [ "$phase" = "Failed" ] && [ -n "$code" ] && got="blocage"
  if [ "$got" = "$want" ]; then echo "[OK]   ${desc} -> ${got} (attendu : ${want})"
  else echo "[FAIL] ${desc} -> ${got} (attendu : ${want}, phase : ${phase:-inconnue})"; FAILED=1; fi
}

echo "== Vault : vault-0 ${VAULT_IP}:8200"
run_pod "$NS_APP" "${RUN_ID}-a"
run_pod "$NS_NEUTRAL" "${RUN_ID}-b"
run_pod "$ESO_NS" "${RUN_ID}-c"

expect "Test A  pod ${NS_APP}           -> Vault" blocage "$NS_APP" "${RUN_ID}-a"
expect "Test B  pod namespace neutre    -> Vault" blocage "$NS_NEUTRAL" "${RUN_ID}-b"
expect "Test C  pod ${ESO_NS} -> Vault" succes "$ESO_NS" "${RUN_ID}-c"

echo
if [ "$FAILED" -eq 0 ]; then echo "RESULTAT : acces a Vault restreint a External Secrets (et au CIDR administrateur)."; else
  echo "RESULTAT : NON CONFORME. Verifier la politique et que le controleur NetworkPolicy de K3s est actif" >&2
  echo "           (pas de --disable-network-policy). Test B echoue = politique du namespace vault inactive." >&2
fi
exit "$FAILED"
