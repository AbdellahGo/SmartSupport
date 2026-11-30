# État du projet SmartSupport

Périmètre observé le 26 novembre 2026. L’état métier provient du brief. L’inspection de l’espace de travail a trouvé les dossiers `backend/`, `database/`, `docs/` et `frontend/`, ainsi que trois fichiers racine vides (`README.md`, `.gitignore` et `.env.example`). Aucun fichier applicatif ni PDF de référence n’a été trouvé à cette inspection.

| Élément | État attesté | Source |
| --- | --- | --- |
| Sprint S00 au cadrage | En cours | Brief |
| Analyse initiale | Réalisation attestée par le brief. Validation suivie sur [le Project GitHub](https://github.com/users/AbdellahGo/projects/5). | Brief et suivi GitHub |
| Rôles CLIENT et TECHNICIAN | Validés | Brief |
| Stack principale | Validée par l’étudiant, acceptation de Fastify par le professeur à confirmer | Brief |
| Corrections de cardinalités | Acceptées | Brief |
| Table CATEGORIE | Validée | Brief |
| Règles métier détaillées | À définir | Brief |
| MCD définitif | À finaliser | Brief |
| S01 à S10 | À faire lors du cadrage initial | Brief |
| Développement applicatif au 26 novembre 2026 | Non commencé | Brief et inspection locale |

Le handbook décrit le cadrage et rassemble les propositions de conception. Les tests de ce handbook concernent uniquement la documentation. Aucun résultat de test de l’application ni aucune échéance de livraison n’est renseigné.

## Points à traiter

- Consulter `SmartSupport.pdf` et `data base end project instraction.pdf` dès qu’ils sont disponibles pour vérifier les exigences du sujet officiel. Le brief prévaut sur les anciennes propositions de conception.
- Arbitrer les règles métier ouvertes en S01 et finaliser les modèles Merise en S02.
- Obtenir l’acceptation de Fastify par le professeur.

Voir [le backlog](BACKLOG.md) pour le suivi et [le journal des décisions](DECISIONS.md) pour les choix de conception.

## Suivi GitHub

Le [dépôt privé](https://github.com/AbdellahGo/SmartSupport) et le [Project #5 privé](https://github.com/users/AbdellahGo/projects/5) partagent les mêmes issues. Les [milestones](https://github.com/AbdellahGo/SmartSupport/milestones) identifient les sprints. GitHub Projects fait foi pour les statuts, les priorités et l’avancement des tâches. Les fichiers Markdown locaux font foi pour les spécifications, les exigences et les décisions techniques.

Vues du projet · [Table](https://github.com/users/AbdellahGo/projects/5/views/1), [Kanban](https://github.com/users/AbdellahGo/projects/5/views/2), [Roadmap](https://github.com/users/AbdellahGo/projects/5/views/3). Dans Table, choisir **View → Group by → Milestone** puis enregistrer la vue pour afficher les groupes par sprint. Dans Kanban, vérifier **View → Column field → Status** et enregistrer si un changement est nécessaire. La Roadmap peut être datée une fois les dates approuvées.

<!-- github-summary:start -->

Relevé GitHub · **31 issues**, **11 milestones**, **0 tâches terminées**. 30 TODO, 0 IN PROGRESS, 1 IN REVIEW, 0 BLOCKED, 0 DONE.

Sprint de suivi · [S00](https://github.com/AbdellahGo/SmartSupport/milestone/1), `IN PROGRESS`.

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
