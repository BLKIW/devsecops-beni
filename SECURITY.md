# Politique de sécurité — DevSecOps Beni

## 1. Principes de sécurité

Le projet applique les principes suivants :

- Secure SDLC
- Security by Design
- Secure by Default
- Shift Left et Shift Right
- Moindre privilège
- Défense en profondeur
- Threat Modeling
- Amélioration continue

## 2. Signalement des vulnérabilités

Les vulnérabilités doivent être signalées de manière
confidentielle au responsable du dépôt.

Ne pas publier de secrets, de données sensibles ou de
détails exploitables dans les Issues publiques.

## 3. Contrôles de sécurité prévus

- SAST : Semgrep et Bandit
- SCA : pip-audit et npm audit
- Secret Scanning : Gitleaks
- DAST : OWASP ZAP
- Analyse des images : Trivy
- SBOM : Syft
- Signature des artefacts : Cosign

## 4. Protection de l'application

- Restriction des accès réseau.
- Validation stricte des entrées.
- Protection de la base SQLite.
- Limitation de la fréquence des requêtes.
- Journalisation des événements.
- Gestion sécurisée des erreurs.
- Accès exclusif au port série.

## 5. Sûreté matérielle

- Respect des limites thermiques validées.
- Rejet des commandes non autorisées.
- Détection des pertes de communication.
- Validation des paramètres PID.
- Interdiction de modifier le firmware.
- Tests dangereux réalisés sur simulateur.

L'application ne remplace pas les protections physiques
et thermiques autonomes de l'équipement.

## 6. Gestion des incidents

1. Identifier l'incident.
2. Évaluer sa gravité.
3. Contenir l'incident.
4. Identifier sa cause.
5. Appliquer les corrections.
6. Vérifier leur efficacité.
7. Restaurer le service.
8. Documenter le retour d'expérience.

## 7. État des contrôles

Les contrôles de sécurité seront implémentés et vérifiés
progressivement pendant les différentes phases du projet.
