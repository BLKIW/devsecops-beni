# Suivi de la phase CODE

Consulter le [rapport de validation et ses preuves](validation-phase-02.md).

| Bloc | État |
| --- | --- |
| A | GitHub Flow, pre-commit et contrôle obligatoire sur main |
| B | Environnements isolés, verrous, configuration LF et instructions Windows/Linux |
| C | Inventaire USB-série et identification par VID/PID et numéro de série optionnel |
| D | Modèle thermique simulé, régulation PID, mode manuel et arrêt sur surchauffe |
| E | Migration SQLite, expérimentations, mesures, commandes, PID, alertes, export CSV |
| F | API REST locale, SSE, santé et métriques |
| G | Tableau de bord React, réglages, courbe, alertes et expérimentations |
| H | Validation, restrictions réseau, bornes du simulateur et revue des menaces |
| I | Analyse de secrets, lint, typage, SAST, audits et tests en CI |
| J | Parcours de simulation automatisé. Validation physique requise |

Les identifiants USB réels, les paramètres du port série, les trames du firmware,
la resynchronisation après déconnexion et les limites sûres doivent être validés
sur l'EDUKIT 200, sous Windows et Linux natifs. Les essais de communication,
d'envoi de commandes et de chauffe réelle sont donc en attente. Le simulateur
modélise la surchauffe et le défaut de stockage. Les trames invalides et les
timeouts du firmware attendent un contrat de protocole vérifié.

Les documents d'API sont disponibles en [Markdown](api.md) et [OpenAPI](openapi.json).
