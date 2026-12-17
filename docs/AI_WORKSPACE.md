# SmartSupport — Organisation de l'environnement IA

> **Statut : ACCEPTED — architecture validée par Project Management avec modifications CHG-01 à CHG-05, approuvées par l’étudiant.**  
> Version : 1.1 — 30 novembre 2026  
> Répartition actualisée pour S02-T01 sur instruction de l’étudiant.

## 1. Objectif et périmètre

L’étudiant écrit le SQL, développe le backend et une partie du frontend, puis assure le déploiement. L’IA prend en charge la documentation, la modélisation, les contrôles répétitifs et les décisions techniques courantes compatibles avec les choix validés.

GitHub est la source documentaire principale. Lire les Markdown versionnés sur la branche de référence, comparer les changements locaux et signaler les écarts avant publication. Les copies ChatGPT servent de contexte. Les statuts relèvent de Projects et les dépendances des issues.

Dans le diagramme de collaboration, l’étape de réalisation par l’étudiant concerne sa part du travail. Un seul responsable regroupe les contrôles et les résultats dans un rapport. Tracer les choix courants et leurs sources sans multiplier les validations intermédiaires. Soumettre les écarts de périmètre, de sécurité, de stack ou de règle validée à PM et à l’étudiant. Conserver la revue des livrables et demander une autorisation explicite groupée avant toute écriture GitHub, tout commit ou push.

Organiser la collaboration entre les conversations ChatGPT, Codex, GitHub et l'étudiant, développeur principal du projet BTS SIO SLAM SmartSupport. Cette organisation doit favoriser l'apprentissage, limiter les répétitions de contexte et éviter les décisions contradictoires.

Ce document ne modifie ni la stack validée, ni le MCD, ni le backlog, ni la roadmap. Il ne remplace pas les instructions permanentes du projet. Aucun assistant spécialisé ne valide seul une tâche ou une décision transverse. Les implémentations complètes sont fournies uniquement sur demande explicite.

**Principes :** une source de référence par information, une tâche principale active à la fois, un responsable par tâche, contexte minimal pertinent, validation humaine, preuves de tests, création progressive des assistants.

## 2. Architecture cible des conversations

Les identifiants ci-dessous concernent les conversations, pas les issues GitHub. Les sprints indiquent les domaines d'intervention et ne changent pas la roadmap.

| Conversation | Responsabilités | Limites | Sprints |
|---|---|---|---|
| 00 — Project Management | Sélection des tâches, dépendances, arbitrage, validation et suivi | Déléguer les travaux spécialisés ; ne pas déclarer DONE sans preuves | Tous |
| 01 — Business Analysis & User Flows | Exigences, règles métier, User Stories, parcours et critères d'acceptation | Pas de choix d'architecture ou d'implémentation autonome | S00–S01 |
| 02 — Database Engineering | MCD, MLD, MPD, PostgreSQL, intégrité des données | Ne pas modifier le modèle validé ou inventer des règles métier | S02 |
| 03 — Backend & API Engineering | API REST, Fastify, MVC, JWT, Zod, accès aux données | Respecter le modèle, les règles métier et les décisions IA | S03–S05 |
| 04 — AI Integration | Fournisseur LLM, classification, urgence, copilote, validation des sorties et résilience | Pas d'envoi automatique ; pas de données personnelles non filtrées | S06 |
| 05 — UI/UX Design | Parcours visuels, maquettes, ergonomie, accessibilité et états d'écran | Pas d'implémentation React ni de fonctionnalités non validées | S07 |
| 06 — Frontend Engineering | React, TanStack Query, composants et intégration API | Ne pas changer seul les contrats API ou contourner les autorisations | S08 |
| 07 — QA & Cybersecurity | Tests, Postman, sécurité, revue de code indépendante | Pas de refactorisation non autorisée ni de résultats inventés | Tous, surtout S09 |
| 08 — Dev Environment, Git & Deployment | Git, LazyGit, GitHub CLI, Codex, environnement et hébergement | Pas de Docker, ni de modification distante non autorisée | Tous, surtout S10 |
| 09 — Debug & Learning | Diagnostic ciblé, explication des erreurs et apprentissage | Ne pas reprendre la propriété d'une tâche ni changer l'architecture | Tous |
| 10 — AI Workspace Architect | Organisation des assistants, prompts, transferts et optimisation du contexte | Ne pas développer, attribuer ou valider les tâches | Transversal |

**Regroupements validés :** API et authentification avec Backend ; modélisation et SQL avec Database ; Git, LazyGit, Codex, environnement et déploiement dans un même assistant ; tests, sécurité et revue indépendante ensemble. UI/UX reste distinct du Frontend, et AI Integration du Backend. Codex est un outil d'exécution utilisable par chaque spécialiste, pas un responsable de tâche supplémentaire.

## 3. Création progressive (Just-in-time)

- Conserver **00 — Project Management** et **10 — AI Workspace Architect**, déjà existantes.
- Créer **01 — Business Analysis & User Flows** en premier, conformément à la validation du 30 novembre 2026. Son activation sur une tâche dépend de l'état réel du backlog et des prérequis.
- Créer **08 — Dev Environment, Git & Deployment** uniquement si un besoin immédiat de Git, LazyGit, configuration ou Codex le justifie. Sinon, attendre ; le déploiement lui-même relève de S10.
- Créer 02, 03, 04, 05 et 06 lorsque les tâches de leurs domaines deviennent accessibles, dans l'ordre des dépendances.
- Créer 07 dès qu'une revue indépendante est nécessaire, sans attendre S09 ; créer 09 si un diagnostic ou un apprentissage approfondi le justifie.

Les onze conversations constituent une architecture cible, non une obligation de toutes les créer. Seul le prompt de 01 — Business Analysis & User Flows est autorisé à ce stade. Attendre un Task Brief avant toute tâche. Les autres prompts seront préparés uniquement selon les besoins.

### Organisation cible

```mermaid
flowchart TD
    E[Étudiant] <--> P[00 - Project Management]
    P <--> A[01 à 09 - Spécialistes selon les besoins]
    P <--> W[10 - AI Workspace Architect]
    E <--> C[Codex - actions autorisées]
    P <--> G[GitHub Projects - suivi]
    C <--> D[Documents versionnés et code]
```

Les assistants spécialisés restent dans ChatGPT Projects. Codex intervient pour inspecter le dépôt, effectuer les actions locales autorisées, exécuter les tests et maintenir la documentation. La continuité entre ordinateurs repose sur le dépôt Git, les documents versionnés et les rapports ciblés, non sur la synchronisation des historiques Codex.

## 4. Workflow de collaboration

```mermaid
flowchart TD
    G[GitHub Projects : issue et dépendances] --> P[00 - Project Management : vérifier et sélectionner]
    P -->|Task Brief| A[Assistant spécialisé responsable]
    A --> E[Étudiant : réaliser le travail]
    E <-->|Diagnostic si nécessaire| D[09 - Debug & Learning]
    E <-->|Actions autorisées| C[Codex : fichiers, commandes, tests]
    E --> R[Assistant responsable : relire et vérifier]
    R <-->|Revue indépendante si nécessaire| Q[07 - QA & Cybersecurity]
    R -->|Handoff Report| V[Project Management : vérifier les critères]
    V --> J{Validation obtenue ?}
    J -->|Non| A
    J -->|Oui| T[Validation technique attestée]
    T --> U[Actualiser GitHub après autorisation]
    U --> K[Contrôler le statut réellement enregistré]
    K --> S[Synchroniser la documentation locale]
```

1. Project Management vérifie l'issue existante, son statut et ses dépendances, puis transmet un Task Brief.
2. Le spécialiste explique l'objectif, les prérequis, les notions, les contraintes, le livrable et les critères d'acceptation. La répartition du §1 détermine qui réalise chaque partie.
3. Debug & Learning et Codex interviennent uniquement si nécessaire, sans transfert de propriété de la tâche. Les actions locales et distantes respectent les autorisations.
4. Le spécialiste vérifie le livrable, sollicite QA selon le risque et transmet un Handoff Report avec les preuves disponibles.
5. Project Management valide ou demande des corrections. Après validation et autorisation, GitHub est actualisé puis le suivi local est synchronisé (`node docs/refresh-github-project.cjs`, si disponible et approprié).

### Cycle de vie d'une tâche

```mermaid
stateDiagram-v2
    [*] --> TODO
    TODO --> IN_PROGRESS: Attribution et prérequis vérifiés
    IN_PROGRESS --> IN_REVIEW: Livrable et preuves transmis
    IN_REVIEW --> DONE: Validation et statut GitHub confirmé
    IN_REVIEW --> IN_PROGRESS: Corrections requises
    IN_PROGRESS --> BLOCKED: Obstacle empêchant la poursuite
    IN_REVIEW --> BLOCKED: Obstacle empêchant la validation
    BLOCKED --> IN_PROGRESS: Obstacle résolu, reprise
    BLOCKED --> IN_REVIEW: Obstacle résolu, reprise de revue
    DONE --> IN_PROGRESS: Réouverture exceptionnelle après arbitrage
```

Les noms `IN_PROGRESS` et `IN_REVIEW` du diagramme représentent les statuts GitHub **IN PROGRESS** et **IN REVIEW**. Le spécialiste propose un statut ; Project Management coordonne les changements officiels. DONE exige des critères satisfaits et les vérifications nécessaires réellement effectuées. Une tâche dépendante ne démarre pas avant validation de ses prérequis. Une tâche DONE peut exceptionnellement être rouverte après arbitrage de Project Management et de l’étudiant ; les dépendances affectées sont alors réévaluées. Une tâche BLOCKED reprend vers IN PROGRESS ou IN REVIEW selon le travail restant. Distinguer résultat de validation technique, statut proposé et statut réellement constaté dans GitHub ; sans confirmation, indiquer « non vérifié » ou « mise à jour en attente ».

## 5. Gestion du contexte et sources de référence

| Information | Source de référence |
|---|---|
| Exigences officielles | `SmartSupport.pdf` |
| Modèle initial (historique) | `data base end project instraction.pdf` |
| Décisions validées | `docs/DECISIONS.md` |
| Spécifications et livrables | Documents techniques versionnés |
| Statuts et avancement | GitHub Projects |
| Tâches et dépendances | GitHub Issues / Projects ; `docs/BACKLOG.md` pour leur spécification documentée |
| Résumé de l'état | `docs/PROJECT_STATE.md` |
| Présentation documentaire | `docs/index.html` |
| Implémentation et preuves | Dépôt Git, résultats de tests et rapports pertinents |
| Échanges pédagogiques | Conversations ChatGPT |

Les décisions validées remplacent les anciennes propositions sans annuler les exigences officielles. En cas d'incompatibilité, signaler le conflit à Project Management. Le modèle initial de données n'écrase pas les cardinalités corrigées.

Les documents versionnés du dépôt constituent les références techniques ; les copies importées dans ChatGPT sont des snapshots dont la fraîcheur doit être contrôlée. Avant chaque nouvelle tâche, consulter les sources pertinentes et AI_WORKSPACE.md, demander uniquement les extraits manquants si nécessaire. Actualiser les documents concernés après un changement significatif ou une tâche terminée, pas après chaque message.

### Quatre niveaux de contexte

| Niveau | Contenu |
|---|---|
| 1 — Global | Instructions permanentes, stack, rôles, exigences, sécurité, pédagogie |
| 2 — Spécialisé | Mission, responsabilités, limites et références du spécialiste |
| 3 — Tâche | Task Brief, issue actuelle, décisions applicables, critères et dépendances |
| 4 — Travail | Extraits de code, erreurs, logs et résultats utiles au problème actuel |

Les conversations ne sont pas supposées synchronisées automatiquement. Fournir les extraits nécessaires si les fichiers ne sont pas accessibles. Référencer une version, une date ou un commit lorsque cela est possible ; revérifier les statuts avant attribution et validation. Si une conversation devient trop longue, utiliser un Progress Snapshot pour reprendre sans recopier l'historique.

### Gestion des décisions transverses

```mermaid
flowchart LR
    A[Spécialiste : proposition] -->|Decision Record| P[Project Management + étudiant]
    P -->|Acceptée| D[docs/DECISIONS.md]
    D --> S[Spécialistes concernés]
    P -->|Refusée ou à revoir| A
```

Ne jamais transformer une proposition en décision validée implicitement. Si une correction implique un changement hors périmètre, suspendre cette partie et demander un arbitrage.

## 6. Formats de communication

Ces modèles sont à copier au besoin. Ils ne nécessitent pas cinq nouveaux fichiers permanents. Les champs non applicables peuvent être indiqués `N/A` ; les éléments non vérifiés doivent être signalés.

### Métadonnées communes (CHG-02)

Ajouter aux cinq formats, selon leur pertinence et disponibilité :

```markdown
- Branche Git / commit ou version :
- État du working tree (propre, modifié, non vérifié, N/A) :
- Sources consultées / versions :
- Date de vérification :
- Documentation actualisée :
- Synchronisations restantes :
```

Ne jamais inventer ces métadonnées. Pour une tâche purement fonctionnelle, utiliser N/A si un champ Git est sans objet ; distinguer ce cas d’une information non vérifiée.

### Task Brief — Project Management → spécialiste

```markdown
# TASK BRIEF
- Task ID / GitHub Issue / Sprint :
- Assistant responsable :
- Statut et date de vérification :
- Objectif :
- Dépendances et prérequis :
- Décisions applicables / références :
- Instructions, contraintes et hors périmètre :
- Livrable :
- Critères d'acceptation :
- Tests nécessaires :
```

### Handoff Report — spécialiste → Project Management

```markdown
# HANDOFF REPORT
- Task ID / Issue / Assistant / Date :
- Travail réalisé et livrables :
- Fichiers modifiés :
- Critères d'acceptation : résultat et preuve pour chacun
- Tests réellement exécutés et résultats :
- Tests non exécutés :
- Décisions appliquées / nouvelles propositions :
- Blocages et risques :
- Validation technique : validée / à corriger / non vérifiée
- Statut proposé :
- Statut GitHub réellement constaté / mise à jour en attente :
- Prochaine action :
```

### Progress Snapshot — reprise de contexte

```markdown
# PROGRESS SNAPSHOT
- Conversation / Date / Sprint / Task ID :
- Version ou commit si connu :
- Terminé / En cours / Restant :
- Décisions et références indispensables :
- Approche retenue :
- Derniers tests et problèmes connus :
- Point exact de reprise / prochaine action :
```

### Decision Record — proposition et arbitrage

```markdown
# DECISION RECORD
- Decision ID / Date / Auteur :
- Tâches concernées :
- Statut : PROPOSED / ACCEPTED / REJECTED / SUPERSEDED
- Contexte et problème :
- Options étudiées :
- Solution proposée ou retenue :
- Justification, conséquences et contraintes :
- Validation obtenue :
- Documents à actualiser / décision remplacée :
```

### Bug Report — diagnostic ciblé

```markdown
# BUG REPORT
- Task ID / Environnement / Version ou commit :
- Fichiers concernés :
- Comportement attendu / observé :
- Message d'erreur exact :
- Étapes de reproduction :
- Extrait de code pertinent :
- Hypothèses et solutions déjà essayées :
- Correction proposée :
- Test de reproduction et résultat :
- Résolu : OUI / NON / NON VÉRIFIÉ
```

**Conservation :** Task Brief et Handoff dans les conversations et, si utile, dans l'issue existante ; Snapshot dans la conversation de reprise ; décisions acceptées dans `docs/DECISIONS.md` ; Bug Report dans la conversation ou l'issue concernée si un suivi durable est nécessaire. Ne pas recréer les issues existantes.

## 7. Optimisation et contrôles

- Transmettre uniquement les décisions, fichiers et dépendances utiles ; éviter la copie systématique du backlog et des instructions générales.
- Cibler les actions Codex et les revues selon le périmètre et le risque ; distinguer les tests exécutés des tests seulement proposés.
- Ne pas multiplier les fichiers de suivi, les MCP ou les outils multi-agents sans besoin concret.
- Ne jamais transmettre de secrets ; préserver les règles de sécurité et de confidentialité du projet.
- Vérifier l'existence et le contenu d'un éventuel `AGENTS.md` avant d'ajouter des règles pour Codex.

### Documentation visuelle (CHG-05, consigne historique)

Intégrer les quatre diagrammes (organisation, collaboration, cycle de vie, décisions) dans `docs/index.html` via le prompt Codex préparé par Project Management, après autorisation. Vérifier également `AGENTS.md` pour la continuité des instructions. Contrôler le rendu HTML et la compatibilité avec le script de rafraîchissement. Ces actions locales restent à effectuer ou à confirmer ; ce document ne constitue pas une preuve de leur réalisation.

## 8. Validation et points à vérifier (historique de la v1.1)

État communiqué lors de la préparation : 11 milestones, 31 issues, 53 dépendances, S00-T01 en IN REVIEW et 30 tâches en TODO. **Ces données ne sont pas revérifiées dans le dépôt privé** et ne doivent pas servir de statut actuel sans contrôle.

- [x] Architecture, responsabilités, création progressive, workflow et formats validés.
- [x] CHG-01 à CHG-05 approuvés par l’étudiant le 30 novembre 2026.
- [x] Fastify accepté selon la confirmation de l’étudiant : le choix du framework est libre. Reporter cette confirmation dans DECISIONS.md (DEC-003, DEC-007), PROJECT_STATE.md et les autres références concernées via Project Management / Codex. Pas de vérification indépendante auprès du professeur.
- [ ] Vérifier GitHub Projects, les Markdown versionnés et le script de synchronisation avant toute action dépendante.
- [ ] Intégrer les diagrammes dans docs/index.html et vérifier AGENTS.md.
- [ ] Actualiser les références concernant Fastify et remplacer le snapshot ChatGPT par la version 1.1.
- [ ] Arbitrer les autres choix techniques et métier aux sprints concernés.

### Décision de Project Management

- Rapport du 29 novembre 2026 : ACCEPTED WITH CHANGES (CHG-01 à CHG-05).
- Approbation de l’étudiant : 30 novembre 2026.
- Conversation autorisée : 01 — Business Analysis & User Flows uniquement, en plus de 00 et 10 existantes.
- Activation conditionnée à un Task Brief et à la vérification des prérequis par Project Management.

Ne pas commencer le développement à partir de ce document seul.

## 9. Références et limites

Synthèse de la proposition AI Workspace Architect et des instructions permanentes SmartSupport, avec prise en compte des deux PDF fournis lors de l'analyse précédente. Le dépôt privé, les fichiers Markdown locaux et les statuts GitHub n'ont pas été inspectés directement. L’architecture et les modifications sont validées ; leur application dans le dépôt et la synchronisation restent à confirmer. Aucun fichier du dépôt, statut, MCD ou code applicatif n'a été modifié.
