# Registre des Décisions d'Architecture (ADR) — OmniPay Zero-Trust

Ce registre recense l'ensemble des décisions d'architecture (Architecture Decision Records) prises tout au long du cycle de vie du projet OmniPay Zero-Trust.

Chaque décision est documentée de manière immuable afin de préserver le contexte, les arbitrages, les alternatives étudiées et les impacts en matière de sécurité et de résilience.

---

## Registre complet des décisions du projet

| Numéro | Titre de la décision | Porteur | Statut | Date |
|---|---|---|---|---|
| [**ADR-001**](ADR-001.md) | Choix de la distribution Kubernetes légère K3s pour l'hébergement | P3 | **Accepté** | Semaine 1 |
| [**ADR-002**](https://github.com/achmaouiayoub120-beep/omnipay-gitops/blob/main/docs/adr/ADR-002.md) | Choix du registre d'images privé sécurisé Harbor avec analyse Trivy | P4 | **Accepté** | Semaine 1 |
| [**ADR-003**](ADR-003.md) | Choix du moteur d'intégration continue : Jenkins JCasC & agents dynamiques | P1 | **Accepté** | Semaine 1 |
| [**ADR-004**](https://github.com/achmaouiayoub120-beep/omnipay-gitops/blob/main/docs/adr/ADR-004.md) | Choix du modèle de déploiement continu GitOps avec ArgoCD & ApplicationSet | P4 | **Accepté** | Semaine 1 |
| [**ADR-005**](https://github.com/achmaouiayoub120-beep/omnipay-gitops/blob/main/docs/adr/ADR-005.md) | Sécurisation de la supply chain logicielle : SBOM Syft, Cosign & Kyverno | P4 | **Accepté** | Semaine 2 |
| [**ADR-006**](ADR-006.md) | Gestion des secrets CI/CD, identités machines et intégration HashiCorp Vault | P1 & P3 | **Accepté** | Semaine 2 |
| [**ADR-007**](https://github.com/achmaouiayoub120-beep/omnipay-gitops/blob/main/docs/adr/ADR-007.md) | Stratégie de déploiement progressif Canary avec Argo Rollouts | P4 | **Accepté** | Semaine 2 |
| [**ADR-008**](ADR-008.md) | Stratégie de branches, Conventional Commits et scan préventif Gitleaks | P1 | **Accepté** | Semaine 1 |
| [**ADR-009**](ADR-009.md) | Politique de micro-segmentation réseau Zero-Trust (NetworkPolicies deny-all) | P3 | **Accepté** | Semaine 2 |
| [**ADR-010**](ADR-010.md) | Observabilité pilotée par les SLO et alertes de consommation de budget d'erreur | P5 | **Accepté** | Semaine 1 |
| [**ADR-011**](ADR-011.md) | Gestion dynamique des secrets au runtime (HashiCorp Vault & ESO) et détection d'intrusions eBPF/Falco | P3 | **Accepté** | Semaine 3 |
| [**ADR-012**](https://github.com/achmaouiayoub120-beep/omnipay-gitops/blob/main/docs/adr/ADR-012.md) | Déploiement progressif Canary et mitigation automatisée | P4 | **Accepté** | Semaine 3 |
| [**ADR-013**](https://github.com/achmaouiayoub120-beep/omnipay-gitops/blob/main/docs/adr/ADR-013.md) | Tracing distribué Tempo / OpenTelemetry | P5 | **Accepté** | Semaine 3 |
| [**ADR-014**](ADR-014.md) | Stratégie de reproductibilité totale et Disaster Recovery | P3 | **Accepté** | Semaine 4 |
| [**ADR-015**](ADR-015.md) | Gouvernance de release v1.0.0 et traçabilité | P1 | **Accepté** | Semaine 4 |
