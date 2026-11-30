# DevSecOps

## 1. Présentation

DevSecOps est un projet académique réalisé dans le cadre
du cours d'ingénierie DevSecOps en Master 2 Informatique.

Le projet consiste à concevoir, développer, sécuriser, déployer
et superviser une application web permettant de configurer,
contrôler et superviser l'équipement EDUKIT 200.

L'application communiquera avec le firmware existant sans
modifier le programme embarqué ni le circuit électronique.

## 2. Objectifs

- Communiquer avec l'équipement EDUKIT 200.
- Configurer les paramètres thermiques autorisés.
- Superviser les mesures en temps réel.
- Exploiter les paramètres de régulation PID disponibles.
- Conserver les mesures et configurations dans SQLite.
- Automatiser les tests et les contrôles de sécurité.
- Mettre en place une chaîne CI/CD sécurisée.
- Assurer un déploiement reproductible.
- Superviser le fonctionnement de l'application.

## 3. Fonctionnalités prévues

- Détection automatique de l'équipement.
- Communication USB-série.
- Affichage de la température.
- Configuration de la consigne thermique.
- Configuration des paramètres Kp, Ki et Kd.
- Commandes de démarrage et d'arrêt.
- Supervision graphique en temps réel.
- Historique des mesures.
- Journalisation des commandes.
- Gestion des alertes et anomalies.
- Exportation des résultats expérimentaux.
- Mode simulation.

Les fonctionnalités matérielles dépendent des capacités
effectivement disponibles dans le firmware.

## 4. Périmètre

### Inclus

- Interface web locale.
- Backend et API REST.
- Base de données SQLite.
- Communication avec le firmware existant.
- Simulation matérielle.
- Sécurité applicative.
- Intégration et déploiement continus.
- Observabilité et supervision.

### Exclus

- Authentification des utilisateurs.
- Gestion des comptes et des rôles.
- Modification du firmware.
- Modification du circuit électronique.
- Exposition publique des commandes matérielles.

## 5. Architecture

```mermaid
flowchart TD
    U[Opérateur] <--> F[Frontend React]
    F <-->|REST / SSE| B[Backend Flask]
    B <--> D[(SQLite)]
    B <--> H[Interface matérielle]
    H <--> P[PySerial]
    P <-->|USB-Série| E[EDUKIT 200]
    H <--> S[Simulateur Python]
    E --- FW[Firmware existant]
```

## 6. Stack technique

| Domaine | Technologie |
|---|---|
| Frontend | React / Vite |
| Backend | Python / Flask |
| Base de données | SQLite |
| ORM | SQLAlchemy |
| Communication matérielle | PySerial |
| API | REST |
| Temps réel | SSE |
| Versionnement | Git / GitHub |
| CI/CD | GitHub Actions |
| Conteneurisation | Docker / Docker Compose |
| Reverse proxy | Nginx |
| Développement | Windows |
| Déploiement cible | Ubuntu |
| Monitoring | Prometheus / Grafana |
| Journalisation | Loki |
| Alertes | Alertmanager |

## 7. Architecture du dépôt

```text
devsecops-beni/
├── frontend/
├── backend/
├── simulator/
├── tests/
├── security/
├── infrastructure/
├── monitoring/
├── docs/
├── .github/
│   └── workflows/
├── .gitignore
├── .env.example
├── .editorconfig
├── README.md
├── SECURITY.md
├── CONTRIBUTING.md
└── CHANGELOG.md
```

## 8. Démarche DevSecOps

Le projet suit les phases suivantes :

| Phase | Description |
|---|---|
| 0 - INITIALISATION | Étude du matériel et faisabilité |
| 1 - PLAN | Analyse et conception sécurisée |
| 2 - CODE | Développement sécurisé |
| 3 - BUILD | Construction et conteneurisation |
| 4 - TEST | Tests fonctionnels et sécuritaires |
| 5 - RELEASE | Livraison sécurisée |
| 6 - DEPLOY | Déploiement sécurisé |
| 7 - OPERATE | Exploitation et maintenance |
| 8 - MONITOR | Supervision et amélioration continue |

### Principes fondamentaux

- Secure SDLC
- Security by Design
- Secure by Default
- Shift Left
- Shift Right
- Threat Modeling
- Moindre privilège
- Défense en profondeur
- Principes Zero Trust
- Automatisation
- Amélioration continue

## 9. Outils de qualité et de sécurité prévus

| Contrôle | Outils |
|---|---|
| Qualité Python | Ruff |
| Qualité JavaScript | ESLint |
| SAST | Semgrep / Bandit |
| SCA | pip-audit / npm audit |
| Secret Scanning | Gitleaks |
| DAST | OWASP ZAP |
| Tests backend | Pytest |
| Tests frontend | Vitest |
| Tests E2E | Playwright |
| Analyse des Dockerfiles | Hadolint |
| Analyse des images | Trivy |
| Génération du SBOM | Syft |
| Signature des artefacts | Cosign |
| Durcissement Linux | Lynis |
| Automatisation système | Ansible |

## 10. Pipeline CI/CD cible

```mermaid
flowchart TD
    A[Commit / Pull Request]
    A --> B[Secret Scanning]
    B --> C[Lint et qualité]
    C --> D[SAST]
    D --> E[SCA]
    E --> F[Tests automatisés]
    F --> G[Build Docker]
    G --> H[Scan des images]
    H --> I[SBOM]
    I --> J[Signature des artefacts]
    J --> K[Préproduction]
    K --> L[DAST]
    L --> M[Validation et approbation]
    M --> N[Production]
    N --> O[Monitoring]
    O --> P[Amélioration continue]
```

## 11. Environnements

- Development : développement local avec simulateur.
- Testing : tests automatisés.
- Staging : préproduction et validation de sécurité.
- Production : application connectée à l'équipement réel.

## 12. Sécurité et sûreté

L'application applique les mesures de sécurité suivantes :

- Validation des commandes côté backend.
- Restriction des accès réseau à l'ordinateur local.
- Liste blanche des commandes autorisées.
- Validation des paramètres thermiques et PID.
- Protection contre les injections.
- Gestion sécurisée des erreurs.
- Limitation de la fréquence des requêtes.
- Protection des données SQLite.
- Accès exclusif au port série.
- Journalisation des événements.
- Détection des déconnexions.
- Analyse continue des vulnérabilités.

L'application ne remplace pas les dispositifs physiques de
protection thermique de l'équipement.

Les limites de fonctionnement et le protocole matériel devront
être validés avant toute commande réelle.

## 13. Installation

Le guide [Windows et Linux](docs/phase-02-code/environnement.md) décrit l’installation et le démarrage du simulateur.
L’[API locale](docs/phase-02-code/api.md) fournit la supervision et les expérimentations.

## 14. Documentation

La documentation technique est organisée dans le répertoire
`docs/`, selon les différentes phases du projet.

## 15. État d'avancement

Projet en cours de développement.

- Phase 0 : étude initiale réalisée, validation matérielle restante.
- Phase 1 : conception préliminaire réalisée.
- Phase 2 : supervision en simulation et inventaire USB-série. Validation physique en attente.
- Phases 3 à 8 : à réaliser.

## 16. Cadre académique

Université Protestante au Congo (UPC)

Master 2 Informatique

Cours : Ingénierie DevSecOps

Enseignant : Prof. Dr. Ir. Kapita Patrick
