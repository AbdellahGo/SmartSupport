# État du projet SmartSupport

Périmètre observé le 26 novembre 2026. L’état métier provient du brief. L’inspection de l’espace de travail a trouvé les dossiers `backend/`, `database/`, `docs/` et `frontend/`, ainsi que trois fichiers racine vides (`README.md`, `.gitignore` et `.env.example`). Aucun fichier applicatif ni PDF de référence n’a été trouvé à cette inspection.

| Élément | État attesté | Source |
| --- | --- | --- |
| Sprint S00 | Sprint Review ACCEPTED le 3 décembre 2026. Milestone #1 fermée, trois cartes DONE. | [Sprint Review S00](#sprint-review-s00) |
| Analyse initiale | Validée techniquement par Project Management le 30 novembre 2026. | [Revue documentaire S00-T01](#revue-documentaire-s00-t01) |
| Cahier des charges | Validé par Project Management le 3 décembre 2026 et intégré sur `main`. | [Cahier des charges consolidé](REQUIREMENTS.md) |
| Journal des décisions | Version 1.3 intégrant les treize choix de modélisation acceptés par PM. | [Journal des décisions](DECISIONS.md) |
| Catalogue des User Stories | Version 1.0 acceptée par l’étudiant et Project Management le 7 décembre 2026. | [Revue documentaire S01-T01](#revue-documentaire-s01-t01) |
| Rôles CLIENT et TECHNICIAN | Validés | Brief |
| Stack principale | Validée. Fastify est accepté dans le cadre scolaire, où le choix du framework est libre. | Confirmation de l’étudiant, 30 novembre 2026 |
| Corrections de cardinalités | Acceptées | Brief |
| Table CATEGORIE | Validée | Brief |
| Règles métier | 19 règles et 22 arbitrages acceptés le 10 décembre et intégrés localement. | [Catalogue métier](BUSINESS_RULES.md) |
| Sprint S01 | Sprint Review documentaire ACCEPTED. Milestone #2 fermée, trois cartes DONE. | [Sprint Review S01](#sprint-review-s01) |
| MCD et MLD | Validation définitive PM ACCEPTED | [Dictionnaire](DATA_DICTIONARY.md) · [MCD](MCD.md) · [MLD](MLD.md) |
| S02-T01 | Livrables acceptés, issue fermée et carte DONE. | [Issue #7](https://github.com/AbdellahGo/SmartSupport/issues/7) |
| Phase 1 — Base de données PostgreSQL | Implémentée et vérifiée localement le 28 décembre 2026 (`smartsupport`, PostgreSQL 18.4, 55/55 tests PASS, seed idempotent). | [Phase 1 — Implémentation BDD](#phase-1--implémentation-de-la-base-de-données-postgresql) |
| Développement applicatif au 26 novembre 2026 | Non commencé | Brief et inspection locale |

Le handbook décrit le cadrage et rassemble les propositions de conception. Les tests de ce handbook concernent uniquement la documentation. Aucun résultat de test de l’application ni aucune échéance de livraison n’est renseigné.

## Points à traiter

- Traiter les modalités restantes selon les sprints d’origine. Q02 est résolue métier, six questions sont partielles et quatre sont ouvertes. Voir le [détail](BUSINESS_RULES.md#11-questions-restantes).
- [S02-T02 / #8](https://github.com/AbdellahGo/SmartSupport/issues/8) est en IN PROGRESS. Sa dépendance #7 est satisfaite. L’étudiant réalisera le SQL.

Voir [le backlog](BACKLOG.md) pour le suivi et [le journal des décisions](DECISIONS.md) pour les choix de conception.

L’étudiant a accepté l’[organisation de la collaboration IA v1.1](AI_WORKSPACE.md) et les modifications CHG-01 à CHG-05 le 30 novembre 2026. Il a confirmé l’initialisation de **00 — Project Management**, **01 — Business Analysis & User Flows** et **10 — AI Workspace Architect**. Les autres conversations seront créées au fil des besoins.

## Revue documentaire S00-T01

**Validation technique ACCEPTED — 30 novembre 2026.** La conversation « 00 — Project Management » consigne la revue du contexte, du besoin, des acteurs, du rôle de l’IA et du périmètre. Le [handbook, section Périmètre et rôles](index.html#exigences), rend le livrable consultable et attribue les besoins au brief.

- **Besoin et rôle de l’IA** · Le support de TechSolutions France reçoit de nombreuses demandes, trie les tickets manuellement et répète certaines réponses. Le brief prévoit un suivi pour le client et un traitement par le technicien, assisté par l’IA pour le classement, la priorité et les brouillons. Le technicien garde la validation et l’envoi des réponses.
- **Livrable et preuves de revue** · Le contexte, les deux rôles et les fonctions retenues ont été retrouvés dans le handbook et rapprochés du brief, du backlog et des critères de [l’issue #1](https://github.com/AbdellahGo/SmartSupport/issues/1). Les vérifications sont documentaires. Aucun test applicatif n’a été exécuté.

**GitHub vérifié le 3 décembre 2026** · L’issue #1 est fermée avec le motif `completed`, ses deux critères sont cochés et S00-T01 est en `DONE` dans Project #5.

## Revue documentaire S00-T02

**Validation technique ACCEPTED — 3 décembre 2026.** Project Management a validé le [cahier des charges v1.0](REQUIREMENTS.md) et le [rapport de remise](HANDOFF_S00-T02.md), sans correction bloquante. La revue a confirmé la couverture documentaire du sujet officiel et la compatibilité des règles avec les cardinalités validées. Les choix U1–U3 ont été approuvés par l’étudiant. Le rapport atteste la relecture dans ChatGPT de `SmartSupport.pdf` (p. 1–2) et de `data base end project instraction.pdf` (p. 1). Aucun PDF n’a été trouvé lors du contrôle de l’arborescence locale le 3 décembre.

Le contrôle local confirme 87 exigences à identifiants uniques, dont 43 EF, 19 ET et 25 ES. La matrice compte 17 entrées obligatoires officielles, 69 compléments incluant les reports et 1 bonus, avec six champs renseignés par entrée et onze questions ouvertes. Les vérifications sont documentaires.

**GitHub vérifié le 3 décembre 2026 lors de la finalisation de S00** · L’issue #2 est fermée avec le motif `completed`, ses deux critères sont cochés et sa carte est en `DONE` dans Project #5. Sa dépendance #1 est satisfaite.

## Revue documentaire S00-T03

**Validation technique ACCEPTED — 3 décembre 2026.** Project Management a accepté [DECISIONS.md v1.1](DECISIONS.md), sans correction bloquante. Le [rapport du spécialiste](HANDOFF_S00-T03.md) est conservé comme trace de la remise avant revue.

La revue PM a confirmé les huit identifiants DEC, la préservation des arbitrages DEC-001 à DEC-003 et de l’acceptation scolaire de Fastify, la clarification du contrôle humain dans DEC-004, la conformité de DEC-005 à DEC-007 aux choix U1–U3 et le caractère proposé de DEC-008. Elle a vérifié la couverture des 87 références EF/ET/ES, l’absence de référence inconnue et la concordance des onze couples question/sprints avec le cahier des charges.

**GitHub vérifié le 3 décembre 2026** · L’issue #3 est fermée avec le motif `completed`, ses deux critères sont cochés et sa carte est en `DONE`. Sa dépendance #1 est satisfaite. La Sprint Review S00 est consignée ci-dessous.

## Sprint Review S00

**ACCEPTED — 3 décembre 2026.** Lors de la revue, les trois issues de S00 étaient fermées avec le motif `completed` et leurs six critères cochés. La [milestone S00](https://github.com/AbdellahGo/SmartSupport/milestone/1) a été fermée lors de la finalisation administrative de S02-T01, après vérification des trois cartes DONE.

## Revue documentaire S01-T01

**Validation étudiante et PM ACCEPTED — 7 décembre 2026.** Project Management a validé le [catalogue v1.0](USER_STORIES.md) et le [rapport de remise](HANDOFF_S01-T01.md), sans correction bloquante ni nouvel arbitrage métier ou technique.

La revue a confirmé 6 Epics, 23 User Stories (18 HIGH, 5 MEDIUM), 129 critères d’acceptation distincts et 27 contrôles distincts répartis en 10 groupes CT. Le contrôle local confirme les 87 exigences, leurs libellés, natures et priorités, la correspondance des renvois dans les deux sens et les 11 questions ouvertes avec leurs sprints. Les reports et le bonus sont conservés.

Les deux critères officiels sont satisfaits au niveau documentaire. Chaque story relie un acteur, un but et des critères observables. Le catalogue et le rapport de remise fournissent les vérifications. Aucun test applicatif n’a été exécuté.

**GitHub vérifié le 10 décembre 2026** · [L’issue #4](https://github.com/AbdellahGo/SmartSupport/issues/4) est fermée avec le motif completed, 2/2 critères cochés et sa carte est DONE. Les dépendances #2 et #3 sont fermées completed.

## Revue documentaire S01-T02

**Validation définitive ACCEPTED.** Project Management a levé la réserve Mermaid. Le [rapport historique](reviews/S01-T02-mermaid/REPORT.md) atteste 18 parsings, rendus SVG et inspections visuelles réussis. Le [catalogue](USER_FLOWS.md) présente 11 écrans, 14 routes et 17 parcours qui couvrent les 23 stories. La lecture du 10 décembre confirme [#5](https://github.com/AbdellahGo/SmartSupport/issues/5) fermée completed, 2/2 critères cochés, carte DONE.

## Revue documentaire S01-T03

**Validation étudiante et PM ACCEPTED — 10 décembre 2026.** Les [règles métier v1.0](BUSINESS_RULES.md) ont été validées et les 22 arbitrages sont intégrés localement au [journal v1.2](DECISIONS.md). Le [handoff](HANDOFF_S01-T03.md) conserve les observations à la remise. PM-01 complète les renvois de RG-019 avec UF-007.

La revue PM a confirmé 19 RG dont les 15 historiques, 22 ARB avec renvois réciproques, 14 invariants, huit transitions, 120/120 cellules de permissions, 40/40 exigences fonctionnelles non reportées, 23/23 US et 17/17 UF couverts, 11/11 questions et leurs sprints, ainsi que les six associations. Les deux critères officiels de #6 sont satisfaits au niveau documentaire. Les 47 simulations abstraites PASS proviennent du spécialiste. PM ne les a pas réexécutées.

L’intégration a conservé les 87 exigences, 23 stories, 129 identifiants de critères initiaux, 17 parcours, 11 écrans, 14 routes et les cardinalités. US-010-CA07 vérifie l’annulation de la libération. Voir le [rapport de contrôle S01-T03](reviews/S01-T03-mermaid/REPORT.md) pour les vérifications Mermaid et les scénarios documentaires. Aucun test applicatif, SQL, Postman ou de concurrence réelle n’est attesté.

[#6](https://github.com/AbdellahGo/SmartSupport/issues/6) est fermée avec le motif completed, ses deux critères cochés et sa carte DONE au contrôle S02-T01.

## Sprint Review S01

**ACCEPTED au niveau documentaire — 10 décembre 2026.** Au contrôle S02-T01, les trois issues de [S01](https://github.com/AbdellahGo/SmartSupport/milestone/2) sont fermées avec le motif completed et leurs critères cochés, comme celles de S00. Les deux milestones ont été fermées après vérification des six cartes DONE.

## Revue documentaire S02-T01

**Validation définitive PM ACCEPTED.** Les 13 décisions DB-Q01 à DB-Q12, dont DB-Q02.1, figurent dans [DECISIONS v1.3](DECISIONS.md). La sélection du produit dans US-001 et SCR-005/UF-001 distingue les versions et conserve l’identifiant précis. Les contrats REST restent à définir.

PM confirme 5 entités, 23 attributs, 6 associations, 5 relations, 29 attributs, 5 PK et 6 FK. Les 36 scénarios documentaires couvrent les 14 invariants. Les aperçus PNG ont été inspectés. Les deux critères sont satisfaits documentairement. Aucun test SQL. Voir le [rapport](VALIDATION_REPORT.md), la [remise historique](HANDOFF_S02-T01.md) et la [répartition du travail](AI_WORKSPACE.md).

Clôture administrative vérifiée. Les dépendances #5 et #6 sont terminées. L’issue #7 est fermée avec le motif `completed`, ses deux critères cochés et sa carte `DONE`. Le relevé ci-dessous indique l’avancement courant.

## Phase 1 — Implémentation de la base de données PostgreSQL

**Implémentée et vérifiée localement — 28 décembre 2026.** Base de données `smartsupport` déployée sur PostgreSQL 18.4 (`localhost:5432`) à partir des spécifications validées (`MCD.md`, `MLD.md`, `DATA_DICTIONARY.md`, `DECISIONS.md` v1.3 et `VALIDATION_REPORT.md`).

- **Schéma physique ([001_initial_schema.sql](../database/migrations/001_initial_schema.sql))** · 5 tables (`utilisateur`, `produit`, `categorie`, `ticket`, `message`), 29 colonnes, 5 PK (`INTEGER GENERATED BY DEFAULT AS IDENTITY`), 6 FK en `ON DELETE RESTRICT`, contraintes `CHECK` (sans `ENUM`), 2 index uniques fonctionnels (`email` normalisé et paire `nom`/`version` normalisée incluant au plus un produit sans version par nom), 1 contrainte `UNIQUE` (`categorie.libelle`), 7 triggers PL/pgSQL (normalisation `email`/`produit`, protection du changement de rôle, contrôle des rôles `ticket`, immuabilité et transitions `ticket`, validation d’envoi et immuabilité `message`) et 10 index de performance. Apostrophe droite ASCII (`'`) retenue pour `'Demande d''information'`. Aucune colonne technique IA ni table de brouillons ajoutée à ce stade (`DB-Q04`, `DB-Q05`, `DB-Q08`).
- **Données de démonstration ([001_seed_demo.sql](../database/seeds/001_seed_demo.sql)) et identifiants ([demo_credentials.txt](../database/demo_credentials.txt))** · Seed strictement idempotent et non destructif : 3 catégories, 6 produits (incluant `CloudERP` `1.0` et `1.0.0`, un produit sans version et un produit sans description ni version), 5 utilisateurs (3 `CLIENT`, 2 `TECHNICIAN`) avec vrais hashes Argon2id générés via Node.js `v24.11.1` (`crypto.argon2Sync`, `m=65536, t=3, p=1`), 9 tickets (`OUVERT` complets/non classés/partiels, `EN_COURS`, `FERME`) et 10 messages. Idempotence confirmée par double exécution (`INSERT 0 0` et comptages identiques au 2e passage).
- **Vérification SQL ([001_verify_constraints.sql](../database/tests/001_verify_constraints.sql))** · 55/55 tests `PASS` couvrant `DB-VM-01` à `DB-VM-36`, le cycle de vie, l’immuabilité et `ON DELETE RESTRICT`, exécutés dans une transaction terminée par `ROLLBACK` conservant intactes les données de démo.

## Suivi GitHub

Le [dépôt privé](https://github.com/AbdellahGo/SmartSupport) et le [Project #5 privé](https://github.com/users/AbdellahGo/projects/5) partagent les mêmes issues. Les [milestones](https://github.com/AbdellahGo/SmartSupport/milestones) identifient les sprints. GitHub Projects fait foi pour les statuts, les priorités et l’avancement des tâches. Les fichiers Markdown versionnés sur GitHub font foi pour les spécifications, les exigences et les décisions techniques.

Vues du projet · [Table](https://github.com/users/AbdellahGo/projects/5/views/1), [Kanban](https://github.com/users/AbdellahGo/projects/5/views/2), [Roadmap](https://github.com/users/AbdellahGo/projects/5/views/3). Dans Table, choisir **View → Group by → Milestone** puis enregistrer la vue pour afficher les groupes par sprint. Dans Kanban, vérifier **View → Column field → Status** et enregistrer si un changement est nécessaire. La Roadmap peut être datée une fois les dates approuvées.

<!-- github-summary:start -->

Relevé GitHub · **31 issues**, **11 milestones**, **7 tâches terminées**. 23 TODO, 1 IN PROGRESS, 0 IN REVIEW, 0 BLOCKED, 7 DONE.

Sprint de suivi · [S02](https://github.com/AbdellahGo/SmartSupport/milestone/3), `IN PROGRESS`.

<!-- github-summary:end -->

## Rafraîchir la documentation

Depuis la racine du dépôt, avec Node.js et GitHub CLI déjà disponibles et un compte ayant accès au dépôt et au projet privé.

```powershell
gh auth status
node docs/refresh-github-project.cjs
```

Le script lit GitHub avec `gh`, contrôle les identifiants, les valeurs de suivi et les milestones, puis actualise le backlog, le handbook HTML et le relevé ci-dessus. Si une tâche locale manque dans le projet ou si une donnée attendue est absente, il indique l’écart avant d’écrire. Ouvrir ensuite `docs/index.html` pour lire le relevé local. Le navigateur lit les fichiers locaux avec les liens GitHub et aucun identifiant d’authentification.

Pour reprendre la configuration initiale si elle a été interrompue, lancer `node docs/setup-github-project.cjs`. Le script retrouve les éléments de cette configuration à partir des identifiants et conserve les valeurs de suivi déjà renseignées. Utiliser le rafraîchissement en lecture pour les mises à jour courantes.

## Priorités proposées pour revue

Les valeurs initiales restent celles du backlog validé. Appliquer les ajustements retenus dans le champ `Priority` de GitHub Projects, puis rafraîchir le relevé local.

| Tâches | Ajustement proposé | Motif |
| --- | --- | --- |
| S00-T01, S00-T03 | HIGH → MEDIUM après contrôle de leurs prérequis | La réalisation de l’analyse est déjà attestée et plusieurs décisions de cadrage sont connues. Conserver HIGH si une validation retarde S01. |
| S04-T03 | HIGH → MEDIUM pendant la préparation | La matrice vérifie des contrôles dont l’implémentation reste HIGH. Remonter la priorité si un défaut bloque la validation du sprint. |
| S09-T01, S10-T01 | HIGH → MEDIUM jusqu’à disponibilité des prérequis | Ces tâches restent indispensables pour la livraison. Leur exécution dépend des parcours intégrés ou des résultats de tests. |
| S00-T02, S01-T03, S02-T01 à S02-T02, S03-T01 à S03-T02 | Conserver HIGH | Ces tâches débloquent les règles, les données et les contrats utilisés par plusieurs sprints. |
| S04-T01 à S04-T02, S05-T01 à S05-T02, S06-T01 à S06-T03, S09-T02 | Conserver HIGH | Elles portent l’accès, le parcours métier principal, la validation humaine et les contrôles de sécurité ou de résilience. |
| S09-T03 | Conserver LOW | Les protections renforcées relèvent du bonus. Les contrôles de sécurité et la validation humaine restent dans le socle. |

Réserver `CRITICAL` aux blocages immédiats du sprint actif ou aux risques avérés portant sur la confidentialité, l’intégrité des tickets ou l’envoi des réponses.
