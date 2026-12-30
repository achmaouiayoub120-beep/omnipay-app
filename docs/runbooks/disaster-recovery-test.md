# 🚨 Protocole de Test de Reproductibilité & Disaster Recovery ("Zero to Hero")
## Projet : OmniPay Zero-Trust (EST-SB)
### Version : 1.0.0 — Semaine 4 (S4)
**Auteurs :** Ayoub Achmaoui (P1 — Lead DevSecOps) & P3 (Lead Infrastructure)  
**Date d'exécution :** `<à renseigner>`  
**Statut :** **À valider** : les résultats ci-dessous sont des emplacements `<à renseigner>` tant que le test n'a pas été exécuté et chronométré sur le cluster. Aucune valeur n'est à citer en soutenance avant cela.  

---

## 🎯 1. Contexte & Objectifs

Dans le cadre d'une infrastructure bancaire critique régie par la directive européenne **DORA (Digital Operational Resilience Act)** et la norme **ISO/IEC 27001**, la résilience opérationnelle ne peut reposer sur des hypothèses théoriques.

L'objectif de ce protocole est d'éprouver la **reproductibilité totale** de la plateforme OmniPay Zero-Trust en simulant un **sinistre majeur (perte totale du cluster Kubernetes K3s)**, et de mesurer avec précision les deux indicateurs de continuité d'activité :

1. **RTO (Recovery Time Objective) :** Temps total nécessaire pour reconstruire l'intégralité du socle (infrastructure, sécurité, plateforme, microservices) à partir des dépôts Git.  
   - **Seuil d'acceptation DORA :** < 30 minutes  
   - **Objectif interne OmniPay :** < 15 minutes  
   - **Résultat mesuré :** `<à renseigner>` (valeur relevée par chronométrage réel, voir section 3 ; brique Terraform seule : `./infra/scripts/measure-terraform-rto.sh --yes`)
2. **RPO (Recovery Point Objective) :** Volume de perte de configuration acceptable.  
   - **Objectif :** **0 seconde** (Toutes les configurations, politiques de sécurité et définitions de déploiements sont immuables et tracées dans `omnipay-app` et `omnipay-gitops`).

---

## 🔬 2. Architecture du Test de Reproductibilité

Le test valide l'enchaînement de 4 couches indépendantes et reproductibles :

```
+---------------------------------------------------------------------------------------+
|                       FLUX DE RECONSTRUCTION "ZERO TO HERO"                           |
+---------------------------------------------------------------------------------------+
|  [ ÉTAPE 1 : IaaC Terraform ]                                                        |
|  - Namespaces (omnipay-dev, recette, prod, vault, harbor, monitoring, argocd)         |
|  - NetworkPolicies Deny-All & Micro-segmentation stricte                              |
|  - Ingress NGINX & Certificats TLS                                                    |
+---------------------------------------------------------------------------------------+
                                           |
                                           v
+---------------------------------------------------------------------------------------+
|  [ ÉTAPE 2 : Socle Plateforme & Sécurité ]                                            |
|  - HashiCorp Vault (NodePort 30006) & External Secrets Operator                       |
|  - Falco eBPF (Surveillance noyau Linux)                                              |
|  - Kyverno Admission Controller (Vérification des signatures Cosign)                 |
|  - Stack Observabilité (Prometheus, Grafana, Loki, Tempo)                             |
+---------------------------------------------------------------------------------------+
                                           |
                                           v
+---------------------------------------------------------------------------------------+
|  [ ÉTAPE 3 : Déploiement GitOps ArgoCD ]                                             |
|  - ApplicationSet ArgoCD synchronisant les 3 environnements                           |
|  - Microservices Spring Boot (Auth, Transaction, Notification, Frontend Web)          |
|  - Base PostgreSQL avec migration Flyway automatisée                                 |
+---------------------------------------------------------------------------------------+
                                           |
                                           v
+---------------------------------------------------------------------------------------+
|  [ ÉTAPE 4 : Qualification Automatique ]                                              |
|  - Smoke-tests HTTP (/actuator/health et /actuator/prometheus)                        |
|  - Test d'authentification JWT et virement bancaire de contrôle                       |
+---------------------------------------------------------------------------------------+
```

---

## ⏱️ 3. Déroulement Chronométré du Test Réel

> Toutes les durées et tous les comptes ci-dessous sont à **relever pendant l'exécution réelle** et à reporter à la place des `<à renseigner>`. Chronométrer avec un horodatage de terminal, pas de mémoire.

### Phase A : Audit Pré-Destruction (T = 00:00)
- Enregistrement de l'état nominal :
  - `<N>` pods opérationnels dans `omnipay-dev`, `recette` et `prod` (`kubectl get pods -A`).
  - ApplicationSet ArgoCD à l'état `Synced & Healthy`.
  - Secrets Vault chiffrés actifs.
  - Commit Git de référence : `<hash>` (`git rev-parse --short HEAD`).

### Phase B : Déclenchement du Sinistre / Destruction Totale (T = `<à renseigner>`)
Exécution de la commande de destruction sur le cluster :
```bash
# Destruction de l'infrastructure déclarée
cd infra/terraform/envs/dev
terraform destroy -auto-approve

# Purge des namespaces applicatifs et plateforme
kubectl delete namespace omnipay-dev omnipay-recette omnipay-prod --wait=true
```
- **Constat à T+`<à renseigner>` :** vérifier qu'il ne reste plus aucun conteneur applicatif et noter le comportement observé des endpoints HTTP `https://api.omnipay.local` et `https://app.omnipay.local`.

### Phase C : Reconstruction Automatisée 1-Clic (T = `<à renseigner>`)
Lancement du script d'orchestration global :
```bash
# Version Linux / CI
./scripts/bootstrap-all.sh

# Ou version Windows PowerShell
.\scripts\bootstrap-all.ps1
```
Jalons à chronométrer (relever l'heure à la fin de chaque étape) :

| Jalon | Durée cumulée |
|---|---|
| Terraform réapplique les modules (Namespaces, NetworkPolicies, Ingress TLS) | `<à renseigner>` |
| Briques de sécurité redéployées et initialisées (Vault, ESO, Falco, Kyverno) | `<à renseigner>` |
| ArgoCD resynchronise les manifests depuis `omnipay-gitops` | `<à renseigner>` |
| PostgreSQL démarre, Flyway applique les migrations | `<à renseigner>` |
| Pods applicatifs `Running (Ready 1/1)` : **fin du RTO** | `<à renseigner>` |

### Phase D : Validation des Smoke-Tests (T = `<à renseigner>`)
Exécution de `ci/scripts/smoke-tests.sh` : coller ici la **sortie réelle** (santé des 3 services, métriques Prometheus, authentification JWT) à la place de ce texte.

```
<sortie réelle de smoke-tests.sh>
```

---

## 📊 4. Synthèse des Résultats & Métriques de Continuité

| Métrique | Seuil Réglementaire DORA | Cible Projet OmniPay | Résultat Constaté | Statut |
|:---|:---:|:---:|:---:|:---:|
| **RTO (Temps de Reprise)** | < 30 min | < 15 min | `<à renseigner>` | ⏳ à mesurer |
| **RPO (Perte de Configuration)** | 0 | 0 | 0 par conception (tout est dans Git) ; à confirmer par comparaison avant/après | ⏳ à confirmer |
| **RPO (données de Vault)** | — | — | non nul : aucune sauvegarde automatique du volume de Vault (voir `docs/security/zero-trust-compliance-matrix.md`) | 🟡 limite connue |
| **Intégrité Sécurité** | 100% politiques actives | Deny-All actif | `<à renseigner>` (`kubectl get netpol -A`) | ⏳ à mesurer |
| **Secrets en Clair dans Git** | 0 toléré | 0 toléré | `<à renseigner>` (résultat Gitleaks) | ⏳ à mesurer |
| **Taux de Succès Smoke-Tests** | 100% | 100% | `<à renseigner>` | ⏳ à mesurer |

---

## 🚒 5. Procédure d'Urgence en Cas de Sinistre Réel (Runbook d'Exploitation)

En cas de défaillance majeure en production, l'ingénieur d'astreinte SRE / DevOps doit exécuter les 5 étapes suivantes :

1. **Vérifier l'accès au dépôt GitOps :**
   ```bash
   git clone https://github.com/achmaouiayoub120-beep/omnipay-gitops.git
   ```
2. **Initialiser l'infrastructure de base via Terraform :**
   ```bash
   cd omnipay-app/infra/terraform/envs/prod
   terraform init -upgrade && terraform apply -auto-approve
   ```
3. **Restaurer et desceller HashiCorp Vault :**
   ```bash
   ./omnipay-app/infra/vault/install-vault.sh
   ./omnipay-app/infra/vault/init-vault.sh        # idempotent : initialise ou déverrouille (2 parts sur 3)
   ./omnipay-app/infra/vault/apply-vault-network-policy.sh
   # Si le volume de Vault a été perdu, init-vault.sh recrée un Vault VIDE (nouvelles valeurs aléatoires) :
   # les parts Shamir d'un ancien Vault ne le déverrouillent pas. Conserver les parts hors cluster.
   ```
4. **Forcer la synchronisation ArgoCD :**
   ```bash
   argocd app sync omnipay-prod --force --prune
   ```
5. **Exécuter les smoke-tests de recette finale :**
   ```bash
   ./omnipay-app/ci/scripts/smoke-tests.sh --target prod
   ```

---

*Protocole à approuver par P1 (Lead DevSecOps) et P3 (Lead Infra) une fois le test exécuté et les résultats renseignés — EST-SB 2026.*
