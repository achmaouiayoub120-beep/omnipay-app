#!/usr/bin/env bash
# ==============================================================================
# OmniPay Zero-Trust — Notification Webhook & Telegram (Discord / Slack / Telegram)
# Rôle P1 : Chef Technique & Pipeline CI/CD
# ==============================================================================
set -euo pipefail

# ----- Configuration -----
WEBHOOK_URL="${WEBHOOK_URL:-}"
TELEGRAM_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
TELEGRAM_CHAT_ID="${TELEGRAM_CHAT_ID:-}"
TELEGRAM_API_URL="${TELEGRAM_API_URL:-https://api.telegram.org}"

BUILD_STATUS="${1:-UNKNOWN}"   # SUCCESS | FAILURE | UNSTABLE | ABORTED
BUILD_NUMBER="${BUILD_NUMBER:-N/A}"
BUILD_URL="${BUILD_URL:-N/A}"
GIT_BRANCH="${GIT_BRANCH:-N/A}"
GIT_COMMIT="${GIT_COMMIT:-N/A}"
GIT_AUTHOR="${GIT_AUTHOR_NAME:-N/A}"
BUILD_DURATION="${BUILD_DURATION:-N/A}"
JOB_NAME="${JOB_NAME:-omnipay-pipeline}"

echo "==================================================================="
echo " [P1] Notification CI/CD — Envoi du rapport de build               "
echo " Statut  : ${BUILD_STATUS}"
echo " Build   : #${BUILD_NUMBER}"
echo "==================================================================="

if [ -z "${WEBHOOK_URL}" ] && { [ -z "${TELEGRAM_BOT_TOKEN}" ] || [ -z "${TELEGRAM_CHAT_ID}" ]; }; then
    echo "[WARN] Ni WEBHOOK_URL ni TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID ne sont définis."
    echo "       Notification ignorée (mode simulation locale Zero-Trust)."
    exit 0
fi

# ----- Statut visuel -----
case "${BUILD_STATUS}" in
    SUCCESS)
        COLOR=3066993       # Vert
        EMOJI="✅"
        TITLE="Pipeline OmniPay RÉUSSI"
        ;;
    FAILURE)
        COLOR=15158332      # Rouge
        EMOJI="❌"
        TITLE="Pipeline OmniPay EN ÉCHEC"
        ;;
    UNSTABLE)
        COLOR=16776960      # Jaune
        EMOJI="⚠️"
        TITLE="Pipeline OmniPay INSTABLE"
        ;;
    *)
        COLOR=10197915      # Gris
        EMOJI="🔵"
        TITLE="Pipeline OmniPay — ${BUILD_STATUS}"
        ;;
esac

# ----- 1. Envoi Telegram Bot API (si configuré) -----
if [ -n "${TELEGRAM_BOT_TOKEN}" ] && [ -n "${TELEGRAM_CHAT_ID}" ]; then
    echo "---> Envoi de la notification Telegram..."
    TG_TEXT=$(cat <<EOF
${EMOJI} <b>${TITLE}</b>
<b>Job :</b> ${JOB_NAME} (#${BUILD_NUMBER})
<b>Branche :</b> <code>${GIT_BRANCH}</code>
<b>Commit :</b> <code>${GIT_COMMIT:0:7}</code>
<b>Auteur :</b> ${GIT_AUTHOR}
<b>Durée :</b> ${BUILD_DURATION}
<b>Lien :</b> ${BUILD_URL}
EOF
)
    TG_PAYLOAD=$(jq -n --arg chat_id "${TELEGRAM_CHAT_ID}" --arg text "${TG_TEXT}" \
        '{chat_id: $chat_id, text: $text, parse_mode: "HTML", disable_web_page_preview: true}' 2>/dev/null \
        || printf '{"chat_id":"%s","text":"%s %s (#%s - %s)"}' "${TELEGRAM_CHAT_ID}" "${EMOJI}" "${TITLE}" "${BUILD_NUMBER}" "${GIT_BRANCH}")

    TG_HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
        -H "Content-Type: application/json" \
        -d "${TG_PAYLOAD}" \
        "${TELEGRAM_API_URL%/}/bot${TELEGRAM_BOT_TOKEN}/sendMessage" || echo "000")

    if [ "${TG_HTTP_CODE}" -ge 200 ] && [ "${TG_HTTP_CODE}" -lt 300 ]; then
        echo "[SUCCÈS] Notification Telegram envoyée (HTTP ${TG_HTTP_CODE})."
    else
        echo "[WARN] Échec de l'envoi Telegram (HTTP ${TG_HTTP_CODE})."
    fi
fi

# ----- 2. Envoi Webhook Discord / Slack (si configuré) -----
if [ -n "${WEBHOOK_URL}" ]; then
    PAYLOAD=$(cat <<EOF
{
  "embeds": [{
    "title": "${EMOJI} ${TITLE}",
    "color": ${COLOR},
    "fields": [
      {"name": "🔢 Build",    "value": "#${BUILD_NUMBER}", "inline": true},
      {"name": "🌿 Branche",  "value": "${GIT_BRANCH}",    "inline": true},
      {"name": "👤 Auteur",   "value": "${GIT_AUTHOR}",    "inline": true},
      {"name": "📝 Commit",   "value": "\`${GIT_COMMIT:0:7}\`", "inline": true},
      {"name": "⏱️ Durée",    "value": "${BUILD_DURATION}", "inline": true},
      {"name": "🔗 Console",  "value": "[Voir le build](${BUILD_URL})", "inline": true}
    ],
    "footer": {"text": "OmniPay Zero-Trust CI/CD • Jenkins DevSecOps Pipeline"},
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  }]
}
EOF
)
    echo "---> Envoi de la notification Webhook..."
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
        -H "Content-Type: application/json" \
        -d "${PAYLOAD}" \
        "${WEBHOOK_URL}" || echo "000")

    if [ "${HTTP_CODE}" -ge 200 ] && [ "${HTTP_CODE}" -lt 300 ]; then
        echo "[SUCCÈS] Notification Webhook envoyée (HTTP ${HTTP_CODE})."
    else
        echo "[WARN] Échec de l'envoi Webhook (HTTP ${HTTP_CODE})."
    fi
fi

echo "==================================================================="
