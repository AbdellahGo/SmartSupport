# SmartSupport — Catalogue des règles métier

**Version 1.0 — validation étudiante ACCEPTED · S01-T03 · [Issue #6](https://github.com/AbdellahGo/SmartSupport/issues/6) · 10/12/2026**  
**Auteur :** 01 — Business Analysis & User Flows. **Arbitrages étudiant : ACCEPTED (22/22)**, quatre groupes sans réserve. **Validation finale des trois livrables : ACCEPTED par l’étudiant le 10/12/2026 (9/9 éléments, aucune réserve ni correction demandée). Revue PM ACCEPTED le 10/12/2026.** Issue #6 fermée avec le motif completed, carte DONE.

## 1. Objectif, sources et périmètre

Finaliser les règles métier V1, sans refaire les exigences, stories ou parcours. Les 15 RG historiques de `index.html` sont maintenues ; RG-016 à RG-019 sont des identifiants complémentaires validés pour des besoins déjà approuvés, pas de nouvelles fonctionnalités. Ce catalogue précise les parties métier de Q01–Q06 et Q10. Il ne fixe ni MCD/MLD/MPD, ni SQL, ni endpoints, ni mécanismes JWT, ni fournisseur IA. Les exigences officielles restent prioritaires ; DEC-001 à DEC-007 acceptées, DEC-008 seulement proposition. Les 22 arbitrages ont été approuvés par l’étudiant et acceptés par PM.

| Source distante sur main | Version/état | SHA de blob |
| --- | --- | --- |
| REQUIREMENTS.md | v1.0 ACCEPTED | aca311a8387d839c6e3174892ccbfe3cbb7fc711 |
| DECISIONS.md | v1.1 ACCEPTED | af0136ecb350082f9b8e0843ecdcceeee11dd75d |
| USER_STORIES.md | v1.0 ACCEPTED | d08594d1a29e3dea411d0e248f589af8634f3128 |
| USER_FLOWS.md | v1.0, ancienne réserve dans en-tête distant | 13461fd4e4f0c007fc9b27da9a4aee0de21ee9c0 |
| AI_WORKSPACE.md | v1.1 ACCEPTED | 7443925d38c533488579ada4c555cea504820a22 |
| PROJECT_STATE.md | relevé ancien | b14b0fc66674fdbd8517d08765851b7d223ced06 |
| BACKLOG.md | relevé ancien | 9797369961edf355a0fa943676cf23249cfc2324 |
| index.html | RG-001–015 historiques | 17859706e2a9dab6770d4f7b9d49370527fa2381 |

Sources et observations historiques du spécialiste, relevées le 10/12/2026 avant la revue PM : SmartSupport.pdf p. 1–2 (texte extrait le 10/12), data base end project instraction.pdf p. 1 (historique, texte extrait le 10/12), Task Brief S01-T03, rapport PM de levée de réserve Mermaid et validations ARB-01–22 de la conversation. SHA de blobs ≠ commit HEAD. Les issues #4 et #5 sont fermées `completed`, 2/2 cases chacune ; #6 ouverte, 0/2. Les statuts DONE de #4/#5 ont été confirmés par l’étudiant. Les 18/18 PASS parsing/rendu SVG/inspection visuelle proviennent du rapport PM, non d’un nouveau test de cet assistant. Le backlog indique encore TODO pour S01 et le suivi PM distant est ancien. Project #5 direct et working tree local non vérifiés. Activation pédagogique autorisée, aucun changement distant.

## 2. Conventions et invariants

RG : règle métier stable ; ARB : arbitrage étudiant ; INV : invariant documentaire ; TR : transition ; VM : vérification sur modèle papier. Les identifiants nouveaux ne renumérotent ni les RG historiques ni les issues. Précondition = condition avant l’opération ; postcondition = résultat après succès. Refus/annulation = aucun effet attribuable à cette opération, sans annuler une opération concurrente déjà valide. Autorisé signifie sous les préconditions de la règle et du serveur, jamais autorisation inconditionnelle.

| Invariant | Condition toujours vraie | RG |
| --- | --- | --- |
| INV-01 | Deux rôles seulement ; créateur CLIENT, responsable ou dernier responsable TECHNICIAN. | RG-001, RG-007, RG-012 |
| INV-02 | Email normalisé unique tous rôles ; mot de passe haché ; compte et produit référencés existants. | RG-002, RG-012, RG-015 |
| INV-03 | Un ticket a exactement un propriétaire et un produit ; catégorie éventuellement absente. | RG-002, RG-007, RG-015 |
| INV-04 | OUVERT : zéro responsable ; EN_COURS : exactement un responsable ; FERME : exactement un dernier responsable historique. | RG-007, RG-010, RG-011, RG-013 |
| INV-05 | Une prise concurrente réussit au plus une fois ; état et responsabilité cohérents après chaque mutation. | RG-010, RG-013 |
| INV-06 | Pas de réouverture ; pas de mutation métier d’un FERME, en dehors du traitement distinct des droits sur les données personnelles. | RG-010, RG-011, RG-019 |
| INV-07 | Lecture limitée à la portée autorisée, y compris messages, recherche, filtres, compteurs et URL directe. | RG-003, RG-004, RG-016, RG-017, RG-018 |
| INV-08 | Seuls propriétaire et responsable échangent en EN_COURS ; chaque message a un auteur et un ticket ; anciens messages préservés. | RG-009, RG-014 |
| INV-09 | Tri initial échoué : ticket préservé, aucune valeur IA invalide ; valeurs absentes distinctes du domaine officiel. | RG-005, RG-006, RG-015 |
| INV-10 | Une seule analyse de classification active par ticket ; correction humaine préservée ; relance seulement après échec et avec manque, sans écrasement. | RG-005, RG-006 |
| INV-11 | Aucun envoi automatique de brouillon ; texte envoyé exactement validé, modification post-validation exige revalidation. | RG-008, RG-014 |
| INV-12 | Aucune modification/suppression fonctionnelle du contenu initial ni des messages envoyés ; conservation RGPD distincte. | RG-009, RG-019 |
| INV-13 | Recherche et filtres ne changent pas les états ni permissions ; compteurs selon ensembles autorisés. | RG-016, RG-017 |
| INV-14 | Actions concurrentes revalidées à l’enregistrement ; refus sans mutation partielle ou divulgation. | RG-003, RG-013, RG-014, RG-018 |

Associations de référence (cardinalités côté entité, recopiées du cadrage accepté, pas un nouveau MCD) :

| Association | Côté première entité | Côté seconde entité |
| --- | --- | --- |
| UTILISATEUR — Créer — TICKET | 0,N | 1,1 |
| UTILISATEUR — Traiter — TICKET | 0,N | 0,1 |
| PRODUIT — Concerner — TICKET | 0,N | 1,1 |
| CATEGORIE — Classifier — TICKET | 0,N | 0,1 |
| TICKET — Contenir — MESSAGE | 0,N | 1,1 |
| UTILISATEUR — Écrire — MESSAGE | 0,N | 1,1 |

## 3. Catalogue des règles métier

### RG-001 — Rôles et périmètre

Seuls CLIENT et TECHNICIAN existent. Une seule entité UTILISATEUR ; le LLM est un service backend, jamais un utilisateur. Aucun ADMIN, aucune inscription publique TECHNICIAN ni interface de gestion des rôles. Les permissions côté serveur combinent session, rôle, relation au ticket et état.

**Exigences :** EF-043, ES-003, ES-004, ES-014, ET-018.  
**User Stories :** US-005, US-006, US-007.  
**User Flows :** UF-002, UF-003, UF-004.  
**Décisions de référence :** DEC-001, DEC-003, DEC-007.  
**Arbitrages liés :** —.

### RG-002 — Création du ticket

Seul un CLIENT authentifié crée une demande avec titre, description détaillée et produit existant. Le serveur fixe le propriétaire à partir de la session ; un identifiant client fourni ne confère aucun droit. La création valide produit un ticket OUVERT sans responsable, enregistré avant tout tri. Entrées invalides ou échec de sauvegarde : ne pas annoncer un succès. La panne IA n’annule jamais une création persistée.

**Exigences :** EF-001, EF-030, EF-033, EF-041, ET-017, ES-006.  
**User Stories :** US-001, US-016.  
**User Flows :** UF-001.  
**Décisions de référence :** DEC-002, DEC-005, DEC-007.  
**Arbitrages liés :** —.

### RG-003 — Confidentialité et lecture CLIENT

Le CLIENT consulte uniquement ses propres tickets dans les trois états, leur titre, description, produit, statut, classement disponible et messages effectivement envoyés. Il ne voit aucun brouillon IA non envoyé. Ni URL directe, ni recherche, ni filtre, ni compteur ne doivent révéler un ticket d’autrui. Pour un ticket interdit ou inexistant, même comportement générique sans confirmation d’existence ; retour à une vue autorisée.

**Exigences :** EF-002, EF-003, EF-004, EF-006, ES-004, ES-005, ES-012, ES-013.  
**User Stories :** US-002, US-013, US-020, US-021, US-022, US-023.  
**User Flows :** UF-005, UF-006, UF-016, UF-017.  
**Décisions de référence :** DEC-001, DEC-004, DEC-005.  
**Arbitrages liés :** ARB-01, ARB-21.

### RG-004 — Périmètre de consultation TECHNICIAN

Un technicien authentifié lit les tickets OUVERT sans responsable (informations de traitement et échanges déjà envoyés), ses EN_COURS et ses FERME dont il est le dernier responsable. Il ne lit ni les EN_COURS d’autrui ni les FERME dont un autre est le dernier responsable ; une ancienne attribution ne donne aucun droit permanent. Disponibles, Mes tickets et Traités respectent ces ensembles. Les droits de mutation ne découlent pas du seul droit de lecture. Le tableau de bord technicien reste filtrable par urgence. Correction et relance : responsable actuel en EN_COURS uniquement (RG-005/006).

**Exigences :** EF-018, EF-019, EF-020, EF-023, EF-024, EF-034, EF-039, ES-004, ES-016.  
**User Stories :** US-008, US-009, US-012, US-019, US-017, US-018.  
**User Flows :** UF-007, UF-014, UF-015, UF-016.  
**Décisions de référence :** DEC-005, DEC-006.  
**Arbitrages liés :** ARB-01, ARB-10, ARB-21.

### RG-005 — Classification, priorité et correction

À la création, le service backend classe automatiquement le ticket dans Bug, Demande d’information, Facturation et FAIBLE, MOYEN, CRITIQUE. Les demandes d’évolution pures relèvent de Demande d’information ; si le besoin principal est réellement un dysfonctionnement ou une question de facturation, utiliser la catégorie correspondante. Aucune quatrième valeur. Le responsable EN_COURS peut corriger indépendamment la catégorie, la priorité ou les deux, uniquement avec des valeurs autorisées ; aucun effacement arbitraire d’un classement valide. Une valeur non modifiée reste intacte ; une correction partielle peut laisser un champ absent. Les entrées invalides sont refusées sans écraser un classement valide. Le tri ou sa correction ne modifie ni contenu initial, ni statut, ni attribution. La correction humaine prévaut sur une analyse antérieure devenue obsolète (RG-006).

**Exigences :** EF-012, EF-013, EF-034, EF-041, ET-017, ES-006, ES-011, ES-016.  
**User Stories :** US-016, US-017, US-018.  
**User Flows :** UF-001, UF-014, UF-015.  
**Décisions de référence :** DEC-002, DEC-005, DEC-006, DEC-007.  
**Arbitrages liés :** ARB-10, ARB-11, ARB-13, ARB-14, ARB-15.

### RG-006 — Résilience et relance du tri

Le ticket est conservé si le tri initial échoue ; si aucune correction valide n’est intervenue, catégorie et priorité restent toutes deux absentes. Une sortie initiale mal structurée ou hors domaine n’est pas enregistrée. Panne, timeout ou quota ne bloquent pas le traitement manuel. Les champs absents restent identifiables (Non classée, Non évaluée), distincts d’une valeur métier ; analyse en cours et analyse échouée doivent être distinguables. Aucune relance automatique. Le responsable EN_COURS peut relancer un tri échoué et encore incomplet ; seul un résultat valide, pertinent et toujours autorisé peut compléter les champs encore absents. Aucune valeur existante n’est écrasée ; une relance échouée conserve ticket, messages et valeurs valides. Une seule analyse de classification active par ticket. Toute correction humaine enregistrée rend obsolète l’analyse antérieure encore en cours ; son résultat est ignoré dans son ensemble, même pour les champs encore absents. Une relance devenue incompatible avec le statut ou la responsabilité ne peut pas enregistrer son résultat. Un tri initial peut se terminer après attribution si toujours pertinent ; aucun tri ne peut modifier un FERME. Une analyse ignorée ne compte pas comme un tri réussi : une fois terminée et si le tri reste incomplet, les valeurs manquantes peuvent être complétées manuellement ou par une nouvelle relance dans les mêmes conditions d’habilitation. Les mécanismes de suivi, d’invalidation et de fin d’analyse relèvent de S05/S06 ; ils devront permettre ces distinctions sans ajouter de statut métier. Timeout configurable initial de 30 secondes, aucun fournisseur de secours V1, conformément à DEC-007.

**Exigences :** EF-012, EF-013, EF-016, EF-039, EF-041, ET-004, ET-015, ET-017, ES-010, ES-011, ES-016, ES-020, ES-025.  
**User Stories :** US-001, US-016, US-017, US-018, US-004, US-014.  
**User Flows :** UF-001, UF-014, UF-015, UF-011, UF-010.  
**Décisions de référence :** DEC-002, DEC-004, DEC-006, DEC-007.  
**Arbitrages liés :** ARB-10, ARB-11, ARB-12, ARB-13, ARB-15.

### RG-007 — Relations et responsabilité

Le créateur est un CLIENT unique ; le produit existe et est unique pour le ticket. Un ticket OUVERT n’a pas de responsable ; EN_COURS a exactement un TECHNICIAN responsable ; FERME conserve exactement le dernier TECHNICIAN responsable, à titre historique et non comme autorisation de traiter. Un technicien peut avoir plusieurs tickets ; pas d’historique exhaustif des attributions imposé. CATEGORIE reste une entité dédiée et peut être absente ; priorité éventuellement absente. Les six associations acceptées sont conservées.

**Exigences :** EF-001, EF-021, EF-024, EF-030, ET-018, ES-016.  
**User Stories :** US-001, US-003, US-009, US-010, US-011, US-012.  
**User Flows :** UF-001, UF-007, UF-008, UF-009, UF-013.  
**Décisions de référence :** DEC-001, DEC-002, DEC-005.  
**Arbitrages liés :** ARB-01, ARB-04.

### RG-008 — Copilote et contrôle humain

Le responsable EN_COURS peut rédiger manuellement ou demander une ébauche privée, y compris une nouvelle génération fondée sur les échanges pertinents filtrés. Relire, modifier si nécessaire, valider explicitement le texte final, puis demander explicitement son envoi. Générer ou valider seul ne publie rien ; toute modification après validation impose de revalider. Le texte effectivement envoyé doit être exactement le texte validé. Vérifier session, statut et responsabilité au moment des opérations ; en cas de perte du droit, aucun envoi. Une panne IA laisse la rédaction manuelle disponible. Seul le backend accède au LLM ; filtrer les données personnelles pertinentes, valider les sorties non fiables, séparer instructions et données ; le LLM ne dispose d’aucun droit d’envoi. Ne pas exposer secrets ou contenu malveillant. Stockage et durée de vie du brouillon non fixés.

**Exigences :** EF-004, EF-014, EF-015, EF-016, EF-025, EF-026, EF-027, ES-008, ES-010, ES-011, ES-012, ES-016, ES-018, ES-023, ES-025.  
**User Stories :** US-004, US-014, US-015.  
**User Flows :** UF-010, UF-011, UF-012.  
**Décisions de référence :** DEC-004, DEC-005, DEC-007.  
**Arbitrages liés :** ARB-04, ARB-22.

### RG-009 — Messages, auteur et historique

Chaque message effectivement envoyé appartient à exactement un ticket et a exactement un auteur authentifié, fixé par le serveur. Le ticket peut contenir zéro à plusieurs messages texte. Un envoi valide conserve auteur et contenu ; les messages déjà enregistrés restent lisibles par les acteurs habilités, y compris après libération et clôture. Aucune fonctionnalité V1 de modification ou suppression de messages envoyés. Brouillons non publiés distincts des messages. Affichage sans exécution de contenu malveillant ; traitement RGPD distinct (RG-019).

**Exigences :** EF-004, EF-028, ET-018, ET-019, ES-012, ES-018.  
**User Stories :** US-002, US-013, US-014, US-015, US-010, US-011.  
**User Flows :** UF-005, UF-006, UF-009, UF-010, UF-012, UF-013.  
**Décisions de référence :** DEC-002, DEC-004, DEC-006.  
**Arbitrages liés :** ARB-04, ARB-22.

### RG-010 — Cycle de vie et libération

Les seuls statuts sont OUVERT, EN_COURS, FERME. Création → OUVERT ; prise → EN_COURS ; libération confirmée par le responsable EN_COURS → OUVERT sans responsable ; clôture confirmée → FERME. La libération requiert une confirmation supplémentaire, pas de motif obligatoire. Annulation ou refus : pas de mutation due à cette opération. Tous les messages déjà enregistrés sont conservés ; après libération, aucun nouveau message jusqu’à une nouvelle prise. Le ticket réapparaît dans Disponibles et peut être repris. Aucune transition directe OUVERT → FERME ou réouverture.

**Exigences :** EF-022, EF-029, EF-030, EF-031, ES-016.  
**User Stories :** US-003, US-010, US-011, US-013, US-014.  
**User Flows :** UF-008, UF-009, UF-013, UF-006, UF-010.  
**Décisions de référence :** DEC-005.  
**Arbitrages liés :** ARB-03, ARB-04.

### RG-011 — Clôture et lecture seule

Seul le responsable EN_COURS clôture après confirmation explicite ; ni réponse préalable, ni accord client obligatoire. La clôture est autorisée même avec classement incomplet. Elle conserve le dernier responsable et tous les messages, retire le ticket des vues actives et le rend accessible en lecture seule aux acteurs habilités. FERME interdit prise, libération, envoi, génération, validation de réponse, correction, relance et réouverture. Toute tentative de clôture depuis OUVERT ou FERME est refusée. Annulation : aucune mutation due à cette opération.

**Exigences :** EF-006, EF-024, EF-029, EF-030, EF-031, ES-016.  
**User Stories :** US-011, US-012, US-002, US-015, US-017, US-018.  
**User Flows :** UF-013, UF-007, UF-005, UF-012, UF-014, UF-015.  
**Décisions de référence :** DEC-005.  
**Arbitrages liés :** ARB-01, ARB-02, ARB-04, ARB-10.

### RG-012 — Comptes, inscription et référentiel produits

Inscription publique CLIENT : email valide et unique, mot de passe valide, nom d’entreprise non vide ; nom et prénom facultatifs. Pour TECHNICIAN : nom, prénom, email et mot de passe obligatoires ; entreprise non requise. Téléphone non collecté en V1. Même email normalisé (espaces extérieurs supprimés, casse ignorée) considéré identique entre tous les utilisateurs, y compris entre rôles ; même comparaison à la connexion. Un email déjà utilisé ne crée pas de deuxième compte. TECHNICIAN créé par seed, rôle CLIENT imposé à l’inscription publique. Produits initialisés par seed : identifiant et nom obligatoires, description et version facultatives ; aucun catalogue de versions distinct. Plusieurs occurrences de PRODUIT peuvent partager un nom si leurs versions diffèrent. Unicité métier de la paire nom/version après retrait des espaces extérieurs et comparaison sans distinction de casse ; conserver la casse d’affichage et les espaces intérieurs. Nom non vide ; version et description vides ou uniquement composées d’espaces deviennent absentes. Version facultative, texte libre sans interprétation numérique ; 1.0 et 1.0.0 restent distinctes. Au maximum une occurrence sans version par nom. Aucun référentiel VERSION indépendant. Le formulaire distingue les occurrences de même nom par la version (ou son absence) ; la référence reste id_produit. Seeds non destructifs. Les seeds préservent les comptes, produits et associations existants ; aucune réinitialisation destructive ou écrasement de données liées. Identifiants distincts, mots de passe hachés, aucun secret réel en clair dans Git. Formats détaillés, contraintes, méthode de seed et sécurité opérationnelle restent S02/S04.

**Exigences :** EF-007, EF-008, EF-032, EF-033, EF-043, ET-018, ES-001, ES-002, ES-006, ES-009, ES-014.  
**User Stories :** US-005, US-006, US-001.  
**User Flows :** UF-002, UF-003, UF-001.  
**Décisions de référence :** DEC-001, DEC-005, DEC-006, DEC-007.  
**Arbitrages liés :** ARB-05, ARB-06, ARB-07, ARB-08, ARB-09.

### RG-013 — Attribution et concurrence des opérations

Un TECHNICIAN prend volontairement un ticket OUVERT sans responsable ; plusieurs tickets par technicien, un seul responsable par ticket. L’attribution et la transition EN_COURS réussissent ensemble ou échouent sans mutation partielle. Deux prises concurrentes : un seul succès, le perdant est informé. Les mutations concurrentes ont un résultat équivalent à un ordre successif d’opérations valides : revérifier droits, statut et responsabilité au moment de l’enregistrement. Si un message est enregistré avant une libération/clôture valide, il reste dans l’historique ; si la libération/clôture est enregistrée avant l’envoi, l’envoi est refusé si ses préconditions ne sont plus remplies. Une libération et une clôture concurrentes ne peuvent pas réussir toutes deux depuis le même état EN_COURS. Le premier changement valide n’est pas annulé par une opération ultérieure refusée. Q09 conserve le mécanisme technique d’atomicité ; RG-006 couvre les analyses obsolètes.

**Exigences :** EF-018, EF-021, EF-022, EF-029, EF-030, ES-015, ES-016.  
**User Stories :** US-003, US-010, US-011, US-013, US-014, US-015.  
**User Flows :** UF-008, UF-009, UF-013, UF-006, UF-010, UF-012.  
**Décisions de référence :** DEC-002, DEC-005, DEC-007.  
**Arbitrages liés :** ARB-01, ARB-03, ARB-04.

### RG-014 — Conditions de messagerie

Les nouveaux messages texte sont permis seulement en EN_COURS, par le CLIENT propriétaire ou le TECHNICIAN responsable. Un texte vide ou invalide, une session absente, un rôle/acteur non habilité ou un état incompatible ne publie rien. En OUVERT et FERME, les messages existants restent consultables selon les droits de lecture ; aucune création de nouveau message. Le mode manuel n’exige pas l’IA ; une réponse assistée exige RG-008. L’actualisation ne crée ni message ni droit (RG-018).

**Exigences :** EF-005, EF-016, EF-025, EF-027, EF-028, ET-019, ES-005, ES-006, ES-016.  
**User Stories :** US-013, US-014, US-015, US-002.  
**User Flows :** UF-006, UF-010, UF-012, UF-005.  
**Décisions de référence :** DEC-004, DEC-005, DEC-006.  
**Arbitrages liés :** ARB-04, ARB-20.

### RG-015 — Référentiel catégories et protection des mots de passe

Conserver la table CATEGORIE dédiée et ses trois valeurs officielles ; priorité selon les trois valeurs autorisées, chacune pouvant être absente suivant RG-005/006. Les mots de passe sont hachés Argon2id, jamais stockés en clair ni exposés, y compris pour les comptes initialisés. Email unique selon RG-012. Les exigences techniques et de sécurité de REQUIREMENTS.md et DEC-007 demeurent applicables sans changement.

**Exigences :** EF-012, EF-013, EF-032, ET-018, ES-001, ES-002.  
**User Stories :** US-005, US-006, US-016, US-017.  
**User Flows :** UF-002, UF-003, UF-001, UF-014.  
**Décisions de référence :** DEC-002, DEC-003, DEC-007.  
**Arbitrages liés :** ARB-07, ARB-09, ARB-15.

### RG-016 — Recherche et filtrage

SCR-004 : recherche titre/numéro, statut et catégorie ; SCR-007 : urgence obligatoire et statut ; SCR-008 : recherche, catégorie, urgence et statut par les trois onglets. Pas de filtre d’urgence CLIENT. Titre partiel insensible à la casse ; numéro exact ; combinaison des critères actifs par ET. Sans critère, la vue conserve tous les tickets autorisés de sa portée. Non classée = catégorie absente ; Non évaluée = priorité absente ; ce ne sont ni catégories ni priorités stockées. Chaque filtre de valeur manquante porte sur le champ correspondant, même si l’autre est renseigné. Une analyse en cours et une analyse échouée restent distinguables. Aucun filtre ne dépasse les droits de RG-003/004 ; une recherche par numéro interdit ne révèle rien. Valeurs invalides refusées ou non appliquées comme critères valides sans élargir les droits. Aucun résultat : état vide. Pagination et détails de présentation restent ouverts.

**Exigences :** EF-019, EF-035, EF-036, EF-037, EF-041, ES-004, ES-005, ES-006.  
**User Stories :** US-019, US-020, US-021, US-022.  
**User Flows :** UF-016.  
**Décisions de référence :** DEC-005, DEC-006, DEC-007.  
**Arbitrages liés :** ARB-16, ARB-17, ARB-18, ARB-21.

### RG-017 — Statistiques simples et périmètre

SCR-003 : total des tickets du client, nombre OUVERT, EN_COURS, FERME parmi ses seuls tickets. SCR-007 : nombre de tickets disponibles (OUVERT sans responsable), nombre de ses EN_COURS, nombre de ses FERME en tant que dernier responsable, nombre de CRITIQUE disponibles ou actuellement sous sa responsabilité. Le dernier compteur recouvre les deux premiers ; ne pas additionner les quatre compteurs technicien. Aucun compteur de tickets d’autrui non autorisés ; une priorité absente n’est pas CRITIQUE. Comptage zéro sur ensemble vide. Pas de statistiques avancées imposées. La présentation et l’articulation précise entre filtres actifs et compteurs restent S07/S08 ; les ensembles de référence et restrictions d’accès sont fixés ici.

**Exigences :** EF-019, EF-038, ES-004, ES-005.  
**User Stories :** US-019, US-023.  
**User Flows :** UF-016, UF-017.  
**Décisions de référence :** DEC-005, DEC-006.  
**Arbitrages liés :** ARB-01, ARB-19.

### RG-018 — Actualisation et navigation sécurisée

Actualiser tickets, compteurs pertinents et échanges à l’ouverture de la vue, après une action réussie et sur demande manuelle ; pas de temps réel ni interrogation périodique imposés. Échec ou issue incertaine : ne pas annoncer un succès ; reconsulter l’état autorisé avant de répéter aveuglément une mutation. Les onze écrans et quatorze routes frontend de USER_FLOWS.md restent la référence. Sans session valide : connexion ; rôle incompatible : accès interdit SCR-010 ; ticket interdit ou inexistant : même message générique sans confirmation de son existence, avec retour vers liste/accueil autorisé ; route inconnue : SCR-011. Les données protégées ne sont pas rendues avant vérification de session et droits ; une expiration ou déconnexion ne laisse pas un accès protégé utilisable. Contrôles serveur indispensables, aucun code HTTP ni endpoint fixé. Cache et sessions détaillés Q05/Q06/Q07.

**Exigences :** EF-008, EF-009, EF-017, EF-020, EF-028, ET-005, ET-010, ET-019, ES-003, ES-004, ES-005, ES-013, ES-019.  
**User Stories :** US-002, US-006, US-007, US-008, US-009, US-012, US-013, US-014, US-015, US-020, US-021, US-022, US-023.  
**User Flows :** UF-003, UF-004, UF-005, UF-006, UF-007, UF-010, UF-012, UF-016, UF-017.  
**Décisions de référence :** DEC-003, DEC-005, DEC-006, DEC-007.  
**Arbitrages liés :** ARB-20, ARB-21.

### RG-019 — Conservation et confidentialité

Titre, description et produit initiaux du ticket non modifiables et non supprimables par les utilisateurs ; les corrections de tri et transitions autorisées ne sont pas des modifications du contenu initial. Historique des messages envoyés préservé, sans fonctionnalité de modification/suppression V1 ; dernier responsable conservé après clôture. Brouillon IA non envoyé privé. Pas d’audit complexe, aucune durée légale ou politique définitive de conservation fixée. Les demandes relatives aux données personnelles, y compris effacement ou rectification lorsqu’applicables, sont distinctes des actions ordinaires ; modalités et durées à traiter en S09, sans créer de rôle ADMIN. Logs techniques limités au diagnostic, sans mots de passe, tokens, clés API ni données personnelles inutiles ; filtrage des données personnelles avant transmission externe conformément au sujet.

**Exigences :** EF-040, EF-006, EF-028, ES-008, ES-009, ES-010, ES-012, ES-022.  
**User Stories :** US-001, US-002, US-010, US-011, US-012, US-013, US-014, US-015, US-004.  
**User Flows :** UF-001, UF-005, UF-006, UF-007, UF-009, UF-010, UF-011, UF-012, UF-013.\
**Décisions de référence :** DEC-004, DEC-005, DEC-006, DEC-007.  
**Arbitrages liés :** ARB-22.

## 4. Matrice des permissions

A = autorisé **sous préconditions**, I = interdit. C = CLIENT, T = TECHNICIAN. Les dix colonnes couvrent les combinaisons applicables de relation/état ; « Tous » signifie les trois statuts sans exception. Un T responsable actuel sur OUVERT/FERME, un T dernier responsable *au sens de la clôture* sur OUVERT/EN_COURS ou un T non responsable sur OUVERT distinct du T sur ticket disponible sont des situations non applicables (INV-04). Un ancien responsable d’un ticket repris par autrui est T non responsable. Les actions de lecture ne comprennent pas les brouillons d’autrui. Les droits de l’acteur sont évalués côté serveur avant lecture et à chaque mutation.

| Action | P01 | P02 | P03 | P04 | P05 | P06 | P07 | P08 | P09 | P10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lire ticket et messages envoyés | A | A | A | I | A | A | I | A | I | I |
| Prendre | I | I | I | I | A | I | I | I | I | I |
| Libérer | I | I | I | I | I | A | I | I | I | I |
| Envoyer message texte (C) / manuel (T) | I | A | I | I | I | A | I | I | I | I |
| Générer / régénérer brouillon IA | I | I | I | I | I | A | I | I | I | I |
| Relire / modifier / valider brouillon IA | I | I | I | I | I | A | I | I | I | I |
| Envoyer réponse IA validée | I | I | I | I | I | A | I | I | I | I |
| Corriger catégorie/priorité | I | I | I | I | I | A | I | I | I | I |
| Relancer tri échoué incomplet | I | I | I | I | I | A | I | I | I | I |
| Clôturer | I | I | I | I | I | A | I | I | I | I |
| Modifier/supprimer contenu initial ou message envoyé | I | I | I | I | I | I | I | I | I | I |
| Rouvrir | I | I | I | I | I | I | I | I | I | I |

| Colonne | Relation | Statut |
| --- | --- | --- |
| P01 | C propriétaire | OUVERT |
| P02 | C propriétaire | EN_COURS |
| P03 | C propriétaire | FERME |
| P04 | C non propriétaire | Tous |
| P05 | T sur ticket disponible | OUVERT |
| P06 | T responsable actuel | EN_COURS |
| P07 | T non responsable | EN_COURS |
| P08 | T dernier responsable | FERME |
| P09 | T autre que dernier responsable | FERME |
| P10 | Non authentifié | Tous |

| Action hors ticket existant | Non authentifié | CLIENT authentifié | TECHNICIAN authentifié |
| --- | --- | --- | --- |
| Inscription publique CLIENT | A (données valides) | Non nécessaire : retour espace | Non nécessaire : retour espace |
| Connexion | A (identifiants valides) | Session valide : accueil du rôle | Session valide : accueil du rôle |
| Déconnexion | Aucune session créée | A | A |
| Créer un ticket | I | A (produit existant) | I |
| Créer un compte TECHNICIAN ou modifier le rôle via interface | I | I | I |
| Gérer le référentiel produits via interface | I | I | I |
| Recherche, filtres, compteurs | I | A dans ses vues | A dans ses vues |

Les seeds sont une opération d’initialisation hors interface et ne représentent pas un troisième rôle. Prendre exige ticket disponible ; libérer/clôturer exige confirmation ; message valide, responsable actuel/propriétaire et état EN_COURS ; envoi IA exige validation explicite du texte final et demande d’envoi distincte ; relance exige échec et classement incomplet ; correction exige valeur(s) valide(s). Toute demande interdite ne révèle pas de données protégées. Un écran affiché précédemment n’accorde aucun droit après un changement de relation ou d’état.

## 5. Matrice des transitions et cas de concurrence

| ID | Avant | Acteur | Préconditions | Événement | Après | Postconditions | Échec/concurrence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TR-01 | — | CLIENT authentifié | Titre/description/produit existant valides | Créer | OUVERT | Aucun responsable ; zéro message à la création ; tri après persistance | Données/session/produit invalides : refus ; échec de sauvegarde ≠ succès ; panne IA après sauvegarde conserve ticket |
| TR-02 | OUVERT | TECHNICIAN authentifié | Aucun responsable ; demande volontaire | Prendre | EN_COURS | Responsable = acteur ; messages conservés | Une seule prise concurrente réussit ; autres refus sans mutation |
| TR-03 | EN_COURS | Responsable actuel | Confirmation explicite ; aucun motif obligatoire | Libérer | OUVERT | Retirer responsable ; conserver messages ; disponible | Annulation, autre acteur ou état incompatible : refus/aucun effet |
| TR-04 | EN_COURS | Responsable actuel | Confirmation explicite ; réponse/accord client/classement complet non requis | Clôturer | FERME | Conserver dernier responsable et messages ; lecture seule | Annulation, autre acteur ou état incompatible : refus/aucun effet |
| TR-05 | EN_COURS | CLIENT propriétaire ou responsable | Texte valide ; si IA, texte final validé et envoi explicite | Envoyer | EN_COURS | Ajouter message auteur/contenu ; attribution inchangée | Si changement d’état ou de droits gagne la course : refus ; aucun envoi partiel |
| TR-06 | EN_COURS | Responsable actuel | Une ou deux valeurs autorisées | Corriger tri | EN_COURS | Modifier uniquement classement demandé ; invalider analyse antérieure obsolète | Valeurs invalides/refus : conserver classement valide |
| TR-07 | EN_COURS | Responsable actuel | Tri échoué et incomplet ; aucune autre analyse active | Relancer tri | EN_COURS | Résultat pertinent valide : compléter seulement valeurs manquantes | Échec/invalidation : préserver valeurs existantes ; pas de relance auto |
| TR-08 | OUVERT ou EN_COURS | Service backend (pas un rôle) | Ticket déjà enregistré ; tri initial encore pertinent ; résultat valide | Terminer tri initial | État inchangé | Renseigner classement sans modifier attribution ; aucune correction humaine écrasée | Échec initial : champs absents sauf correction humaine conservée ; FERME ou obsolète : ignorer |

| Avant → après | OUVERT | EN_COURS | FERME |
| --- | --- | --- | --- |
| OUVERT | Aucune transition de statut | TR-02 uniquement | Interdit |
| EN_COURS | TR-03 uniquement | Actions autorisées sans changement | TR-04 uniquement |
| FERME | Interdit | Interdit | Aucune mutation métier |

Le maintien de l’état n’autorise pas toutes les actions (voir permissions). Une demande de transition sans action métier valide est refusée, même si elle répète l’état existant. Les opérations TR-06/07/08 ne sont pas de nouveaux statuts ; la génération, validation et lecture de brouillon ne sont pas non plus des transitions. La concurrence doit produire un ordre cohérent :

| Course | Premier enregistrement valide | Suite attendue |
| --- | --- | --- |
| Prise T1/T2 | T1 prend | T2 refusé ; un seul responsable |
| Envoi/clôture | Envoi | Message conservé, clôture confirmée ensuite possible |
| Envoi/clôture | Clôture | Envoi refusé ; messages antérieurs préservés |
| Envoi/libération | Envoi | Message conservé, libération confirmée ensuite possible |
| Envoi/libération | Libération | Envoi refusé tant que préconditions non satisfaites |
| Libération/clôture | Libération | Clôture refusée depuis OUVERT |
| Libération/clôture | Clôture | Libération refusée depuis FERME |
| Correction/tri | Correction humaine | Analyse antérieure obsolète ignorée intégralement |
| Tri/correction | Tri valide pertinent | Correction valide ultérieure prévaut |
| Relance/perte du droit | Libération ou clôture | Relance devenue incompatible ne peut enregistrer son résultat |

## 6. Attributs métier, comptes et produits

Ce tableau est un inventaire de besoins, non un schéma. Les noms physiques, types, tailles, contraintes et modalités de persistance sont réservés à S02/S04.

| Information | CLIENT | TECHNICIAN |
| --- | --- | --- |
| Identifiant | Obligatoire | Obligatoire |
| Nom, prénom | Facultatifs | Obligatoires |
| Entreprise | Obligatoire, non vide | Non requise |
| Email | Obligatoire, unique normalisé tous rôles | Idem |
| Mot de passe | Obligatoire ; haché en stockage | Idem |
| Téléphone | Non collecté V1 | Non collecté V1 |
| Rôle | CLIENT imposé côté serveur | TECHNICIAN via seed |

| Produit | Règle |
| --- | --- |
| Identifiant | Obligatoire |
| Nom | Obligatoire, non vide ; comparaison normalisée |
| Description | Facultative |
| Version | Facultative ; texte libre ; comparaison normalisée |
| Unicité | Paire nom/version normalisée ; au maximum une absence de version par nom |
| Référentiel | Seed non destructif, pas de gestion de versions distincte |

Le modèle historique prévoyait téléphone client et une fusion ambiguë du nom de l’entreprise et du nom utilisateur. ARB-05/06 les précisent sans créer de nouvelles entités. L’email normalisé ne doit pas être unique seulement par rôle. Les comptes TECHNICIAN n’ont pas d’inscription publique ; la sécurité des seeds reste technique. Les précisions de S02-T01 figurent dans [le dictionnaire](DATA_DICTIONARY.md). Les tailles, types et mécanismes physiques restent à définir.

## 7. Classement et validation IA

| Situation | Résultat fonctionnel |
|---|---|
| Tri initial valide | Catégorie et priorité officielles, sauf si résultat obsolète ou FERME. |
| Tri initial invalide/timeout/quota/panne | Ticket conservé ; deux valeurs absentes si aucune correction valide n’est intervenue ; aucune relance automatique. |
| Correction humaine partielle | Seul le champ demandé change ; l’autre conserve sa valeur ou son absence. |
| Relance autorisée, un champ déjà valide | Le résultat valide complète uniquement le champ manquant. |
| Relance avec sortie invalide | Aucune valeur invalide enregistrée ; valeurs existantes conservées. |
| Analyse en cours et correction enregistrée | Analyse antérieure obsolète, résultat entier ignoré ; ne pas écraser la correction. |
| Relance en cours et responsabilité/statut incompatibles | Résultat non enregistré. |
| Classement complet | Pas de relance de tri échoué ; correction manuelle possible si habilité. |
| Tri absent/partiel | Traitement manuel et clôture possibles ; absence identifiable, pas de priorité FAIBLE par défaut. |

Une analyse initiale ou relance invalidée ne constitue pas un classement réussi. Conformément à ARB-13, si le résultat d’une analyse invalidée est ignoré et qu’il reste des valeurs absentes, une nouvelle relance est possible après la fin de l’analyse et sous les mêmes conditions d’habilitation que ARB-12. La qualification technique du suivi d’analyse (échec, invalidation, activité, fin) et sa représentation persistée restent à spécifier en S05/S06 sans contredire ARB-12/13/15. Aucun droit de relancer un tri encore actif ou complet. La définition exacte du schéma des sorties et des règles de détection est Q08 ; un résultat non valide ne doit pas muter le classement.

Pour le copilote : générer ≠ valider ≠ envoyer. Les actions sont distinctes fonctionnellement, sans figer leur interface ou le stockage du brouillon. Une réponse manuelle reste toujours possible pour le responsable EN_COURS. En cas de panne ou de perte de droits, aucun envoi automatique. La durée de vie du brouillon, le suivi des analyses et le traitement des résultats tardifs relèvent de Q03/Q04/Q08/Q09 selon le mécanisme ; aucune décision SQL ou LLM n’est prise ici.

## 8. Recherche, statistiques et actualisation

| Écran | Recherche | Statut | Catégorie | Urgence |
| --- | --- | --- | --- | --- |
| SCR-003 — Tableau de bord client | — | — | — | — |
| SCR-004 — Mes tickets | Titre/numéro | Oui | Oui + Non classée | — |
| SCR-007 — Tableau de bord technicien | — | Oui | — | Oui + Non évaluée |
| SCR-008 — Gestion des tickets | Titre/numéro | Trois onglets | Oui + Non classée | Oui + Non évaluée |

Portées : CLIENT = ses tickets ; TECHNICIAN = union des trois vues autorisées, puis vue active et critères selon l’écran. Disponibles = OUVERT sans responsable ; Mes tickets = EN_COURS responsable actuel ; Traités = FERME dernier responsable. Un filtre ou une recherche ne révèle pas un ticket exclu. La recherche par titre est partielle insensible à la casse ; numéro exact ; ET entre critères actifs. Les options de valeurs manquantes portent indépendamment sur catégorie et priorité. Aucune convention technique de paramètre, pagination, tri de liste ou accentuation imposée.

| Indicateur | Ensemble de référence |
| --- | --- |
| CLIENT — Total | Tous ses tickets |
| CLIENT — En attente | Ses OUVERT |
| CLIENT — En cours | Ses EN_COURS |
| CLIENT — Fermés | Ses FERME |
| TECHNICIAN — Disponibles | OUVERT sans responsable |
| TECHNICIAN — Mes tickets en cours | EN_COURS dont il est responsable |
| TECHNICIAN — Mes tickets traités | FERME dont il est dernier responsable |
| TECHNICIAN — Critiques à traiter | CRITIQUE parmi Disponibles et Mes tickets en cours |

Les quatre compteurs client satisfont Total = OUVERT + EN_COURS + FERME. Le compteur critique technicien recouvre les deux premiers ; ne pas les additionner. Compteurs de référence à zéro sans données. Présentation, éventuel lien visuel entre filtre actif et indicateur, pagination et détails de cache restent S07/S08 ; aucun indicateur global des tickets interdits. Actualisation à l’ouverture, après action réussie et sur demande manuelle ; aucun besoin de temps réel imposé.

## 9. Arbitrages acceptés par l’étudiant et Project Management

| ID | Option | Décision approuvée | Q | RG | DEC à compléter | US / UF / CT |
| --- | --- | --- | --- | --- | --- | --- |
| ARB-01 | A | Lecture limitée : disponibles, propres EN_COURS, propres FERME comme dernier responsable ; aucun accès croisé technicien. | Q02 | RG-003, RG-004, RG-007, RG-011, RG-013, RG-017 | DEC-005, DEC-006 | US-008, US-009, US-012 / UF-007 |
| ARB-02 | A | Clôture confirmée sans réponse préalable ni accord client obligatoire. | Q03 | RG-011 | DEC-005 | US-011 / UF-013 |
| ARB-03 | B | Confirmation supplémentaire avant libération ; aucun motif obligatoire. | Q03 | RG-010, RG-013 | DEC-005 | US-010 / UF-009 |
| ARB-04 | A | Ordre effectif des enregistrements ; droits et état revérifiés, aucun effet partiel ni perte de messages déjà envoyés. | Q03 | RG-007, RG-008, RG-009, RG-010, RG-011, RG-013, RG-014 | DEC-005, DEC-007 | US-003, US-010, US-011, US-013, US-014, US-015 / UF-006, UF-008, UF-009, UF-010, UF-012, UF-013 |
| ARB-05 | A | Nom/prénom CLIENT facultatifs, TECHNICIAN obligatoires ; entreprise obligatoire CLIENT, non requise TECHNICIAN. | Q01 | RG-012 | DEC-005, DEC-006 | US-005 / UF-002 |
| ARB-06 | C | Téléphone non collecté en V1. | Q01 | RG-012 | DEC-005, DEC-006 | US-005 / UF-002 |
| ARB-07 | A | Unicité email tous rôles : ignorer casse et espaces extérieurs ; même identification à la connexion. | Q01 | RG-012, RG-015 | DEC-005, DEC-007 | US-005, US-006 / UF-002, UF-003 |
| ARB-08 | A | Identifiant et nom produit obligatoires ; description et version facultatives. | Q01 | RG-012 | DEC-005, DEC-006 | US-001 / UF-001 |
| ARB-09 | A | Seeds non destructifs, préservant les données et associations existantes. | Q01 | RG-012, RG-015 | DEC-005, DEC-007 | US-005, US-001 / UF-002, UF-001 ; CT-003 |
| ARB-10 | A | Correction et relance uniquement par le responsable EN_COURS. | Q02/Q04 | RG-004, RG-005, RG-006, RG-011 | DEC-005, DEC-006 | US-017, US-018 / UF-014, UF-015 |
| ARB-11 | A | Correction de catégorie, priorité ou des deux indépendamment. | Q04 | RG-005, RG-006 | DEC-002, DEC-006 | US-017 / UF-014 |
| ARB-12 | A | Relance tri échoué et incomplet : compléter uniquement les valeurs manquantes. | Q04 | RG-006 | DEC-002, DEC-006, DEC-007 | US-018 / UF-015 |
| ARB-13 | A | Correction humaine prioritaire ; analyse antérieure obsolète ignorée ; une analyse de classification active par ticket. Relance devenue incompatible avec état/attribution refusée ; tri initial encore pertinent possible après prise, jamais sur FERME. | Q04 | RG-005, RG-006 | DEC-002, DEC-007 | US-016, US-017, US-018 / UF-001, UF-014, UF-015 |
| ARB-14 | A | Demande d’évolution pure = Demande d’information, sans nouvelle catégorie ; besoin principal réel prioritaire. | Q04 | RG-005 | DEC-002 | US-016 / UF-001 |
| ARB-15 | A | Valeurs absentes identifiables ; distinguer analyse en cours/échouée ; aucune nouvelle catégorie/priorité/statut métier. | Q04 | RG-005, RG-006, RG-015 | DEC-002, DEC-006 | US-016, US-019 / UF-001, UF-016 |
| ARB-16 | A | Recherche, statut, catégorie deux rôles ; urgence technicien uniquement, selon répartition SCR-004/007/008. | Q05 | RG-016 | DEC-005, DEC-006 | US-019–US-022 / UF-016 |
| ARB-17 | A | Titre partiel insensible à la casse, numéro exact ; critères combinés par ET. | Q05 | RG-016 | DEC-006 | US-020–US-022 / UF-016 |
| ARB-18 | A | Filtres Non classée et Non évaluée correspondant aux valeurs absentes, pas de valeurs métier nouvelles. | Q04/Q05 | RG-016 | DEC-002, DEC-006 | US-019, US-022 / UF-016 |
| ARB-19 | A | Quatre compteurs simples par rôle, selon les huit définitions approuvées, sans fuite de données. | Q05 | RG-017 | DEC-006 | US-023 / UF-017 |
| ARB-20 | A | Actualiser à l’ouverture, après action réussie et sur demande manuelle. | Q05 | RG-014, RG-018 | DEC-006 | US-002, US-013, US-014, US-015, US-023 / UF-005, UF-006, UF-010, UF-012, UF-017 |
| ARB-21 | A | Même message générique pour ticket interdit/inexistant ; comportement de navigation par session/rôle/route. | Q06 | RG-003, RG-004, RG-016, RG-018 | DEC-005, DEC-007 | US-002, US-006, US-008, US-021 / UF-003, UF-005, UF-007, UF-016 |
| ARB-22 | A | Historique préservé, aucune suppression utilisateur ; politique de conservation et RGPD distincte à définir en S09. | Q10 | RG-008, RG-009, RG-019 | DEC-004, DEC-005, DEC-006, DEC-007 | US-002, US-010, US-011, US-012, US-015 / UF-005, UF-009, UF-013, UF-012 |

Les 22 arbitrages sont intégrés au [journal des décisions v1.2](DECISIONS.md). La [proposition d’édition](DECISIONS_UPDATE_PROPOSAL.md) conserve la trace de la préparation.

## 10. Traçabilité et synchronisations

| User Story | Parcours de référence | RG liées |
| --- | --- | --- |
| US-001 | UF-001 | RG-002, RG-006, RG-007, RG-012, RG-019 |
| US-002 | UF-005 | RG-003, RG-009, RG-011, RG-014, RG-018, RG-019 |
| US-003 | UF-008 | RG-007, RG-010, RG-013 |
| US-004 | UF-011 | RG-006, RG-008, RG-019 |
| US-005 | UF-002 | RG-001, RG-012, RG-015 |
| US-006 | UF-003 | RG-001, RG-012, RG-015, RG-018 |
| US-007 | UF-004 | RG-001, RG-018 |
| US-008 | UF-007 | RG-004, RG-018 |
| US-009 | UF-007 | RG-004, RG-007, RG-018 |
| US-010 | UF-009 | RG-007, RG-009, RG-010, RG-013, RG-019 |
| US-011 | UF-013 | RG-007, RG-009, RG-010, RG-011, RG-013, RG-019 |
| US-012 | UF-007 | RG-004, RG-007, RG-011, RG-018, RG-019 |
| US-013 | UF-006 | RG-003, RG-009, RG-010, RG-013, RG-014, RG-018, RG-019 |
| US-014 | UF-010 | RG-006, RG-008, RG-009, RG-010, RG-013, RG-014, RG-018, RG-019 |
| US-015 | UF-012 | RG-008, RG-009, RG-011, RG-013, RG-014, RG-018, RG-019 |
| US-016 | UF-001 | RG-002, RG-005, RG-006, RG-015 |
| US-017 | UF-014 | RG-004, RG-005, RG-006, RG-011, RG-015 |
| US-018 | UF-015 | RG-004, RG-005, RG-006, RG-011 |
| US-019 | UF-016 | RG-004, RG-016, RG-017 |
| US-020 | UF-016 | RG-003, RG-016, RG-018 |
| US-021 | UF-016 | RG-003, RG-016, RG-018 |
| US-022 | UF-016 | RG-003, RG-016, RG-018 |
| US-023 | UF-017 | RG-003, RG-017, RG-018 |

La traçabilité EF/ET/ES, DEC et ARB est fournie dans chaque RG. Les exigences techniques/sécurité restent dans REQUIREMENTS et CT ; ce catalogue ne prétend pas remplacer la matrice des 87 exigences. Aucun EF/ET/ES ou US supprimé, renuméroté ou réécrit. Les 3 fonctionnalités reportées EF-010, EF-011 et EF-042, la vérification email, 2FA, récupération du mot de passe, réouverture et bonus ES-024 restent hors socle ; pas de nouvel ADMIN, pièces jointes, notifications email ou temps réel imposés.

### Plan de rapprochement à la remise (historique)

| Document | Modification ciblée à préparer (pas exécutée ici) |
| --- | --- |
| DECISIONS.md | Insertion ciblée proposée ; conserver DEC-008 proposition, références et historique ; renvoi au présent catalogue. |
| USER_STORIES.md | Ne pas recréer les stories ni CA. Renvois aux RG/ARB ; préciser les anciens critères conditionnels Q01–Q06/Q10, notamment US-008-CA05, US-010-CA06, US-011-CA06, US-017/018, US-019–023 ; ajouter la confirmation de libération comme précision approuvée, pas de renumérotation. |
| USER_FLOWS.md | Synchroniser l’en-tête PM/Mermaid ; adapter UF-009 (confirmation), UF-007 (lecture limitée), UF-014/015 (droits et obsolescence), UF-016/017 (filtres/compteurs), UF-002/003/005/006/010/012/013 (attributs, accès, actualisation et concurrence). Conserver les 11 écrans, 14 routes, 17 UF ; revérifier tout diagramme effectivement modifié. |
| REQUIREMENTS.md | Conserver les 87 exigences, leurs libellés, priorités et les identifiants Q ; ajouter des liens ou état de résolution validé sans réécrire les exigences. |
| index.html / PROJECT_STATE.md | Résumer les règles acceptées et état de revue ; mettre à jour le suivi obsolète après autorisation. |
| BACKLOG.md | Rafraîchir à partir de Project #5 via script existant après opérations autorisées ; ne pas inventer le statut. |

## 11. Questions restantes

Les onze références et leurs sprints d’origine sont conservés. « Résolue métier » signifie que la question de politique est arbitrée par l’étudiant et acceptée par PM ; l’implémentation et ses tests restent à faire. « Partielle » signifie que des décisions ou modalités restent effectivement ouvertes. Aucun nouveau sprint responsable ne remplace le rattachement initial.

| Q | Sprints d’origine | État après validation métier | Partie approuvée | Reste |
| --- | --- | --- | --- | --- |
| Q01 | S01/S02/S04 | Partielle | ARB-05–09 : attributs, téléphone, email, produit, seeds non destructifs | Formats, contraintes, mécanisme et sécurité des seeds |
| Q02 | S01 | Résolue métier | ARB-01/10 : lecture, correction et relance | Implémentation/test des permissions en sprints concernés, pas de nouvel arbitrage métier identifié |
| Q03 | S01/S02 | Partielle | ARB-02–04 : conditions, confirmation, dernier responsable conservé, ordre des mutations | Garanties atomiques, gestion de résultat incertain et détails de concurrence technique |
| Q04 | S01/S06 | Partielle | ARB-10–15/18 : droits, évolution, correction, relance, obsolescence, absence et invalides | Suivi des analyses, représentation de l’échec/invalidation et détails techniques de validation dans les limites fixées ; Q08/Q09 connexes |
| Q05 | S01/S07/S08 | Partielle | ARB-16–20 : portée, logique ET, compteurs, actualisation | Présentation, articulation filtre/compteurs, pagination et cache |
| Q06 | S01/S03 | Partielle | ARB-21 : navigation et refus générique ; routes frontend validées | Contrats API, codes d’erreur, dossiers, origines |
| Q07 | S03/S04 | Ouverte | Aucun nouvel arbitrage | Durées, renouvellement, déconnexion/invalidation JWT, CSRF, informations de session, limites |
| Q08 | S06 | Ouverte | Aucun fournisseur choisi ; DEC-004/007 conservées | Fournisseur/modèle, coût/quota, modalités timeout, filtrage, validation, prompts |
| Q09 | S02/S05 | Ouverte | Invariants fonctionnels uniquement | MCD/MLD/MPD, contraintes SQL, atomicité |
| Q10 | S01/S09 | Partielle | ARB-22 : conservation fonctionnelle et droits distincts, logs minimisés | Durées, procédures RGPD, suppression légitime, anonymisation, contenu exact des logs |
| Q11 | S10 | Ouverte | Aucun nouvel arbitrage | Hébergement, HTTPS, configuration et secrets |


## 12. Vérifications documentaires et validation

### Contrôles automatisés de structure

Un script Python exécuté le 10/12/2026 a relu le Markdown effectivement généré, contrôlé les ensembles d’identifiants et les références, comparé la matrice des permissions à une politique de référence indépendante de ses cellules, puis évalué un modèle fonctionnel abstrait. Il ne s’agit pas de code SmartSupport, de preuve de sécurité runtime ou de tests SQL. Les sources distantes ont été relues : les titres, références et liens US → UF utilisés viennent de `main`. Les sections 2–9 de la copie US concordent avec `main` (55 111 caractères, FNV-1a Unicode 2704138765) ; les copies locales REQUIREMENTS et USER_FLOWS ne sont pas déclarées identiques à `main` (empreintes différentes), donc les références distantes consultées prévalent. Aucun remplacement de source locale ou distante.

| Contrôle | Résultat |
|---|---|
| RG-001–019 uniques, 15 identifiants historiques préservés | PASS |
| 22 ARB uniques, options conformes aux quatre validations ; liens RG ↔ ARB réciproques | PASS |
| Références EF/ET/ES, DEC, US, UF et RG dans les domaines existants/proposés | PASS |
| 40/40 EF non reportées référencées dans les RG | PASS |
| 23/23 US et 17/17 UF référencés ; matrice US → UF cohérente avec l’index distant et RG | PASS |
| 11/11 Q, sprints initiaux inchangés dans les deux documents ; 1 résolue métier, 6 partielles, 4 ouvertes | PASS |
| 14 INV et 8 TR uniques, états avant/après des transitions contrôlés | PASS |
| 120 cellules (12 actions × 10 contextes), contextes Tous contrôlés sur trois statuts | PASS |

### Simulations du modèle abstrait

Les courses sont simulées dans les deux ordres d’enregistrement ; aucune exécution simultanée réelle. Les assertions portent sur des jeux de données fictifs et une politique de référence, et non sur la base de données ou les services.

| ID | Scénario | Résultat attendu contrôlé | Résultat |
|---|---|---|---|
| VM-01 | Accès client croisé | Aucun droit de lecture/envoi pour C2 | PASS |
| VM-02 | Accès technicien croisé | Aucun droit de lecture ni mutation pour T2 | PASS |
| VM-03 | Non authentifié | Aucune action protégée | PASS |
| VM-04 | Ticket OUVERT disponible | Lecture et prise technicien ; lecture client, aucun message | PASS |
| VM-05 | Prise concurrente T1 puis T2 | Un seul succès et un responsable | PASS |
| VM-06 | Prise concurrente T2 puis T1 | Un seul succès, ordre inverse | PASS |
| VM-07 | Clôture sans confirmation | Refus, reste EN_COURS | PASS |
| VM-08 | Libération sans confirmation | Refus, reste EN_COURS | PASS |
| VM-09 | Clôture sans réponse et classement incomplet | FERME, dernier responsable conservé | PASS |
| VM-10 | Libération, conservation, reprise | Messages conservés ; droit du nouveau responsable | PASS |
| VM-11 | Course close / envoi : send d’abord | Historique préservé ; envoi valide avant changement seulement | PASS |
| VM-12 | Course close / envoi : change d’abord | Historique préservé ; envoi valide avant changement seulement | PASS |
| VM-13 | Course release / envoi : send d’abord | Historique préservé ; envoi valide avant changement seulement | PASS |
| VM-14 | Course release / envoi : change d’abord | Historique préservé ; envoi valide avant changement seulement | PASS |
| VM-15 | Course release / close | Une seule transition depuis EN_COURS réussit | PASS |
| VM-16 | Course close / release | Une seule transition depuis EN_COURS réussit | PASS |
| VM-17 | FERME lecture seule | Dernier responsable et client lisent ; aucune mutation/réouverture | PASS |
| VM-18 | Envoi texte vide | Refus sans message | PASS |
| VM-19 | Brouillon non validé | Aucune publication | PASS |
| VM-20 | Validation seule | Aucune publication sans demande explicite | PASS |
| VM-21 | Modification après validation | Refus sans nouvelle validation | PASS |
| VM-22 | Réponse IA validée | Texte final explicitement envoyé | PASS |
| VM-23 | Réponse manuelle sans IA | Envoi autorisé avec tri échoué | PASS |
| VM-24 | Tri initial invalide | Ticket OUVERT conservé, deux valeurs absentes | PASS |
| VM-25 | Tri initial après attribution | Résultat pertinent sans changer responsable/état | PASS |
| VM-26 | Résultat IA initial après clôture | Ignoré | PASS |
| VM-27 | Relance après correction partielle | Compléter catégorie, préserver priorité | PASS |
| VM-28 | Relance invalide | Valeurs existantes préservées | PASS |
| VM-29 | Correction humaine pendant relance | Résultat IA entier obsolète ignoré | PASS |
| VM-30 | Nouvelle relance après analyse obsolète terminée | Nouvelle relance autorisée si incomplet ; correction préservée | PASS |
| VM-31 | Relance après libération | Résultat devenu incompatible ignoré | PASS |
| VM-32 | Relance après clôture | Résultat ignoré | PASS |
| VM-33 | Deux relances concurrentes | Une seule analyse active | PASS |
| VM-34 | Classement complet | Relance non autorisée | PASS |
| VM-35 | Correction invalide | Valeur existante non écrasée | PASS |
| VM-36 | Correction sur OUVERT / par autre technicien | Refus | PASS |
| VM-37 | Email déjà utilisé par autre rôle | Même email malgré casse/espaces | PASS |
| VM-38 | CLIENT sans nom/prénom/téléphone | Acceptable si autres données valides | PASS |
| VM-39 | CLIENT sans entreprise | Refus | PASS |
| VM-40 | TECHNICIAN sans nom | Refus | PASS |
| VM-41 | Seed non destructif | Identifiant existant et associations préservés (modèle de fusion) | PASS |
| VM-42 | Visibilité des listes | T1 voit 101/102/104/106, jamais 103/105 | PASS |
| VM-43 | Recherche numéro interdit | Aucun résultat dans la portée autorisée | PASS |
| VM-44 | Recherche partielle et ET | Titre sans casse + statut + catégorie | PASS |
| VM-45 | Filtre des valeurs absentes | Absence distincte de FAIBLE, correspondance champ par champ | PASS |
| VM-46 | Compteurs client | Total = 4 ; 2 OUVERT, 1 EN_COURS, 1 FERME | PASS |
| VM-47 | Compteurs technicien | Disponibles 2, propres en cours 1, traités 1, critiques à traiter 2 | PASS |

**47/47 simulations abstraites PASS.**

### Revue manuelle des points non simulés

| Point | Constat documentaire |
|---|---|
| Compatibilité avec SmartSupport.pdf p. 1–2 | Création/suivi, tri automatique dans trois catégories et trois urgences, tableau de bord filtré, ébauche validée, clôture, sauvegarde et protections conservés ; aucun ADMIN distinct selon DEC-001. |
| Écarts du modèle historique | Téléphone retiré selon ARB-06, entreprise distincte du nom selon ARB-05, cardinalités déjà corrigées conservées ; produit nommé selon ARB-08. |
| Attribution, libération, clôture | Pré/postconditions et cas interdits concordent avec les stories et parcours acceptés ; UF-009 nécessite une précision de confirmation après PM. |
| Confidentialité et erreurs | Réponse générique pour ressource interdite/inexistante ; modalités HTTP restent Q06 ; aucune fuite d’existence admise. |
| Actualisation | Trois événements définis, pas de temps réel imposé ; détails techniques et articulation filtre/compteurs ouverts. |
| RGPD | Préservation fonctionnelle distincte des droits et durées ; aucune durée arbitraire ou conformité juridique prétendument garantie. |
| IA | Demandes d’évolution pures dans Demande d’information ; aucun envoi automatique ; valeurs invalides et résultats obsolètes rejetés ; mécanismes de suivi/fin d’analyse à préciser sans modifier les règles approuvées. |

### Critères officiels de l’issue #6

| Critère | Évaluation documentaire | Preuve |
|---|---|---|
| Les règles validées et les questions restantes sont explicitement tracées. | Satisfait lors de la revue PM | §2–11 ; 22 ARB, 19 RG, 11 Q, matrices et traçabilité. |
| Le livrable et les vérifications sont disponibles pour revue. | Satisfait lors de la revue PM | BUSINESS_RULES.md, DECISIONS_UPDATE_PROPOSAL.md, HANDOFF_S01-T03.md ; contrôles ci-dessus. |

Lors de la remise du spécialiste, aucun test applicatif, SQL, Postman, de sécurité à l’exécution, de concurrence réelle, de fournisseur IA ou de conformité RGPD n’a été exécuté. Les 47 simulations ci-dessus relèvent du modèle abstrait du spécialiste. Les preuves Mermaid d’intégration sont consignées dans le [rapport S01-T03](reviews/S01-T03-mermaid/REPORT.md).

Validation étudiante des 22 arbitrages : ACCEPTED sans réserve. Validation finale des trois livrables : ACCEPTED par l’étudiant le 10/12/2026 (9/9), sans réserve. Validation PM ACCEPTED le 10/12/2026. Avant clôture, la lecture du même jour indiquait #6 ouverte, 0/2 cases cochées et carte IN PROGRESS. Le contrôle S02-T01 confirme #6 fermée, 2/2 et carte DONE.
