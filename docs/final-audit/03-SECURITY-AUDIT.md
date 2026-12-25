# 03 — DevSecOps Security Audit (Phase 4 & Phase 5 Evidence)

> *Rapport daté — version alors en place ; version actuelle : Spring Boot 4.0.11 / Java 21, soutenance le 31 décembre 2026.*



**Audit Date:** 2026-12-22  
**Policy:** Zero vulnerability suppression, zero `|| true` masking, no exposed secrets. All counts below reflect real scanner execution on this date.

---

## 1. Shift-Left Secret Detection — Gitleaks

- **Tool:** `zricethezav/gitleaks:latest`
- **Scan Scope & Size:** `omnipay-app` (`2.44 MB` scanned across repository history/files)
- **Result:**
  - **Tracked repository files & Git history:** **0 leaks** (`clean`).
  - **Untracked local workspace `.env`:** `2` findings flagged strictly inside `.env` (already excluded by `.gitignore` line 65; not tracked by Git).
- **Compliance Action:** `.env` remains local-only and must never be committed or printed in logs.

---

## 2. Dockerfile Linting — Hadolint

- **Tool:** `hadolint/hadolint:latest`
- **Executed Check:** Streamed all 5 Dockerfiles through `docker run --rm -i hadolint/hadolint:latest`.

| Dockerfile | Exit Code | Findings | Non-Root User Preserved |
|---|---:|---|---|
| `services/auth/Dockerfile` | `0` | None | Yes (`omniuser`, UID 10001) |
| `services/transaction/Dockerfile` | `0` | None | Yes (`omniuser`, UID 10001) |
| `services/notification/Dockerfile` | `0` | None | Yes (`omniuser`, UID 10001) |
| `services/frontend/Dockerfile` | `0` | None | Yes (`nginxinc/nginx-unprivileged`, UID 101) |
| `ci/Dockerfile.jenkins` | `1` | Warnings (`DL3008` unpinned apt versions on lines 6 & 36, `DL4006` missing `pipefail` shell option before pipe, `SC2046` unquoted subshell at line 6, `DL3066` non-numeric `USER jenkins` at line 45) | Intentional (`USER jenkins` UID 1000 in `jenkins/jenkins:lts-jdk21`) |

- **Status:** **4/4 application microservice & frontend Dockerfiles pass cleanly (`EXIT=0`)**. `ci/Dockerfile.jenkins` has informational/style warnings only.

---

## 3. Container OS Vulnerability Scan — Trivy (`v0.59.1`)

- **Command Executed:** `aquasec/trivy:0.59.1 image --skip-db-update --pkg-types os --scanners vuln --severity CRITICAL,HIGH,MEDIUM,LOW --format json <image>`
- **Vulnerability DB State:** OS DB `v2` (`UpdatedAt: 2026-12-22T07:12:42Z`, `DownloadedAt: 2026-12-22T11:30:28Z`).
- **Network/DB Limitation:** Trivy Java DB (`trivy-java-db:1`) timed out (`>8m`) behind the host proxy; therefore, Java JAR vulnerability inspection was performed using the complete OWASP Dependency-Check NVD report already cached in Jenkins (Section 4).

| Image | Base OS | Total OS CVEs | CRITICAL | HIGH | MEDIUM | LOW | Fixable |
|---|---|---:|---:|---:|---:|---:|---:|
| `omnipay/auth-service:local` (pre-patch) | Alpine `3.24.4` | **54** | `0` | `19` | `22` | `13` | `54` |
| `omnipay/transaction-service:local` (pre-patch) | Alpine `3.24.4` | **54** | `0` | `19` | `22` | `13` | `54` |
| `omnipay/notification-service:local` (pre-patch) | Alpine `3.24.4` | **54** | `0` | `19` | `22` | `13` | `54` |
| `omnipay/frontend-service:local` (pre-patch) | Alpine `3.21.3` | **236** | **`3`** | `75` | `109` | `49` | `236` |
| `omnipay/auth-service` (patched `apk upgrade` + `3.5.16`) | Alpine `3.24.4` | **0 CRIT/HIGH OS** | `0` | `0` | — | — | `0` |
| `omnipay/frontend-service` (patched `alpine3.23` + `apk upgrade`) | Alpine `3.23.5` | **0 CRIT/HIGH OS** | `0` | `0` | — | — | `0` |

### Post-Remediation Verification (Build #14 + Patched `Spring Boot 3.5.16` & `apk upgrade`)

- In Jenkins Build #14 (`release/s4-consolidation` `3.4.1`), Trivy successfully downloaded `trivy-java-db:1` (`2026-12-22T13:02:33Z`) and reported **19 HIGH OS CVEs** + **47 Java JAR CVEs (13 CRITICAL, 34 HIGH)** on `auth-service:build-14`.
- After upgrading `omnipay-app/pom.xml` (`Spring Boot 3.5.16`, `tomcat 10.1.63`, `jackson-bom 2.21.10`, `postgresql 42.7.15`) and adding `apk upgrade --no-cache` to all 4 Dockerfiles:
  - **`frontend-service:patched-test`:** **`0 CRITICAL, 0 HIGH`** OS CVEs (`Total: 0`, clearing `brotli-libs`, `libcrypto3`, `libssl3`, `curl`, `busybox`).
  - **`auth-service:patched-test`:** **`0 CRITICAL, 0 HIGH`** OS CVEs (`Total: 0`), and Java CVEs dropped from **`47 -> 2 CRITICAL`** (`CVE-2026-47884` & `CVE-2026-47890` on `org.springframework:spring-webmvc 6.2.19`). Both residual CVEs require Spring Framework `7.0.9` (`Spring Boot 4.x`, incompatible with Spring Boot 3 package layout) and target `XsltView` / SSE view rendering — neither `XsltView`, `XsltViewResolver`, nor `SseEmitter` exists anywhere in `com.omnipay.*` (verified via codebase search). No `.trivyignore` suppression was added.

---

## 4. SCA Dependency Vulnerabilities — OWASP Dependency-Check

- **Source Artifact Analyzed:** `/var/jenkins_home/workspace/omnipay-app-ci/target/dependency-check-report.json` (`36` dependencies scanned, **`120` CVEs reported** on Spring Boot parent `3.4.1`).
- **Breakdown Across the 7 Key Java Libraries:**

| JAR Dependency | CRITICAL | HIGH | MEDIUM | LOW | Key Reported CRITICAL CVEs |
|---|---:|---:|---:|---:|---|
| `tomcat-embed-core-10.1.34.jar` | **15** | **24** | 9 | 2 | `CVE-2025-24813`, `CVE-2025-31651`, `CVE-2025-55754`, `CVE-2025-66614`, `CVE-2026-29145`, `CVE-2026-41293`, `CVE-2026-43512`, `CVE-2026-43515`, `CVE-2026-53434`, `CVE-2026-55276`, `CVE-2026-59083`, `CVE-2026-59084`, `CVE-2026-65182`, `CVE-2026-65905`, `CVE-2026-68525` |
| `spring-core-6.2.1.jar` | **7** | **11** | 17 | 3 | `CVE-2026-41855`, `CVE-2026-47884`, `CVE-2026-47890`, `CVE-2026-47891`, `CVE-2026-47892`, `CVE-2026-59283`, `CVE-2026-59313` |
| `spring-security-crypto-6.4.2.jar` | **2** | **3** | 7 | 1 | `CVE-2026-22732`, `CVE-2026-59270` |
| `spring-boot-3.4.1.jar` | **1** | **5** | 3 | 0 | `CVE-2026-40974` |
| `jackson-databind-2.18.2.jar` | **0** | **2** | 2 | 0 | — |
| `postgresql-42.7.4.jar` | **0** | **2** | 1 | 0 | — |
| `log4j-api-2.24.3.jar` | **0** | **0** | 3 | 0 | — |
| **Total (7 JARs)** | **25** | **47** | **42** | **6** | **120 total findings** |

- **Remediation Assessment:**
  - Verified Maven Central (`repo1.maven.org`) publishes compatible Spring Boot patch/minor upgrades up to **`3.4.13`** and **`3.5.16`**.
  - Because `omnipay-app/pom.xml` currently pins `<version>3.4.1</version>`, upgrading the parent POM to `3.4.13` (or `3.5.16`) is the proper fix path instead of suppressing CVEs.
  - Because `Stage 6` currently masks `-DfailBuildOnCVSS=8` with `|| true` in `ci/Jenkinsfile`, removing `|| true` without first upgrading `pom.xml` and re-verifying against NVD will cause Stage 6 to fail cleanly as designed (`blocking CVSS >= 8`).

---

## 5. Runtime Security & HTTP Hardening

- **Nginx HTTP Security Headers (`http://localhost:8090`, verified live):**
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - Strict `Content-Security-Policy`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Container Runtime Hardening (`docker-compose.yml`):**
  - `omnipay-frontend` runs with `read_only: true`, `cap_drop: ["ALL"]`, `no-new-privileges:true`, non-root UID 101.
- **RBAC Enforcement (verified live via `POST /api/transactions` and `GET /api/transactions`):**
  - `ROLE_AUDITOR` receives `HTTP 200` on read (`GET /api/transactions`) and `HTTP 403` on write (`POST /api/transactions`).
  - Invalid credentials return `HTTP 401`.
- **Supply Chain Signing & Verification (`syft v1.58.0` + `cosign v3.1.7`):**
  - Generated SPDX-2.3 SBOMs for all 4 local images (`139`, `139`, `131`, `69` packages).
  - Executed real ECDSA keypair generation, `cosign sign-blob`, and `cosign verify-blob` -> **`Verified OK`** on all 4 SBOMs, plus verified tamper rejection (`exit 1: invalid signature`).
  - Note: Full OCI `cosign sign` + `cosign attach sbom` against `harbor.omnipay.local:30002` requires a reachable Harbor registry (`CLUSTER_DEPLOY=true`).
