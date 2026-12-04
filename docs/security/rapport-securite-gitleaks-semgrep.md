# 🛡️ Rapport d'Audit de Sécurité — Gitleaks, Semgrep & Hadolint
## Plateforme OmniPay Zero-Trust (`omnipay-app` & `omnipay-gitops`)

---

### 1. Détection de Secrets — **Gitleaks** (`zricethezav/gitleaks:latest`)

| Dépôt analysé | Commits scannés | Volume scanné | Fuites détectées | Statut |
| :--- | :---: | :---: | :---: | :---: |
| **`omnipay-app`** | 71 commits | 3.07 Mo | **0 fuite (`no leaks found`)** | ✅ **CLEAN** |
| **`omnipay-gitops`** | 14 commits | 611.64 Ko | **0 fuite (`no leaks found`)** | ✅ **CLEAN** |
| **Audit local (`audit-secrets.ps1`)** | Arbre courant | Tous fichiers | **0 secret non autorisé** | ✅ **CLEAN** |

#### Emplacement de Gitleaks dans le dépôt :
- Règles & allowlist : [`.gitleaks.toml`](../../.gitleaks.toml)
- Scripts Shift-Left : [`ci/scripts/audit-secrets.sh`](../../ci/scripts/audit-secrets.sh) et [`ci/scripts/audit-secrets.ps1`](../../ci/scripts/audit-secrets.ps1)
- Pipeline Jenkins : [`ci/Jenkinsfile`](../../ci/Jenkinsfile) (`Stage 2 : Secret Scan (Gitleaks)`)
- Documentation : [`docs/security/gitleaks.md`](./gitleaks.md)

---

### 2. Analyse Statique SAST — **Semgrep v1.188.0**

#### A. Dépôt Applicatif (`omnipay-app`)
- **Périmètre** : 289 fichiers suivis par Git, **572 règles exécutées** (`p/default` + `p/security-audit`), 100 % des lignes parsées.
- **Résultat** : **0 vulnérabilité applicative réelle** (SQLi, XSS, injection de commande, désérialisation, RCE, path traversal : **0**).
- **7 détections signalées (toutes analysées)** :
  1. `desktop/win64/OmniPayApp.cs:259` (`csharp.lang.security.ssrf.web-request.ssrf` — 1 finding) : **Faux positif**. La méthode privée `IsHttpHealthy(string url)` n'est appelée qu'avec deux constantes codées en dur (`http://localhost:8090/health` et `http://localhost:8080/health`), sans aucune entrée utilisateur.
  2. `services/auth/src/main/resources/db/migration/V1__create_users_table.sql` (L13–L15) & `V2__add_roles_and_demo_accounts.sql` (L7, L11–L12) (`detected-bcrypt-hash` — 6 findings) : **Comportement attendu (comptes de démonstration)**. Il s'agit exclusivement des empreintes BCrypt (`$2y$10$...`) des comptes de soutenance (`admin`, `alice`, `bob`, `user`, `auditor`), aucun mot de passe en clair.

#### B. Dépôt GitOps (`omnipay-gitops`)
- **Périmètre** : 101 fichiers suivis par Git, **89 règles exécutées** (`p/default` + `p/kubernetes`).
- **Production (`envs/prod/*`)** : **0 finding** (durcissement `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: [ALL]` complet).
- **16 détections signalées (Warning / Info)** :
  1. `envs/dev/*.yaml` (6 WARNING) & `envs/recette/*.yaml` (6 WARNING) : Absence de champs explicites `allowPrivilegeEscalation: false` et `readOnlyRootFilesystem: true` dans les manifests `dev` et `recette` (alors que `prod` est intégralement durci).
  2. `platform/kyverno/policies/*.yaml` (4 INFO) : Faux positifs — Semgrep a scanné les motifs d'interdiction déclarés à l'intérieur des politiques Kyverno elles-mêmes.

---

### 3. Linting des Conteneurs — **Hadolint**

Tous les Dockerfiles passent le seuil bloquant (`--failure-threshold error`, code de retour `0`) :
- `services/frontend/Dockerfile` : **0 erreur, 0 avertissement**.
- `services/auth/Dockerfile`, `services/transaction/Dockerfile`, `services/notification/Dockerfile` : Exit code `0`.
- `ci/Dockerfile.jenkins` : Exit code `0`.

---

### 4. Publication Release v1.0.0 — Installateur Desktop Windows 11 x64

- **Installateur officiel (`1.83 Mo`, PE32+ x64)** : [`OmniPay-Zero-Trust-Setup-Win11-x64.exe`](https://github.com/achmaouiayoub120-beep/omnipay-app/releases/download/v1.0.0/OmniPay-Zero-Trust-Setup-Win11-x64.exe)
- **SHA-256** : `2509cc72ece49711c141ca91bdf54b357d8704c684ae85a754576592e91428e5`
