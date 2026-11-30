# Validation de la phase 2 — CODE

Audit du 30 novembre 2026. Référence initiale `a6a0701` sur `main`. Les corrections
sont préparées sur `fix/phase-02-validation`. Périmètre limité à CODE.

| Bloc | Contrôle | Preuve | Statut |
| --- | --- | --- | --- |
| A | Git, conventions, hooks, règles de fusion | `git status -sb`, `git ls-files`, API GitHub et pre-commit | Validé |
| B | Environnements et dépendances | `pip check`, `npm ci`, verrous Python et Node | Validé dans le périmètre logiciel testé |
| C | Inventaire et communication matérielle | PySerial et tests d'inventaire avec mocks | Inventaire validé avec mocks. Validation physique bloquée |
| D | Simulation thermique et PID | Pytest, Hypothesis et parcours navigateur | Validé pour la simulation thermique. Défauts série non implémentés |
| E | SQLite, migration, intégrité et persistance | Pytest, PRAGMA et contrôle après redémarrage | Validé pour le parcours testé |
| F | Flask, REST, SSE et validation des entrées | Pytest et parcours navigateur | Validé pour le parcours testé. Transport série bloqué |
| G | Interface React, réglages, export et affichage mobile | ESLint, Prettier, Vitest et Playwright | Validé pour les scénarios exécutés |
| H | Défense en profondeur et arrêt simulé | Tests d'entrées, origine, hôte, surchauffe et redémarrage | Validé pour les protections testées. Sûreté physique bloquée |
| I | Qualité, SAST, SCA et contrôles obligatoires | Hooks, analyses locales et GitHub Actions | Contrôles configurés et opérationnels sur la référence |
| J | Intégration logicielle et matériel | Vérifications locales et CI | Parcours simulé validé. Intégration réelle bloquée |

**Décision.** La validation CODE est acquise dans le périmètre logiciel et simulé testé.
Le matériel réel maintient la phase 2 ouverte. Le périmètre simulé peut passer à BUILD
après consolidation des corrections et validation du contrôle obligatoire. Les
travaux BUILD sont hors du présent audit.

- [Audit fonctionnel](audit-fonctionnel.md)
- [Audit de sécurité](audit-securite.md)
- [Résultats des tests](resultats-tests.md)
- [Compatibilité Windows et Linux](compatibilite-windows-linux.md)
- [Anomalies et corrections](anomalies-et-corrections.md)
- [Validation matérielle](validation-materielle.md)
