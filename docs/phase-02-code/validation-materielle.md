# Validation matérielle EDUKIT 200

| Contrôle | Commande ou test | Résultat | Anomalie et gravité | Correction | Statut |
| --- | --- | --- | --- | --- | --- |
| Inventaire sous Windows | `backend/.venv/Scripts/python -m serial.tools.list_ports -v` | Aucun port trouvé | EDUKIT indisponible dans l'inventaire, élevée | Aucune | Bloqué |
| Inventaire Linux | `wsl.exe -d Ubuntu -- sh -c 'find /dev -maxdepth 1 -name ttyUSB\* -o -name ttyACM\*'` | Aucun port de type USB/ACM visible dans WSL2 | WSL2 ne constitue pas un test USB natif, élevée | Aucune | Bloqué |
| Compatibilité des noms | `python -m pytest` | Fixtures COM et tty prises en compte, plusieurs correspondances refusées | Aucun port codé en dur dans le service | Aucune | Validé avec mocks |
| Identité du firmware et protocole | Relecture de `discovery.py` et de `/api/devices` | VID/PID et numéro de série facultatif utilisés pour l'inventaire. `protocol_verified` reste faux | Identité et réglages série inconnus, élevée | Commandes bloquées dans le mode réel | Bloqué |
| Commandes, lectures et reprise | `python -m pytest` | Test de refus HTTP 503 du démarrage en mode réel | Transport, lecture firmware, timeout, reconnexion et reprise d'état restent à réaliser, élevée | Aucun essai physique | Bloqué |

Après confirmation de l'alimentation, relever le port et les identifiants USB
sous Windows et Linux natifs. La suite requiert le protocole de référence,
les paramètres série, les unités, les limites thermiques et l'emplacement de la
régulation PID. La sûreté physique devra être démontrée séparément.
