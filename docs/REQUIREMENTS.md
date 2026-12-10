# SmartSupport — Cahier des charges consolidé

**Version 1.0 — 03/12/2026**  
**Tâche :** S00-T02 · [Issue #2](https://github.com/AbdellahGo/SmartSupport/issues/2)  
**Auteur :** 01 — Business Analysis & User Flows  
**Validation PM :** ACCEPTED le 03/12/2026 par 00 — Project Management.  
**Approbation étudiante :** choix U1–U3 approuvés, dont la validation groupée U3 (19/19).  
**Intégration :** `docs/REQUIREMENTS.md` présent sur `main`.\
**GitHub vérifié le 03/12/2026 lors de la finalisation de S00 :** issue #2 fermée avec le motif `completed`, deux critères cochés et carte `DONE` dans Project #5.

## 1. Contexte et objectif

TechSolutions France édite des logiciels de gestion pour les PME. Son service d'assistance reçoit de nombreuses demandes, dont le classement manuel et les réponses répétitives mobilisent les techniciens. SmartSupport doit centraliser les tickets, permettre leur suivi et faciliter leur traitement par un copilote IA, sans automatiser l'envoi des réponses.

Le projet vise les compétences du BTS SIO SLAM mentionnées dans le sujet : assistance et travail en mode projet (bloc 1), conception applicative et gestion des données (bloc 2), protection des données et sécurisation des usages (bloc 3). Les demandes d'évolution figurent dans le contexte professionnel, mais aucune quatrième catégorie n'est imposée.

## 2. Sources et convention

| Référence | Source | Nature |
|---|---|---|
| P1 | SmartSupport.pdf, p. 1 | Sujet officiel : fonctionnalités et contexte |
| P2 | SmartSupport.pdf, p. 2 | Sujet officiel : contraintes techniques et sécurité |
| H1 | data base end project instraction.pdf, p. 1 | Modèle historique, non normatif |
| D | docs/DECISIONS.md | DEC-001 à DEC-008, version distante consultée le 03/12/2026 |
| I | docs/index.html, sections Périmètre et rôles, Règles métier, Modèle de données, Architecture technique | Analyse initiale et propositions ; RG-001 à RG-015 existantes |
| B | docs/BACKLOG.md ; docs/PROJECT_STATE.md | Suivi documenté et preuve de revue S00-T01 |
| W | docs/AI_WORKSPACE.md v1.1 | Processus de collaboration et validation |
| TB | Task Brief S00-T02 | Objectif, périmètre et prérequis |
| U1 | Choix fonctionnels de l'étudiant, conversation S00-T02 | Attribution, statuts, fonctionnalités complémentaires |
| U2 | Réponse de l'étudiant à l'étape 2 | Nom d'entreprise obligatoire, refus de messages avant attribution, autres règles |
| U3 | Validation groupée du 03/12/2026 (19/19) | Choix techniques, sécurité, règles et documentation |

**Nature :** O = obligatoire selon le sujet officiel ; C = complément projet (contraignant lorsqu'il est retenu) ; B = bonus. **Priorité :** H = HIGH, M = MEDIUM, L = LOW. Ces priorités ne sont pas celles des issues. Les lignes marquées « reporté » ne font pas partie du périmètre de livraison V1. Les choix U1–U3, approuvés par l’étudiant, sont formalisés dans [DECISIONS.md v1.1](DECISIONS.md), accepté le 03/12/2026 par Project Management. Les identifiants EF/ET/ES complètent, sans remplacer, les RG et DEC existantes. La numérotation reprend les références de travail de la conversation et ajoute les exigences manquantes.

## 3. Acteurs et périmètre

- CLIENT : inscription autonome, authentification, création et suivi de ses propres tickets, échanges pendant le traitement.
- TECHNICIAN : authentification, consultation et filtrage, prise en charge volontaire, traitement manuel ou assisté, libération, clôture.
- LLM : service utilisé exclusivement par le backend ; aucun rôle utilisateur. Aucun ADMIN.
- Comptes techniciens et produits préparés par seed, sans interface d'administration en V1.

## 4. Matrice de traçabilité fonctionnelle

| ID | Exigence | Source | Nature | Priorité | Décision / question |
|---|---|---|---|---|---|
| EF-001 | Créer un ticket avec titre, description détaillée et produit concerné. | P1 | O | H | DEC-001 ; RG-002 |
| EF-002 | Consulter la liste de ses propres tickets. | I ; TB | C | H | RG-003 ; DEC-001 |
| EF-003 | Consulter les détails et suivre le statut de son ticket. | P1 ; I | O | H | RG-003 ; DEC-005 |
| EF-004 | Lire les réponses effectivement envoyées par le technicien. | I ; TB | C | H | DEC-004 ; RG-003 |
| EF-005 | Envoyer des messages uniquement sur ses tickets EN_COURS. | U1 ; U2 ; U3 | C | H | DEC-006 ; RG-014 |
| EF-006 | Consulter les tickets fermés en lecture seule. | U1 | C | H | DEC-005 ; RG-011 |
| EF-007 | S'inscrire avec email unique, mot de passe et nom d'entreprise obligatoire ; rôle CLIENT imposé. | U1 ; U2 ; D | C | H | DEC-001 ; DEC-005/006 ; Q01 |
| EF-008 | Se connecter avec email et mot de passe. | I ; U1 | C | H | DEC-003 |
| EF-009 | Se déconnecter. | U1 | C | H | DEC-007 ; Q07 |
| EF-010 | Consulter son profil. | U1 | C | L | Reporté |
| EF-011 | Modifier ses informations personnelles. | U1 | C | L | Reporté ; Q01 |
| EF-012 | Classifier automatiquement le ticket à sa création : Bug, Demande d'information, Facturation. | P1 ; H1 | O | H | RG-005 ; DEC-002 |
| EF-013 | Déterminer automatiquement l'urgence : FAIBLE, MOYEN, CRITIQUE. | P1 ; H1 | O | H | RG-005 ; DEC-002 |
| EF-014 | Générer une ébauche de solution cohérente à partir du ticket, sur demande du technicien. | P1 | O | H | DEC-004 ; RG-008 |
| EF-015 | Générer une nouvelle ébauche à partir des échanges pertinents, filtrés. | U1 ; U3 | C | H | DEC-006 |
| EF-016 | Maintenir le traitement manuel en cas de panne IA, sans perdre le ticket. | TB ; D ; U3 | C | H | DEC-002 ; RG-006 |
| EF-017 | Permettre au technicien de se connecter et se déconnecter. | U1 ; I | C | H | DEC-003 ; Q07 |
| EF-018 | Consulter les tickets disponibles à l'attribution ; les tickets attribués ne figurent plus dans cette file. | U1 ; I | C | H | DEC-005 ; Q02 |
| EF-019 | Fournir un tableau de bord technicien filtrable par urgence. | P1 | O | H | RG-004 |
| EF-020 | Consulter les détails d'un ticket selon les droits autorisés. | I ; U1 | C | H | DEC-005 ; Q02 |
| EF-021 | S'attribuer volontairement un ticket disponible ; plusieurs tickets par technicien, un seul responsable par ticket. | U1 ; D | C | H | DEC-002/005 ; RG-007/013 |
| EF-022 | Libérer un ticket EN_COURS pour permettre sa reprise et conserver tous les échanges. | U1 ; U2 | C | H | DEC-005 ; Q03 |
| EF-023 | Consulter ses tickets attribués. | U1 | C | H | DEC-005 |
| EF-024 | Consulter ses tickets traités : tickets fermés dont on est le dernier responsable. | U1 ; U3 | C | M | DEC-005/006 ; Q03 |
| EF-025 | Rédiger une réponse manuellement. | U1 ; U3 | C | H | DEC-004 |
| EF-026 | Proposer sur l'interface technicien une action de génération d'ébauche IA. | P1 | O | H | DEC-004 ; RG-008 ; lié à EF-014 |
| EF-027 | Relire et modifier si nécessaire l'ébauche, puis la valider explicitement avant envoi ; jamais d'envoi automatique. | P1 ; H1 ; D | O | H | DEC-004 ; RG-008 |
| EF-028 | Échanger plusieurs messages dans un même ticket EN_COURS ; conserver les auteurs et le contenu. | U1 ; U3 ; I | C | H | DEC-006 ; RG-009/014 |
| EF-029 | Clôturer un ticket par le technicien responsable. | P1 ; U1 | O | H | RG-004 ; DEC-005 |
| EF-030 | Utiliser trois statuts : OUVERT, EN_COURS, FERME ; pas de réouverture en V1. | U1 | C | H | DEC-005 ; RG-010/011 |
| EF-031 | Confirmer la clôture avant de l'exécuter. | U2 | C | H | DEC-005 ; Q03 |
| EF-032 | Préparer les comptes techniciens par seed, avec mots de passe hachés. | U1 | C | H | DEC-005 ; RG-012 |
| EF-033 | Préparer le référentiel produits par seed. | U1 | C | H | DEC-005 ; RG-012 |
| EF-034 | Corriger manuellement la catégorie et la priorité par un technicien autorisé. | U1 | C | H | DEC-005 ; Q02/Q04 |
| EF-035 | Filtrer les tickets par statut. | U1 | C | H | DEC-006 ; Q05 |
| EF-036 | Rechercher par titre et numéro de ticket. | U1 | C | M | DEC-006 ; Q05 |
| EF-037 | Filtrer par catégorie. | U1 | C | M | DEC-006 ; Q05 |
| EF-038 | Afficher des statistiques simples de tableau de bord. | U1 | C | M | DEC-006 ; Q05 |
| EF-039 | Relancer manuellement une classification IA échouée. | U1 ; U3 | C | M | DEC-006/007 ; Q04 |
| EF-040 | Interdire la modification et la suppression du ticket initial par les utilisateurs. | U1 | C | H | DEC-005 ; Q10 (droits RGPD distincts) |
| EF-041 | Conserver le ticket si le tri échoue ; catégorie et priorité non renseignées et tri manquant identifiable. | D ; I ; U2 | C | H | DEC-002 ; RG-006 ; Q04 |
| EF-042 | Permettre au LLM de s'appuyer sur une base de connaissances JSON/Markdown. | P1 (à envisager) ; U1 | C | L | Reporté, DEC-006 |
| EF-043 | Limiter l'application à CLIENT et TECHNICIAN ; aucun ADMIN. | TB ; D | C | H | DEC-001 ; RG-001 |

**Précision EF-041 (ARB-13).** En cas d’échec du tri initial, catégorie et priorité restent absentes en l’absence de correction humaine valide concurrente. Une correction humaine valide est conservée et le résultat d’une analyse devenue obsolète est ignoré. Voir [DEC-002 et DEC-007](DECISIONS.md) et [RG-005/006](BUSINESS_RULES.md#7-classement-et-validation-ia).

## 5. Matrice de traçabilité technique

| ID | Exigence | Source | Nature | Priorité | Décision / question |
|---|---|---|---|---|---|
| ET-001 | Application web avec architecture MVC ; adaptation aux API REST sans templates serveur. | P1 ; P2 ; D | O | H | DEC-003 |
| ET-002 | Utiliser une base de données relationnelle. | P2 | O | H | DEC-003 |
| ET-003 | Consommer une API REST externe pour l'intégration IA. | P1 ; P2 | O | H | DEC-003/007 ; Q08 |
| ET-004 | Gérer les erreurs d'API externe, notamment timeout et quota dépassé. | P2 | O | H | Q08 ; ET-015 |
| ET-005 | Frontend React, TanStack Query, architecture par composants et pages ; API REST HTTP/JSON. | D ; U2 | C | H | DEC-003 ; Q06 |
| ET-006 | Backend Node.js et Fastify ; séparation routes, contrôleurs, modèles et validation. | D ; U2 | C | H | DEC-003 ; Q06 |
| ET-007 | PostgreSQL. | D | C | H | DEC-003 |
| ET-008 | TypeScript frontend et backend. | U3 | C | H | DEC-007 |
| ET-009 | Tailwind CSS. | U3 | C | H | DEC-007 |
| ET-010 | React Router. | U3 | C | H | DEC-007 ; Q06 |
| ET-011 | Vite. | U3 | C | H | DEC-007 |
| ET-012 | node-postgres (pg) et SQL direct, sans ORM. | U3 | C | H | DEC-007 |
| ET-013 | Git, GitHub et Postman ; ni Express ni Docker. | D | C | H | DEC-003 |
| ET-014 | Zod pour validation serveur, et frontend pour ergonomie ; ne pas se fier au contrôle client. | D ; U2 | C | H | DEC-003 ; ES-006 |
| ET-015 | Timeout IA configurable, valeur initiale 30 secondes ; aucune relance automatique en V1 ; traitement manuel sans fournisseur de secours. | U3 | C | H | DEC-007 ; Q08 |
| ET-016 | Évaluer OpenRouter comme candidat ; aucun fournisseur définitif choisi. | U3 | C | H | DEC-007 ; Q08 |
| ET-017 | Sauvegarder le ticket avant appel IA ; valider les valeurs retournées avant enregistrement. | I ; U2 | C | H | DEC-002 ; RG-005/006 |
| ET-018 | Conserver cinq entités principales et les cardinalités acceptées ; email unique, rôles contrôlés. | H1 ; D ; TB | C | H | DEC-001/002 ; Q01/Q09 |
| ET-019 | Utiliser une messagerie texte classique sans exigence de temps réel ; modalités d'actualisation à définir. | U1 | C | H | DEC-006 ; Q05/Q06 |

## 6. Matrice de traçabilité sécurité

| ID | Exigence | Source | Nature | Priorité | Décision / question |
|---|---|---|---|---|---|
| ES-001 | Hacher les mots de passe avec Argon2id. | D ; U3 | C | H | DEC-003/007 |
| ES-002 | Ne jamais stocker de mot de passe en clair. | D ; U3 | C | H | RG-015 |
| ES-003 | Vérifier signature et expiration du JWT côté serveur. | D ; U3 | C | H | DEC-003/007 ; Q07 |
| ES-004 | Contrôler les permissions selon le rôle côté serveur. | D ; U3 | C | H | DEC-001/003 |
| ES-005 | Vérifier la propriété des tickets ; interdire l'accès aux tickets d'autrui pour CLIENT. | TB ; I ; U3 | C | H | RG-003 ; DEC-003 |
| ES-006 | Valider les entrées reçues côté serveur avec Zod. | D ; U3 | C | H | DEC-003 |
| ES-007 | Employer des requêtes SQL paramétrées. | D ; U3 | C | H | DEC-003 |
| ES-008 | Protéger strictement les clés API dans .env côté serveur. | P2 | O | H | DEC-003/004 |
| ES-009 | Exclure les fichiers contenant des secrets du dépôt Git. | P2 | O | H | DEC-003 |
| ES-010 | Filtrer ou anonymiser les données personnelles avant transmission au LLM, y compris les échanges ; ne pas promettre une anonymisation complète. | P2 ; U3 | O | H | Q08/Q10 |
| ES-011 | Contrôler les sorties IA : schéma, catégories/priorités autorisées, contenu non fiable. | I ; U3 | C | H | RG-005 ; DEC-004 |
| ES-012 | Imposer validation humaine avant tout envoi d'une réponse IA ; brouillon invisible au client. | P1 ; D | O | H | DEC-004 ; EF-027 |
| ES-013 | Ne pas exposer les erreurs internes ou secrets au client. | U3 | C | H | Q06 |
| ES-014 | Interdire l'inscription publique avec rôle TECHNICIAN ; attribuer CLIENT côté serveur. | U1 ; U3 | C | H | DEC-001/005 |
| ES-015 | Garantir qu'une seule attribution concurrente du même ticket réussit. | U2 ; U3 | C | H | DEC-005 ; Q09 |
| ES-016 | Vérifier les restrictions de statut et de responsabilité côté serveur. | U3 | C | H | DEC-005 ; Q02/Q03 |
| ES-017 | HTTPS en production. | U3 | C | H | Q11 |
| ES-018 | Afficher les messages et sorties IA sans exécuter de HTML/JavaScript malveillant. | U3 | C | H | DEC-003 |
| ES-019 | Stocker le JWT dans un cookie HttpOnly, Secure en production, SameSite adapté et protections CSRF nécessaires. | U3 | C | H | DEC-007 ; Q07 |
| ES-020 | Limiter les tentatives de connexion et appels IA (rate limiting). | U3 | C | H | Q07/Q08 |
| ES-021 | Configurer CORS de manière restrictive. | U3 | C | H | Q06/Q11 |
| ES-022 | Journaliser simplement les erreurs techniques sans mots de passe, tokens ni contenu personnel inutile. | U3 | C | M | Q10/Q11 |
| ES-023 | Encadrer le System Prompt, séparer instructions et données non fiables ; aucun pouvoir d'envoi donné au LLM. | Instructions projet ; U3 (protections de base) | C | H | DEC-004 ; Q08 |
| ES-024 | Évaluer une protection renforcée contre les injections de prompt. | P2 (« Pour aller plus loin ») ; B | B | L | S09-T03 |
| ES-025 | Réserver les appels LLM au backend. | D | C | H | DEC-004 |

## 7. Cycle de vie retenu pour le cadrage

| Événement | Avant | Après | Conditions |
|---|---|---|---|
| Création | — | OUVERT | Client authentifié ; aucun technicien ; produit obligatoire |
| Attribution | OUVERT | EN_COURS | Technicien authentifié ; une seule prise concurrente réussit |
| Libération | EN_COURS | OUVERT | Responsable actuel ; confirmation explicite ; retirer l'attribution, conserver tous les messages |
| Échange | EN_COURS | EN_COURS | Client propriétaire ou technicien responsable uniquement |
| Clôture | EN_COURS | FERME | Responsable actuel ; confirmation ; conserver dernier responsable et messages ; réponse préalable, accord client et classement complet non requis |

OUVERT et FERME : lecture des messages déjà envoyés autorisée aux acteurs habilités, aucun nouveau message. FERME : pas de réouverture en V1. Les droits de lecture, la correction et les conditions des transitions sont détaillés dans [BUSINESS_RULES.md](BUSINESS_RULES.md) et [DECISIONS.md v1.2](DECISIONS.md). L'historique « mes tickets traités » ne représente pas un historique exhaustif des attributions.

## 8. Contraintes de données (sans MCD définitif)

| Association | Cardinalité côté première entité | Cardinalité côté seconde entité |
|---|---|---|
| UTILISATEUR — Créer — TICKET | 0,N | 1,1 |
| UTILISATEUR — Traiter — TICKET | 0,N | 0,1 |
| PRODUIT — Concerner — TICKET | 0,N | 1,1 |
| CATEGORIE — Classifier — TICKET | 0,N | 0,1 |
| TICKET — Contenir — MESSAGE | 0,N | 1,1 |
| UTILISATEUR — Écrire — MESSAGE | 0,N | 1,1 |

Source : DEC-001/002, Task Brief et index.html. Le créateur est CLIENT ; le responsable, s'il existe, est TECHNICIAN. Chaque message a un auteur et un ticket. CATEGORIE reste une entité dédiée. La priorité peut être absente. Le nom d'entreprise est obligatoire à l'inscription CLIENT, pas nécessairement pour TECHNICIAN. Les attributs métier des comptes et des produits sont validés dans [BUSINESS_RULES §6](BUSINESS_RULES.md#6-attributs-métier-comptes-et-produits). Les types et contraintes physiques relèvent de S02/S04. Aucun changement de cardinalité proposé.

## 9. Écarts et résolutions

Les écarts ci-dessous ont été relevés lors de S00-T02 le 03/12/2026. Les renvois aux décisions tiennent compte de la formalisation effectuée pendant S00-T03.

| Écart / ambiguïté | Résolution ou question |
|---|---|
| P1 mentionne « Technicien / Admin » | DEC-001 : toutes les fonctions imposées sont assurées par TECHNICIAN ; aucun ADMIN distinct. |
| H1 liste client/technicien puis une fusion utilisateur | DEC-001 : seule UTILISATEUR. |
| H1 impose des cardinalités 1,N/1,1 et message 1,1 | DEC-002 : cardinalités corrigées, section 8 ; ticket sans technicien/catégorie autorisé ; plusieurs messages. |
| H1 présente une catégorie enum | DEC-002 : entité CATEGORIE conservée ; trois valeurs officielles. |
| H1 comporte téléphone, noms/prénoms ; I prévoyait nom_entreprise facultatif | U2 : entreprise obligatoire pour CLIENT, consignée dans DEC-006 ; autres attributs Q01. |
| P2 cite Express ; U2 semblait exclure MVC pour React | DEC-003 : Fastify accepté selon confirmation étudiante du 30/11 ; MVC backend conservée, React par composants. Pas de confirmation indépendante du professeur. |
| P1 évoque la base de connaissances | U1 : reportée ; le PDF la présente comme une possibilité. |
| I proposait quatre statuts dont RESOLU | U1 : trois statuts, repris dans RG-010/011 et DEC-005. |
| I laissait attribution, comptes, produits et messagerie ouverts | U1/U2/U3 : attribution volontaire, seeds, échanges EN_COURS, pas de réouverture ; Q01–Q05. |
| Le libellé initial de DEC-004 parlait de modification avant envoi | P1/U1 : DEC-004 v1.1 précise la modification si nécessaire et la validation systématique. |
| L’ancien libellé de DEC-007 laissait les choix techniques ouverts | U3 : choix des sections 5/6 consignés dans DEC-007 v1.1. Fournisseur, renouvellement JWT et hébergement restent ouverts. |
| U2 évoque le décodage du JWT frontend ; U3 retient HttpOnly | Le frontend ne lit pas le cookie HttpOnly ; informations de session via réponse serveur autorisée, modalités Q07. |
| P1 évoque les demandes d'évolution dans le contexte | Les trois catégories imposées sont conservées ; traitement des demandes d'évolution à préciser Q04, sans nouvelle catégorie automatique. |
| P2 présente la protection renforcée contre prompt injection comme approfondissement | ES-023 socle projet, ES-024 bonus. |
| PROJECT_STATE contenait des paragraphes de suivi anciens | Le relevé BACKLOG consulté pendant S00-T02 indiquait #1 DONE et #2 IN PROGRESS. Lors de la finalisation de S00, la lecture directe de Project #5 a confirmé #1 et #2 en DONE. |

## 10. Questions ouvertes et périmètre reporté

| Réf. | Question d’origine | Sprints d’origine | Résolution après S01 |
|---|---|---|---|
| Q01 | Attributs obligatoires des comptes hors email, mot de passe et entreprise CLIENT ; téléphone ; modalités sécurisées des seeds. | S01/S02/S04 | Partielle |
| Q02 | Droits de lecture des techniciens sur tickets attribués à d'autres, droits de correction et de relance du tri. | S01 | Résolue métier |
| Q03 | Conditions précises de clôture/libération, maintien du responsable final et cas de concurrence avec envoi. | S01/S02 | Partielle |
| Q04 | Catégorisation des demandes d'évolution, tri absent visible, correction et relance concurrentes, traitement des valeurs invalides. | S01/S06 | Partielle |
| Q05 | Portée des filtres/recherche/statistiques par rôle, compteurs, modalités d'actualisation des échanges. | S01/S07/S08 | Partielle |
| Q06 | Routes et contrats API, structure des dossiers, erreurs et configuration des origines. | S01/S03 | Partielle |
| Q07 | Durées, renouvellement, déconnexion/invalidation JWT, protection CSRF, informations de session frontend, limites de connexion. | S03/S04 | Ouverte |
| Q08 | Fournisseur/modèle LLM définitif, coût/quota, modalités de timeout, filtrage, validation et cadrage des prompts. | S06 | Ouverte |
| Q09 | MCD/MLD/MPD définitifs, contraintes SQL, atomicité de l'attribution. | S02/S05 | Ouverte |
| Q10 | Conservation des données, droits RGPD, suppression légitime distincte de l'interdiction de suppression fonctionnelle, contenu des logs. | S01/S09 | Partielle |
| Q11 | Hébergement, HTTPS, configuration production et gestion des secrets. | S10 | Ouverte |

Reportés hors V1 : base de connaissances, profil, vérification email, 2FA, récupération du mot de passe, réouverture. Pas d'audit complexe. Pièces jointes, notifications email et messagerie temps réel ne sont pas retenues dans le socle (recommandations de report, non exigences officielles). Aucun ajout d'ADMIN. Le bonus ES-024 reste distinct du socle obligatoire de sécurité.

## 11. Vérifications documentaires

- Relecture directe des deux PDF (3 pages au total), du Task Brief et des validations U1–U3.
- Relecture des fichiers distants et issues #1/#2 le 03/12/2026 ; branche `main` d'après les liens du dépôt ; commit HEAD et working tree non vérifiés.
- Couverture P1 : création EF-001, suivi EF-003, catégorie EF-012, urgence EF-013, ébauche EF-014/026, dashboard urgence EF-019, modification/validation EF-027/ES-012, clôture EF-029 ; base de connaissances EF-042 reportée.
- Couverture P2 : architecture ET-001, base relationnelle ET-002, API externe ET-003, erreurs ET-004, protection des clés ES-008/009, données personnelles ES-010, approfondissement prompt ES-024.
- H1 rapproché de DEC-001/002 et des cardinalités corrigées, écarts consignés section 9.
- Vérification des scénarios sur papier : création malgré panne IA, accès client interdit aux tickets d'autrui, prise concurrente unique, libération avec conservation des messages, clôture en lecture seule et validation humaine avant envoi. Il s'agit de contrôles de cohérence des exigences, pas de tests exécutés sur une application.
- Contrôle de structure de la matrice : identifiants uniques, sources, nature, priorité et références renseignés (voir Handoff pour résultat du contrôle automatisé).
- Aucun test applicatif requis ou exécuté. Pas de modification GitHub.

## 12. Validation et maintenance

Le rapport de remise du 03/12/2026 proposait `IN REVIEW` avant la revue PM. Project Management a validé le livrable le même jour (`ACCEPTED`). Lors de l’intégration initiale, l’issue #2 était ouverte, ses deux critères cochés et sa carte `IN PROGRESS`. La vérification ultérieure du 03/12/2026, lors de la finalisation de S00, a confirmé la fermeture `completed` de l’issue #2 et son statut `DONE` dans Project #5.

Le handbook résume le cahier des charges. [DECISIONS.md v1.1](DECISIONS.md) consigne les choix de DEC-005 à DEC-007 et la clarification de DEC-004 validés au titre de S00-T03. [DECISIONS.md v1.2](DECISIONS.md) intègre les arbitrages S01-T03. La section 10 conserve les questions d’origine, leurs sprints et l’état de chacune. Les modalités restantes sont précisées dans [BUSINESS_RULES §11](BUSINESS_RULES.md#11-questions-restantes).
