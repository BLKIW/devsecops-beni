# Menaces et sûreté de la phase CODE

| Surface | Risque | Protection implémentée |
| --- | --- | --- |
| API locale | Requête d'une page externe ou hôte inattendu | Boucle locale, contrôle Host et Origin, JSON pour les écritures |
| API de commandes | Type imprévu ou valeur hors limites | Liste fermée d'actions et de champs, bornes du simulateur, verrou de sérialisation |
| SQLite | Injection ou écriture concurrente | Requêtes SQLAlchemy paramétrées, transactions, WAL et clés étrangères |
| Navigateur | Injection HTML | Échappement React et politique de sécurité du contenu |
| USB-série | Périphérique mal identifié ou protocole inconnu | Inventaire passif, refus des ambiguïtés et commandes réelles indisponibles |
| Simulation | Surchauffe ou panne de stockage | Arrêt de la sortie, défaut verrouillé pendant le processus, aucun redémarrage en chauffe |
| Chaîne logicielle | Secret commité ou dépendance vulnérable | Gitleaks, verrous, audits et tests multiplateformes |

Les processus locaux font partie du périmètre de confiance. Le déploiement public
nécessiterait un modèle d'accès différent. Les seuils du simulateur n'établissent
aucune limite sûre pour l'EDUKIT 200. Les protections physiques, la réponse à une
panne série et les essais avec le firmware restent à valider.
