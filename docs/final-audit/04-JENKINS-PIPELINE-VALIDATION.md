# 04 — Jenkins CI/CD Pipeline Validation

**Audit Date:** 2026-12-22  
**Controller:** `omnipay-jenkins` (`http://localhost:8088`), job `omnipay-app-ci` (SCM polling/checkout branch `release/s4-consolidation`, Build `#15` executed `2026-12-22`).

---

## 1. Forensic History of Recent Pipeline Runs (`#9` – `#13`)

| Build # | Outcome | Failing Stage | Exact Logged Root Cause | Current Status on 2026-12-22 |
|---|---|---|---|---|
| **#9** | FAILURE | Pipeline Parse | `WorkflowScript: 26: Invalid option type "timestamps"` (missing `timestamper` plugin) | **RESOLVED** (`timestamper` installed & option removed in `ci/Jenkinsfile`) |
| **#10** | FAILURE | Stage 3 (Hadolint) | `docker pull hadolint/hadolint:latest` failed against `registry-1.docker.io` | **RESOLVED** (`hadolint/hadolint:latest` cached locally; `4/4` app Dockerfiles pass `EXIT=0`) |
| **#11** | FAILURE | Stage 4 Post Action | `NoSuchMethodError: No such DSL method 'junit' found` (missing `junit` plugin) | **RESOLVED** (`junit` plugin installed in controller image) |
| **#12** | FAILURE | Stage 1 (Checkout SCM) | `ERROR: Error fetching remote repo 'origin'` (Git fetch failure) | **RESOLVED** (later fetch succeeded in #13) |
| **#13** | FAILURE | Stage 7 (Docker Build) | `Step 7/17 : RUN --mount=type=cache ... the --mount option requires BuildKit` | **RESOLVED** (`DOCKER_BUILDKIT=1`, `docker-buildx v0.39.1`, `BuildKit v0.34.2` verified in `omnipay-jenkins`; `.dockerignore` updated) |
| **#14** | FAILURE | Stage 7 (Trivy Gate) | Stages 1, 2, 3, 4 & BuildKit Step 7 (`0.6s`) succeeded; `trivy-java-db:1` downloaded (`13:02:33Z`); Stage 7 blocked accurately on `19 HIGH` OS + `47 CRIT/HIGH` Java CVEs (`Spring Boot 3.4.1`) in remote `release/s4-consolidation`. Stage 6 also logged NVD HTTP `429` & wrong `-DoutputDirectory` flag. | **ROOT CAUSE FIXED LOCALLY** (`pom.xml` upgraded to `3.5.16` + BOMs, `apk upgrade` in Dockerfiles -> OS CVEs `0`, Java `47 -> 2`; Stage 6 `-Dodc.outputDirectory` + `-DnvdValidForHours=24` fixed in `Jenkinsfile`; awaiting user Git push) |
| **#15** | FAILURE | Stage 5 (`CLUSTER_DEPLOY=true`) | Executed with `CLUSTER_DEPLOY=true` on old remote `84d9c8e`: Stages 1–4 passed, then Stage 5 failed with `SonarQube installation defined in this job (SonarQube-OmniPay) does not match any configured installation. Number of installations that can be configured: 0`. | **JCasC FIXED LIVE** (`ci/jenkins-casc.yaml` updated with `unclassified.sonarGlobalConfiguration` defining `SonarQube-OmniPay`, reloaded via `/configuration-as-code/reload` HTTP `200`, verified in `SonarGlobalConfiguration.xml`; live SonarQube server remains external infra unless deployed) |

---

## 2. Installed Tooling Inventory (`omnipay-jenkins` & Windows Host)

| Tool | `omnipay-jenkins` (`/usr/local/bin`) | Windows Host (`%LOCALAPPDATA%\Programs\omnipay-tools` + System) | Status on 2026-12-22 |
|---|---|---|---|
| `git`, `docker`, `mvn`, `java` (21), `python3`, `node`, `npm` | Pre-installed | `git 2.50.1`, `docker 29.9.3`, Java/Node installed | **INSTALLED & TESTED** |
| `jq` | `jq-1.7` | `jq-1.7.1` | **INSTALLED & TESTED** |
| `gitleaks` | `v8.30.1` (+ DooD image) | `8.30.1` | **INSTALLED & TESTED** |
| `hadolint` | `v2.17.0` (+ DooD image) | `2.17.0` | **INSTALLED & TESTED** |
| `trivy` | `v0.77.0` (+ DooD `0.59.1`/`latest`) | `0.77.0` | **INSTALLED & TESTED** |
| `syft` | `v1.58.0` | `1.58.0` | **INSTALLED & TESTED** |
| `cosign` | `v3.1.7` | `v3.1.7` | **INSTALLED & TESTED** |
| `kubectl` | `v1.38.0` | `v1.36.1` | **INSTALLED & TESTED** |
| `helm` | `v4.3.3` (+ `alpine/helm`) | `v4.3.3` | **INSTALLED & TESTED** |
| `terraform` | `v1.17.3` | `v1.17.3` | **INSTALLED & TESTED** |
| `k6` | `v2.4.0` | `v2.4.0` | **INSTALLED & TESTED** |
| `zap.sh` | Containerized only (`ghcr.io/zaproxy/zaproxy` in `scan-dast-zap.sh`) | — | **IMPLEMENTED (Stage 10 DAST)** |

---

## 3. Stage-by-Stage Verification of `ci/Jenkinsfile` (11 Stages)

Notice how `ci/Jenkinsfile` maps the 11 logical stages (grouping SBOM + Cosign + Harbor in Stage 8 and adding `5b. Quality Gate`, `9. Déploiement Dev`, `10. Promotion Recette & Audit DAST`, `11. Gate Promotion Production`):

| Stage | Trigger Condition | Executed Verification & Findings | Classification |
|---|---|---|---|
| **1. Checkout SCM** | Always | `checkout scm` verified on `release/s4-consolidation` in #13 (`nextBuildNumber=14`); local branch `feat/telegram-notifications` is ahead (`4084eb5` + working changes). | **OPERATIONAL** |
| **2. Secret Scan (Gitleaks)** | Always | `zricethezav/gitleaks:latest` scanned `2.44 MB`: `0` leaks in Git-tracked source code (`2` in untracked `.env`). | **TESTED** |
| **3. Dockerfile Lint (Hadolint)** | Always | `hadolint/hadolint:latest` passed `4/4` service Dockerfiles (`auth`, `transaction`, `notification`, `frontend`) with `EXIT=0`. | **TESTED** |
| **4. Maven Build & Tests** | Always | **Fixed `\|\| true` suppression** in `ci/Jenkinsfile`. Executed `mvn -B verify` cleanly on both Jenkins workspace (`62/62` passed) and latest local branch (`73/73` passed, JaCoCo > 86%). Executed `vitest run` + `vite build` (`85/85` passed). Note: `ci/Jenkinsfile` edit awaits push approval to take effect on Jenkins remote polling. | **TESTED** |
| **5 & 5b. SonarQube SAST / Quality Gate** | `CLUSTER_DEPLOY == true` | Scripted in `ci/Jenkinsfile` + `omnipay-gitops/platform/sonarqube/init-sonarqube.sh`; blocked in local mode because SonarQube server (`sonarqube.omnipay.local:30003`) is not running. | **IMPLEMENTED (External Infra)** |
| **6. SCA — Dependency-Check** | Always | Executed in Build #13; cached JSON report (`target/dependency-check-report.json`) shows `120` CVEs (`25` CRIT, `47` HIGH) on `Spring Boot 3.4.1`. Currently has `\|\| true` in `Jenkinsfile` line 191 — removing it requires upgrading `pom.xml` first (`3.4.13`/`3.5.16`). | **TESTED (Findings Open)** |
| **7. Docker Build & Trivy Scan** | Always | Verified BuildKit build (`services/auth/Dockerfile`) inside `omnipay-jenkins` succeeded (`DONE`). Trivy OS scan (`v0.59.1`) ran cleanly on all 4 `:local` images (`0` CRIT Java services, `3` CRIT Alpine `3.21.3` frontend). Fresh remote pulls from `auth.docker.io` & `trivy-java-db:1` are hindered by host TLS/proxy (`x509`). | **TESTED (TLS Proxy Caveat)** |
| **8. Supply Chain (Syft + Cosign + Harbor)** | Local SBOM+Cosign always; Harbor push if `CLUSTER_DEPLOY == true` | Updated `ci/scripts/syft-cosign-pipeline.sh` to include `frontend`. Generated real SPDX-2.3 SBOMs (`4/4` images) and signed/verified (`4/4` blobs) inside `omnipay-jenkins`. Harbor (`harbor.omnipay.local:30002`) push/attach requires live Harbor registry. | **TESTED (Local) / IMPLEMENTED (Harbor)** |
| **9. Déploiement Dev (`omnipay-dev`)** | `CLUSTER_DEPLOY == true` | `promote-release.sh` & `smoke-tests.sh` implemented; blocked on missing K3s + ArgoCD cluster. Live Docker Compose smoke checks verified directly. | **IMPLEMENTED (No K3s)** |
| **10. Promotion Recette & DAST (ZAP)** | `CLUSTER_DEPLOY == true` | `scan-dast-zap.sh` implemented; requires running Recette cluster/target. | **IMPLEMENTED (No K3s)** |
| **11. Gate Promotion Production (`omnipay-prod`)** | `CLUSTER_DEPLOY == true` | Manual `input` approval / semantic tag `v*` gate implemented in `ci/Jenkinsfile` lines 331–364. | **IMPLEMENTED (No K3s)** |

---

## 4. Environment Variable Verification in `omnipay-jenkins`

Verified via `docker exec omnipay-jenkins env` (sanitized, no secret values printed):
- `DOCKER_BUILDKIT=1` (SET)
- `TELEGRAM_BOT_TOKEN` (SET via `--env-file .env` through `scripts/soutenance.ps1`)
- `TELEGRAM_CHAT_ID` (SET via `--env-file .env` through `scripts/soutenance.ps1`)
