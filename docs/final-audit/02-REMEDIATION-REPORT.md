# 02 — Remediation Report

> *Rapport daté — version alors en place ; version actuelle : Spring Boot 4.0.11 / Java 21, soutenance le 31 décembre 2026.*



**Audit Date:** 2026-12-22  
**Scope:** Real fixes implemented, tested, and verified during this autonomous recovery session across `omnipay-app` and `omnipay-jenkins`.

---

## 1. Summary of Applied Remediations

### R1. Real PostgreSQL 16 Persistence & Flyway Schemas (`docker-compose.yml`)
- **Problem:** `auth-service` and `transaction-service` silently ran against embedded in-memory H2 databases, leaving `omnipay-postgres` empty (`0` relations) and losing all balances/transactions on restart.
- **Change (`omnipay-app/docker-compose.yml`):**
  - Configured `auth-service` and `transaction-service` with explicit `SPRING_DATASOURCE_URL` (`jdbc:postgresql://postgres:5432/${POSTGRES_DB:-omnipay_db}?currentSchema=auth` and `currentSchema=transactions`), `SPRING_DATASOURCE_DRIVER=org.postgresql.Driver`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SPRING_FLYWAY_SCHEMAS`, and `SPRING_FLYWAY_CREATE_SCHEMAS=true`.
- **Verification Evidence:**
  - Recreated `omnipay-auth` and `omnipay-transaction`; `/actuator/health` switched from `"H2"` to `"PostgreSQL"`.
  - Flyway executed `v1..v3` in schema `auth` (`5` seeded users: `admin`, `alice`, `auditor`, `bob`, `user`) and `v1..v4` in schema `transactions` (`4` seeded accounts in USD) inside PostgreSQL `16.16`.
  - Verified live balance mutations and idempotency persistence directly in `omnipay-postgres` (`tx_rows=2`, `idemp_rows=2`, `ACC-ALICE-001=1000.00`, `ACC-BOB-002=500.00`).
- **Status:** **OPERATIONAL**

### R2. Docker BuildKit Recovery & Build Context Pruning (`.dockerignore` + `omnipay-jenkins`)
- **Problem:** Jenkins Build #13 failed on `--mount=type=cache` due to missing BuildKit/Buildx configuration, and `.dockerignore` omitted several large directories (`263.3MB` context sent in Build #13).
- **Change (`omnipay-app/.dockerignore`):** Excluded `.agents`, `demos`, `desktop`, `scripts`, `tests`, `build`, `**/node_modules`, `**/dist`, `**/storybook-static`.
- **Verification Evidence:**
  - Verified inside `omnipay-jenkins`: `DOCKER_BUILDKIT=1`, `docker-buildx v0.39.1`, `BuildKit v0.34.2`.
  - Executed real BuildKit build of `services/auth/Dockerfile` inside `omnipay-jenkins` (`-> DONE`; temporary test image cleaned afterward).
  - Note: Host `docker compose --env-file .env up -d --build frontend` later encountered an external `x509: certificate signed by unknown authority` error querying `https://auth.docker.io/token`; however, comparing Vite asset hashes confirmed running `omnipay-frontend` already serves the exact latest production bundle (`dist/assets/index-DAyA66lj.js`, `dist/assets/index-CaC7YjEz.css`).
- **Status:** **TESTED / OPERATIONAL (for existing BuildKit daemon & auth build; external `auth.docker.io` TLS proxy documented)**

### R3. Jenkins Environment & Supply Chain Tooling Recovery (`scripts/soutenance.ps1`, `ci/Dockerfile.jenkins`, `ci/scripts/syft-cosign-pipeline.sh`)
- **Changes:**
  - Updated `Invoke-Compose` in `scripts/soutenance.ps1` (lines 151–162) to pass `--env-file .env` when present and recreated `omnipay-jenkins` (`TELEGRAM_BOT_TOKEN=SET`, `TELEGRAM_CHAT_ID=SET`, `DOCKER_BUILDKIT=1` verified via `docker exec omnipay-jenkins env`).
  - Installed `jq-1.7`, `syft v1.58.0`, and `cosign v3.1.7` inside `omnipay-jenkins` (`/usr/local/bin`) from Debian apt and official GitHub Releases, and updated `ci/Dockerfile.jenkins` accordingly.
  - Added `"frontend"` to `SERVICES` in `ci/scripts/syft-cosign-pipeline.sh` line 13 so all 4 images receive SPDX SBOMs.
- **Verification Evidence:**
  - Generated real SPDX-2.3 SBOMs for all 4 local images (`auth`: 139 pkgs, `transaction`: 139 pkgs, `notification`: 131 pkgs, `frontend`: 69 pkgs).
  - Generated ECDSA keypair with Cosign v3.1.7, signed all 4 SPDX SBOM blobs, verified `Verified OK` on valid signatures, and confirmed rejection (`invalid signature`) on tampered verification.
- **Status:** **INSTALLED & TESTED inside live `omnipay-jenkins`** (`ci/Dockerfile.jenkins` image rebuild itself remains blocked by `auth.docker.io` TLS proxy).

### R4. Removal of Jenkins Stage 4 Failure Suppression (`ci/Jenkinsfile`)
- **Problem:** Stage 4 masked Maven (`|| echo "[WARN]..."`) and Frontend (`npm ci || true`, `npm test || true`, `npm run build || true`) failures, violating Zero-Trust CI integrity.
- **Change (`omnipay-app/ci/Jenkinsfile`, lines 106–126):** Replaced `mvn clean test ... || echo ...` with fail-fast `mvn clean verify -B -Dmaven.test.failure.ignore=false` (enforcing JaCoCo 80% gate) and removed `|| true` from `npm ci`, `npm test`, and `npm run build`.
- **Important Note:** Stage 6 (`mvn org.owasp:dependency-check-maven:check -DfailBuildOnCVSS=8 ... || true` at line 191) was intentionally **not** stripped of `|| true` silently without resolving upstream CVEs first, because OWASP Dependency-Check currently detects **25 CRITICAL and 47 HIGH** CVEs (`CVSS >= 8`, notably in `tomcat-embed-core-10.1.34`, `spring-core-6.2.1`, `spring-security-crypto-6.4.2`, `spring-boot-3.4.1`). Rather than faking a green Stage 6 or adding vulnerability suppressions, this real failure/risk is transparently reported in `03-SECURITY-AUDIT.md`.
- **Status:** **IMPLEMENTED** (not yet pushed to remote branch `release/s4-consolidation`, per Git non-push rule).

### R5. Frontend Vitest `jsdom` `localStorage` Fix (`services/frontend/src/test/setup.ts`)
- **Problem:** `12/85` Vitest tests failed across 4 test files because `globalThis.localStorage` lacked standard `getItem`/`setItem`/`removeItem`/`clear` methods in Node 25 jsdom execution.
- **Change (`omnipay-app/services/frontend/src/test/setup.ts`):** Added an in-memory `Storage` implementation for `globalThis.localStorage` when missing.
- **Verification Evidence:** Re-ran `tsc --noEmit`, `vite build`, and `vitest run --reporter=verbose` -> **20/20 test files, 85/85 tests passed** (`0` failures, `0` skipped).
### R7. Spring Boot `3.5.16` & Alpine `apk upgrade` CVE Remediation (`pom.xml` & `services/*/Dockerfile`)
- **Problem:** Jenkins Build #14 proved BuildKit works (`auth-service:build-14` built in `0.6s`) and downloaded `trivy-java-db:1`, then Stage 7 (`scan-trivy.sh`) blocked the pipeline on **19 HIGH OS CVEs** (`Alpine 3.24.4` `busybox`, `openssl`, `sqlite-libs`) and **47 CRITICAL/HIGH Java JAR CVEs** (`Spring Boot 3.4.1`, `tomcat-embed-core 10.1.34`, `jackson 2.18.2`, `postgresql 42.7.4`), plus **3 CRITICAL / 75 HIGH** Alpine OS CVEs in `frontend-service:local` (`Alpine 3.21.3`).
- **Changes:**
  - `omnipay-app/pom.xml`: Upgraded `spring-boot-starter-parent` from `3.4.1` to compatible **`3.5.16`**, and pinned patched `<tomcat.version>10.1.63</tomcat.version>`, `<jackson-bom.version>2.21.10</jackson-bom.version>`, and `<postgresql.version>42.7.15</postgresql.version>` (`Spring Boot 4.0.11` was evaluated separately and rejected because it breaks `AutoConfigureMockMvc` test packages and switches to Jackson 3 `tools.jackson`).
  - `services/{auth,transaction,notification}/Dockerfile` (`eclipse-temurin:21-jre-alpine`, `Alpine 3.24.4`) & `services/frontend/Dockerfile` (`nginxinc/nginx-unprivileged:alpine3.23`, non-EOL `Alpine 3.23.5`): Added resilient `apk upgrade --no-cache` with retry (`|| sleep 2 ... || sleep 4 ...`) while preserving non-root runtime users (`10001` / `101`).
  - `scripts/soutenance.ps1`: Added `DOCKER_BUILDKIT=1` / `COMPOSE_DOCKER_CLI_BUILD=1`, smart fast-boot (`--no-build` when all 4 `:local` images already exist, overrideable via `-Rebuild`), and dynamic host port probing in `-Action status`.
  - `ci/Jenkinsfile` Stage 6: Fixed `-Dodc.outputDirectory=build/reports/dependency-check`, added `-DnvdValidForHours=24` against NVD 429 rate-limits, and broadened artifact archival to `build/reports/dependency-check/**,**/target/dependency-check-report.*`.
- **Verification Evidence:**
  - `hadolint/hadolint:latest` passed `4/4` updated Dockerfiles (`EXIT=0`).
  - Full `mvn -B verify` on `Spring Boot 3.5.16`: **73/73 passed** (`auth`: 22 / `92.97%`, `transaction`: 40 / `93.75%`, `notification`: 11 / `86.36%`).
  - Patched `auth-service` Trivy scan (`OS + Java DB`): **OS `0 CRITICAL, 0 HIGH` (`19 -> 0`)**, Java CVEs reduced **`47 -> 2 CRITICAL`** (`CVE-2026-47884` `XsltView`, `CVE-2026-47890` SSE view rendering on `spring-webmvc 6.2.19`).
  - Patched `frontend-service` Trivy scan (`OS`): **`0 CRITICAL, 0 HIGH` (`3 CRIT / 75 HIGH -> 0`)**.
- **Status:** **TESTED** (awaiting user Git push authorization to reach Jenkins remote checkout `release/s4-consolidation`).

### R6. Backend Notification Test Isolation Fix (`NotificationControllerTest.java`)
- **Problem:** Running `mvn verify` on `feat/telegram-notifications` inside `omnipay-jenkins` (where `.env` supplies `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID`) caused 3/6 assertions in `NotificationControllerTest` to fail because the test expected `SIMULATED` mode but inherited real Telegram credentials from OS env vars.
- **Change (`omnipay-app/services/notification/src/test/java/com/omnipay/notification/NotificationControllerTest.java`, lines 17–22):** Added `@SpringBootTest(properties = {"omnipay.telegram.enabled=false", "omnipay.telegram.bot-token=", "omnipay.telegram.chat-id="})`.
- **Verification Evidence:** Re-ran full multi-module `mvn -B verify` on the copied latest `feat/telegram-notifications` workspace inside `omnipay-jenkins` -> **73/73 tests passed (`auth`: 22, `transaction`: 40, `notification`: 11)** with all JaCoCo 80% line-coverage gates satisfied (`92.97%`, `93.75%`, `86.36%`).
### R7. Spring Boot `3.5.16` & Alpine `apk upgrade` CVE Remediation (`pom.xml` & `services/*/Dockerfile`)
- **Problem:** Jenkins Build #14 proved BuildKit works (`auth-service:build-14` built in `0.6s`) and downloaded `trivy-java-db:1`, then Stage 7 (`scan-trivy.sh`) blocked the pipeline on **19 HIGH OS CVEs** (`Alpine 3.24.4` `busybox`, `openssl`, `sqlite-libs`) and **47 CRITICAL/HIGH Java JAR CVEs** (`Spring Boot 3.4.1`, `tomcat-embed-core 10.1.34`, `jackson 2.18.2`, `postgresql 42.7.4`), plus **3 CRITICAL / 75 HIGH** Alpine OS CVEs in `frontend-service:local` (`Alpine 3.21.3`).
- **Changes:**
  - `omnipay-app/pom.xml`: Upgraded `spring-boot-starter-parent` from `3.4.1` to compatible **`3.5.16`**, and pinned patched `<tomcat.version>10.1.63</tomcat.version>`, `<jackson-bom.version>2.21.10</jackson-bom.version>`, and `<postgresql.version>42.7.15</postgresql.version>` (`Spring Boot 4.0.11` was evaluated separately and rejected because it breaks `AutoConfigureMockMvc` test packages and switches to Jackson 3 `tools.jackson`).
  - `services/{auth,transaction,notification}/Dockerfile` (`eclipse-temurin:21-jre-alpine`, `Alpine 3.24.4`) & `services/frontend/Dockerfile` (`nginxinc/nginx-unprivileged:alpine3.23`, non-EOL `Alpine 3.23.5`): Added resilient `apk upgrade --no-cache` with retry (`|| sleep 2 ... || sleep 4 ...`) while preserving non-root runtime users (`10001` / `101`).
  - `scripts/soutenance.ps1`: Added `DOCKER_BUILDKIT=1` / `COMPOSE_DOCKER_CLI_BUILD=1`, smart fast-boot (`--no-build` when all 4 `:local` images already exist, overrideable via `-Rebuild`), and dynamic host port probing in `-Action status`.
  - `ci/Jenkinsfile` Stage 6: Fixed `-Dodc.outputDirectory=build/reports/dependency-check`, added `-DnvdValidForHours=24` against NVD 429 rate-limits, and broadened artifact archival to `build/reports/dependency-check/**,**/target/dependency-check-report.*`.
- **Verification Evidence:**
  - `hadolint/hadolint:latest` passed `4/4` updated Dockerfiles (`EXIT=0`).
  - Full `mvn -B verify` on `Spring Boot 3.5.16`: **73/73 passed** (`auth`: 22 / `92.97%`, `transaction`: 40 / `93.75%`, `notification`: 11 / `86.36%`).
  - Patched `auth-service` Trivy scan (`OS + Java DB`): **OS `0 CRITICAL, 0 HIGH` (`19 -> 0`)**, Java CVEs reduced **`47 -> 2 CRITICAL`** (`CVE-2026-47884` `XsltView`, `CVE-2026-47890` SSE view rendering on `spring-webmvc 6.2.19`).
  - Patched `frontend-service` Trivy scan (`OS`): **`0 CRITICAL, 0 HIGH` (`3 CRIT / 75 HIGH -> 0`)**.
- **Status:** **TESTED** (awaiting user Git push authorization to reach Jenkins remote checkout `release/s4-consolidation`).
