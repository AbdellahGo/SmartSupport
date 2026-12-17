# Décisions SmartSupport

**Version 1.3 · S02-T01 / [Issue #7](https://github.com/AbdellahGo/SmartSupport/issues/7) · Validation PM ACCEPTED**

Les treize choix de modélisation sont consignés dans DEC-008. L’historique des arbitrages métier reste inchangé.

**Version 1.2 · Validation PM ACCEPTED le 10/12/2026 · S01-T03 / [Issue #6](https://github.com/AbdellahGo/SmartSupport/issues/6)**

La v1.2 intègre les 22 arbitrages de S01-T03 approuvés par l’étudiant et acceptés par Project Management le 10/12/2026. Voir le [catalogue des règles métier v1.0](BUSINESS_RULES.md) et le [rapport de remise S01-T03](HANDOFF_S01-T03.md). Project Management a accepté la v1.1 le 03/12/2026 au titre de S00-T03 ([issue #3](https://github.com/AbdellahGo/SmartSupport/issues/3)). Les choix U1–U3 ont été approuvés par l’étudiant et acceptés lors de la revue S00-T02. Le sujet officiel SmartSupport.pdf p. 1–2 prévaut et les cardinalités acceptées s’appliquent au modèle. Voir [REQUIREMENTS.md](REQUIREMENTS.md) v1.0, [PROJECT_STATE.md](PROJECT_STATE.md) et le [rapport de remise S00-T03](HANDOFF_S00-T03.md). Les références EF/ET/ES renvoient aux exigences existantes et les références Q à la section 10 du cahier des charges.

## DEC-001 — Deux rôles et une seule entité UTILISATEUR

**Validée**

CLIENT et TECHNICIAN sont les deux seuls rôles. L’IA intervient en tant que service.

Précision de traçabilité : aucun ADMIN ; le service IA ne possède aucun rôle utilisateur. Références : EF-001, EF-002, EF-007, EF-043, ET-018, ES-004, ES-014.

## DEC-002 — Cardinalités corrigées et catégorie dédiée

**Validée**

Les cardinalités acceptées figurent au MCD. Le ticket peut exister sans technicien, catégorie ou priorité selon les règles décrites.

CATEGORIE reste dédiée ; catégories Bug, Demande d’information, Facturation ; priorités FAIBLE, MOYEN, CRITIQUE. Les cinq entités et six associations de REQUIREMENTS §8 restent inchangées. Le ticket est sauvegardé avant appel IA ; en cas d’échec du tri initial, ticket conservé et tri manquant identifiable. Les valeurs de catégorie et de priorité restent absentes en l’absence de correction humaine valide concurrente. Références : EF-012, EF-013, EF-016, EF-021, EF-041, ET-017, ET-018 ; Q04, Q09.

Précisions S01-T03 (ARB-11 à ARB-15 et ARB-18) : une demande d’évolution pure relève de Demande d’information, selon le besoin principal. Les catégories et priorités restent les trois valeurs officielles ; l’absence d’une valeur n’en ajoute aucune. La correction peut porter indépendamment sur chaque champ. Une relance autorisée après tri échoué et incomplet ne complète que les valeurs manquantes ; une sortie invalide, une analyse devenue obsolète ou un ticket FERME ne permettent pas d’enregistrer un résultat IA. Les corrections humaines valides sont préservées. Une analyse de classification active au maximum par ticket. L’absence de catégorie/priorité et la distinction analyse en cours/échouée sont identifiables. Voir RG-005/006/015/016 ; modalités de suivi et d’intégration Q04/Q08/Q09.

## DEC-003 — Stack principale

**Validée par l’étudiant**

React, TanStack Query, Node.js, Fastify, REST, MVC adaptée aux API, PostgreSQL, Zod, JWT, RBAC à deux rôles, hachage et requêtes SQL paramétrées. Git, GitHub et Postman pour l’outillage. Express et Docker exclus.

Le 30 novembre 2026, l’étudiant a confirmé que le choix du framework est libre dans le cadre scolaire et que Fastify est accepté.

Confirmation scolaire rapportée par l’étudiant, non vérifiée indépendamment auprès du professeur. React par composants/pages ; MVC adaptée au backend REST. Références : EF-008, EF-017, ET-001, ET-002, ET-003, ET-005, ET-006, ET-007, ET-013, ET-014, ES-001, ES-003, ES-004, ES-005, ES-006, ES-007, ES-008, ES-009, ES-018.

## DEC-004 — Contrôle humain de l’envoi

**Validée — clarification approuvée U1–U3 et PM le 03/12/2026.**

Le technicien peut rédiger manuellement ou demander une ébauche de solution à partir du ticket. Il relit systématiquement l’ébauche, la modifie si nécessaire et la valide explicitement avant tout envoi au client. Aucun brouillon non validé n'est visible du client ; aucun envoi automatique. Seul le backend accède au LLM. Les sorties IA sont non fiables et contrôlées ; les données personnelles sont filtrées avant transmission, y compris les échanges pertinents. Le System Prompt sépare les instructions des données non fiables ; aucun pouvoir d’envoi n’est confié au LLM.

Références : EF-004, EF-014, EF-025, EF-026, EF-027, ES-008, ES-010, ES-011, ES-012, ES-023, ES-025 ; Q08, Q10.

S01-T03 : en cohérence avec US-015 et ARB-04, le texte effectivement envoyé est exactement le texte validé ; une modification après validation impose une nouvelle validation humaine explicite. Générer ou valider seul ne publie rien. Le statut EN_COURS, la responsabilité et la session sont recontrôlés au moment de l’enregistrement d’un envoi. Brouillon non envoyé privé (ARB-22). Voir RG-008/009/013/014/019. Aucun nouveau choix de stockage de brouillon ou de fournisseur IA.

## DEC-005 — Navigation, cycle de vie et politique métier

**Cadrage validé — U1–U3, PM ACCEPTED le 03/12/2026 ; précisions métier S01-T03 acceptées le 10/12/2026.**

- Trois statuts : OUVERT, EN_COURS, FERME. Création par CLIENT authentifié : OUVERT, sans responsable, produit obligatoire. Le client consulte uniquement ses propres tickets, leur statut et les réponses envoyées.
- Attribution volontaire d’un ticket OUVERT : passage EN_COURS. Plusieurs tickets par technicien, un seul responsable par ticket ; une seule prise concurrente réussit. Le ticket attribué disparaît de la file disponible ; le technicien consulte ses tickets attribués.
- Libération par le responsable : retour OUVERT, retrait de l’attribution et conservation de tous les messages. Reprise possible par un autre technicien.
- Clôture par le responsable depuis EN_COURS, après confirmation : FERME ; conserver le dernier responsable. Pas de réouverture V1. OUVERT et FERME : lecture des échanges existants selon habilitation, aucun nouvel envoi. Les échanges EN_COURS sont réservés au client propriétaire et au technicien responsable.
- Interdiction de modification et suppression fonctionnelle du ticket initial par les utilisateurs ; les droits RGPD restent distincts (Q10).
- Inscription autonome CLIENT : email unique, mot de passe, nom d’entreprise obligatoire ; rôle CLIENT imposé côté serveur. Comptes TECHNICIAN et produits préparés par seed, mots de passe hachés, sans interface d’administration ni inscription publique technicien.
- Correction manuelle de la catégorie et de la priorité par un technicien autorisé ; réservée au responsable EN_COURS (ARB-10). Tableau de bord filtrable par urgence.

Références : EF-003, EF-006, EF-007, EF-018, EF-019, EF-020, EF-021, EF-022, EF-023, EF-024, EF-029, EF-030, EF-031, EF-032, EF-033, EF-034, EF-040, ES-014, ES-015, ES-016. Questions : Q01, Q02, Q03, Q04, Q06, Q09, Q10. Les routes frontend sont validées dans USER_FLOWS. Voir le suivi Q pour les modalités techniques restantes.

**Permissions et cycle de vie (ARB-01 à ARB-04, ARB-10, ARB-21) :** CLIENT ne consulte que ses tickets ; TECHNICIAN consulte les OUVERT sans responsable, ses EN_COURS et ses FERME en tant que dernier responsable. Aucun droit de lecture des tickets traités par autrui, ni de traitement d’un ticket non attribué à soi. Libération confirmée par le responsable EN_COURS sans motif obligatoire ; clôture confirmée par le responsable EN_COURS sans réponse préalable ni accord client obligatoire. La clôture ne nécessite pas un classement complet. Les messages existants et le dernier responsable à la clôture sont conservés selon RG-007/009/010/011. Les mutations concurrentes produisent un résultat équivalent à un ordre successif valide : droits et état revérifiés à chaque enregistrement, aucune mutation partielle ni perte de message déjà enregistré. La correction et la relance de tri échoué sont réservées au responsable EN_COURS. FERME reste en lecture seule, sans réouverture. Même réponse générique pour un ticket interdit/inexistant, sans révéler son existence. Voir RG-003/004/007/010/011/013/014/018 ; Q03 et Q06 conservent leurs modalités techniques.

**Comptes et produits (ARB-05 à ARB-09) :** nom et prénom facultatifs pour CLIENT, obligatoires pour TECHNICIAN ; entreprise obligatoire CLIENT, non requise TECHNICIAN ; téléphone non collecté V1. Email unique tous rôles, comparaison sans distinction de casse ni espaces extérieurs, y compris connexion. Produit : identifiant et nom obligatoires, description et version facultatives. Seeds non destructifs préservant les données et associations existantes ; aucune interface ADMIN. Voir RG-012/015 ; Q01 reste partielle pour contraintes et sécurité opérationnelle des seeds.

**Produits (S02-T01)** · Voir DB-Q02, DB-Q02.1 et DB-Q09 à DB-Q12 dans DEC-008. Plusieurs occurrences de PRODUIT peuvent partager un nom si leurs versions diffèrent. Unicité métier de la paire nom/version après retrait des espaces extérieurs et comparaison sans distinction de casse ; conserver la casse d’affichage et les espaces intérieurs. Nom non vide ; version et description vides ou uniquement composées d’espaces deviennent absentes. Version facultative, texte libre sans interprétation numérique ; 1.0 et 1.0.0 restent distinctes. Au maximum une occurrence sans version par nom. Aucun référentiel VERSION indépendant. Le formulaire distingue les occurrences de même nom par la version (ou son absence) ; la référence reste id_produit. Seeds non destructifs.

**Conservation (ARB-22) :** aucun utilisateur ne modifie ou supprime le contenu initial du ticket ni les messages envoyés via les fonctions ordinaires de la V1. Les corrections de tri et transitions autorisées sont distinctes de la modification du contenu initial. L’historique est préservé ; la durée de conservation et les demandes RGPD restent Q10/S09, hors actions ordinaires. Voir RG-019.

## DEC-006 — Options fonctionnelles et données

**Périmètre V1 validé — U1–U3, PM ACCEPTED le 03/12/2026 ; précisions métier S01-T03 acceptées le 10/12/2026.**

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

**Recherche, filtres et indicateurs (ARB-16 à ARB-19) :** SCR-004 recherche titre/numéro, statut et catégorie ; SCR-007 urgence obligatoire et statut ; SCR-008 recherche, catégorie, urgence et statut par les trois onglets. Pas de filtre d’urgence CLIENT. Titre partiel insensible à la casse ; numéro exact ; combinaison par ET. Les options Non classée / Non évaluée correspondent à des valeurs absentes, non à de nouveaux domaines. Toutes les vues, filtres et recherches restent limitées aux tickets autorisés. Compteurs CLIENT : total propre, OUVERT, EN_COURS, FERME propres. Compteurs TECHNICIAN : disponibles, mes EN_COURS, mes FERME comme dernier responsable, critiques disponibles ou sous ma responsabilité. Aucune statistique globale de tickets non autorisés ; le compteur critique recouvre les deux premiers. Définitions : RG-016/017.

**Actualisation (ARB-20) :** à l’ouverture, après action réussie et sur demande manuelle ; pas de temps réel ni interrogation périodique imposés. Les détails d’ergonomie, cache, pagination et articulation des filtres avec les compteurs restent Q05/S07/S08. Voir RG-018.

**Tri IA (ARB-10 à ARB-15) :** droits du responsable EN_COURS, correction partielle, relance uniquement après échec et classement incomplet, résultat pertinent valide complétant les champs manquants sans écraser de valeur existante. Voir DEC-002, RG-005/006 et Q04.

Le nom d’entreprise est obligatoire pour CLIENT (EF-007). Voir DEC-005 pour les attributs des deux rôles. Aucun audit complexe. Profil (consultation et modification : EF-010, EF-011) et base de connaissances JSON/Markdown (EF-042) reportés hors V1. Pièces jointes, notifications email et messagerie temps réel hors socle, sans en faire des interdictions définitives. Les priorités sont celles des exigences, non des issues.

Questions : Q01, Q02, Q03, Q04, Q05, Q06. Voir le suivi des questions pour les précisions techniques et d’ergonomie restantes.

## DEC-007 — Choix d’implémentation

**Choix de cadrage validés — U3, PM ACCEPTED le 03/12/2026 ; arbitrages techniques restants ouverts.**

- TypeScript frontend et backend, Tailwind CSS, React Router, Vite, node-postgres (pg) et SQL direct sans ORM, en complément de DEC-003. Zod côté frontend pour l’ergonomie et côté serveur pour la validation de référence.
- JWT dans cookie HttpOnly, Secure en production, SameSite adapté et protections CSRF nécessaires. Le frontend ne lit pas le cookie HttpOnly ; informations de session par réponse serveur autorisée, modalités Q07. Signature et expiration vérifiées côté serveur ; contrôle des rôles et de la propriété des ressources. Déconnexion prévue, modalités d’invalidation ouvertes.
- Argon2id ; jamais de mot de passe en clair. Requêtes SQL paramétrées. Validation Zod serveur ; contrôle de statut et de responsabilité ; attribution concurrente unique ; rôle CLIENT imposé à l’inscription publique.
- Secrets dans .env côté serveur, exclus du dépôt Git ; HTTPS en production ; CORS restrictif ; rate limiting connexion et appels IA ; journalisation technique simple sans secrets ni données personnelles inutiles ; erreurs internes non exposées ; affichage des messages et sorties IA sans exécution de HTML/JavaScript malveillant.
- API REST externe côté backend ; OpenRouter est uniquement un candidat, aucun fournisseur ni modèle définitif choisi. Timeout configurable de 30 secondes, gestion des erreurs et quotas, aucune relance automatique en V1, relance manuelle selon habilitation ; pas de fournisseur de secours prévu. Ticket enregistré avant appel IA, sorties validées avant enregistrement ; si le tri initial échoue, catégorie et priorité restent absentes en l’absence de correction humaine valide concurrente. Traitement manuel toujours possible.
- Filtrage des données personnelles avant transmission au LLM (sans garantie d’anonymisation complète), contrôle des sorties, cadrage du System Prompt et validation humaine selon DEC-004. ES-024 (protection renforcée contre les injections de prompt) reste un bonus S09-T03, distinct du socle ES-023.
- Vérification email, 2FA, récupération du mot de passe reportées hors V1.

Références : EF-009, EF-016, EF-039, EF-041, ET-003, ET-004, ET-008, ET-009, ET-010, ET-011, ET-012, ET-014, ET-015, ET-016, ET-017, ES-001, ES-002, ES-003, ES-004, ES-005, ES-006, ES-007, ES-008, ES-009, ES-010, ES-011, ES-012, ES-013, ES-014, ES-015, ES-016, ES-017, ES-018, ES-019, ES-020, ES-021, ES-022, ES-023, ES-024, ES-025.

Restent ouverts : Q06, Q07, Q08, Q09, Q10, Q11, notamment structure détaillée, durées et renouvellement JWT, invalidation, paramètres de sécurité, fournisseur/modèle LLM définitif, hébergement et configuration de production.

Contraintes découlant des arbitrages S01-T03 (ARB-04/07/09/13/20/21/22) : les mutations garantissent la cohérence métier au moment de l’enregistrement ; la normalisation d’email est commune à la connexion et à l’unicité tous rôles ; seeds préservent les données et ne contiennent aucun secret réel en clair ; analyses obsolètes non enregistrables et une seule analyse de classification active par ticket ; relecture des vues aux événements d’actualisation retenus ; réponses génériques sans fuite d’existence, logs minimisés sans secrets ni données personnelles inutiles. Voir RG-006/012/013/018/019. Aucun choix de verrouillage SQL, d’identifiant/version d’analyse, de mécanisme JWT, de fournisseur/modèle LLM, de contrat HTTP, de cache ou d’hébergement n’est pris ici.

## DEC-008 — Contrat REST et MLD

**Validation partielle · Modèles acceptés, contrats REST en proposition.**

Le [dictionnaire](DATA_DICTIONARY.md), le [MCD](MCD.md) et le [MLD](MLD.md) font référence. Les contrats REST restent à définir en S03. Les choix physiques et le SQL sont hors de S02-T01. Voir le [rapport](VALIDATION_REPORT.md) et la [remise initiale](HANDOFF_S02-T01.md).

### Choix étudiants de S02-T01 · 13/13 ACCEPTED par PM

| Décision | Option | Portée acceptée |
|---|---|---|
| DB-Q01 | A | Aucune date de création du compte. |
| DB-Q02 | C | Unicité métier du couple nom/version normalisé, sans référentiel VERSION. |
| DB-Q02.1 | A | Pour un même nom normalisé, un seul produit sans version. |
| DB-Q03 | A | Libellé de catégorie unique parmi les trois valeurs officielles. |
| DB-Q04 | A | Suivi technique du tri IA à préciser en S05/S06. |
| DB-Q05 | A | Mécanisme d’invalidation des analyses IA à préciser en S05/S06. |
| DB-Q06 | A | TICKET conserve une création immuable et une clôture uniquement si FERME, jamais antérieure à la création. |
| DB-Q07 | B | MESSAGE représente un envoi effectif avec date_envoi pour seule date. |
| DB-Q08 | A | Persistance éventuelle des brouillons reportée à S05/S06. |
| DB-Q09 | A | Nom comparé sans espaces extérieurs ni distinction de casse. Casse affichée et espaces intérieurs préservés. |
| DB-Q10 | A | Nom vide interdit. Version ou description vide ou composée uniquement d’espaces considérée comme absente. |
| DB-Q11 | A | Version facultative en texte libre. |
| DB-Q12 | A | Même comparaison pour la version que pour le nom, sans équivalence numérique entre 1.0 et 1.0.0. |

**Historique S00-T03**

Aucun contrat, MCD, MLD, MPD ni SQL n’est finalisé par S00-T03. Références : ET-018 ; Q06, Q09.

## Questions ouvertes conservées

La formulation de référence demeure dans le [cahier des charges](REQUIREMENTS.md#10-questions-ouvertes-et-périmètre-reporté). Voir le [détail métier et technique restant](BUSINESS_RULES.md#11-questions-restantes).

| Q | Sprints d’origine | État après validation métier | Référence / reste à traiter |
|---|---|---|---|
| Q01 | S01/S02/S04 | Partielle | ARB-05–09 ; formats, contraintes, sécurité seeds |
| Q02 | S01 | Résolue métier | ARB-01/10 ; implémentation et vérification ultérieures |
| Q03 | S01/S02 | Partielle | ARB-02–04 ; garanties techniques des transitions |
| Q04 | S01/S06 | Partielle | ARB-10–15/18 ; suivi d’analyse, validation et invalidation technique |
| Q05 | S01/S07/S08 | Partielle | ARB-16–20 ; ergonomie, filtres/compteurs, pagination, cache |
| Q06 | S01/S03 | Partielle | ARB-21 ; contrats API, erreurs, dossiers, origines |
| Q07 | S03/S04 | Ouverte | JWT/session/CSRF |
| Q08 | S06 | Ouverte | Fournisseur/modèle, configuration et validation IA |
| Q09 | S02/S05 | Ouverte | Merise, SQL, atomicité |
| Q10 | S01/S09 | Partielle | ARB-22 ; conservation et procédures RGPD, logs |
| Q11 | S10 | Ouverte | Hébergement, HTTPS et secrets |

## Maintenance

Les exigences EF/ET/ES et Q01–Q11 demeurent inchangées. Les décisions actées remplacent les anciennes propositions correspondantes, sans annuler les exigences officielles. Voir AI_WORKSPACE.md v1.1 pour la validation et la synchronisation.
