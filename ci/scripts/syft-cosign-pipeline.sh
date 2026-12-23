#!/usr/bin/env bash
# ==============================================================================
# OmniPay Zero-Trust — Syft (SBOM) & Cosign (Signature) Supply Chain Pipeline
# Rôle P1 : Chef Technique & Pipeline CI/CD — Semaine 2
# ==============================================================================
set -euo pipefail

REGISTRY="${REGISTRY:-harbor.omnipay.local:30002}"
PROJECT="${PROJECT:-omnipay}"
BUILD_TAG="${1:?Usage: $0 <build-tag>}"
COSIGN_KEY="${COSIGN_KEY:-k8s://jenkins/cosign-signing-key}"
LOCAL_SIGNING_ONLY="${LOCAL_SIGNING_ONLY:-false}"
COSIGN_LOCAL_DIR="${COSIGN_LOCAL_DIR:-${JENKINS_HOME:-/tmp}/.cosign}"

SERVICES=("auth" "transaction" "notification" "frontend")
SBOM_DIR="build/sbom"
EXIT_CODE=0

echo "==================================================================="
echo " [P1] Supply Chain Security — Syft SBOM & Cosign Signature         "
echo " Registre : ${REGISTRY}/${PROJECT}"
echo " Tag      : ${BUILD_TAG}"
echo " Mode     : $( [ "${LOCAL_SIGNING_ONLY}" = "true" ] && echo "LOCAL_SIGN_AND_VERIFY" || echo "OCI_REGISTRY (${COSIGN_KEY})" )"
echo "==================================================================="

mkdir -p "${SBOM_DIR}"

if [ "${LOCAL_SIGNING_ONLY}" = "true" ] && command -v cosign >/dev/null 2>&1; then
    mkdir -p "${COSIGN_LOCAL_DIR}"
    chmod 700 "${COSIGN_LOCAL_DIR}"
    LOCAL_PRIV_KEY="${COSIGN_LOCAL_DIR}/omnipay-ci.key"
    LOCAL_PUB_KEY="${COSIGN_LOCAL_DIR}/omnipay-ci.pub"
    SIGNING_CONFIG="${SBOM_DIR}/cosign-offline-signing-config.json"

    if [ ! -f "${LOCAL_PRIV_KEY}" ] || [ ! -f "${LOCAL_PUB_KEY}" ]; then
        echo "---> Initialisation de la paire de clés Cosign locale hors dépôt (${COSIGN_LOCAL_DIR})..."
        export COSIGN_PASSWORD="${COSIGN_PASSWORD:-omnipay-ci-local-cosign}"
        rm -f "${LOCAL_PRIV_KEY}" "${LOCAL_PUB_KEY}"
        cosign generate-key-pair --output-key-prefix "${COSIGN_LOCAL_DIR}/omnipay-ci" >/dev/null
    else
        export COSIGN_PASSWORD="${COSIGN_PASSWORD:-omnipay-ci-local-cosign}"
    fi

    cosign signing-config create --with-default-services=false --out "${SIGNING_CONFIG}" >/dev/null
    cp "${LOCAL_PUB_KEY}" "${SBOM_DIR}/omnipay-ci.pub"
fi

for svc in "${SERVICES[@]}"; do
    IMAGE="${REGISTRY}/${PROJECT}/${svc}-service:${BUILD_TAG}"
    SBOM_FILE="${SBOM_DIR}/${svc}-service-sbom.spdx.json"

    echo ""
    echo "--- [${svc}-service] ---"

    # ----- Étape 1 : Générer le SBOM avec Syft -----
    echo "---> [1/3] Génération du SBOM (Syft) pour ${IMAGE}..."
    if command -v syft >/dev/null 2>&1; then
        syft packages "docker:${IMAGE}" \
            -o spdx-json \
            --file "${SBOM_FILE}" 2>&1 || {
                echo "[WARN] Syft a rencontré une erreur pour ${svc}-service."
                EXIT_CODE=1
                continue
            }
        echo "       SBOM généré : ${SBOM_FILE}"
    elif command -v docker >/dev/null 2>&1; then
        CONTAINER_REF="${CONTAINER_NAME:-omnipay-jenkins}"
        TARGET_FULL="$(cd "${SBOM_DIR}" && pwd)"
        if [ -f /.dockerenv ] || [ -d /var/jenkins_home ]; then
            docker run --rm \
                -v /var/run/docker.sock:/var/run/docker.sock \
                --volumes-from "${CONTAINER_REF}" \
                anchore/syft:latest packages "docker:${IMAGE}" \
                -o spdx-json \
                --file "${TARGET_FULL}/${svc}-service-sbom.spdx.json" 2>&1 || {
                    echo "[WARN] Syft (Docker) a rencontré une erreur pour ${svc}-service."
                    EXIT_CODE=1
                    continue
                }
        else
            docker run --rm \
                -v /var/run/docker.sock:/var/run/docker.sock \
                -v "$(pwd)/${SBOM_DIR}:/sbom" \
                anchore/syft:latest packages "docker:${IMAGE}" \
                -o spdx-json \
                --file "/sbom/${svc}-service-sbom.spdx.json" 2>&1 || {
                    echo "[WARN] Syft (Docker) a rencontré une erreur pour ${svc}-service."
                    EXIT_CODE=1
                    continue
                }
        fi
        echo "       SBOM généré : ${SBOM_FILE}"
    else
        echo "[WARN] Syft non disponible — SBOM non généré pour ${svc}-service."
    fi

    # ----- Étape 2 : Signer & vérifier avec Cosign -----
    if [ "${LOCAL_SIGNING_ONLY}" = "true" ]; then
        DIGEST_FILE="${SBOM_DIR}/${svc}-service.digest.txt"
        docker inspect --format='{{.Id}}' "${IMAGE}" > "${DIGEST_FILE}" || {
            echo "[ÉCHEC] Impossible d'extraire le digest SHA256 de ${IMAGE}."
            EXIT_CODE=1
            continue
        }

        echo "---> [2/3] Signature cryptographique locale (Cosign sign-blob) du SBOM et du digest..."
        if command -v cosign >/dev/null 2>&1; then
            cosign sign-blob --yes --signing-config "${SIGNING_CONFIG}" --key "${LOCAL_PRIV_KEY}" --bundle "${SBOM_FILE}.bundle" "${SBOM_FILE}" 2>&1 || {
                echo "[ÉCHEC] Cosign n'a pas pu signer le SBOM ${SBOM_FILE}."
                EXIT_CODE=1
                continue
            }
            cosign sign-blob --yes --signing-config "${SIGNING_CONFIG}" --key "${LOCAL_PRIV_KEY}" --bundle "${DIGEST_FILE}.bundle" "${DIGEST_FILE}" 2>&1 || {
                echo "[ÉCHEC] Cosign n'a pas pu signer le digest ${DIGEST_FILE}."
                EXIT_CODE=1
                continue
            }

            echo "---> [3/3] Vérification cryptographique des signatures Cosign..."
            cosign verify-blob --rekor-threshold=0 --key "${LOCAL_PUB_KEY}" --bundle "${SBOM_FILE}.bundle" "${SBOM_FILE}" 2>&1 || {
                echo "[ÉCHEC] Échec de vérification Cosign sur ${SBOM_FILE}."
                EXIT_CODE=1
                continue
            }
            cosign verify-blob --rekor-threshold=0 --key "${LOCAL_PUB_KEY}" --bundle "${DIGEST_FILE}.bundle" "${DIGEST_FILE}" 2>&1 || {
                echo "[ÉCHEC] Échec de vérification Cosign sur ${DIGEST_FILE}."
                EXIT_CODE=1
                continue
            }
            echo "       SBOM + digest signés et vérifiés cryptographiquement (push OCI Harbor différé car CLUSTER_DEPLOY=false)."
        else
            echo "[ÉCHEC] Cosign non disponible pour la signature supply chain."
            EXIT_CODE=1
            continue
        fi
    else
        echo "---> [2/3] Signature cryptographique OCI (Cosign) de ${IMAGE}..."
        if command -v cosign >/dev/null 2>&1; then
            cosign sign --yes --key "${COSIGN_KEY}" "${IMAGE}" 2>&1 || {
                echo "[ÉCHEC] Cosign n'a pas pu signer ${IMAGE}."
                EXIT_CODE=1
                continue
            }
            echo "       Image signée avec succès."
        else
            echo "[ÉCHEC] Cosign non disponible — signature non effectuée."
            EXIT_CODE=1
            continue
        fi

        echo "---> [3/3] Attachement du SBOM à l'image dans le registre..."
        if command -v cosign >/dev/null 2>&1 && [ -f "${SBOM_FILE}" ]; then
            cosign attach sbom --sbom "${SBOM_FILE}" "${IMAGE}" 2>&1 || {
                echo "[ÉCHEC] Impossible d'attacher le SBOM à ${IMAGE}."
                EXIT_CODE=1
                continue
            }
            echo "       SBOM attaché comme artefact OCI."
        else
            echo "[ÉCHEC] Attachement du SBOM impossible (cosign ou SBOM manquant)."
            EXIT_CODE=1
            continue
        fi
    fi
done

echo ""
echo "==================================================================="
if [ ${EXIT_CODE} -eq 0 ]; then
    echo " [SUCCÈS] Supply chain sécurisée : SBOM générés et images signées."
else
    echo " [AVERTISSEMENT] Certaines étapes ont échoué (voir les logs ci-dessus)."
fi
echo "==================================================================="

exit ${EXIT_CODE}
