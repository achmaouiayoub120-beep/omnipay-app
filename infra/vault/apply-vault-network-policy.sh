#!/usr/bin/env bash
# Applique la NetworkPolicy qui restreint l'acces a Vault (infra/network-policies/vault-restrict.yaml)
# avec le CIDR administrateur de votre reseau.
#   VAULT_ADMIN_CIDR=192.168.56.0/24 ./infra/vault/apply-vault-network-policy.sh
# Prerequis : namespace vault existant (install-vault.sh). Relancer le script suffit pour changer le CIDR.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
FILE="${ROOT}/infra/network-policies/vault-restrict.yaml"
DEFAULT_CIDR="192.168.56.0/24"
CIDR="${VAULT_ADMIN_CIDR:-$DEFAULT_CIDR}"

command -v kubectl >/dev/null 2>&1 || { echo "kubectl introuvable" >&2; exit 2; }
# CIDR IPv4 valide ? (a.b.c.d/n)
printf '%s' "$CIDR" | grep -Eq '^([0-9]{1,3}\.){3}[0-9]{1,3}/([0-9]|[12][0-9]|3[0-2])$' \
  || { echo "VAULT_ADMIN_CIDR invalide : ${CIDR}" >&2; exit 2; }
[ "$CIDR" != "0.0.0.0/0" ] || { echo "0.0.0.0/0 ouvrirait Vault a tout le monde : refuse." >&2; exit 2; }

sed "s#cidr: ${DEFAULT_CIDR}#cidr: ${CIDR}#" "$FILE" | kubectl apply -f -
echo "Politique appliquee : Vault accepte External Secrets et ${CIDR} sur le port 8200, rien d'autre."
echo "Verification : ./infra/scripts/test-vault-network-policy.sh"
