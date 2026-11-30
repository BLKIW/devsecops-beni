# Environnement de développement

Utiliser Python 3.13 et Node.js 24 pour reproduire la CI. Depuis la racine du dépôt, créer un environnement Python dédié au backend.

## Windows PowerShell

```powershell
py -3.13 -m venv backend/.venv
backend/.venv/Scripts/python.exe -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
backend/.venv/Scripts/python.exe -m backend
```

## Linux

```bash
python3.13 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r requirements-dev.txt
cp .env.example .env
npm --prefix frontend ci
npm --prefix frontend run build
backend/.venv/bin/python -m backend
```

Ouvrir http://127.0.0.1:5000 après le build. Pendant le développement React, lancer aussi
`npm --prefix frontend run dev` et ouvrir http://127.0.0.1:5173.
Vite relaie les appels REST et SSE vers Flask. Démarrer une seule instance du backend
sur une base donnée. L'application locale est sans compte et doit rester liée à l'interface de boucle locale.

Les verrous Python sont générés avec `uv pip compile` à partir des fichiers `.in`.
Le verrou Semgrep est réservé au runner Linux. Réinstaller le frontend avec `npm ci`.
Le workflow exécute les tests sous Windows et Ubuntu et publie les rapports SAST/SCA Python.

Avec le Python du venv, exécuter `-m pytest --cov=backend --cov=simulator`,
`-m mypy backend simulator` et `-m ruff check backend simulator tests`.
Dans `frontend/`, exécuter `npm run lint`, `npm run format:check` et `npm run coverage`.

## Matériel

Le mode simulation est actif par défaut. En mode `real`, l'inventaire USB-série relève
les VID/PID et compare, si renseigné, le numéro de série configuré. Aucun port
n'est sélectionné si plusieurs appareils correspondent. Le numéro de série n'est
pas renvoyé par l'API. L'inventaire ne prouve pas l'identité du firmware.

Sous Windows, relever les périphériques avec `Get-PnpDevice -PresentOnly`. Sous
Linux natif, utiliser `lsusb` et `udevadm info` sur le périphérique identifié.
Vérifier les droits série de l'utilisateur selon la distribution. WSL2 requiert
un transfert USB explicite pour un périphérique physique compatible.
Les essais matériels attendent la validation de l'alimentation, du VID/PID, de
l'identité firmware, des paramètres série, des trames, des unités et des limites.
Aucune commande réelle n'est disponible dans ce dépôt à ce stade.

## Stockage et rétention

La migration Alembic initialise SQLite au démarrage. La base est locale dans
`instance/` par défaut. SQLite active les clés étrangères, le mode WAL et un
délai d'attente en cas de contention. L'historique est conservé sans purge
automatique. Les mesures sont persistées pendant une expérimentation et
exportables en CSV. Pour sauvegarder les données, arrêter le service avant
de copier la base ou utiliser l'API de sauvegarde SQLite.
