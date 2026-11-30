# Anomalies et corrections

| Contrôle | Commande | Résultat initial | Anomalie et gravité | Correction | Statut |
| --- | --- | --- | --- | --- | --- |
| Formatage frontend | `npm run format:check` | Échec sur `test-results/.last-run.json` | Rapport généré contrôlé comme du code source, faible | Ignorer uniquement les rapports Playwright dans ESLint et Prettier | Corrigé |
| Cycle de vie ESLint | `npm ci`, `npm list eslint @eslint/js --depth=0` | ESLint 9.39.5 obsolète | Version sans maintenance, faible | Installer ESLint et @eslint/js 10 ensemble. Le premier téléchargement a échoué avec ECONNRESET, le second a réussi | Corrigé |
| Persistance de la configuration | Relecture de `backend/service.py`, puis `python -m pytest` | Le profil actif dépendait de la mémoire du processus | Perte des réglages après redémarrage, moyenne | Persister les paramètres autorisés dans la table settings, en transaction. L'état de chauffe reste éphémère | Corrigé |
| Validation sur écran étroit | `npm run e2e` | Seul le parcours nominal existait | Couverture limitée, faible | Ajouter un scénario 360 px sans flux SSE disponible | Corrigé |
| Matériel | `python -m serial.tools.list_ports -v` | Aucun port détecté | L'identification physique et le protocole restent à établir, élevée | Le mode réel reste en inventaire passif | Bloqué |
| Rétention et défauts série | Relecture du stockage et du simulateur | Pas de purge automatique ni de scénario de trame/timeout | Compléments fonctionnels, moyenne | Suivis sans suppression de données ni spéculation de protocole | Non testé |

[Cycle de support officiel d'ESLint](https://eslint.org/version-support/)
