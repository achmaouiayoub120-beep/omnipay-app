# 05 — Application Test Report (Frontend, Backend, DB & E2E)

> *Rapport daté — version alors en place ; version actuelle : Spring Boot 4.0.11 / Java 21, soutenance le 31 décembre 2026.*



**Audit Date:** 2026-12-22  
**Execution Scope:** All counts below are from real test runs after our final code edits (`NotificationControllerTest.java` & `services/frontend/src/test/setup.ts`).

---

## 1. Reconciliation of Documented Test Counts (`70` / `71` / `73`) vs Current Execution (`158` Total)

During Phase 8, previously documented figures (`70`, `71`, `73`) were checked against the repository and live test execution:

| Source Document / Environment | Documented Figure | Real Explanation & Verified Status |
|---|---|---|
| `omnipay-app/README.md` (lines 12, 97, 132, 140) | `70 / 70 Vitest` | Historical Sprint 4 snapshot before subsequent UI & Luxury Auth / Cartes 3D / Admin 11-page test expansion. |
| `omnipay-app/README.md` (line 118) | `71 / 71 Vitest` | Intermediate Sprint 4 frontend table count not bumped simultaneously with line 12/97/132/140. |
| Latest local branch (`feat/telegram-notifications`) Maven `verify` | **`73` Backend JUnit** | **Exact active backend JUnit count today:** `22` (`auth-service`) + `40` (`transaction-service`) + `11` (`notification-service`) = **`73`** (`release/s4-consolidation` on Jenkins held `62` tests prior to Telegram/Registration additions). |
| Latest local branch Frontend `vitest run` | **`85` Frontend Vitest** | **Exact active frontend Vitest count today** across **`20` test files** (`0` failures, `0` skipped after `setup.ts` polyfill). |
| **Combined Verified Total (2026-12-22)** | — | **`73` Backend JUnit + `85` Frontend Vitest = `158` automated tests (`100%` passing)** |

---

## 2. Backend Microservices Unit & Integration Tests (`mvn -B verify`)

Executed inside `omnipay-jenkins` on the latest `feat/telegram-notifications` Java workspace (Java 21, Spring Boot 3.4.1, H2 test profile, Flyway enabled, JaCoCo `0.8.12` threshold `>= 80%`):

| Microservice | Test Classes & Counts | Passed | Failed | Covered Lines / Total | JaCoCo Line Coverage |
|---|---|---:|---:|---:|---:|
| **`auth-service`** | `AuthControllerTest` (`11`), `JwtTokenTest` (`8`), `AuthRegistrationTest` (`2`), `RealServerStatusTest` (`1`) | **22** | `0` | `172 / 185` | **92.97%** (Gate >= 80% met) |
| **`transaction-service`** | `TransactionControllerTest` (`17`), `SecurityTest` (`10`), `IdempotencyTest` (`9`), `NotificationClientTest` (`3`), `RealServerStatusTest` (`1`) | **40** | `0` | `225 / 240` | **93.75%** (Gate >= 80% met) |
| **`notification-service`** | `NotificationControllerTest` (`6`), `TelegramNotificationServiceTest` (`3`), `ScaChallengeServiceTest` (`2`) | **11** | `0` | `133 / 154` | **86.36%** (Gate >= 80% met) |
| **Total Backend** | **12 active test suites** (+ 2 base integration classes) | **73** | **`0`** | **`530 / 579`** | **91.54% combined** |

*(Note: Jenkins `release/s4-consolidation` workspace at commit `acd76fb` executed `62/62` tests with `97.83%`, `95.40%`, and `85.71%` JaCoCo line coverage respectively prior to `AuthRegistrationTest`, `NotificationClientTest`, `ScaChallengeServiceTest`, and `TelegramNotificationServiceTest`.)*

---

## 3. Frontend TypeScript, Production Build & Vitest (`20` Files / `85` Tests)

Executed inside `omnipay-app/services/frontend`:
- **`tsc --noEmit`**: exited **`0`** (zero TypeScript compilation errors).
- **`vite build`**: exited **`0`** in `26.51s` (`5519` modules transformed -> `dist/assets/index-DAyA66lj.js`, `dist/assets/index-CaC7YjEz.css` — identical hashes already served by running `omnipay-frontend` container).
- **`vitest run --reporter=verbose`**: **`20` passed (20 files), `85` passed (85 tests)** (`0` failed, `0` skipped, duration `94.02s`).

Tested Suites Covered:
- `src/features/auth/auth.test.ts`, `src/features/auth/LoginForm.test.tsx` (Luxury Login, 3-Step Registration, Password Meter, 6-Digit MFA paste, FR/EN i18n, zero cardholder leaks)
- `src/features/cards/cards.test.ts`
- `src/features/jury/jury.test.ts`
- `src/features/security/security.test.ts` (RBAC enforcement predicates: `ROLE_AUDITOR` transfer/card restrictions, Control Tower role checks)
- `src/features/transactions/transactions.test.ts`
- `src/features/transfers/transfers.test.ts`, `transfers.toasts.test.ts`, `components/StepMfa.test.tsx` (Idempotency key lifecycle, HTTP 422 toast formatting, Telegram SCA challenge & resilient fallback)
- `src/pages/PagesShell.test.tsx`, `src/pages/admin/AdminPortal.test.tsx`
- `src/shared/layout/Header.test.tsx`
- `src/shared/lib/{iban,money,uuid}.test.ts`
- `src/shared/tokens/tokens.test.ts`
- `src/shared/ui/{accessibility.test.tsx,ErrorBoundary.test.tsx,button/Button.test.tsx,toast/Toaster.test.tsx}`

---

## 4. Live Stack End-to-End Functional Verification (`http://localhost:8090` via Nginx Proxy)

All checks executed directly against the running Docker Compose containers (`omnipay-postgres`, `omnipay-auth`, `omnipay-transaction`, `omnipay-notification`, `omnipay-frontend`) wired to real PostgreSQL `16.16`:

| Flow Tested | Request / Condition | Observed Response / DB State | Result |
|---|---|---|---|
| **Invalid Login Rejection** | `POST /api/auth/login` with wrong password | HTTP `401` | **PASS** |
| **Demo Profile Logins & JWT Claims** | `alice` (`alice-demo-pass`), `bob` (`bob-demo-pass`), `auditor` (`password`), `admin` (`password`) | HTTP `200`, HS256 JWT with exact roles (`ROLE_USER`, `ROLE_AUDITOR`, `ROLE_ADMIN,ROLE_USER`) | **PASS** |
| **Token Validation Endpoint** | `GET /api/auth/validate` with `alice` Bearer JWT | `valid=True`, `subject=alice`, `issuer=omnipay-security-authority` | **PASS** |
| **RBAC Enforcement (`ROLE_AUDITOR`)** | `GET /api/transactions` vs `POST /api/transactions` with `auditor` JWT | `GET` -> HTTP `200`; `POST` -> HTTP `403 Forbidden` | **PASS** |
| **PostgreSQL Transfer + Idempotency** | `alice` -> `ACC-BOB-002` `$1.00`, replayed with same `X-Idempotency-Key`, then `bob` restore `$1.00` | Transfer 1: `SUCCESS`; Replay: `IDEMPOTENT_REPLAY` (`sameId=True`); Restore: `SUCCESS`; PostgreSQL rows persisted (`ACC-ALICE-001=1000.00`, `ACC-BOB-002=500.00`, `tx_rows=2`, `idemp_rows=2`) | **PASS** |
| **Overdraft Guardrail** | Transfer exceeding available balance (`$99,999`) | HTTP `422 Unprocessable Entity` | **PASS** |
| **Notification Health & Telegram Readiness** | `GET :8083/api/notifications/health` | HTTP `200`, `telegramConfigured: true` | **PASS** |
| **Actuator & Prometheus Metrics** | `GET /actuator/prometheus` on `:8091`, `:8082`, `:8083` | HTTP `200` with live `http_server_requests_seconds_count` series | **PASS** |
| **Load Testing (`k6` Smoke)** | `tests/load/k6-transactions-load.js` (`K6_PROFILE=smoke`, `1` VU, `10s`, live PostgreSQL stack) | `checks`: **`100.00%` (`87/87`)**, `http_req_failed`: **`0.00%` (`0/53`)**, `transfer p(95)`: **`82.01ms`** (< `250ms` threshold). Full `150` VU stress ramp remains ready for dedicated load test execution. | **PASS (Smoke Executed)** |
