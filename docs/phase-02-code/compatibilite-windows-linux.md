# Compatibilité Windows et Linux

| Contrôle | Commande ou preuve | Résultat | Anomalie et gravité | Correction | Statut |
| --- | --- | --- | --- | --- | --- |
| Windows local | `python --version`, `node --version`, `npm.cmd --version`, `pip check` | Python 3.14.1, Node 24.11.1, npm 11.6.2, venv backend fonctionnel. Python 3.13 également exécuté avec uv | Python global différent de la CI, faible | Guide de développement normalisé sur 3.13 et Node 24 | Validé |
| Installation verrouillée | `npm ci` et verrous Python | npm ci réussi. Venv backend et contrôle des dépendances réussis. Installation indépendante Python 3.13 via uv | Verrous Python sans hachage, faible | Aucune modification du format | Validé |
| Ubuntu WSL2 | `uv run --python 3.13 --no-project --with-requirements requirements-dev.txt python -m pytest -q` et `npm ci` sous Node Linux 24.11.1 | 7 tests Python, 2 tests frontend, lint et formatage réussis | Le test USB natif est hors de cette preuve | Environnement Linux temporaire isolé | Validé pour le logiciel testé |
| CI Windows et Ubuntu | [Exécution sur main pour a6a0701](https://github.com/BLKIW/devsecops-beni/actions/runs/46329663058) | Jobs Windows, Ubuntu et contrôle obligatoire réussis | Cette exécution concerne la référence initiale | Rapports de corrections suivis séparément | Validé sur la référence |
| Fins de ligne | `git ls-files --eol`, `git check-attr -a -- backend/app.py` | Index LF, règles explicites dans .gitattributes et .editorconfig | Quelques fichiers existants dans la copie Windows sont encore CRLF, faible | Conserver les règles de normalisation sans réécriture massive | Validé pour Git |
| USB-série | PySerial, tests avec mocks COM et tty, inventaire WSL2 | Aucun port série physique détecté. Les chemins de périphériques viennent du système | Linux natif et Windows avec EDUKIT indisponibles, élevée | Inventaire passif seulement | Bloqué pour le matériel |
