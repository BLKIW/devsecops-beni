# Audit de sécurité

| Contrôle | Commande ou vérification | Résultat | Anomalie et gravité | Correction | Statut |
| --- | --- | --- | --- | --- | --- |
| Protection GitHub | API `GET /rules/branches/main` et `GET /actions/permissions/workflow` | PR obligatoire, résolution des discussions, protection contre suppression et force push, historique linéaire et `Security Checks` strict lié à GitHub Actions. Jeton par défaut en lecture, création et approbation de PR désactivées pour les workflows | Zéro approbation humaine obligatoire dans la règle actuelle, faible pour le périmètre académique | Configuration relevée | Validé |
| Secrets et fichiers locaux | `pre-commit run gitleaks-history --hook-stage manual --all-files`, `git check-ignore` | Historique local analysé sans détection. `.env`, SQLite, venv et dépendances sont ignorés | Aucune détection dans le périmètre de l'outil | Aucune | Validé |
| Entrées et requêtes intersites | `python -m pytest`, lecture de `backend/app.py` | Boucle locale, hôtes de confiance, contrôle d'origine, type JSON, limite de taille et limitation des POST. Tests sur hôte et origine refusés, corps invalide et commande inconnue | Résistance en charge et navigateurs secondaires non mesurées | Aucune | Validé pour les tests exécutés |
| Injections et fichiers | Lecture des requêtes SQLAlchemy, de React et de `send_from_directory`. Bandit local et Semgrep en CI | Requêtes paramétrées, rendu de texte par React, CSP et routes statiques bornées. Aucun signal dans les analyses exécutées | Semgrep utilise des règles ciblées. Test dynamique exhaustif non réalisé | Aucune | Validé pour l'analyse réalisée |
| Sûreté | `python -m pytest` et lecture du service | Valeurs finies bornées, refus du mode réel, sérialisation des commandes simulées, défaut thermique et absence de reprise de chauffe au redémarrage | Sûreté du circuit, rejeu, files et reprise série non vérifiés, élevée | Profil persistant séparé de l'état de chauffe | Validé pour la simulation. Physique bloqué |
| Dépendances | `pip-audit --no-deps --disable-pip -r requirements-dev.txt` et `npm audit --audit-level=moderate` | Aucun avis connu renvoyé par ces audits | ESLint 9 en fin de vie, faible | Passage ciblé à ESLint 10 et vérification du lint | Validé dans le périmètre audité |

Preuves distantes disponibles dans [Protect main](https://github.com/BLKIW/devsecops-beni/rules/28357623)
et dans [l'exécution de référence](https://github.com/BLKIW/devsecops-beni/actions/runs/46329663058).
