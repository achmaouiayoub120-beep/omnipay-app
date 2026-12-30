# 07 — Defense Demonstration Guide (Thursday, December 31, 2026)

**Objective:** Provide a reliable, truthful, reproducible 15–20 minute technical demonstration prioritized around **working live systems first**, while showing verified security & static GitOps artifacts cleanly without faking unavailable K3s cluster nodes.

---

## Pre-Flight Check (15 Minutes Before Jury Arrival)

1. Run from workspace root (`omnipay-app`):
   ```powershell
   docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
   ```
   Verify all 6 containers are Up/Healthy:
   - `omnipay-frontend` (`:8090`), `omnipay-auth` (`:8091`), `omnipay-transaction` (`:8082`), `omnipay-notification` (`:8083`), `omnipay-postgres` (`:5432`), `omnipay-jenkins` (`:8088`).
2. Confirm quick API smoke health:
   ```powershell
   curl.exe -s http://localhost:8091/actuator/health
   curl.exe -s http://localhost:8082/actuator/health
   curl.exe -s http://localhost:8083/api/notifications/health
   ```
   Expected: PostgreSQL database health `UP` on auth & transaction; `telegramConfigured: true` on notification.

---

## Live Demonstration Sequence

### Demo 1 — OmniPay Luxury Private Banking Portal, Auth, 3D Cards & RBAC (`http://localhost:8090`)
- **Initial State:** Browser open at `http://localhost:8090`.
- **Actions:**
  1. Show the redesigned login page (`Alice`, `Bob`, `Admin`, `Auditor` quick demo cards) and FR/EN i18n toggle.
  2. Log in as **`alice`** (`alice-demo-pass`), verify MFA/Telegram SCA code (`@OmniPay_ESTC_Bot`), view real PostgreSQL account balance (`ACC-ALICE-001` = `$1,000.00`), navigate **Cartes** (3D interactive carousel), **Virements** (perform a `$1.00` transfer to Bob with `X-Idempotency-Key` and observe real Telegram notification + PostgreSQL balance update), and confirm logout requires explicit modal confirmation.
  3. Log in as **`auditor`** (`password`), demonstrate read access (`GET /api/transactions` succeeds) while write action (`POST /api/transactions`) is rejected (`HTTP 403`), proving Zero-Trust RBAC server-side enforcement.
  4. Switch to **`admin`** (`password`) to display the 11-page Enterprise Admin UI (`Dashboard Admin`, `Utilisateurs`, `Comptes`, `Transactions`, `Cartes`, `Analyses`, `Sécurité`, `Paramètres`, `Support`, `Logs & Audit`).
- **Jury Explanation:** Frontend tokens in memory only (no JWT in `localStorage`); every state-changing banking call enforces server-side HMAC-SHA256 JWT validation, RBAC role check, and PostgreSQL idempotency constraints.
- **Recovery if UI lags:** `docker restart omnipay-frontend` (refreshes Nginx bridge upstream DNS).

### Demo 2 — Live PostgreSQL Persistence & Idempotency Verification
- **Command:**
  ```powershell
  docker exec omnipay-postgres psql -U omnipay_user -d omnipay_db -c "SELECT account_number, balance, currency FROM transactions.accounts ORDER BY account_number;"
  ```
- **Expected Output:** Updated balances matching the live UI transfer from Demo 1 (persistent across container restarts via `pg_data` volume & Flyway migrations).

### Demo 3 — Automated Test Quality (`73` Backend + `85` Frontend = `158` Tests)
- **Commands:**
  ```powershell
  Set-Location omnipay-app\services\frontend; & "C:\Program Files\nodejs\npx.cmd" vitest run
  docker exec omnipay-jenkins sh -c "cd /tmp/local-mvn && mvn -B verify"
  ```
- **Expected Output:**
  - Frontend Vitest: **`20` passed files, `85/85` passed**.
  - Backend Maven: **`73/73` passed** (`22` auth + `40` transaction + `11` notification) with JaCoCo >= 80% gate enforced (`92.97%`, `93.75%`, `86.36%`).

### Demo 4 — DevSecOps Shift-Left & Supply Chain Pipeline (`http://localhost:8088`)
- **Initial State:** Jenkins `omnipay-app-ci` open on `:8088`. Explain Build #13 BuildKit diagnosis (`--mount=type=cache`) and show how BuildKit `v0.34.2`, `syft v1.58.0`, and `cosign v3.1.7` are now operational in `omnipay-jenkins`.
- **Commands (Live Supply Chain Proof Inside Jenkins):**
  ```powershell
  docker run --rm -v "${PWD}\omnipay-app:/repo" zricethezav/gitleaks:latest detect --source=/repo --no-git
  Get-Content -Raw omnipay-app\services\auth\Dockerfile | docker run --rm -i hadolint/hadolint:latest
  docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache/ aquasec/trivy:0.59.1 image --skip-db-update --pkg-types os --scanners vuln --severity CRITICAL,HIGH omnipay/auth-service:local
  docker exec omnipay-jenkins sh -c "syft packages docker:omnipay/auth-service:local -o spdx-json --file /tmp/sbom/demo-auth.spdx.json && cosign verify-blob --key /tmp/cosign-test/cosign.pub --bundle /tmp/cosign-test/auth.sigstore.json --insecure-ignore-tlog /tmp/sbom/auth-service-sbom.spdx.json"
  ```
- **Expected Output:**
  - Gitleaks: `0` leaks in tracked source (only untracked local `.env` flagged if `--no-git` scans it).
  - Hadolint: `EXIT=0`.
  - Trivy OS: `0 CRITICAL` CVEs on `auth-service:local` (`Alpine 3.24.4`).
  - Syft + Cosign: valid SPDX-2.3 SBOM (`139` packages) and cryptographic `Verified OK`.

### Demo 5 — Static GitOps, Kubernetes Admission (Kyverno), Canary Rollout & Observability
- **Commands:**
  ```powershell
  kubectl kustomize omnipay-gitops\envs\prod | Select-String -Pattern "kind:|name:|image:|step|setWeight" | Select-Object -First 25
  docker run --rm -v "${PWD}\omnipay-app\helm:/charts" alpine/helm:latest lint /charts/omnipay
  powershell -NoProfile -ExecutionPolicy Bypass -File omnipay-app\infra\scripts\audit-iac.ps1
  curl.exe -s http://localhost:8082/actuator/prometheus | Select-String "http_server_requests_seconds_count" | Select-Object -First 5
  ```
- **Jury Transparency Note:** State clearly that K3s, Harbor, SonarQube, and ArgoCD live cluster components are provisioned via Infrastructure-as-Code (`infra/terraform`, `omnipay-gitops/platform/*`) for multi-VM K3s deployment and verified statically (`helm lint`, `kubectl kustomize`, `audit-iac.ps1`), whereas the live defense laptop runs the full Compose microservices + Jenkins DevSecOps stack due to single-host resource & network constraints.
