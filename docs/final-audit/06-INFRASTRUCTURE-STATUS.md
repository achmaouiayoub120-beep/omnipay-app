# 06 — Infrastructure, GitOps & Observability Status

**Audit Date:** 2026-12-22  
**Distinction:** Local Docker runtime is **OPERATIONAL**; Kubernetes/K3s/GitOps/Observability platform manifests are **IMPLEMENTED & STATICALLY VALIDATED**, awaiting a live K3s cluster.

---

## 1. Live Local Runtime Containers (`docker ps`)

| Container | Mapped Port(s) | Status on 2026-12-22 | Verification |
|---|---|---|---|
| `omnipay-postgres` | `5432/tcp` | `Up (healthy)` | PostgreSQL `16.16`, Flyway schemas `auth` (v1..v3, 5 users) & `transactions` (v1..v4, 4 accounts) active |
| `omnipay-auth` | `8091 -> 8081/tcp` | `Up (healthy)` | `/actuator/health` -> PostgreSQL UP, `/actuator/prometheus` HTTP 200 |
| `omnipay-transaction` | `8082/tcp` | `Up (healthy)` | `/actuator/health` -> PostgreSQL UP, `/actuator/prometheus` HTTP 200 |
| `omnipay-notification` | `8083/tcp` | `Up (healthy)` | `/api/notifications/health` -> UP (`telegramConfigured: true`), `/actuator/prometheus` HTTP 200 |
| `omnipay-frontend` | `8090 -> 8080/tcp` | `Up (healthy)` | Nginx `1.27.5` unprivileged, `read_only: true`, `cap_drop: ALL`, CSP/X-Frame headers active |
| `omnipay-jenkins` | `8088 -> 8080`, `50000` | `Up` | Jenkins LTS JDK 21, BuildKit `v0.34.2`, `buildx v0.39.1`, `jq 1.7`, `syft v1.58.0`, `cosign v3.1.7`, `.env` injected |

---

## 2. Kubernetes, Helm, Kustomize, Terraform & Kyverno Validation

| Subsystem | Verification Method Run | Result | Notes & Gaps Found |
|---|---|---|---|
| **Helm Chart (`omnipay-app/helm/omnipay`)** | `alpine/helm:latest lint /charts/omnipay` & `helm template` | **PASSED (`0` failed; `1` Chart icon info)** | Renders `1 ConfigMap`, `4 Services`, `4 Deployments` (`auth`, `transaction`, `notification`, `frontend`). **Tag drift:** `values.yaml` still specifies tag `"0.1.0"`. |
| **Kustomize Overlays (`omnipay-gitops/envs/{dev,recette,prod}`)** | `kubectl kustomize envs\dev`, `recette`, `prod` | **PASSED (`exit 0` on all 3)** | `dev` uses `newTag: latest`; `recette` and `prod` use `"1.0.0"`. Notice `omnipay-gitops/envs/*` covers the 3 backend microservices (no frontend overlay manifest in `omnipay-gitops` yet). |
| **Argo Rollouts Canary (`transaction-service-rollout.yaml`)** | Static manifest review | **IMPLEMENTED** | Steps `10% -> 33% -> 66% -> 100%` wired to `AnalysisTemplate` `prometheus-error-rate` (`interval: 15s`, `count: 3`, `failureLimit: 1`, `result[0] < 0.5`). Not executed live (no K3s cluster). |
| **ArgoCD ApplicationSet (`applicationset-omnipay.yaml`)** | Static manifest review | **IMPLEMENTED** | Multi-env (`dev`, `recette` autoSync `prune: true, selfHeal: true`; `prod` manual gate) tracking `omnipay-gitops` `main`. Not executed live. |
| **Kyverno Policies (`omnipay-gitops/platform/kyverno/policies/`)** | Static policy review & key alignment check | **IMPLEMENTED** | Verified `verify-omnipay-image-signature` embeds the matching ECDSA P-256 `cosign.pub` key (`harbor.omnipay.local:30002/omnipay/*`), alongside `require-non-root`, `disallow-host-path-and-privileged`, `require-ro-rootfs-and-drop-all`, and label mutation. Not tested live (no K3s admission webhook). |
| **IaC & Terraform Compliance (`infra/scripts/audit-iac.ps1`)** | Executed directly in PowerShell | **PASSED (`6/6` OmniPay checks `CONFORME`)** | Confirmed `pss_level = "restricted"` on `dev`/`recette`/`prod`, `default-deny-all` Ingress+Egress, zero `privileged`/`runAsUser: 0`/`hostNetwork`, zero leaked `.tfstate`/`.key`/kubeconfig files. Checkov CLI not installed on host. Notice `infra/terraform/envs/*/main.tf` uses Kubernetes backend (`kube-system` state secret). |

---

## 3. Observability, Security Runtime & SRE Readiness

| Component | Configuration Inspected | Status |
|---|---|---|
| **ServiceMonitor & Prometheus** | `omnipay-gitops/platform/monitoring/servicemonitor-omnipay.yaml` scrapes `/actuator/prometheus` every `15s`; `values-prometheus.yaml` configures `7d` retention, NodePort `30900`. | **IMPLEMENTED** (Live `/actuator/prometheus` endpoints verified HTTP `200` on Docker stack) |
| **Grafana Dashboards & Datasources** | Sidecar dashboards (`dora-metrics`, `jvm-actuator`, `omnipay-slo`) + Loki (`http://loki:3100`) & Tempo (`tempo.monitoring.svc.cluster.local:3100` with traceToLogsV2). | **IMPLEMENTED** |
| **Alertmanager SRE Routing** | `values-prometheus.yaml` lines 107–188: multi-burn-rate tree (`critical`: 10s wait / 30m repeat, `warning`: 30s wait / 2h repeat, inhibit rule). Webhook URLs use placeholder `http://WEBHOOK_URL_PLACEHOLDER/alertmanager` ready for environment secret injection. | **IMPLEMENTED** |
| **Falco Banking eBPF Rules** | `omnipay-app/infra/falco/falco-banking-rules.yaml`: 3 rules (`Shell interactif`, `Lecture de fichier sensible`, `Outil réseau`) targeting `omnipay-*` namespaces (PCI-DSS 10.2 / 3.5). | **IMPLEMENTED** |
| **Live K3s / Harbor / SonarQube / Vault Cluster** | Not running on localhost during this workstation audit (`kubectl cluster-info` hits Jenkins `:8080` host mapping; remote cluster offline). | **BLOCKED (Requires K3s VM/Node)** |
