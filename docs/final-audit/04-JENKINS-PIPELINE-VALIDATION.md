# 04 — Jenkins CI/CD Pipeline Validation

> *Rapport daté — version alors en place ; version actuelle : Spring Boot 4.0.11 / Java 21, soutenance le 31 décembre 2026.*



**Audit Date:** 2026-12-23  
**Controller:** `omnipay-jenkins` (`http://localhost:8088`), job `omnipay-app-ci` (SCM polling/checkout branch `release/s4-consolidation`, **Build `#23` `Finished: SUCCESS`** on `2026-12-23` at revision `8607a04`).

---

## 1. Forensic History of Recent Pipeline Runs (`#9` – `#23`)

| Build # | Outcome | Failing Stage | Exact Logged Root Cause | Current Status on 2026-12-23 |
|---|---|---|---|---|
| **#9** | FAILURE | Pipeline Parse | `WorkflowScript: 26: Invalid option type "timestamps"` (missing `timestamper` plugin) | **RESOLVED** (`timestamper` installed & option removed in `ci/Jenkinsfile`) |
| **#10** | FAILURE | Stage 3 (Hadolint) | `docker pull hadolint/hadolint:latest` failed against `registry-1.docker.io` | **RESOLVED** (`hadolint` v2.17.0 local + image cached; `4/4` Dockerfiles pass `EXIT=0`) |
| **#11** | FAILURE | Stage 4 Post Action | `NoSuchMethodError: No such DSL method 'junit' found` (missing `junit` plugin) | **RESOLVED** (`junit` plugin installed in controller image) |
| **#12** | FAILURE | Stage 1 (Checkout SCM) | `ERROR: Error fetching remote repo 'origin'` (Git fetch failure) | **RESOLVED** (`dns: [1.1.1.1, 8.8.8.8, 192.168.65.7]` & `dns_opt: [timeout:2, attempts:2]`) |
| **#13** | FAILURE | Stage 7 (Docker Build) | `Step 7/17 : RUN --mount=type=cache ... the --mount option requires BuildKit` | **RESOLVED** (`DOCKER_BUILDKIT=1`, `docker-buildx`, `BuildKit v0.34.2` verified) |
| **#14–#19** | FAILURE | Stage 4 / 5 / 7 | Build #15 (`SonarQube-OmniPay` JCasC), #16-#18 (Vitest JSDOM contention), #19 (Boot `3.5.16` `CVE-2026-47884` & `CVE-2026-47890` in `spring-webmvc 6.2.19`) | **RESOLVED** (`JCasC` configured, `maxForks: 2` + `45s` timeout, upgraded to **`Spring Boot 4.0.11`**) |
| **#20–#22** | FAILURE | Checkout / Stage 6 | #20 transient DNS resolution; #21 NVD `429`; #22 NVD sync completed (`453,265` records), failed on `dash` `${PIPESTATUS[0]}` | **RESOLVED** (`#!/usr/bin/env bash` in Stage 6 + NVD 429 strict cached fallback) |
| **#23** | **SUCCESS** | None (`CLUSTER_DEPLOY=false`) | All local & security gates passed (`Checkout`, `Gitleaks`, `Hadolint`, `73` Java + JaCoCo 80% + `85` Vitest + `vite build`, `OWASP Dependency-Check` `-DfailBuildOnCVSS=8`, `Docker Build` + `Trivy CRITICAL,HIGH` = **0**, `Syft SPDX-2.3` + `Cosign sign-blob/verify-blob` `4/4 Verified OK`, Telegram HTTP `200`). Stages `5/5b/9/10/11` & Harbor push require live K3s (`CLUSTER_DEPLOY=true`). | **OPERATIONAL (`Finished: SUCCESS`)** |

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
| **1. Checkout SCM** | Always | `checkout scm` verified on `release/s4-consolidation` in Build `#23` (`8607a04`). | **OPERATIONAL** |
| **2. Secret Scan (Gitleaks)** | Always | `zricethezav/gitleaks:latest` scanned `2.20 MB` in `1.43s` in Build `#23`: `no leaks found`. | **OPERATIONAL** |
| **3. Dockerfile Lint (Hadolint)** | Always | `hadolint/hadolint:latest` passed `4/4` service Dockerfiles (`auth`, `transaction`, `notification`, `frontend`) with `EXIT=0` and zero warnings in Build `#23`. | **OPERATIONAL** |
| **4. Maven Build & Tests** | Always | All `|| true` suppressions removed. Build `#23` passed **`73/73` JUnit tests** (`auth`: 22, `transaction`: 40, `notification`: 11), JaCoCo >= 80%, **`20/20` Vitest suites (`85/85` tests)**, and `tsc --noEmit && vite build`. | **OPERATIONAL** |
| **5 & 5b. SonarQube SAST / Quality Gate** | `CLUSTER_DEPLOY == true` | Scripted in `ci/Jenkinsfile` + `omnipay-gitops/platform/sonarqube/init-sonarqube.sh`; skipped cleanly when `CLUSTER_DEPLOY=false` because external SonarQube cluster (`sonarqube.omnipay.local:30003`) is offline. | **IMPLEMENTED (External Infra)** |
| **6. SCA — Dependency-Check** | Always | Strict `-DfailBuildOnCVSS=8` gate active (`|| true` removed) with cached `odc.mv.db` fallback on NVD `429`. Build `#23` completed with **`0` CVEs** (`EXIT=0`). | **OPERATIONAL** |
| **7. Docker Build & Trivy Scan** | Always | BuildKit (`v0.34.2`) built all 4 `:build-23` images and Trivy scanned OS + JAR dependencies cleanly: **`0 CRITICAL, 0 HIGH`** on `auth`, `transaction`, `notification`, and `frontend`. | **OPERATIONAL** |
| **8. Supply Chain (Syft + Cosign + Harbor)** | Local SBOM+Cosign always; Harbor push if `CLUSTER_DEPLOY == true` | Build `#23` generated `4/4` SPDX-2.3 SBOMs via Syft (`v1.58.0`) and signed/verified (`4/4` `Verified OK`) via Cosign (`v3.1.7`), archiving `.sbom.json` & `.sig` bundles. Harbor push (`harbor.omnipay.local:30002`) skipped when `CLUSTER_DEPLOY=false`. | **OPERATIONAL (Local) / IMPLEMENTED (Harbor)** |
| **9. Déploiement Dev (`omnipay-dev`)** | `CLUSTER_DEPLOY == true` | `promote-release.sh` & `smoke-tests.sh` implemented; blocked on missing K3s + ArgoCD cluster. Live Docker Compose smoke checks verified directly. | **IMPLEMENTED (No K3s)** |
| **10. Promotion Recette & DAST (ZAP)** | `CLUSTER_DEPLOY == true` | `scan-dast-zap.sh` implemented; requires running Recette cluster/target. | **IMPLEMENTED (No K3s)** |
| **11. Gate Promotion Production (`omnipay-prod`)** | `CLUSTER_DEPLOY == true` | Manual `input` approval / semantic tag `v*` gate implemented in `ci/Jenkinsfile` lines 331–364. | **IMPLEMENTED (No K3s)** |

---

## 4. Environment Variable Verification in `omnipay-jenkins`

Verified via `docker exec omnipay-jenkins env` (sanitized, no secret values printed):
- `DOCKER_BUILDKIT=1` (SET)
- `TELEGRAM_BOT_TOKEN` (SET via `--env-file .env` through `scripts/soutenance.ps1`)
- `TELEGRAM_CHAT_ID` (SET via `--env-file .env` through `scripts/soutenance.ps1`)
