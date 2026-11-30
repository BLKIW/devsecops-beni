# Résultats des tests de la phase 2

Exécution locale le 30 novembre 2026. Le test navigateur utilise Vite et Flask
en mode développement, avec une base SQLite d'essai ignorée par Git.

| Contrôle | Commande réellement exécutée | Résultat | Anomalie et gravité | Correction | Statut |
| --- | --- | --- | --- | --- | --- |
| Python, intégration, Hypothesis | `backend/.venv/Scripts/python -m pytest --cov=backend --cov=simulator` | 7 tests réussis, 83 % de couverture Python | Le matériel n'entre pas dans la couverture | Test de redémarrage ajouté | Validé |
| Version Python cible | `.venv/Scripts/uv run --python 3.13 --no-project --with-requirements requirements-dev.txt python -m pytest -q` | 7 tests réussis sous Windows | Aucune | Aucune | Validé |
| Typage Python | `backend/.venv/Scripts/mypy backend simulator` | 11 fichiers, aucune erreur | Aucune | Aucune | Validé |
| Analyse statique Python | `backend/.venv/Scripts/bandit -q -r backend simulator -x backend/.venv` | Aucune alerte | Aucune | Aucune | Validé |
| Lint et format frontend | `npm.cmd --prefix frontend run lint`, `npm.cmd --prefix frontend run format:check` | Les deux commandes réussissent | Premier échec Prettier dû aux rapports générés, faible | Ignorer les rapports uniquement, migrer ESLint vers 10.16.0 | Validé |
| Vitest | `npm.cmd --prefix frontend run coverage` | 2 tests réussis, 33,33 % des lignes de `api.js` couvertes | Couverture JavaScript limitée, moyenne | Le rendu et le parcours sont complétés par Playwright | Validé dans le périmètre mesuré |
| Navigateur | `BENI_E2E_DEV=1` et `BENI_TEST_PYTHON` définis dans PowerShell puis `npm.cmd --prefix frontend run e2e` | 2 tests réussis. REST, SSE, persistance, export, écran de 360 px et indisponibilité initiale du flux | Aucun test d'usage avec lecteur d'écran | Scénario d'écran étroit ajouté | Validé |
| Semgrep | `semgrep scan --metrics=off --jobs 2 --config security/rules/semgrep.yml --error backend simulator frontend/src` | 3 règles et 14 fichiers analysés, 0 résultat dans une copie Linux du commit d7acb4c | L'exécution sur le volume Windows a ralenti le scan | Relance depuis une copie temporaire des sources dans WSL2 | Validé |
| SCA Python | `pip-audit --no-deps --disable-pip -r requirements-dev.txt` | Aucun avis connu renvoyé | Verrou sans hachage, faible | Aucune | Validé |
| SCA npm | `npm.cmd --prefix frontend audit --audit-level=moderate` | Aucun avis connu renvoyé | Aucune | Aucune | Validé |
| Hooks et secrets | `pre-commit run --all-files`, `pre-commit run gitleaks-history --hook-stage manual --all-files` | Ruff, formatage, contrôles de fichiers et historique Git réussis | Aucun secret détecté | Aucune | Validé |
| Ubuntu WSL2 | `uv run --python 3.13 --no-project --with-requirements requirements-dev.txt python -m pytest -q`, puis `npm ci`, `npm run lint`, `npm run format:check` et `npm run coverage` dans une copie Linux du frontend | 7 tests Python et 2 tests Vitest réussis. Installation, lint et formatage réussis | Parcours navigateur des corrections exécuté sous Windows | Aucune | Validé pour les contrôles exécutés |
| GitHub Actions | API `GET /actions/runs/46329663058/jobs` | Contrôles source, Windows, Ubuntu et `Security Checks` réussis pour `a6a0701` | Exécution antérieure aux corrections de l'audit | Date et commit de référence conservés | Validé sur la référence |

Les tests matériels réels et Docker sont hors des exécutions de ce rapport.
