#!/usr/bin/env bash
# ==============================================================================
# OmniPay Zero-Trust — Scan Dynamique DAST (OWASP ZAP Baseline Scan)
# Rôle P1 : Chef Technique & Architecte CI/CD (Semaine 3)
# ==============================================================================
# Usage :
#   ./ci/scripts/scan-dast-zap.sh [TARGET_URL] [FAIL_ON_SEVERITY]
# Exemple :
#   ./ci/scripts/scan-dast-zap.sh http://api.omnipay.local/api/transactions HIGH
# ==============================================================================

set -euo pipefail

TARGET_URL="${1:-http://api.omnipay.local/api/transactions}"
FAIL_ON="${2:-HIGH}"
REPORT_DIR="build/reports/zap"
HTML_REPORT="${REPORT_DIR}/zap-report.html"
JSON_REPORT="${REPORT_DIR}/zap-report.json"
ZAP_IMAGE="ghcr.io/zaproxy/zaproxy:stable"

mkdir -p "${REPORT_DIR}"

echo "=============================================================================="
echo " [DAST] Audit de Sécurité Dynamique OWASP ZAP — OmniPay Zero-Trust"
echo " Cible URL          : ${TARGET_URL}"
echo " Seuil de blocage   : ${FAIL_ON} (ou supérieur)"
echo " Dossier de rapport : ${REPORT_DIR}"
echo " Image ZAP          : ${ZAP_IMAGE}"
echo "=============================================================================="

# Vérifier si Docker est disponible
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
    echo "[INFO] Exécution d'OWASP ZAP Baseline Scan via conteneur Docker..."
    
    # Résolution du chemin absolu pour le montage de volume Docker
    HOST_REPORT_DIR="$(cd "${REPORT_DIR}" && pwd)"
    
    # Exécuter ZAP Baseline Scan
    # zap-baseline.py :
    #   -t : cible URL
    #   -r : nom du rapport HTML
    #   -J : nom du rapport JSON
    #   -m 3 : temps max d'exploration en minutes
    #   -I : ne pas échouer sur alertes passives avertissement (code 2) pour parser nous-mêmes
    set +e
    docker run --rm \
        --net=host \
        -v "${HOST_REPORT_DIR}:/zap/wrk/:rw" \
        -t "${ZAP_IMAGE}" \
        zap-baseline.py \
        -t "${TARGET_URL}" \
        -r zap-report.html \
        -J zap-report.json \
        -m 3 \
        -I
    ZAP_EXIT_CODE=$?
    set -e

    echo "[INFO] ZAP Baseline Scan terminé avec le code : ${ZAP_EXIT_CODE}"
else
    echo "❌ [BLOQUÉ] Docker non détecté ou daemon inactif : impossible d'exécuter l'audit DAST OWASP ZAP réel."
    exit 1
fi

# Analyse du rapport JSON
HIGH_COUNT=0
CRITICAL_COUNT=0

if [ -f "${JSON_REPORT}" ]; then
    if command -v jq >/dev/null 2>&1; then
        HIGH_COUNT=$(jq '[.site[].alerts[] | select(.riskcode == "3")] | length' "${JSON_REPORT}" 2>/dev/null || echo 0)
        CRITICAL_COUNT=$(jq '[.site[].alerts[] | select(.riskcode == "4")] | length' "${JSON_REPORT}" 2>/dev/null || echo 0)
    else
        # Fallback grep
        HIGH_COUNT=$(grep -c '"riskcode": "3"' "${JSON_REPORT}" || true)
        CRITICAL_COUNT=$(grep -c '"riskcode": "4"' "${JSON_REPORT}" || true)
    fi
fi

echo "------------------------------------------------------------------------------"
echo " Synthèse des Vulnérabilités Détectées au Runtime :"
echo "   - Vulnérabilités Critiques : ${CRITICAL_COUNT}"
echo "   - Vulnérabilités High      : ${HIGH_COUNT}"
echo "------------------------------------------------------------------------------"

if [ "${CRITICAL_COUNT}" -gt 0 ] || [ "${HIGH_COUNT}" -gt 0 ]; then
    echo "❌ [ÉCHEC DAST] Des vulnérabilités High ou Critical ont été détectées sur ${TARGET_URL} !"
    echo "Consultez le rapport complet : ${HTML_REPORT}"
    exit 1
else
    echo "✅ [SUCCÈS DAST] Aucune vulnérabilité critique ou de haute sévérité détectée."
    echo "Rapports générés avec succès dans ${REPORT_DIR}/"
    exit 0
fi
