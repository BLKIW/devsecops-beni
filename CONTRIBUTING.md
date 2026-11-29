# Guide de contribution — DevSecOps Beni

## 1. Stratégie de développement

Le projet utilise GitHub Flow.

Toute modification doit être réalisée dans une branche dédiée
et intégrée à la branche main par une Pull Request.

## 2. Convention des branches

- feature/* : nouvelles fonctionnalités
- fix/* : corrections
- security/* : améliorations de sécurité
- docs/* : documentation
- test/* : tests
- ci/* : intégration continue
- build/* : construction et conteneurisation
- refactor/* : restructuration du code

## 3. Convention des commits

Le projet utilise Conventional Commits.

Exemples :

- feat(pid): add PID configuration
- fix(serial): handle connection timeout
- docs: update architecture
- test: add validation tests
- ci: configure security pipeline
- chore: update project configuration

## 4. Processus de contribution

1. Actualiser la branche main.
2. Créer une branche dédiée.
3. Développer la modification.
4. Exécuter les tests disponibles.
5. Vérifier les contrôles de sécurité.
6. Effectuer un commit.
7. Publier la branche.
8. Créer une Pull Request.
9. Corriger les problèmes détectés.
10. Fusionner après validation.

## 5. Exigences de sécurité

- Ne jamais versionner de secrets.
- Valider toutes les entrées.
- Utiliser des requêtes SQL paramétrées.
- Respecter le principe du moindre privilège.
- Ne pas contourner les contrôles CI/CD.
- Corriger les vulnérabilités bloquantes.
- Maintenir les dépendances à jour.

## 6. Contraintes matérielles

- Ne pas modifier le firmware de l'EDUKIT 200.
- Ne pas modifier le circuit électronique.
- Utiliser uniquement les commandes documentées.
- Respecter les limites thermiques validées.
- Tester les scénarios dangereux sur simulateur.
- Ne pas confondre les mesures réelles et simulées.

## 7. Validation des modifications

Toute Pull Request doit être accompagnée :

- D'une description des modifications.
- Des résultats des tests disponibles.
- D'une évaluation des impacts de sécurité.
- D'une mise à jour de la documentation si nécessaire.
