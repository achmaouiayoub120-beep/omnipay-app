<div align="center">

<img src="docs/assets/logo.png" alt="OmniPay Zero-Trust Logo" width="200"/>

# 🏦 OmniPay Zero-Trust
### Plateforme Néobanque Cloud-Native & DevSecOps

[![Release v1.0.0](https://img.shields.io/badge/Release-v1.0.0--Final-gold.svg?style=for-the-badge&logo=github)](https://github.com/achmaouiayoub120-beep/omnipay-app/releases/tag/v1.0.0)
[![Windows 11 x64](https://img.shields.io/badge/Desktop-Windows%2011%20x64%20(.exe)-0078D6?style=for-the-badge&logo=windows11)](https://github.com/achmaouiayoub120-beep/omnipay-app/releases/download/v1.0.0/OmniPay-Zero-Trust-Setup-Win11-x64.exe)
[![Zero-Trust](https://img.shields.io/badge/Architecture-Zero--Trust%20Hardened-blue.svg?style=for-the-badge&logo=shield)](https://github.com/achmaouiayoub120-beep/omnipay-app)
[![CI Pipeline](https://img.shields.io/badge/CI%2FCD-Jenkins%20JCasC%20(11%20Stages)-orange.svg?style=for-the-badge&logo=jenkins)](https://github.com/achmaouiayoub120-beep/omnipay-app)
[![Tests 158](https://img.shields.io/badge/Tests-158%20%2873%20JUnit%20%2B%2085%20Vitest%29-brightgreen.svg?style=for-the-badge&logo=vitest)](https://github.com/achmaouiayoub120-beep/omnipay-app)
[![EST-SB 2026](https://img.shields.io/badge/EST--SB-Bachelor%20Promo%202026-purple.svg?style=for-the-badge)](#)

**Dépôt Applicatif & Pipeline CI/CD DevSecOps (`omnipay-app`)**

*Projet du module DevOps / DevSecOps — Bachelor CSTC, EST-SB, promo 2026 — Équipe de 6 étudiants*

</div>

---

> [!IMPORTANT]
> **Avertissement Académique & Simulation Pédagogique :**  
> Ce projet constitue la réalisation de fin d'études du module **DevOps / DevSecOps** à l'**EST-SB (Bachelor — Promo 2026)**.  
> Il s'agit d'une simulation industrielle rigoureuse d'une néobanque en ligne. Aucune donnée financière réelle, aucun secret de production ni aucune clé privée réelle n'y sont stockés ni manipulés.

---

## 📑 Sommaire
1. [Présentation Globale du Projet](#1-présentation-globale-du-projet)
2. [Architecture Système & Microservices](#2-architecture-système--microservices)
3. [Matrice des Rôles de l'Équipe](#3-matrice-des-rôles-de-léquipe)
4. [Bilan d'Avancement des Sprints (S1 à S4)](#4-bilan-davancement-des-sprints-s1-à-s4)
5. [Portail Bancaire & Comptes de Démonstration](#5-portail-bancaire--comptes-de-démonstration)
6. [Organisation du Dépôt `omnipay-app`](#6-organisation-du-dépôt-omnipay-app)
7. [Démarrage Rapide (Docker Compose & Scripts Soutenance)](#7-démarrage-rapide-docker-compose--scripts-soutenance)
8. [Pipeline DevSecOps 11 Stages & Sécurité Shift-Left](#8-pipeline-devsecops-11-stages--sécurité-shift-left)
9. [Validation des Tests & Qualité de Code](#9-validation-des-tests--qualité-de-code)
10. [Gouvernance Git & Liens Utiles](#10-gouvernance-git--liens-utiles)

---

## 1. Présentation Globale du Projet

**OmniPay Zero-Trust** modélise l'ensemble des services numériques critiques et l'infrastructure d'une néobanque moderne. L'objectif fondamental est de démontrer la maîtrise industrielle du cycle de vie logiciel de bout en bout :

$$\text{Planifier} \longrightarrow \text{Coder} \longrightarrow \text{Construire} \longrightarrow \text{Tester} \longrightarrow \text{Déployer} \longrightarrow \text{Surveiller} \longrightarrow \text{Apprendre}$$

### Les Principes Clés Implémentés :
- **Paradigme Zero-Trust** : Aucune entité (interne ou externe) ne bénéficie d'une confiance implicite. Chaque requête API est authentifiée cryptographiquement, autorisée via RBAC et vérifiée en temps réel.
- **Sécurité Shift-Left** : Les contrôles de sécurité (détection de fuites de secrets, analyse statique SAST, scanning de vulnérabilités CVE, audit des Dockerfiles) interviennent dès les premières étapes du pipeline de build.
- **Intégrité de la Chaîne d'Approvisionnement (SLSA)** : Génération de SBOMs (Software Bill of Materials) et signature cryptographique d'images avec **Cosign**.
- **Résilience SRE & Haute Disponibilité** : Mécanismes d'idempotence sur les transactions financières, déploiements progressifs Canary via **Argo Rollouts** et surveillance continue des métriques SLO/SLI avec **Prometheus** et **Grafana**.

---

## 2. Architecture Système & Microservices

```mermaid
flowchart TD
    subgraph UI [" Interface Utilisateur "]
        Client["🖥️ Portail Web React 18 / TypeScript\nThème Obsidian & Champagne • Toasts temps réel"]
    end

    subgraph FrontLayer [" Périmètre Frontal Nginx "]
        Nginx["🌐 Reverse Proxy Nginx (:8090 / :8080)\nCache Statique & Routage d'APIs"]
        Client --> Nginx
    end

    subgraph Microservices [" Backend Spring Boot 4.0.11 (Java 21 LTS) "]
        Auth["🔐 auth-service (:8091 / :8081)\nJWT HS256 • Sessions • RBAC"]
        Tx["💳 transaction-service (:8082)\nVirements • Idempotence • Soldes"]
        Notif["✉️ notification-service (:8083)\nÉvénements asynchrones • Alertes"]

        Nginx -->|/api/auth| Auth
        Nginx -->|/api/transactions| Tx
        Nginx -->|/api/notifications| Notif

        Tx -->|Validation jeton & rôles| Auth
        Tx -->|Déclenchement notification| Notif
    end

    subgraph Storage [" Persistance & Données "]
        Postgres[("🐘 PostgreSQL 16 (:5432)\nSchémas versionnés par Flyway")]
        Vault["🔑 HashiCorp Vault / External Secrets\nRotation et injection de secrets"]
        Auth --> Postgres
        Tx --> Postgres
        Microservices -.-> Vault
    end
```

### Détail des Composants Applicatifs :
1. **Portail Web Bancaire (`services/frontend`)** :
   - Développé en **React 18 / TypeScript / Vite / Tailwind CSS**.
   - Composants d'ergonomie bancaire : Thème Obsidian & Champagne, Dark/Light mode réactif, Toasts d'alerte immédiats lors des pannes réseau ou des rejets de transaction.
   - Validation qualité front-end : **85 tests Vitest (20 suites)** ; total projet avec le back-end : **158 tests (73 JUnit + 85 Vitest)**.
2. **Microservice Authentification (`services/auth`)** :
   - Émission et validation de jetons JWT signés en HS256 (expiration 1 heure, rôles USER/ADMIN/AUDITOR), avec un secret partagé fourni via l'environnement/Vault ; les JWT asymétriques sont une perspective d'évolution.
   - Gestion des rôles RBAC (`ROLE_USER`, `ROLE_ADMIN`, `ROLE_AUDITOR`).
   - Mots de passe hachés via **BCrypt** (coût 10).
3. **Microservice Transactions (`services/transaction`)** :
   - Exécution des transferts de fonds avec contrôle d'intégrité et verrouillage pessimiste (`SELECT ... FOR UPDATE`, ordre déterministe des comptes).
   - Mécanisme d'idempotence strict (table `idempotency_keys`) pour éviter tout double débit accidentel.
   - Journalisation des écritures comptables (piste d'audit).
4. **Microservice Notifications (`services/notification`)** :
   - Traitement asynchrone des accusés d'opérations et alertes de sécurité par e-mail simulé.

---

## 3. Matrice des Rôles de l'Équipe

Le projet a été mené par une équipe de 6 étudiants en Bachelor de l'EST-SB, chacun assurant la responsabilité d'un pôle d'expertise :

| Rôle | Responsable | Pôle Technique | Missions & Livrables Clés |
| :---: | :--- | :--- | :--- |
| **P1** | **Ayoub Achmaoui** | Lead, CI/CD & Release | • Architecture CI/CD & Jenkins Configuration as Code (`JCasC`)<br>• Shift-Left Security (Gitleaks, Threat Model STRIDE)<br>• Pilotage de la release officielle `v1.0.0` et gouvernance Git |
| **P2** | **Amira Dolf** | Software & Frontend Lead | • Développement des microservices Java 21 / Spring Boot 4.0.11<br>• Portail Web Bancaire React 18 / TypeScript & Nginx<br>• Couverture de tests unitaires (158 tests : 73 JUnit + 85 Vitest) et gestion des pannes UI |
| **P3** | **Aicha El Mahdaoui** | Platform & Infrastructure | • Provisionnement K3s via Terraform & Ansible<br>• Persistance PostgreSQL & migrations Flyway<br>• Gestion centralisée des secrets HashiCorp Vault & NetworkPolicies |
| **P4** | **Widad El Gharzaz** | GitOps & Supply Chain | • Dépôt GitOps déclaratif [`omnipay-gitops`](https://github.com/achmaouiayoub120-beep/omnipay-gitops)<br>• Registre privé durci Harbor, signature Cosign & admission Kyverno<br>• Déploiement progressif Canary avec Argo Rollouts & auto-rollback |
| **P5** | **Moadh Elkamel** | Observabilité & SRE | • Monitoring Prometheus, métriques SLO/SLI & Alertmanager<br>• Tableaux de bord Grafana & traçabilité Tempo/Loki<br>• Détection d'intrusion au runtime Falco eBPF & métriques DORA |
| **P6** | **Abdelhamid Chagdaly** | QA, Sécurité SAST/DAST & Desktop | • Audit automatisé SAST/Secrets (Semgrep, Gitleaks, Hadolint) & tests DAST<br>• Validation QA bout-en-bout (Vitest, JUnit, smoke-tests)<br>• Packaging & vérification de l'application Desktop Windows 11 x64 |

---

## 4. Bilan d'Avancement des Sprints (S1 à S4)

```text
S1 : Socle & CI/CD       S2 : DevSecOps & Build   S3 : GitOps & SRE        S4 : UI, Qualité & v1.0.0
───────────────────      ──────────────────────   ─────────────────        ─────────────────────────
• Git & Conventions      • Pipeline 11 Stages     • Multi-Env GitOps       • Portail React 18 UX
• Jenkins JCasC          • Hadolint / SonarQube   • Vault & External Sec   • 158 Tests (73 JUnit + 85 Vitest)
• Gitleaks Shift-Left    • Trivy / Syft SBOM      • Canary Argo Rollouts   • Tests de charge k6
• Microservices Spring   • Registre Harbor        • Falco eBPF Runtime     • Clôture & Tag v1.0.0
```

- [x] **Sprint 1 (Fondations)** : Mise en place des dépôts, configuration de Jenkins as Code, détection anti-fuite de clés Gitleaks, conteneurisation initiale des microservices.
- [x] **Sprint 2 (Pipeline DevSecOps)** : Implémentation du pipeline à 11 stages avec contrôles de qualité SonarQube, analyse de vulnérabilités Trivy, signature Cosign et persistance PostgreSQL versionnée par Flyway.
- [x] **Sprint 3 (GitOps & Résilience)** : Orchestration ArgoCD sur K3s avec Kustomize (dev, recette, prod), gestion des secrets sous Vault, politique d'admission Kyverno et Canary Rollouts avec rollback automatique.
- [x] **Sprint 4 (Expérience Utilisateur & Clôture)** : Finalisation du portail web React 18, 158 tests au total (73 JUnit + 85 Vitest), tests de charge k6 sous jeton JWT (smoke 1 VU : p95 virements 82 ms ; sous forte charge 150 VU : 0 % d'erreurs mais p95 ≈ 1,5 s, objectif 250 ms non atteint dans ce scénario), fusions des PRs (#30, #28) et publication de la **Release officielle `v1.0.0`**.

---

## 5. Portail Bancaire & Comptes de Démonstration

L'application web est accessible en direct à l'adresse **`http://localhost:8090`** (ou `http://localhost:8080`).

Les comptes de démonstration suivants sont pré-configurés et vérifiés en base de données :

| Compte | Identifiant | Mot de passe | Rôles RBAC | Solde Initial | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Alice Dupont** | `alice` | `alice-demo-pass` | `ROLE_USER` | **1 000,00 $** | Compte bancaire principal, émission de virements, consultation du solde et notifications. |
| **Bob Martin** | `bob` | `bob-demo-pass` | `ROLE_USER` | **500,00 $** | Compte destinataire pour tester les virements inter-comptes. |
| **Administrateur** | `admin` | `password` | `ROLE_ADMIN`, `ROLE_USER` | **50 000,00 $** | Accès aux outils de supervision, statistiques système et console de gestion. |
| **Auditeur** | `auditor` | `password` | `ROLE_AUDITOR` | *Consultation seule* | Consultation intégrale de la piste d'audit sans droit d'écriture. |
| **Utilisateur standard**| `user` | `password` | `ROLE_USER` | **14 250,00 $** | Compte général pour les tests fonctionnels. |

> [!TIP]
> Sur la mire de connexion du Frontend, un clic sur le nom d'un profil pré-remplit instantanément son identifiant et son mot de passe.

---

## 6. Organisation du Dépôt `omnipay-app`

```text
omnipay-app/
├── .github/
│   ├── ISSUE_TEMPLATE/           # Modèles d'issues (features, bugs, sécurité)
│   └── PULL_REQUEST_TEMPLATE.md  # Template strict de revue de code
├── ci/
│   ├── Jenkinsfile               # Pipeline déclaratif principal (11 stages)
│   ├── jenkins-casc.yaml         # Configuration as Code pour Jenkins
│   ├── docker-compose-jenkins.yml# Déploiement local du contrôleur Jenkins
│   └── scripts/                  # Scripts de vérification CI, Hadolint & Trivy
├── docs/
│   ├── architecture/             # Diagrammes C4 et spécifications techniques
│   ├── adr/                      # Architecture Decision Records (répartis entre omnipay-app et omnipay-gitops)
│   ├── security/                 # Threat Model STRIDE & politique Gitleaks
│   └── runbooks/                 # Procédures opérationnelles de dépannage
├── helm/
│   └── omnipay/                  # Charts Helm pour déploiement sur K3s
├── infra/
│   ├── terraform/                # Infrastructure as Code (K3s, Réseau)
│   └── ansible/                  # Rôles d'automatisation et durcissement OS
├── services/
│   ├── auth/                     # Microservice Spring Boot JWT (port 8081/8091)
│   ├── transaction/              # Microservice Spring Boot Virements (port 8082)
│   ├── notification/             # Microservice Spring Boot Notifications (port 8083)
│   └── frontend/                 # Portail React 18 TypeScript & Nginx (port 8080/8090)
├── scripts/
│   ├── soutenance.ps1            # Orchestrateur soutenance tout-en-un (PowerShell)
│   ├── soutenance.sh             # Orchestrateur soutenance tout-en-un (Bash)
│   └── release-v1.sh/.ps1        # Procédure de validation de release v1.0.0
├── tests/
│   ├── load/                     # Banc de tests de charge k6 avec JWT
│   └── security/                 # Scripts d'audit et tests de pénétration
├── docker-compose.yml            # Stack d'exécution locale durcie
├── .gitleaks.toml                # Configuration du scanner Shift-Left
├── CONTRIBUTING.md               # Règles de contribution & Conventional Commits
└── LICENSE                       # Licence académique EST-SB
```

---

## 7. Démarrage Rapide (Docker Compose & Scripts Soutenance)

### Prérequis
- Docker Desktop (ou Docker Engine $\ge 24$) & Docker Compose $\ge 2.20$.
- Git $\ge 2.40$.

### Option 1 : Lancement standard via Docker Compose
```bash
# Lancement de l'ensemble des services en arrière-plan :
docker compose up -d

# Visualisation des conteneurs actifs et de leur santé :
docker compose ps
```

### Option 2 : Orchestrateur Tout-en-un de Soutenance
```powershell
# Sous Windows PowerShell :
.\scripts\soutenance.ps1 -Action install
.\scripts\soutenance.ps1 -OpenBrowser

# Sous Linux / macOS / Bash :
chmod +x ./scripts/soutenance.sh
./scripts/soutenance.sh install
./scripts/soutenance.sh start --open
```

### Option 3 : Application Desktop Windows 11 x64 (Installation 1-Clic sans prérequis)
Téléchargez l'installateur natif 64-bit depuis la **Release v1.0.0** :
- 📦 **Installateur Windows 11 x64** : [OmniPay-Zero-Trust-Setup-Win11-x64.exe](https://github.com/achmaouiayoub120-beep/omnipay-app/releases/download/v1.0.0/OmniPay-Zero-Trust-Setup-Win11-x64.exe)
- 🔒 **Checksum SHA-256** : [OmniPay-Zero-Trust-Setup-Win11-x64.exe.sha256](https://github.com/achmaouiayoub120-beep/omnipay-app/releases/download/v1.0.0/OmniPay-Zero-Trust-Setup-Win11-x64.exe.sha256)

L'installateur configure automatiquement le raccourci Bureau, le Menu Démarrer et la fenêtre Desktop dédiée (connectée à la stack Docker si active, ou en mode autonome intégré sans Docker).

### Option 4 : Activation 1-Clic des Notifications Telegram (Mode Bancaire & CI/CD)
Double-cliquez sur [`Configurer-Telegram.bat`](Configurer-Telegram.bat) (ou lancez `.\scripts\setup-telegram.ps1`) pour renseigner le token du bot Telegram du projet (créé via @BotFather) dans le fichier local `.env` (ignoré par Git) sans exposer aucun secret. Les alertes de virement et de pipeline sont également testables depuis la console **Mode Jury** du portail web.

### Matrice des Ports & Endpoints
| Service | Port Externe | URL d'accès direct |
| :--- | :---: | :--- |
| **Portail Web Bancaire (React 18 / Nginx)** | **8090** | `http://localhost:8090` |
| **Auth Microservice** | **8091** | `http://localhost:8091/api/auth/health` |
| **Transaction Microservice** | **8082** | `http://localhost:8082/api/transactions/health` |
| **Notification Microservice** | **8083** | `http://localhost:8083/api/notifications/health` |
| **Contrôleur Jenkins CI/CD** | **8088** | `http://localhost:8088` |
| **Base de Données PostgreSQL** | **5432** | `localhost:5432` (db: `omnipay_db`) |

---

## 8. Pipeline DevSecOps 11 Stages & Sécurité Shift-Left

Le fichier [`ci/Jenkinsfile`](ci/Jenkinsfile) orchestre un pipeline de livraison sécurisé rigoureux :

```text
 1. Checkout SCM ──────────► Récupération du code et vérification du commit
 2. Secret Scan ───────────► Gitleaks (échec bloquant si fuite détectée)
 3. Dockerfile Lint ───────► Hadolint (standards non-root)
 4. Maven Build & Tests ───► Compilation JDK 21, 73 tests JUnit (Vitest : 85 tests, côté front-end)
 5. SAST SonarQube ────────► Analyse de qualité + Quality Gate (étape 5b)
 6. SCA Dependency-Check ──► Vulnérabilités connues des dépendances
 7. Docker Build & Trivy ──► Images OCI + scan de vulnérabilités
 8. Supply Chain ──────────► SBOM Syft, signature Cosign, publication Harbor
 9. Déploiement Dev ───────► omnipay-dev + smoke tests (si CLUSTER_DEPLOY=true)
10. Recette & DAST ────────► Promotion recette + OWASP ZAP (si CLUSTER_DEPLOY=true)
11. Gate Production ───────► Promotion omnipay-prod, canary Argo Rollouts (si CLUSTER_DEPLOY=true)
```

> **État honnête avant soutenance (25 décembre 2026, soutenance le 31 décembre)** : le build Jenkins #23 vert a été exécuté avec `CLUSTER_DEPLOY=false` — SonarQube/Quality Gate et les étapes 9 à 11 ont été sautés. La pipeline complète avec cluster reste à démontrer en live ; la configuration est versionnée dans Git. Tags d'images de démonstration (`0.1.0` dans Helm, `latest`/`1.0.0` côté GitOps), aucun digest publié vérifié à ce jour : le digest pinning est une perspective assumée.
```

---

## 9. Validation des Tests & Qualité de Code

### Exécution des Tests Frontend (Vitest)
```bash
cd services/frontend
npm install
npm test
```
**Résultat vérifié le 25 décembre 2026 :** 20 suites de tests exécutées, **85/85 tests passés avec succès**, typecheck et build Vite OK. Note : `npm ci` strict échoue sur un conflit de peer-dependency Storybook ; utiliser `npm ci --legacy-peer-deps`.

### Audit des Secrets en Local
```bash
# Sous Windows PowerShell :
powershell -ExecutionPolicy Bypass -File ci/scripts/audit-secrets.ps1 .

# Sous Linux / Bash :
./ci/scripts/audit-secrets.sh .
```

---

## 10. Gouvernance Git & Liens Utiles

- 📦 **Release GitHub Officielle** : [Release v1.0.0 (omnipay-app)](https://github.com/achmaouiayoub120-beep/omnipay-app/releases/tag/v1.0.0)
- 🚀 **Dépôt GitOps Associé** : [achmaouiayoub120-beep/omnipay-gitops](https://github.com/achmaouiayoub120-beep/omnipay-gitops)
- 📋 **Guide de Contribution** : [CONTRIBUTING.md](CONTRIBUTING.md)

---
*OmniPay Zero-Trust — Projet du module DevOps / DevSecOps, Bachelor CSTC, EST-SB, promo 2026 — Licence Académique*
