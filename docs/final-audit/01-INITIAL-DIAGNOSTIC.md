# 01 — Initial Diagnostic Report (Phase 0 Baseline)

**Project:** OmniPay Zero-Trust — Cloud-Native Neobank Simulation & DevSecOps Platform  
**Audit Date:** 2026-12-22  
**Repositories:**
- Application: `omnipay-app` (active local branch: `feat/telegram-notifications` at `4084eb5`; Jenkins SCM tracking `release/s4-consolidation` at `acd76fb`; `main` at `7c6408c`; tag `v1.0.0` at `4a9952c`)
- GitOps: `omnipay-gitops` (active branch: `main` at `8b2c5dd`, tag `v1.0.0`)

---

## 1. Status Taxonomy Used Across All Reports

To avoid mixing documentation claims with verified runtime evidence, every component in this audit series uses four strict classifications:

| Status | Meaning |
|---|---|
| **IMPLEMENTED** | Source code, configuration, manifests, or scripts exist in the repository. |
| **INSTALLED** | Required binaries, plugins, or container images are present locally in the runtime/CI environment. |
| **TESTED** | Automated tests, linters, scanners, or static/runtime checks were directly executed with recorded output. |
| **OPERATIONAL** | Running live as a healthy runtime process/container responding accurately to live requests and persistence checks. |

---

## 2. Dependency Map (Application, Infrastructure, CI/CD, GitOps)

```text
[React 18 / Vite 6 / Tailwind / Nginx (:8090 -> :8080)]
   ├── /api/auth/*          ──▶ [auth-service (:8091 -> :8081)]       ──▶ [PostgreSQL 16 schema: auth]
   ├── /api/transactions/*  ──▶ [transaction-service (:8082)]         ──▶ [PostgreSQL 16 schema: transactions]
   │                                    │
   │                                    └── async event ──▶ [notification-service (:8083)] ──▶ [Telegram Bot API]
   └── /api/notifications/* ──▶ [notification-service (:8083)]
                                        ▲
[Prometheus / Actuator] ────────────────┘ (/actuator/health, /actuator/prometheus)

[Jenkins Controller (:8088)] ──(/var/run/docker.sock DooD)──▶ [BuildKit / Gitleaks / Hadolint / Trivy / Syft / Cosign]
   └──(CLUSTER_DEPLOY=true)──▶ [SonarQube] + [Harbor :30002] + [omnipay-gitops (dev/recette/prod)]
                                                                         └──▶ [ArgoCD + Argo Rollouts + Kyverno on K3s]
```

---

## 3. Initial Confirmed Failures & Root Causes Identified at Discovery

| # | Area | Initial Symptom Observed | Root Cause Discovered | Severity |
|---|---|---|---|---|
| 1 | **Jenkins Build #13 (Stage 7)** | Failed at `services/auth/Dockerfile` step 7/17 (`RUN --mount=type=cache...`): `the --mount option requires BuildKit` after sending `263.3MB` context. | Docker CLI in Jenkins lacked `DOCKER_BUILDKIT=1` / `docker-buildx-plugin` active at Build #13, and `.dockerignore` allowed `.agents`, `demos`, `desktop`, `scripts`, `tests`, `build`, `node_modules`, `dist` into build contexts. | **CRITICAL** |
| 2 | **PostgreSQL Persistence Bypass** | `omnipay-auth` and `omnipay-transaction` `/actuator/health` reported `database: "H2"` and `omnipay-postgres` (`omnipay_db`) had `0` tables/relations. | `docker-compose.yml` passed `DB_HOST`/`DB_PORT`/`DB_NAME` to `transaction-service` instead of Spring Boot `SPRING_DATASOURCE_URL`, and omitted datasource env vars on `auth-service`, causing silent fallback to embedded H2 (`jdbc:h2:mem:omnipay`). | **CRITICAL** |
| 3 | **Frontend Vitest Regression (`jsdom`)** | `12/85` Vitest tests across 4 suites (`Header.test.tsx`, `PagesShell.test.tsx`, `AdminPortal.test.tsx`, `LoginForm.test.tsx`) failed with `TypeError: Cannot read properties of undefined (reading 'getItem')` / `clear`. | Node 25 `--localstorage-file` warning under Vitest/jsdom left `globalThis.localStorage` without standard `Storage` methods unless polyfilled in `src/test/setup.ts`. | **HIGH** |
| 4 | **Jenkins `.env` Propagation (`soutenance.ps1`)** | Starting Jenkins via `scripts/soutenance.ps1` did not forward root `.env` variables (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, etc.) to `ci/docker-compose-jenkins.yml`. | `Invoke-Compose` did not pass `--env-file .env` when orchestrating Jenkins stack. | **MEDIUM** |
| 5 | **CI Failure Masking (`ci/Jenkinsfile`)** | Stage 4 (`mvn clean test ... \|\| echo "[WARN]..."`, `npm test \|\| true`, `npm run build \|\| true`) and Stage 6 (`mvn org.owasp:dependency-check-maven:check ... \|\| true`) masked non-zero exit codes. | `\|\| true` suppressed Maven, Vitest, Vite build, and OWASP CVSS >= 8 failures, producing misleading stage progress. | **HIGH** |
| 6 | **Missing CI Supply-Chain Binaries** | `omnipay-jenkins` lacked `jq`, `syft`, `cosign`, `trivy`, `hadolint`, `gitleaks`, `kubectl`, `helm`, `terraform`, `k6`, `zap.sh`. | Only `git`, `docker`, `mvn`, `java`, `python3`, `node`, `npm` were baked into `ci/Dockerfile.jenkins`; `syft-cosign-pipeline.sh` also omitted `frontend` from `SERVICES`. | **HIGH** |
| 7 | **Test Isolation in `NotificationControllerTest`** | When `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` existed in the CI/Jenkins environment, 3/6 tests in `NotificationControllerTest` failed (`expected <SIMULATED> but was <TELEGRAM>`). | Missing `@SpringBootTest` property overrides to force offline simulated mode during unit tests. | **HIGH** |
| 8 | **Image Tag Drift Across Repos** | `omnipay-app/helm/omnipay/values.yaml` still specifies tag `"0.1.0"`; `omnipay-gitops/envs/dev` uses `latest`; `envs/recette` and `envs/prod` use `"1.0.0"` (microservices only; no frontend deployment in GitOps `envs/`). | Manual multi-repo release alignment not synchronized back into `helm/omnipay/values.yaml` or `omnipay-gitops` frontend manifests. | **MEDIUM** |
| 9 | **Git Branch & Tag Divergence** | Jenkins tracks remote `release/s4-consolidation` (`acd76fb`); local HEAD is `feat/telegram-notifications` (`4084eb5` + uncommitted Admin UI/Docker fixes); tag `v1.0.0` (`4a9952c`) predates `main` (`7c6408c`). | Sprint 4 + post-Sprint UI/Telegram work progressed on local branches ahead of `release/s4-consolidation` and `v1.0.0`. | **MEDIUM** |
| 10 | **Historical Build Failures (#9–#13)** | Jenkins job `omnipay-app-ci` builds `#2` through `#13` had `0` full passes. | Build #9: missing `timestamper` plugin (`Invalid option type "timestamps"`). Build #10: `hadolint/hadolint:latest` pull failed. Build #11: missing `junit` plugin (`NoSuchMethodError: No such DSL method 'junit'`). Build #12: `git fetch` failed (`origin`). Build #13: missing BuildKit (`--mount=type=cache`). | **HIGH** |

---

## 4. Infrastructure & Environment Baseline (Pre-Cluster Limitations)

| Component | Baseline State on 2026-12-22 | Status |
|---|---|---|
| **Local Docker Compose Stack** | `omnipay-postgres`, `omnipay-auth` (`:8091`), `omnipay-transaction` (`:8082`), `omnipay-notification` (`:8083`), `omnipay-frontend` (`:8090`), `omnipay-jenkins` (`:8088`) | **OPERATIONAL** |
| **Host/Proxy TLS Constraint** | Corporate/local proxy causes `x509: certificate signed by unknown authority` on `auth.docker.io` during uncached `docker build` metadata lookups and DNS lookup error on `production.cloudfront.docker.com` during fresh Docker Hub image pulls (`anchore/syft:latest`), plus slow/timeout on Trivy `trivy-java-db:1`. GitHub Releases (`github.com`) and Maven Central (`repo1.maven.org`) return `HTTP/2 200` from `omnipay-jenkins`. | **EXTERNAL BLOCK** |
| **Kubernetes K3s / ArgoCD / Kyverno / Harbor / SonarQube / Vault / Monitoring Stack** | No live K3s cluster is running on the defense workstation (`kubectl cluster-info` hits port 8080 -> Jenkins; no active cluster context). Manifests, Helm charts, Kustomize overlays, Terraform modules, Falco rules, and Alertmanager configs are present statically. | **IMPLEMENTED (Not Live)** |
