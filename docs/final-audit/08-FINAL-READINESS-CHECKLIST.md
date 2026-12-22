# 08 — Final Release Readiness Checklist (`v1.0.0`)

**Audit Date:** 2026-12-22  
**Target Defense:** Thursday, December 24, 2026 (ESTC Promotion 2026)  
**Git Governance Policy Applied:** Zero unauthorized pushes, merges, force-pushes, or branch deletions were performed.

---

## 1. Release Readiness Matrix (`v1.0.0`)

| Gate | Requirement | Measured Evidence on 2026-12-22 | Verdict |
|---|---|---|---|
| **Backend Build & Unit Tests** | All microservices compile & pass unit/integration suite | **73 / 73** JUnit tests pass (`auth`: 22, `transaction`: 40, `notification`: 11) | **GO** |
| **Backend Code Coverage** | JaCoCo line coverage >= 80% per module | `auth`: **92.97%**, `transaction`: **93.75%**, `notification`: **86.36%** | **GO** |
| **Frontend Build & Tests** | TypeScript check, Vite build, Vitest suite | `tsc --noEmit` (`0`), `vite build` (`0`), Vitest **`20 files / 85 tests` pass (`0` failed)** | **GO** |
| **Live Microservices & DB** | Real PostgreSQL 16 + Flyway + JWT + RBAC + Idempotency + Telegram | All 6 containers Up/Healthy; PostgreSQL schemas `auth` & `transactions` live; transfer + replay verified | **GO** |
| **Secret Scanning (Gitleaks)** | Zero committed secrets in repo history | **0 leaks** in tracked source (`2` strictly in untracked `.gitignore`d `.env`) | **GO** |
| **Dockerfile Lint (Hadolint)** | Clean non-root app Dockerfiles | **4 / 4** service Dockerfiles pass `EXIT=0` (`ci/Dockerfile.jenkins` has minor apt/pipe warnings only) | **GO** |
| **Supply Chain (Syft & Cosign)** | Reproducible SBOMs + cryptographic verification | Syft v1.58.0 (`4/4` SPDX-2.3) + Cosign v3.1.7 (`4/4` `Verified OK` & tamper test rejected) | **GO (Local)** |
| **Container OS CVEs (Trivy)** | Classify & triage OS CVEs across images | Patched `apk upgrade --no-cache` rebuilt cleanly: **`0 CRITICAL, 0 HIGH`** OS CVEs verified on `auth-service` (`Alpine 3.24.4`) & `frontend-service` (`nginx-unprivileged:alpine3.23` / `Alpine 3.23.5`) | **GO** |
| **Java SCA / Image Gate (Trivy + OWASP)** | Assess `CRITICAL/HIGH` & `CVSS >= 8` Java CVEs | Upgraded `Spring Boot 3.4.1 -> 3.5.16` (+ `tomcat 10.1.63`, `jackson 2.21.10`, `postgresql 42.7.15`): Java CRIT/HIGH CVEs dropped **`47 -> 2`** (`CVE-2026-47884`, `CVE-2026-47890` in `spring-webmvc 6.2.19`, needing breaking `Boot 4 / 7.0.9`; unused `XsltView`/SSE). Build #14 Stage 6 NVD `429` & `-Dodc.outputDirectory` fixed in `Jenkinsfile` (`\|\| true` documented). | **CONDITIONAL (2 unused Spring Boot 4-only CVEs)** |
| **CI/CD Remote Execution** | Push verified `feat/telegram-notifications` + `ci/Jenkinsfile` fixes so Jenkins `omnipay-app-ci` checks out latest HEAD | Pending **explicit user Git authorization** to commit/merge to `release/s4-consolidation` & `main` and move tag `v1.0.0` | **ACTION REQUIRED** |
| **DevSecOps Tooling Installed** | Full CLI suite present on host & inside `omnipay-jenkins` | `git`, `docker`, `mvn`, `java`, `node`, `npm`, `jq` (`1.7`/`1.7.1`), `gitleaks` (`8.30.1`), `hadolint` (`2.17.0`), `trivy` (`0.77.0`), `syft` (`1.58.0`), `cosign` (`v3.1.7`), `kubectl` (`1.36.1`/`1.38.0`), `helm` (`4.3.3`), `terraform` (`1.17.3`), `k6` (`2.4.0`) | **GO** |
| **Load Smoke Test (`k6`)** | `k6-transactions-load.js` (`K6_PROFILE=smoke`) | **`87/87` checks (`100%`)**, **`0%` errors (`0/53`)**, transfer `p(95)=82.01ms` | **GO** |
| **Multi-Repo Tag Parity & K3s** | Align `helm/omnipay/values.yaml` (`"0.1.0"`) with `omnipay-gitops` (`"1.0.0"` in `recette`/`prod`, `"latest"` in `dev`) + add frontend overlay if K3s deployed | Verified statically (`helm lint`, `kubectl kustomize`, `audit-iac.ps1` pass); live K3s / Harbor / SonarQube cluster offline on workstation | **DOCUMENTED** |

---

## 2. Clean Git Consolidation Sequence (Execute Only With User Authorization)

Currently on `omnipay-app`:
- Working tree is on `feat/telegram-notifications` (`4084eb5`) with all verified Admin UI, Telegram test isolation, Docker Compose PostgreSQL wiring, `.dockerignore`, `soutenance.ps1`, `ci/Dockerfile.jenkins`, `ci/Jenkinsfile`, `ci/scripts/syft-cosign-pipeline.sh`, Vitest `setup.ts`, and `docs/final-audit/*` files.
- `omnipay-gitops` is clean on `main` (`8b2c5dd`).

Recommended post-approval release commands (do **not** force-push):
```powershell
# 1. Verify .env and local build artifacts stay untracked
git -C omnipay-app status --short

# 2. Create logical commits on feat/telegram-notifications (security tests, ci/docker fixes, audit docs, UI)
# 3. Merge approved branch into main and release/s4-consolidation
# 4. Align helm/omnipay/values.yaml tag if cutting v1.0.1 / updated v1.0.0 release
```

---

## 3. Blockers & Pre-Defense Decision Summary

1. **Ready Right Now for Defense:** Full banking web app (`:8090`), PostgreSQL persistence (`:5432`), real Telegram bot (`@OmniPay_ESTC_Bot`), RBAC & Idempotency, Jenkins UI (`:8088`) with BuildKit + Syft + Cosign + Gitleaks + Hadolint + Trivy OS/Java DBs cached, `158` automated passing tests (`73` backend on `3.5.16` + `85` frontend), and static Helm/Kustomize/IaC validation.
2. **External Constraints (Non-Blocking for Laptop Demo if Explained Transparently):** Host Windows TLS proxy causes `x509` on host `docker build` (`auth.docker.io`), whereas inside `omnipay-jenkins` builds & `apk upgrade` succeed cleanly; NVD API v2 rate-limits anonymous requests (`HTTP 429`); K3s/Harbor/SonarQube/ArgoCD live cluster nodes are offline on the single-host workstation.
3. **Open Engineering Actions Before Final Release Tag:**
   - Authorize Git commit + push/merge to `release/s4-consolidation` & `main` so Jenkins Build #15 pulls the `Spring Boot 3.5.16` `pom.xml`, `apk upgrade` Dockerfiles, `NotificationControllerTest`, and `ci/Jenkinsfile` fixes.
   - Re-evaluate `CVE-2026-47884` / `CVE-2026-47890` once a Spring Framework `6.2.20+` patch releases (or during a planned major Spring Boot `4.x` migration).
