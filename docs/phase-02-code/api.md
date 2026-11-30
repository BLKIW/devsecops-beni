# API locale

| Méthode | Route | Description |
| --- | --- | --- |
| GET | /api/health | Santé du stockage et mode |
| GET | /api/state | Dernier état de supervision |
| GET | /api/devices | Inventaire des ports USB-série |
| GET | /api/stream | État transmis chaque seconde au format SSE |
| POST | /api/commands/configure | Paramètres de simulation |
| POST | /api/commands/start | Démarrer le chauffage simulé avec un corps vide `{}` |
| POST | /api/commands/stop | Arrêter le chauffage simulé avec un corps vide `{}` |
| GET | /api/experiments | Dernières expérimentations |
| POST | /api/experiments | Démarrer une expérimentation avec `{"name":"Essai"}` |
| POST | /api/experiments/finish | Terminer l'expérimentation avec un corps vide `{}` |
| GET | /api/experiments/{id}/measurements | Dernières 1 000 mesures |
| GET | /api/experiments/{id}/export | Export CSV des dernières 100 000 mesures |
| GET | /api/alerts | Dernières alertes simulées |

Les écritures exigent `application/json`. Les commandes refusent les champs
inconnus et les valeurs hors limites. Les opérations de commande et
d'expérimentation sont indisponibles en mode réel.
