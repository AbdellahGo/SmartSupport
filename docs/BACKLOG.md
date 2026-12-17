# Backlog SmartSupport

Les statuts, les priorités et l’avancement de ce tableau sont un relevé du [projet GitHub privé](https://github.com/users/AbdellahGo/projects/5), source de référence opérationnelle. Les objectifs, les prérequis et les critères de sprint sont définis ici. Consulter [la procédure de rafraîchissement](PROJECT_STATE.md#rafraîchir-la-documentation) après une modification dans GitHub.

## S00 — Analyse des besoins et cahier des charges

- **Statut** — DONE
- **Milestone GitHub** — [#1](https://github.com/AbdellahGo/SmartSupport/milestone/1)
- **Objectif** — Cadrer le problème, les acteurs et le périmètre.
- **Prérequis** — Brief du projet.
- **Livrables** — Cahier des charges et décisions de périmètre.
- **Critères d’acceptation** — Exigences traçables, écarts avec le sujet officiel recensés et points ouverts identifiés.
- **Dépendances** — Aucune

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S00-T01 | Réaliser l’analyse initiale | HIGH | DONE | Contexte et besoins initiaux identifiés dans le brief. | [#1](https://github.com/AbdellahGo/SmartSupport/issues/1) |
| S00-T02 | Consolider le cahier des charges | HIGH | DONE | Vérifier les exigences sur les PDF lorsqu’ils seront disponibles. | [#2](https://github.com/AbdellahGo/SmartSupport/issues/2) |
| S00-T03 | Consigner les validations de cadrage | HIGH | DONE | Tracer les choix de rôles, de stack et de modélisation confirmés dans le brief. | [#3](https://github.com/AbdellahGo/SmartSupport/issues/3) |

## S01 — User Stories et User Flows

- **Statut** — DONE
- **Milestone GitHub** — [#2](https://github.com/AbdellahGo/SmartSupport/milestone/2)
- **Objectif** — Formaliser les parcours et les règles métier.
- **Prérequis** — Cadrage S00.
- **Livrables** — User stories, parcours et catalogue métier.
- **Critères d’acceptation** — Les deux rôles, les cas d’échec et les règles ouvertes sont couverts.
- **Dépendances** — S00

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S01-T01 | Rédiger les user stories et leurs critères | HIGH | DONE | — | [#4](https://github.com/AbdellahGo/SmartSupport/issues/4) |
| S01-T02 | Valider les parcours et les routes | HIGH | DONE | — | [#5](https://github.com/AbdellahGo/SmartSupport/issues/5) |
| S01-T03 | Arbitrer les transitions, l’attribution et la gestion des comptes | HIGH | DONE | — | [#6](https://github.com/AbdellahGo/SmartSupport/issues/6) |

## S02 — Database Design

- **Statut** — IN PROGRESS
- **Milestone GitHub** — [#3](https://github.com/AbdellahGo/SmartSupport/milestone/3)
- **Objectif** — Finaliser les modèles et préparer les requêtes.
- **Prérequis** — Règles métier S01.
- **Livrables** — MCD, MLD, MPD, SQL et requêtes de vérification.
- **Critères d’acceptation** — Cardinalités, clés et contraintes de rôle cohérentes, avec cas de champs facultatifs vérifiés.
- **Dépendances** — S01

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S02-T01 | Finaliser le MCD et le MLD | HIGH | DONE | — | [#7](https://github.com/AbdellahGo/SmartSupport/issues/7) |
| S02-T02 | Concevoir le MPD et écrire le SQL | HIGH | IN PROGRESS | — | [#8](https://github.com/AbdellahGo/SmartSupport/issues/8) |
| S02-T03 | Préparer les requêtes et vérifier les contraintes | MEDIUM | TODO | — | [#9](https://github.com/AbdellahGo/SmartSupport/issues/9) |

## S03 — API Design et architecture technique

- **Statut** — TODO
- **Milestone GitHub** — [#4](https://github.com/AbdellahGo/SmartSupport/milestone/4)
- **Objectif** — Fixer les contrats et la séparation des couches.
- **Prérequis** — Parcours et modèle logique stabilisés.
- **Livrables** — Contrat REST, architecture et exemples Postman.
- **Critères d’acceptation** — Chaque route décrit ses entrées, sorties, erreurs et droits.
- **Dépendances** — S01, S02

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S03-T01 | Définir contrats, erreurs, pagination et permissions | HIGH | TODO | — | [#10](https://github.com/AbdellahGo/SmartSupport/issues/10) |
| S03-T02 | Valider les couches et arbitrer les choix techniques | HIGH | TODO | — | [#11](https://github.com/AbdellahGo/SmartSupport/issues/11) |
| S03-T03 | Préparer la collection Postman | MEDIUM | TODO | — | [#12](https://github.com/AbdellahGo/SmartSupport/issues/12) |

## S04 — Backend – Authentification et autorisations

- **Statut** — TODO
- **Milestone GitHub** — [#5](https://github.com/AbdellahGo/SmartSupport/milestone/5)
- **Objectif** — Protéger l’identité et les accès.
- **Prérequis** — Contrats API et méthode JWT arbitrée.
- **Livrables** — Authentification, contrôles de rôle et de propriété.
- **Critères d’acceptation** — Les accès croisés et les jetons invalides sont refusés.
- **Dépendances** — S02, S03

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S04-T01 | Mettre en place le hachage et la connexion | HIGH | TODO | — | [#13](https://github.com/AbdellahGo/SmartSupport/issues/13) |
| S04-T02 | Mettre en place JWT, RBAC et contrôle de propriété | HIGH | TODO | — | [#14](https://github.com/AbdellahGo/SmartSupport/issues/14) |
| S04-T03 | Vérifier les accès autorisés et interdits | HIGH | TODO | — | [#15](https://github.com/AbdellahGo/SmartSupport/issues/15) |

## S05 — Backend – Fonctionnalités métier

- **Statut** — TODO
- **Milestone GitHub** — [#6](https://github.com/AbdellahGo/SmartSupport/milestone/6)
- **Objectif** — Mettre en œuvre le traitement des tickets.
- **Prérequis** — Modèle physique et accès disponibles.
- **Livrables** — API métier tickets, produits, catégories et réponses.
- **Critères d’acceptation** — Création, consultation, réponse et clôture suivent les règles validées.
- **Dépendances** — S02, S03, S04

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S05-T01 | Réaliser la création et la consultation des tickets | HIGH | TODO | — | [#16](https://github.com/AbdellahGo/SmartSupport/issues/16) |
| S05-T02 | Réaliser la réponse et la clôture | HIGH | TODO | — | [#17](https://github.com/AbdellahGo/SmartSupport/issues/17) |
| S05-T03 | Intégrer les options métier retenues | MEDIUM | TODO | — | [#18](https://github.com/AbdellahGo/SmartSupport/issues/18) |

## S06 — Intégration de l’intelligence artificielle

- **Statut** — TODO
- **Milestone GitHub** — [#7](https://github.com/AbdellahGo/SmartSupport/milestone/7)
- **Objectif** — Assister le tri et la rédaction.
- **Prérequis** — API métier et fournisseur LLM choisi.
- **Livrables** — Classification, priorité, brouillons et gestion des indisponibilités.
- **Critères d’acceptation** — Une panne préserve le ticket et chaque envoi requiert une validation humaine.
- **Dépendances** — S03, S05

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S06-T01 | Intégrer la classification et la priorité | HIGH | TODO | — | [#19](https://github.com/AbdellahGo/SmartSupport/issues/19) |
| S06-T02 | Générer des brouillons à valider | HIGH | TODO | — | [#20](https://github.com/AbdellahGo/SmartSupport/issues/20) |
| S06-T03 | Vérifier l’indisponibilité, les quotas et le filtrage des données | HIGH | TODO | — | [#21](https://github.com/AbdellahGo/SmartSupport/issues/21) |

## S07 — UI/UX Design

- **Statut** — TODO
- **Milestone GitHub** — [#8](https://github.com/AbdellahGo/SmartSupport/milestone/8)
- **Objectif** — Concevoir les interfaces des deux rôles.
- **Prérequis** — User flows confirmés.
- **Livrables** — Maquettes et états d’interface.
- **Critères d’acceptation** — Les parcours principaux et les états vide, chargement et erreur sont couverts.
- **Dépendances** — S01

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S07-T01 | Concevoir les maquettes client et technicien | HIGH | TODO | — | [#22](https://github.com/AbdellahGo/SmartSupport/issues/22) |
| S07-T02 | Vérifier les parcours, la lisibilité et l’accessibilité | MEDIUM | TODO | — | [#23](https://github.com/AbdellahGo/SmartSupport/issues/23) |

## S08 — Frontend Development

- **Statut** — TODO
- **Milestone GitHub** — [#9](https://github.com/AbdellahGo/SmartSupport/milestone/9)
- **Objectif** — Intégrer les parcours à l’API.
- **Prérequis** — Maquettes et contrats exploitables.
- **Livrables** — Interfaces React et intégration TanStack Query.
- **Critères d’acceptation** — Les parcours convenus fonctionnent avec les états de chargement et d’erreur.
- **Dépendances** — S04, S05, S06, S07

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S08-T01 | Construire les écrans client | HIGH | TODO | — | [#24](https://github.com/AbdellahGo/SmartSupport/issues/24) |
| S08-T02 | Construire les écrans technicien | HIGH | TODO | — | [#25](https://github.com/AbdellahGo/SmartSupport/issues/25) |
| S08-T03 | Intégrer les requêtes, mutations et états réseau | HIGH | TODO | — | [#26](https://github.com/AbdellahGo/SmartSupport/issues/26) |

## S09 — Tests et cybersécurité

- **Statut** — TODO
- **Milestone GitHub** — [#10](https://github.com/AbdellahGo/SmartSupport/milestone/10)
- **Objectif** — Vérifier la conformité fonctionnelle et la sécurité.
- **Prérequis** — Parcours intégrés et environnement de test.
- **Livrables** — Plan de tests et résultats documentés.
- **Critères d’acceptation** — Les écarts sont reproductibles et les corrections prioritaires sont revérifiées.
- **Dépendances** — S06, S08

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S09-T01 | Exécuter et documenter les tests fonctionnels | HIGH | TODO | — | [#27](https://github.com/AbdellahGo/SmartSupport/issues/27) |
| S09-T02 | Vérifier les autorisations, les injections et les secrets | HIGH | TODO | — | [#28](https://github.com/AbdellahGo/SmartSupport/issues/28) |
| S09-T03 | Évaluer la protection renforcée contre les injections de prompt | LOW | TODO | — | [#29](https://github.com/AbdellahGo/SmartSupport/issues/29) |

## S10 — Déploiement et documentation

- **Statut** — TODO
- **Milestone GitHub** — [#11](https://github.com/AbdellahGo/SmartSupport/milestone/11)
- **Objectif** — Préparer la livraison et la démonstration.
- **Prérequis** — Tests exécutés et hébergement choisi.
- **Livrables** — Livraison, guide de mise en service et dossier pédagogique.
- **Critères d’acceptation** — La mise en service est reproductible et la démonstration couvre les parcours demandés.
- **Dépendances** — S09

| ID | Tâche | Priorité | Statut | Note | GitHub Issue |
| --- | --- | --- | --- | --- | --- |
| S10-T01 | Préparer le déploiement et les variables d’environnement | HIGH | TODO | — | [#30](https://github.com/AbdellahGo/SmartSupport/issues/30) |
| S10-T02 | Finaliser le dossier, les guides et la démonstration | MEDIUM | TODO | — | [#31](https://github.com/AbdellahGo/SmartSupport/issues/31) |
