# Audit fonctionnel

| Contrôle | Commande ou vérification | Résultat | Anomalie et gravité | Correction | Statut |
| --- | --- | --- | --- | --- | --- |
| Arborescence et documentation | `git ls-files`, `rg --files` | Monorepo React, Flask, simulateur, sécurité, tests et documentation. Aucun AGENTS.md trouvé dans le périmètre parcouru | CHANGELOG vide, faible | Renseigner le journal des modifications | Validé avec écart documentaire |
| État Git | `git status -sb`, `git log -8 --format='%h %s'`, `git remote -v` | Départ propre sur main, origine GitHub et conventions vérifiées | Aucune | Aucune | Validé |
| SQLite | `python -m pytest` | Migration, WAL, clés étrangères, expérimentations, mesures, commandes, PID et export vérifiés | Réglages perdus au redémarrage, moyenne | Persistance transactionnelle du profil simulé et test de redémarrage | Validé |
| API et flux | `python -m pytest`, `npm run e2e` | Santé, REST, SSE et messages d'erreur vérifiés via Flask et le navigateur | Les métriques ne constituent pas un suivi de production | Aucune | Validé pour les routes testées |
| Régulation | `python -m pytest` avec Hypothesis | Sortie manuelle bornée, arrêt sur surchauffe, parcours automatique, consigne et démarrage simulés | Anomalies de trames, timeout et reconnexion série absents, moyenne | Tests limités au modèle et à l'API existants | Validé pour la régulation simulée |
| Interface | `npm run e2e` en mode Vite | Réglages, démarrage, échantillons, arrêt, export, petits écrans et absence initiale de SSE couverts | Performances, lecteurs d'écran et reprise SSE prolongée non évalués | Test navigateur 360 px et indisponibilité SSE | Validé pour les scénarios exécutés |
| Rétention et accès concurrents | Relecture de `storage.py`, `service.py` et du guide | WAL et verrou en processus. Historique conservé sans purge. Une instance par base | Charge multi-instance et rétention non qualifiées, moyenne | Documenté | Non testé |
