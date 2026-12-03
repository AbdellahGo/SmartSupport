# Décisions SmartSupport

**Version proposée 1.1 — 03/12/2026 — S00-T03 / [Issue #3](https://github.com/AbdellahGo/SmartSupport/issues/3)**

Journal unique destiné à remplacer `docs/DECISIONS.md` après revue de Project Management. Les choix U1–U3 ont été approuvés par l'étudiant et acceptés par PM le 03/12/2026 (rapport S00-T02). La validation du présent journal reste en attente. Le sujet officiel SmartSupport.pdf p. 1–2 prévaut ; le modèle historique n'écrase pas les cardinalités acceptées. Voir [REQUIREMENTS.md](REQUIREMENTS.md) v1.0, [PROJECT_STATE.md](PROJECT_STATE.md) et [HANDOFF_S00-T02.md](HANDOFF_S00-T02.md). Les références EF/ET/ES désignent les exigences existantes, non de nouvelles tâches. Les références Q renvoient à la section 10 de REQUIREMENTS.md.

## DEC-001 — Deux rôles et une seule entité UTILISATEUR

**Validée**

CLIENT et TECHNICIAN sont les deux seuls rôles. L’IA intervient en tant que service.

Précision de traçabilité : aucun ADMIN ; le service IA ne possède aucun rôle utilisateur. Références : EF-001, EF-002, EF-007, EF-043, ET-018, ES-004, ES-014.

## DEC-002 — Cardinalités corrigées et catégorie dédiée

**Validée**

Les cardinalités acceptées figurent au MCD. Le ticket peut exister sans technicien, catégorie ou priorité selon les règles décrites.

CATEGORIE reste dédiée ; catégories Bug, Demande d’information, Facturation ; priorités FAIBLE, MOYEN, CRITIQUE. Les cinq entités et six associations de REQUIREMENTS §8 restent inchangées. Le ticket est sauvegardé avant appel IA ; en cas d’échec du tri initial, catégorie et priorité non renseignées, ticket conservé et tri manquant identifiable. Références : EF-012, EF-013, EF-016, EF-021, EF-041, ET-017, ET-018 ; Q04, Q09.

## DEC-003 — Stack principale

**Validée par l’étudiant**

React, TanStack Query, Node.js, Fastify, REST, MVC adaptée aux API, PostgreSQL, Zod, JWT, RBAC à deux rôles, hachage et requêtes SQL paramétrées. Git, GitHub et Postman pour l’outillage. Express et Docker exclus.

Le 30 novembre 2026, l’étudiant a confirmé que le choix du framework est libre dans le cadre scolaire et que Fastify est accepté.

Confirmation scolaire rapportée par l’étudiant, non vérifiée indépendamment auprès du professeur. React par composants/pages ; MVC adaptée au backend REST. Références : EF-008, EF-017, ET-001, ET-002, ET-003, ET-005, ET-006, ET-007, ET-013, ET-014, ES-001, ES-003, ES-004, ES-005, ES-006, ES-007, ES-008, ES-009, ES-018.

## DEC-004 — Contrôle humain de l’envoi

**Validée — clarification approuvée U1–U3 et PM le 03/12/2026.**

Le technicien peut rédiger manuellement ou demander une ébauche de solution à partir du ticket. Il relit systématiquement l’ébauche, la modifie si nécessaire et la valide explicitement avant tout envoi au client. Aucun brouillon non validé n'est visible du client ; aucun envoi automatique. Seul le backend accède au LLM. Les sorties IA sont non fiables et contrôlées ; les données personnelles sont filtrées avant transmission, y compris les échanges pertinents. Le System Prompt sépare les instructions des données non fiables ; aucun pouvoir d’envoi n’est confié au LLM.

Références : EF-004, EF-014, EF-025, EF-026, EF-027, ES-008, ES-010, ES-011, ES-012, ES-023, ES-025 ; Q08, Q10.

## DEC-005 — Navigation, cycle de vie et politique métier

**Cadrage validé — U1–U3, PM ACCEPTED le 03/12/2026 ; modalités détaillées ouvertes.**

- Trois statuts : OUVERT, EN_COURS, FERME. Création par CLIENT authentifié : OUVERT, sans responsable, produit obligatoire. Le client consulte uniquement ses propres tickets, leur statut et les réponses envoyées.
- Attribution volontaire d’un ticket OUVERT : passage EN_COURS. Plusieurs tickets par technicien, un seul responsable par ticket ; une seule prise concurrente réussit. Le ticket attribué disparaît de la file disponible ; le technicien consulte ses tickets attribués.
- Libération par le responsable : retour OUVERT, retrait de l’attribution et conservation de tous les messages. Reprise possible par un autre technicien.
- Clôture par le responsable depuis EN_COURS, après confirmation : FERME ; conserver le dernier responsable. Pas de réouverture V1. OUVERT et FERME : lecture des échanges existants selon habilitation, aucun nouvel envoi. Les échanges EN_COURS sont réservés au client propriétaire et au technicien responsable.
- Interdiction de modification et suppression fonctionnelle du ticket initial par les utilisateurs ; les droits RGPD restent distincts (Q10).
- Inscription autonome CLIENT : email unique, mot de passe, nom d’entreprise obligatoire ; rôle CLIENT imposé côté serveur. Comptes TECHNICIAN et produits préparés par seed, mots de passe hachés, sans interface d’administration ni inscription publique technicien.
- Correction manuelle de la catégorie et de la priorité par un technicien autorisé ; droits précis encore ouverts. Tableau de bord filtrable par urgence.

Références : EF-003, EF-006, EF-007, EF-018, EF-019, EF-020, EF-021, EF-022, EF-023, EF-024, EF-029, EF-030, EF-031, EF-032, EF-033, EF-034, EF-040, ES-014, ES-015, ES-016. Questions : Q01, Q02, Q03, Q04, Q06, Q09, Q10. Les routes et transitions détaillées ne sont pas définitives.

## DEC-006 — Options fonctionnelles et données

**Périmètre V1 validé — U1–U3, PM ACCEPTED le 03/12/2026 ; modalités détaillées ouvertes.**

| Fonction retenue | Priorité | Exigences |
|---|---|---|
| Messagerie texte EN_COURS uniquement, conservation des auteurs et contenus | HIGH | EF-005, EF-028, ET-019 |
| Nouvelle ébauche IA tenant compte des échanges pertinents filtrés | HIGH | EF-015 |
| Correction manuelle du classement selon habilitation | HIGH | EF-034 |
| Filtrage par statut | HIGH | EF-035 |
| Recherche par titre et numéro | MEDIUM | EF-036 |
| Filtrage par catégorie | MEDIUM | EF-037 |
| Statistiques simples | MEDIUM | EF-038 |
| Relance manuelle du tri échoué selon habilitation | MEDIUM | EF-039 |
| Mes tickets traités : tickets fermés dont le technicien est le dernier responsable | MEDIUM | EF-024 |

Le nom d’entreprise est obligatoire pour CLIENT (EF-007), et non facultatif comme dans l’ancienne proposition ; autres attributs à préciser. Aucun audit complexe. Profil (consultation et modification : EF-010, EF-011) et base de connaissances JSON/Markdown (EF-042) reportés hors V1. Pièces jointes, notifications email et messagerie temps réel hors socle, sans en faire des interdictions définitives. Les priorités sont celles des exigences, non des issues.

Questions : Q01, Q02, Q03, Q04, Q05, Q06. Les filtres, compteurs et modalités d’actualisation ne sont pas encore détaillés.

## DEC-007 — Choix d’implémentation

**Choix de cadrage validés — U3, PM ACCEPTED le 03/12/2026 ; arbitrages techniques restants ouverts.**

- TypeScript frontend et backend, Tailwind CSS, React Router, Vite, node-postgres (pg) et SQL direct sans ORM, en complément de DEC-003. Zod côté frontend pour l’ergonomie et côté serveur pour la validation de référence.
- JWT dans cookie HttpOnly, Secure en production, SameSite adapté et protections CSRF nécessaires. Le frontend ne lit pas le cookie HttpOnly ; informations de session par réponse serveur autorisée, modalités Q07. Signature et expiration vérifiées côté serveur ; contrôle des rôles et de la propriété des ressources. Déconnexion prévue, modalités d’invalidation ouvertes.
- Argon2id ; jamais de mot de passe en clair. Requêtes SQL paramétrées. Validation Zod serveur ; contrôle de statut et de responsabilité ; attribution concurrente unique ; rôle CLIENT imposé à l’inscription publique.
- Secrets dans .env côté serveur, exclus du dépôt Git ; HTTPS en production ; CORS restrictif ; rate limiting connexion et appels IA ; journalisation technique simple sans secrets ni données personnelles inutiles ; erreurs internes non exposées ; affichage des messages et sorties IA sans exécution de HTML/JavaScript malveillant.
- API REST externe côté backend ; OpenRouter est uniquement un candidat, aucun fournisseur ni modèle définitif choisi. Timeout configurable de 30 secondes, gestion des erreurs et quotas, aucune relance automatique en V1, relance manuelle selon habilitation ; pas de fournisseur de secours prévu. Ticket enregistré avant appel IA, sorties validées avant enregistrement ; tri initial échoué : catégorie et priorité non renseignées. Traitement manuel toujours possible.
- Filtrage des données personnelles avant transmission au LLM (sans garantie d’anonymisation complète), contrôle des sorties, cadrage du System Prompt et validation humaine selon DEC-004. ES-024 (protection renforcée contre les injections de prompt) reste un bonus S09-T03, distinct du socle ES-023.
- Vérification email, 2FA, récupération du mot de passe reportées hors V1.

Références : EF-009, EF-016, EF-039, EF-041, ET-003, ET-004, ET-008, ET-009, ET-010, ET-011, ET-012, ET-014, ET-015, ET-016, ET-017, ES-001, ES-002, ES-003, ES-004, ES-005, ES-006, ES-007, ES-008, ES-009, ES-010, ES-011, ES-012, ES-013, ES-014, ES-015, ES-016, ES-017, ES-018, ES-019, ES-020, ES-021, ES-022, ES-023, ES-024, ES-025.

Restent ouverts : Q06, Q07, Q08, Q09, Q10, Q11, notamment structure détaillée, durées et renouvellement JWT, invalidation, paramètres de sécurité, fournisseur/modèle LLM définitif, hébergement et configuration de production.

## DEC-008 — Contrat REST et MLD

**Proposition**

Les endpoints et le MLD servent de base de travail aux sprints S02 et S03. Le MPD et le SQL relèvent du sprint S02.

Aucun contrat, MCD, MLD, MPD ni SQL n’est finalisé par S00-T03. Références : ET-018 ; Q06, Q09.

## Questions ouvertes conservées

La formulation de référence demeure [REQUIREMENTS.md, section 10](REQUIREMENTS.md#10-questions-ouvertes-et-périmètre-reporté). Index de renvoi, sans nouvel arbitrage :

| Référence | Sprints responsables |
|---|---|
| Q01 | S01/S02/S04 |
| Q02 | S01 |
| Q03 | S01/S02 |
| Q04 | S01/S06 |
| Q05 | S01/S07/S08 |
| Q06 | S01/S03 |
| Q07 | S03/S04 |
| Q08 | S06 |
| Q09 | S02/S05 |
| Q10 | S01/S09 |
| Q11 | S10 |

## Maintenance

Les exigences EF/ET/ES et Q01–Q11 demeurent inchangées. Les décisions actées remplacent les anciennes propositions correspondantes, sans annuler les exigences officielles. Voir AI_WORKSPACE.md v1.1 pour la validation et la synchronisation.
