# SmartSupport — Parcours utilisateurs et routes frontend

**Version 1.0 · S01-T02 ACCEPTED par l’étudiant et Project Management · [Issue #5](https://github.com/AbdellahGo/SmartSupport/issues/5) · Actualisation S01-T03 le 10/12/2026**

**Auteur :** 01 — Business Analysis & User Flows. Organisation des 11 écrans, trois onglets technicien, copilote et messagerie intégrés, routes et convention SCR/UF approuvés par l’étudiant (validation préparatoire du 07/12/2026). Catalogue détaillé approuvé par l’étudiant le 07/12/2026 à 17 h 14 (Europe/Paris) : 8/8 éléments acceptés, aucune correction demandée, réserve explicite sur le contrôle de parsing et de rendu Mermaid. Project Management a ensuite levé la réserve Mermaid. Voir les [preuves de S01-T02](reviews/S01-T02-mermaid/REPORT.md). Les règles appliquées le 10/12/2026 proviennent de [BUSINESS_RULES.md](BUSINESS_RULES.md) et de [DECISIONS.md v1.2](DECISIONS.md).

## 1. Objectif et sources

Transformer les 23 stories acceptées en navigation et parcours vérifiables. USER_STORIES.md reste la référence des critères ; REQUIREMENTS.md reste la référence des 87 exigences ; DECISIONS.md reste le journal des décisions. Aucun endpoint, modèle de données, maquette, code applicatif, ni arbitrage supplémentaire n’est produit. Les 22 arbitrages approuvés en S01-T03 sont répercutés dans les parcours.

| Source consultée | Version / SHA de blob |
|---|---|
| USER_STORIES.md sur main | v1.0 ACCEPTED · `d08594d1a29e3dea411d0e248f589af8634f3128` |
| REQUIREMENTS.md sur main | v1.0 ACCEPTED · `aca311a8387d839c6e3174892ccbfe3cbb7fc711` |
| DECISIONS.md sur main | v1.1 ACCEPTED · `af0136ecb350082f9b8e0843ecdcceeee11dd75d` |
| AI_WORKSPACE.md sur main | v1.1 · `7443925d38c533488579ada4c555cea504820a22` |
| BACKLOG.md sur main | `9797369961edf355a0fa943676cf23249cfc2324` |
| PROJECT_STATE.md sur main | `b14b0fc66674fdbd8517d08765851b7d223ced06` |
| index.html, consultation préparatoire | `17859706e2a9dab6770d4f7b9d49370527fa2381` |
| SmartSupport.pdf | p. 1–2 : texte extrait, pages rendues et relues |
| Issue #4 / #5, Task Brief, rapport PM, choix étudiant | 07/12/2026 |

La lecture GitHub du 10/12/2026 confirme #4 et #5 fermées avec le motif completed, 2/2 critères cochés et leurs cartes DONE dans Project #5. Le handoff de S01-T02 conserve les observations antérieures.

## 2. Conventions

- SCR-nnn : écran stable ; UF-nnn : parcours stable ; US/CA/CT/EF/ET/ES/DEC/Q : références existantes, inchangées. Les identifiants ne sont pas des issues.
- Rectangles Mermaid = action, écran, ou résultat ; losanges = décision. Un résultat terminal termine **le parcours**, non nécessairement le ticket. Un retour à un écran autorisé, une action annulée ou un refus constitue une sortie fonctionnelle ; le retour ne donne aucun droit additionnel.
- CLIENT et TECHNICIAN sont les seuls rôles ; le LLM n’est qu’un service backend. Inscription publique CLIENT uniquement. Les seeds ne sont pas des écrans.
- Les routes sont des adresses frontend React Router approuvées en S01-T02 ; les contrats et codes API restent S03. Le rôle, la session, la propriété et le statut sont revérifiés côté serveur, indépendamment de la navigation.
- États métier seuls : OUVERT, EN_COURS, FERME. Les vues, onglets, états de chargement, erreur, vide, tri manquant ou brouillon ne sont pas des statuts métier. Pas de réouverture V1.
- Les parcours déclinent les règles métier approuvées. Q02 est résolue métier. Les modalités techniques et d’ergonomie restantes sont suivies dans BUSINESS_RULES §11.

## 3. Inventaire des écrans

9 écrans fonctionnels principaux et 2 écrans d’erreur partagés. Une route de redirection n’est pas un écran. Les références US suivantes décrivent les besoins desservis, y compris les refus et les actions transverses.


| Écran | Nom | Accès | Objectif | US associées | Entrées | Sorties |
|---|---|---|---|---|---|---|
| SCR-001 | Connexion | Public | Ouvrir une session | US-005, US-006, US-007 | Entrée /, accès protégé sans session, déconnexion, inscription réussie | SCR-002 ou SCR-003/007 selon rôle |
| SCR-002 | Inscription client | Public | Créer un compte CLIENT | US-005 | SCR-001 | SCR-001 ; rester sur formulaire en erreur |
| SCR-003 | Tableau de bord client | CLIENT | Accéder aux demandes et aux compteurs des tickets propres | US-002, US-006, US-007, US-023 | Connexion, /client, navigation client | SCR-004/005/006 ; déconnexion |
| SCR-004 | Mes tickets | CLIENT | Consulter ses tickets, recherche titre/numéro, statut et catégorie | US-002, US-007, US-020, US-021, US-022 | SCR-003/006, navigation client | SCR-005/006, SCR-003 ; déconnexion |
| SCR-005 | Créer un ticket | CLIENT | Déposer une demande liée à un produit existant, distingué par sa version ou son absence | US-001, US-007, US-016 | SCR-003/004 | SCR-006 après création ; SCR-004 en retour |
| SCR-006 | Détail du ticket client | CLIENT propriétaire | Lire le suivi et les messages envoyés ; écrire uniquement EN_COURS | US-001, US-002, US-007, US-013, US-016 | SCR-003/004/005, URL directe autorisée | SCR-004/003 ; déconnexion |
| SCR-007 | Tableau de bord technicien | TECHNICIAN | Filtrer par urgence ou statut et consulter les compteurs technicien | US-006, US-007, US-008, US-019, US-023 | Connexion, /technician, navigation technicien | SCR-008/009 ; déconnexion |
| SCR-008 | Gestion des tickets | TECHNICIAN | Trois vues : Disponibles, Mes tickets, Traités ; recherche, catégorie et urgence selon les droits | US-003, US-007, US-008, US-009, US-010, US-011, US-012, US-019, US-020, US-021, US-022 | SCR-007/009, navigation technicien | SCR-009/007 ; déconnexion |
| SCR-009 | Traitement / détail technicien | TECHNICIAN habilité | Consulter, prendre, libérer, répondre, assister, clôturer, corriger ou relancer selon droits | US-003, US-004, US-007, US-008, US-009, US-010, US-011, US-012, US-014, US-015, US-017, US-018 | SCR-007/008, URL directe autorisée | SCR-008/007 ; lecture seule si FERME ; déconnexion |
| SCR-010 | Accès interdit | Partagé — aucune donnée protégée | Informer sans divulgation | US-002, US-006, US-008 | Refus de rôle ou de ressource ; URL directe | Tableau de bord autorisé ou SCR-001 |
| SCR-011 | Page introuvable | Partagé — aucune donnée protégée | Informer d’une route inconnue | US-002, US-006, US-008 | URL non reconnue | Tableau de bord autorisé ou SCR-001 |


### Composants et états partagés (sans nouvelle route)

| Élément | Emplacement / comportement |
|---|---|
| Navigation et déconnexion | Tous les écrans protégés ; liens vers tableau de bord et liste autorisés ; UF-003/004. |
| Formulaires et validation | SCR-001/002/005/006/009 ; erreurs de saisie compréhensibles, sans mutation non autorisée ; CT-002. |
| Liste et filtres | SCR-004/007/008 ; filtre d’urgence obligatoire en SCR-007 ; onglets technicien dans SCR-008 uniquement ; portée des filtres et de la recherche selon RG-016. |
| Détail et messagerie texte | SCR-006/009 ; lire les échanges envoyés si habilité ; composer uniquement EN_COURS, selon propriété/responsabilité ; CT-004. |
| Copilote et rédaction | SCR-009 ; génération, brouillon privé, édition, validation et envoi distincts ; fallback manuel. |
| Actions métier | SCR-009 ; attribution, libération, confirmation de clôture ; correction et relance par le responsable EN_COURS selon RG-005/006. |
| Chargement / session en cours de vérification | Avant rendu des données ; aucun contenu protégé affiché avant confirmation de session et droits. |
| État vide | Listes sans ticket, recherche/filtre sans résultat, indicateurs sans données ; retour ou action autorisée. |
| Erreur récupérable | Échec de lecture : réessayer ou revenir ; échec/issue incertaine d’une mutation : réactualiser, ne pas annoncer un succès ni répéter aveuglément. |
| Accès interdit / introuvable | SCR-010/011 et états locaux de détail ; message générique sans fuite d’existence ni de contenu ; destination autorisée ou connexion. |
| Tri IA absent | SCR-006/007/008/009 selon vue et droits, forme à préciser Q04 ; ne pas inventer catégorie/priorité. |

Les états locaux d’erreur d’un ticket ne forcent pas un écran distinct. Pour un ticket interdit ou inexistant, afficher le même message générique. Les routes inconnues gardent leur écran partagé. Codes et contrats Q06. Déconnexion proposée depuis les espaces protégés, sans route propre.

## 4. Sitemap

Hiérarchie de navigation (non un diagramme de transitions métier). Les flèches indiquent rattachement fonctionnel ; elles ne permettent pas de contourner le contrôle d’accès.

```mermaid
flowchart TD
    R["/ — redirection selon session"]
    P["Public"]
    C["Espace CLIENT protégé"]
    T["Espace TECHNICIAN protégé"]
    X["États partagés"]
    R --> P
    R --> C
    R --> T
    R --> X
    P --> S1["SCR-001 Connexion"]
    P --> S2["SCR-002 Inscription CLIENT"]
    C --> S3["SCR-003 Tableau de bord"]
    C --> S4["SCR-004 Mes tickets"]
    S4 --> S5["SCR-005 Création"]
    S4 --> S6["SCR-006 Détail et messagerie"]
    T --> S7["SCR-007 Tableau de bord"]
    T --> S8["SCR-008 Gestion des tickets"]
    S8 --> V["Disponibles / Mes tickets / Traités — vues"]
    S8 --> S9["SCR-009 Détail, messagerie et IA"]
    X --> S10["SCR-010 Accès interdit"]
    X --> S11["SCR-011 Introuvable"]
```


## 5. Routes frontend

| Route | Écran | Protection / comportement |
|---|---|---|
| `/` | Redirection sans écran | Session confirmée CLIENT → SCR-003 ; TECHNICIAN → SCR-007 ; sans session → SCR-001. |
| `/login` | SCR-001 | Public ; session valide déjà présente → accueil du rôle (proposition de navigation). |
| `/register` | SCR-002 | Public ; inscription CLIENT uniquement ; session déjà valide → accueil du rôle (proposition). |
| `/client` | Redirection sans écran | CLIENT uniquement → SCR-003 ; appliquer garde commune. |
| `/client/dashboard` | SCR-003 | CLIENT. |
| `/client/tickets` | SCR-004 | CLIENT ; seulement tickets propres. |
| `/client/tickets/create` | SCR-005 | CLIENT ; produit existant et propriétaire fixé côté serveur. |
| `/client/tickets/:id` | SCR-006 | CLIENT propriétaire, contrôle serveur avant rendu. |
| `/technician` | Redirection sans écran | TECHNICIAN uniquement → SCR-007 ; appliquer garde commune. |
| `/technician/dashboard` | SCR-007 | TECHNICIAN ; filtres urgence et statut, quatre compteurs RG-017. |
| `/technician/tickets` | SCR-008 | TECHNICIAN ; trois vues dans la même page, aucune route supplémentaire par onglet. |
| `/technician/tickets/:id` | SCR-009 | TECHNICIAN habilité ; détail et actions selon statut et droits Q02/Q03/Q04. |
| `/403` | SCR-010 | Partagé, message sans donnée protégée ; retour accueil autorisé ou connexion. |
| `*` | SCR-011 | Route inconnue ; message sans donnée protégée ; retour accueil autorisé ou connexion. |

`/:id` représente un paramètre dynamique de ticket, format à préciser Q06/Q09. `/client/tickets/create` est la route statique, distincte du détail dynamique. Les redirections `/`, `/client`, `/technician` n’ajoutent aucun écran. La navigation peut garder les onglets/critères de filtre dans l’état frontend ; aucune convention de query string ni de persistance n’est imposée.

**Garde commune (UF-003, CT-001/006/008) :** avant rendu protégé, vérifier la session auprès du serveur et obtenir le rôle via une réponse autorisée. Cookie HttpOnly non lisible par JavaScript. Sans session valide, retour à `/login` ; rôle incompatible, refus (SCR-010) ; ressource interdite ou inexistante, message sans fuite et sortie vers liste/accueil autorisé. En cas d’erreur réseau pendant la vérification, rester en état d’erreur/chargement sans données protégées, réessayer ou revenir à l’entrée publique. Session expirée en cours d’action : refuser, ne pas afficher de succès, redemander connexion. Après déconnexion, navigation arrière ou URL directe ne rétablit pas une session. Le serveur vérifie toutes les opérations ; cette garde ne remplace ni RBAC, ni propriété, ni CSRF. Les durées, renouvellement, invalidation et modalités exactes restent Q07 ; production et origines Q11/Q06.

### Vue métier des actions (rappel des décisions, pas un nouvel arbitrage)

| Statut | CLIENT propriétaire | TECHNICIAN habilité |
|---|---|---|
| OUVERT | Lire, pas de nouveau message | Consulter selon droits, prendre si disponible ; aucun envoi. Aucune correction ni relance. |
| EN_COURS | Lire et envoyer | Responsable : lire, répondre manuellement ou avec IA, libérer, confirmer clôture. Lui seul peut corriger et relancer le tri selon RG-005/006. Aucun accès par un autre technicien. |
| FERME | Lecture seule | Lecture seule pour le dernier responsable ; aucun message ni réouverture. |

## 6. Parcours communs

UF-002 à UF-004 décrivent l’accès. La garde commune et les états partagés s’appliquent à tous les parcours protégés, même si les branches ne sont pas répétées. UF-016 et UF-017 concernent les deux rôles selon habilitation.


### UF-002 — Inscription autonome CLIENT

**Acteur :** CLIENT candidat (non authentifié)  
**User Stories :** US-005  
**Écrans principaux :** SCR-001, SCR-002  
**Questions de référence :** Q01, Q06, Q07\
**DEC / CT de référence :** CT-002, CT-003, CT-006, DEC-001, DEC-003, DEC-005, DEC-006, DEC-007  
**Exigences liées par les US :** EF-007, EF-043, ES-001, ES-002, ES-006, ES-014, ET-018  
**Entrée :** SCR-002 depuis la connexion.

Email obligatoire et unique tous rôles après normalisation (casse et espaces extérieurs), mot de passe valide, entreprise non vide. Nom et prénom facultatifs pour CLIENT, aucun téléphone en V1. Le serveur impose CLIENT. Les comptes TECHNICIAN sont préparés par seed, avec nom et prénom requis et entreprise non requise. Hachage Argon2id (CT-006). Les formats complémentaires et la sécurité des seeds restent Q01. Le succès ramène à la connexion.

```mermaid
flowchart TD
    A["SCR-002 — Email, mot de passe et entreprise"]
    B{"Entrées valides et email normalisé unique tous rôles ?"}
    C["Afficher erreur appropriée"]
    D{"Création CLIENT confirmée ?"}
    E["Erreur générique — aucun succès annoncé"]
    F["Compte créé — SCR-001"]
    G["Retour SCR-001"]
    A --> B
    B --> |Non| C
    C --> |Corriger| A
    C --> |Annuler| G
    B --> |Oui| D
    D --> |Non| E
    E --> |Corriger ou réessayer selon résultat| A
    E --> |Quitter| G
    D --> |Oui| F
```


### UF-003 — Connexion et contrôle de navigation

**Acteur :** CLIENT ou TECHNICIAN  
**User Stories :** US-006  
**Écrans principaux :** SCR-001, SCR-003, SCR-007, SCR-010  
**Questions de référence :** Q06, Q07\
**DEC / CT de référence :** CT-001, CT-002, CT-006, DEC-001, DEC-003, DEC-007  
**Exigences liées par les US :** EF-008, EF-017, ES-001, ES-003, ES-004, ES-019, ES-020  
**Entrée :** SCR-001 ou accès direct à une route.

Le serveur compare le même email normalisé qu’à l’inscription. Le rôle provient d’une réponse serveur autorisée, sans lecture du JWT HttpOnly. Identifiants erronés : message générique, limites selon Q07. Le serveur contrôle rôle et droits à chaque accès. Ticket interdit ou inexistant : même message générique. Une URL inconnue reste distincte. À l’actualisation, la vérification précède le rendu protégé. Les contrats HTTP restent Q06.

```mermaid
flowchart TD
    A["Entrée /, URL directe ou navigation"]
    B{"Session valide confirmée ?"}
    C["SCR-001 — Email normalisé et mot de passe"]
    D{"Connexion acceptée ?"}
    E["Erreur générique ou limitation"]
    F{"Route et ressource autorisées ?"}
    G["Refus générique (ticket interdit ou inexistant)"]
    H["SCR-003 ou SCR-007 selon rôle"]
    I["Écran demandé autorisé"]
    J["SCR-002 — Inscription UF-002"]
    K["SCR-011 — Route inconnue (si applicable)"]
    A --> B
    B --> |Non| C
    C --> |Se connecter| D
    D --> |Non| E
    E --> |Corriger / réessayer selon limite| C
    C --> |S’inscrire| J
    D --> |Oui| F
    B --> |Oui| F
    F --> |Non| G
    F --> |Accueil ou connexion réussie| H
    F --> |Oui, destination autorisée| I
    F --> |URL inconnue| K
    G --> |Retour espace autorisé| H
    K --> |Retour espace autorisé| H
```


### UF-004 — Déconnexion

**Acteur :** CLIENT ou TECHNICIAN  
**User Stories :** US-007  
**Écrans principaux :** SCR-001, SCR-003, SCR-004, SCR-005, SCR-006, SCR-007, SCR-008, SCR-009  
**Questions de référence :** Q07\
**DEC / CT de référence :** CT-001, CT-006, DEC-003, DEC-007  
**Exigences liées par les US :** EF-009, EF-017, ES-003, ES-019  
**Entrée :** Action partagée dans les espaces protégés.

Fin de session navigateur ; pas de promesse de révocation globale. Si absence de session, ne pas en créer. Sur échec réseau, ne pas annoncer que la session serveur est invalidée ; état et reprise à préciser Q07. Ne plus afficher des données protégées sans session confirmée.

```mermaid
flowchart TD
    A["Action Déconnexion"]
    B{"Session déjà absente ?"}
    C["SCR-001 — Sans session"]
    D["Demander fin de session"]
    E{"Fin confirmée ?"}
    F["SCR-001 — Session terminée"]
    G["Informer de l’échec ou incertitude"]
    H["Nouvel accès protégé — UF-003"]
    A --> B
    B --> |Oui| C
    B --> |Non| D
    D --> E
    E --> |Oui| F
    E --> |Non ou incertain| G
    G --> |Réessayer| D
    G --> |Revérifier session| H
    C --> |Accès ultérieur| H
    F --> |Accès ultérieur| H
```


### UF-016 — Recherche et filtres

**Acteur :** CLIENT ou TECHNICIAN selon fonctionnalité  
**User Stories :** US-019, US-020, US-021, US-022  
**Écrans principaux :** SCR-004, SCR-007, SCR-008  
**Questions de référence :** Q04, Q05, Q06\
**DEC / CT de référence :** CT-001, CT-002, DEC-002, DEC-003, DEC-005, DEC-006  
**Exigences liées par les US :** EF-012, EF-019, EF-030, EF-035, EF-036, EF-037, EF-041, ES-004, ES-005, ES-006, ES-007, ES-016  
**Entrée :** Vue autorisée et action disponible dans la répartition RG-016.

SCR-004 : recherche titre/numéro, statut, catégorie. SCR-007 : urgence obligatoire (EF-019, US-019) et statut. SCR-008 : recherche, urgence, catégorie et statut via les trois onglets. Aucun filtre d’urgence CLIENT. Le titre correspond partiellement sans distinction de casse ; le numéro correspond exactement ; les critères actifs se combinent par ET. « Non classée » et « Non évaluée » sélectionnent les champs absents. Seuls les tickets autorisés entrent dans les résultats. Un numéro interdit ne révèle rien de plus qu’un numéro inexistant. Ergonomie, pagination et articulation avec les compteurs restent Q05.

```mermaid
flowchart TD
    A["SCR-004 / SCR-007 (urgence) / SCR-008 — Vue autorisée"]
    B{"Action disponible pour le rôle et la vue ?"}
    C["Conserver la vue sans cette action"]
    D["Titre partiel, numéro exact ; critères par ET"]
    E{"Paramètres autorisés et valides ?"}
    F["Erreur appropriée — aucune donnée supplémentaire"]
    G{"Résultats autorisés chargés ?"}
    H["Erreur récupérable"]
    I{"Correspondances ?"}
    J["État vide — modifier ou retirer le filtre"]
    K["Afficher les seules correspondances autorisées"]
    L["Ouvrir détail via UF-005 ou UF-007"]
    M["Retour vue autorisée"]
    A --> B
    B --> |Non| C
    C --> M
    B --> |Oui| D
    D --> E
    E --> |Non| F
    F --> |Corriger| D
    F --> |Retour| M
    E --> |Oui| G
    G --> |Non| H
    H --> |Réessayer| D
    H --> |Retour| M
    G --> |Oui| I
    I --> |Non| J
    J --> |Modifier| D
    J --> |Retour| M
    I --> |Oui| K
    K --> |Sélectionner| L
    K --> |Changer filtre| D
    K --> |Retour| M
```


### UF-017 — Statistiques simples

**Acteur :** CLIENT ou TECHNICIAN selon habilitation  
**User Stories :** US-023  
**Écrans principaux :** SCR-003, SCR-007  
**Questions de référence :** Q05\
**DEC / CT de référence :** CT-001, CT-002, DEC-005, DEC-006  
**Exigences liées par les US :** EF-038, ES-004, ES-005  
**Entrée :** SCR-003 ou SCR-007, si indicateur autorisé.

SCR-003 : total des tickets propres et compteurs propres OUVERT, EN_COURS et FERME. SCR-007 : disponibles, mes EN_COURS, mes FERME comme dernier responsable, et critiques parmi les disponibles ou mes EN_COURS. Le total CLIENT est la somme des trois statuts ; le compteur critique TECHNICIAN recouvre les deux premiers. Compteurs à zéro quand l’ensemble de référence est vide. Actualiser à l’ouverture, après succès et sur demande manuelle. L’ergonomie et l’articulation avec les filtres restent Q05.

```mermaid
flowchart TD
    A["SCR-003 / SCR-007 — Ouvrir ou actualiser"]
    B{"Tableau de bord autorisé pour le rôle ?"}
    C["Ne pas exposer les indicateurs non autorisés"]
    D{"Calcul et chargement réussis ?"}
    E["Erreur récupérable sans valeur fictive"]
    F{"Données dans le périmètre ?"}
    G["Afficher zéro pour l’ensemble vide"]
    H["Afficher les quatre compteurs du rôle"]
    I["Retour liste autorisée ou navigation tableau de bord"]
    A --> B
    B --> |Non| C
    C --> I
    B --> |Oui| D
    D --> |Non| E
    E --> |Réessayer| A
    E --> |Retour| I
    D --> |Oui| F
    F --> |Non| G
    F --> |Oui| H
    G --> I
    H --> I
```


## 7. Parcours CLIENT

La classification (UF-001) se déroule côté serveur et n’ajoute aucun rôle IA.


### UF-001 — Création du ticket et classement automatique

**Acteur :** CLIENT  
**User Stories :** US-001, US-016  
**Écrans principaux :** SCR-005, SCR-006  
**Questions de référence :** Q04, Q08, Q09\
**DEC / CT de référence :** CT-001, CT-002, CT-003, CT-005, DEC-001, DEC-002, DEC-003, DEC-004, DEC-005, DEC-007  
**Exigences liées par les US :** EF-001, EF-012, EF-013, EF-016, EF-030, EF-033, EF-041, ES-004, ES-006, ES-010, ES-011, ES-020, ES-023, ES-025, ET-003, ET-004, ET-015, ET-017  
**Entrée :** Session CLIENT ; catalogue produits issu du seed.

Le produit vient du référentiel non destructif (identifiant et nom requis ; description/version facultatives). SCR-005 distingue les occurrences de même nom par leur version ou son absence ; le choix transmet l’identifiant de l’occurrence précise. Le backend persiste le ticket avant de filtrer les données et de lancer le tri. Le tri valide peut se terminer après une prise en charge tant qu’il reste pertinent et que le ticket n’est pas FERME. Toute correction humaine valide concurrente rend le résultat antérieur obsolète et est conservée. Panne, timeout, quota ou sortie invalide : ticket conservé, champs absents sauf correction humaine valide, analyse en cours distincte d’un échec. Pas de relance automatique. Une demande d’évolution pure relève de Demande d’information selon le besoin principal. Le tri ne modifie ni statut ni attribution.

```mermaid
flowchart TD
    A["SCR-005 — Saisir titre, description, produit"]
    B{"Données et droits valides côté serveur ?"}
    C["Erreur de saisie ou accès refusé (UF-003)"]
    D{"Enregistrement confirmé ?"}
    E["Erreur de sauvegarde — pas de succès annoncé"]
    F["Ticket OUVERT enregistré, sans responsable"]
    G["Backend filtre les données puis appelle le LLM"]
    H{"Tri initial valide et pertinent, ticket non FERME ?"}
    I["Enregistrer le classement autorisé"]
    J["Conserver ticket et corrections humaines ; ignorer le résultat"]
    K["SCR-006 — Détail et statut du tri"]
    L["Retour SCR-004"]
    A --> B
    B --> |Non| C
    C --> |Saisie à corriger si autorisé| A
    C --> |Quitter| L
    B --> |Oui| D
    D --> |Non ou incertain| E
    E --> L
    D --> |Oui| F
    F --> G
    G --> H
    H --> |Oui| I
    H --> |Non, y compris obsolète| J
    I --> K
    J --> K
    K --> L
```


### UF-005 — Consultation et suivi client

**Acteur :** CLIENT  
**User Stories :** US-002  
**Écrans principaux :** SCR-003, SCR-004, SCR-006  
**Questions de référence :** Q06, Q05, Q10\
**DEC / CT de référence :** CT-001, CT-002, CT-004, DEC-001, DEC-003, DEC-004, DEC-005  
**Exigences liées par les US :** EF-002, EF-003, EF-004, EF-006, ES-003, ES-004, ES-005, ES-016  
**Entrée :** Session CLIENT valide.

La liste et l’URL directe sont limitées aux tickets propres. Ticket interdit ou inexistant : même message générique. Détail : titre, description, produit, statut et messages envoyés. Brouillons non envoyés privés. Contenu initial et messages envoyés immuables par les actions ordinaires ; RGPD distinct (Q10). Lecture seule en OUVERT/FERME, messagerie UF-006 disponible en EN_COURS. Actualiser à l’ouverture, après action réussie et sur demande manuelle.

```mermaid
flowchart TD
    A["SCR-003 / SCR-004 — Ouvrir ou actualiser ses tickets"]
    B{"Chargement réussi ?"}
    C["Erreur récupérable"]
    D{"Liste vide ?"}
    E["État vide — créer ou revenir"]
    F["Sélection du ticket ou URL directe"]
    G{"Ticket propre et accessible ?"}
    H["Même refus pour ticket interdit ou inexistant"]
    I["SCR-006 — Afficher le suivi"]
    J{"Statut EN_COURS ?"}
    K["Messagerie disponible UF-006"]
    L["Lecture des échanges uniquement"]
    M["Retour SCR-004 / SCR-003"]
    A --> B
    B --> |Non| C
    C --> |Réessayer| A
    C --> |Retour| M
    B --> |Oui| D
    D --> |Oui| E
    E --> M
    D --> |Non| F
    F --> G
    G --> |Non| H
    H --> M
    G --> |Oui| I
    I --> J
    J --> |Oui| K
    J --> |OUVERT ou FERME| L
    K --> M
    L --> M
```


### UF-006 — Échanges côté client

**Acteur :** CLIENT  
**User Stories :** US-013  
**Écrans principaux :** SCR-006  
**Questions de référence :** Q03, Q05\
**DEC / CT de référence :** CT-001, CT-002, CT-003, CT-004, DEC-005, DEC-006  
**Exigences liées par les US :** EF-005, EF-028, ES-005, ES-006, ES-016, ES-018, ET-019  
**Entrée :** SCR-006, ticket propre ; session valide.

Seul le propriétaire authentifié peut envoyer sur son ticket EN_COURS. Le serveur revérifie le texte, la session, la propriété et le statut à l’enregistrement. Si libération ou clôture précède l’envoi, l’ajout est refusé ; un message déjà enregistré est conservé. Relire les échanges à l’ouverture, après succès et sur demande manuelle. En cas d’incertitude, actualiser avant de retenter.

```mermaid
flowchart TD
    A["SCR-006 — Lire les messages envoyés"]
    B{"Propriétaire et EN_COURS ?"}
    C["Lecture seule si habilité, sinon refus"]
    D["Saisir un message et demander envoi"]
    E{"À l’enregistrement : texte, session, propriété et état valides ?"}
    F["Refus sans ajout, actualiser si nécessaire"]
    G{"Envoi confirmé ?"}
    H["Erreur ou résultat incertain — actualiser"]
    I["Conserver message et auteur, actualiser l’échange"]
    J["Retour au détail ou à la liste"]
    A --> B
    B --> |Non| C
    C --> J
    B --> |Oui| D
    D --> E
    E --> |Non| F
    F --> |Reconsulter| A
    F --> |Retour| J
    E --> |Oui| G
    G --> |Non| H
    H --> |Reconsulter| A
    H --> |Retour| J
    G --> |Oui| I
    I --> |Autre échange| A
    I --> |Fin| J
```


## 8. Parcours TECHNICIAN

Les actions de traitement sont accessibles dans SCR-009 sous réserve de la garde commune et des droits métier.


### UF-007 — Consultation des files technicien

**Acteur :** TECHNICIAN  
**User Stories :** US-008, US-009, US-012  
**Écrans principaux :** SCR-007, SCR-008, SCR-009  
**Questions de référence :** Q02, Q03, Q05, Q06\
**DEC / CT de référence :** CT-001, CT-002, DEC-001, DEC-005, DEC-006  
**Exigences liées par les US :** EF-006, EF-018, EF-020, EF-023, EF-024, ES-004, ES-016  
**Entrée :** Session TECHNICIAN valide.

SCR-008 : Disponibles = OUVERT sans responsable ; Mes tickets = EN_COURS dont je suis responsable ; Traités = FERME dont je suis le dernier responsable. Même règle pour liste et URL directe. Un EN_COURS ou FERME d’un autre technicien est interdit. Ticket interdit ou inexistant : même message générique. SCR-009 n’autorise le traitement que pour le responsable EN_COURS ; FERME est en lecture seule.

```mermaid
flowchart TD
    A["SCR-007 / SCR-008"]
    B["SCR-008 — Disponibles, Mes tickets ou Traités"]
    C{"Chargement réussi ?"}
    D["Erreur — retour ou réessayer"]
    E{"Résultats autorisés présents ?"}
    F["État vide"]
    G["Sélection ou URL directe du ticket"]
    H{"Disponible, à ma charge ou fermé par moi ?"}
    I["Même refus pour ticket interdit ou inexistant"]
    J["SCR-009 — Détail et actions autorisées"]
    K["Retour SCR-008 ou SCR-007"]
    A --> B
    B --> C
    C --> |Non| D
    D --> |Réessayer| B
    D --> |Retour| K
    C --> |Oui| E
    E --> |Non| F
    F --> |Changer de vue| B
    F --> |Retour| K
    E --> |Oui| G
    G --> H
    H --> |Non| I
    I --> K
    H --> |Oui| J
    J --> K
```


### UF-008 — Attribution volontaire

**Acteur :** TECHNICIAN  
**User Stories :** US-003  
**Écrans principaux :** SCR-008, SCR-009  
**Questions de référence :** Q02, Q03, Q09\
**DEC / CT de référence :** CT-001, CT-002, CT-003, DEC-001, DEC-002, DEC-003, DEC-005  
**Exigences liées par les US :** EF-018, EF-021, EF-023, EF-030, ES-003, ES-004, ES-015, ES-016  
**Entrée :** SCR-009, ticket OUVERT sans responsable ; session TECHNICIAN.

Plusieurs tickets par technicien ; une seule prise concurrente réussit. La transition est contrôlée côté serveur, pas seulement par la visibilité du bouton. Ne pas décider du mécanisme SQL (Q09). Après actualisation, ticket sorti de Disponibles et présent dans Mes tickets.

```mermaid
flowchart TD
    A["SCR-009 — Demander la prise en charge"]
    B{"Session, rôle, disponibilité valides ?"}
    C["Refus sans attribution"]
    D{"Attribution unique réussie côté serveur ?"}
    E["Conflit ou échec — actualiser les listes"]
    F["EN_COURS — responsable = technicien courant"]
    G["SCR-009 — Actions de traitement autorisées"]
    H["SCR-008 — Retour à la file"]
    A --> B
    B --> |Non| C
    C --> H
    B --> |Oui| D
    D --> |Non, y compris prise concurrente| E
    E --> H
    D --> |Oui| F
    F --> G
    G --> H
```


### UF-009 — Libération et remise à disposition

**Acteur :** TECHNICIAN  
**User Stories :** US-010  
**Écrans principaux :** SCR-008, SCR-009  
**Questions de référence :** Q03, Q09\
**DEC / CT de référence :** CT-001, CT-002, DEC-002, DEC-005, DEC-006  
**Exigences liées par les US :** EF-022, EF-030, ES-016  
**Entrée :** SCR-009, ticket EN_COURS dont je suis responsable.

Le responsable authentifié confirme explicitement la libération, sans motif obligatoire. L’annulation conserve l’état, le responsable et les messages. Si elle est enregistrée, la libération remet le ticket en OUVERT sans responsable, conserve les messages, puis la vue est actualisée. Elle permet une nouvelle prise (UF-008). Si un envoi est déjà enregistré, il est conservé ; un envoi ou une clôture devenue incompatible après libération est refusé, et une clôture enregistrée en premier rend la libération impossible.

```mermaid
flowchart TD
    A["SCR-009 — Demander la libération"]
    B{"Responsable, EN_COURS, session valide ?"}
    C["Refus — aucune mutation"]
    D{"Libération confirmée par le serveur ?"}
    E["Échec ou conflit — actualiser"]
    F["OUVERT sans responsable — messages conservés"]
    G["Actualiser SCR-008 — Ticket disponible"]
    H["Retour détail autorisé ou liste"]
    I{"Responsable confirme la libération ?"}
    J["Annuler sans changement"]
    A --> B
    B --> |Non| C
    C --> H
    B --> |Oui| I
    I --> |Confirmer| D
    I --> |Annuler| J
    J --> H
    D --> |Non| E
    E --> H
    D --> |Oui| F
    F --> G
```


### UF-010 — Réponse manuelle

**Acteur :** TECHNICIAN  
**User Stories :** US-014  
**Écrans principaux :** SCR-009  
**Questions de référence :** Q03, Q05\
**DEC / CT de référence :** CT-001, CT-002, CT-003, CT-004, DEC-004, DEC-005, DEC-006  
**Exigences liées par les US :** EF-016, EF-025, EF-028, ES-006, ES-016, ES-018, ET-019  
**Entrée :** SCR-009, ticket EN_COURS attribué au technicien.

Le responsable authentifié peut rédiger sans IA, y compris si le service est indisponible. Texte édité et envoyé sont distincts. Session, responsabilité, texte et EN_COURS sont revérifiés à l’enregistrement : après une libération ou une clôture, un envoi devenu incompatible est refusé. Un message déjà enregistré est conservé. Relire après succès et actualiser avant une nouvelle tentative si le résultat est incertain.

```mermaid
flowchart TD
    A["SCR-009 — Rédiger manuellement"]
    B["Déclencher explicitement l’envoi"]
    C{"À l’enregistrement : texte, session, responsable, EN_COURS ?"}
    D["Refus sans publication"]
    E{"Envoi confirmé ?"}
    F["Erreur ou incertitude — actualiser"]
    G["Conserver message et auteur, actualiser l’échange"]
    H["Retour détail autorisé ou SCR-008"]
    A --> B
    A --> |Quitter sans envoi| H
    B --> C
    C --> |Non| D
    D --> |Corriger si encore habilité| A
    D --> |Retour| H
    C --> |Oui| E
    E --> |Non| F
    F --> H
    E --> |Oui| G
    G --> H
```


### UF-011 — Génération d’une ébauche IA

**Acteur :** TECHNICIAN  
**User Stories :** US-004  
**Écrans principaux :** SCR-009  
**Questions de référence :** Q08, Q10, Q03\
**DEC / CT de référence :** CT-001, CT-002, CT-004, CT-005, DEC-004, DEC-005, DEC-006, DEC-007  
**Exigences liées par les US :** EF-014, EF-015, EF-016, EF-025, EF-026, EF-027, ES-008, ES-010, ES-011, ES-012, ES-016, ES-020, ES-023, ES-025, ET-003, ET-004, ET-015  
**Entrée :** SCR-009, ticket EN_COURS attribué au technicien.

Backend seul appelle LLM après filtrage des données pertinentes du ticket et des échanges ; nouvelle ébauche possible. Timeout initial 30 s configurable ; quota, panne, sortie invalide ou refus : pas d’envoi, pas de relance automatique, traitement manuel UF-010. Vérifier format et contenu non fiable ; aucune promesse de solution vraie. Persistance du brouillon non arbitrée. Génération et validation restent distinctes.

```mermaid
flowchart TD
    A["SCR-009 — Demander une ébauche"]
    B{"Responsable, EN_COURS, session valide ?"}
    C["Refus — retour autorisé"]
    D["Filtrer données, appel IA côté backend"]
    E{"Ébauche valide et accès encore autorisé ?"}
    F["Erreur appropriée — aucun envoi"]
    G["Présenter brouillon au technicien seulement"]
    H["UF-012 — Relire et valider"]
    I["UF-010 — Réponse manuelle si autorisé"]
    J["Retour détail autorisé ou liste"]
    A --> B
    B --> |Non| C
    C --> J
    B --> |Oui| D
    D --> E
    E --> |Panne / quota / timeout / invalide / droit perdu| F
    F --> |Traitement manuel si autorisé| I
    F --> |Retour| J
    E --> |Oui| G
    G --> |Nouvelle demande explicite| A
    G --> |Continuer| H
    G --> |Quitter sans envoi| J
```


### UF-012 — Validation humaine et envoi IA

**Acteur :** TECHNICIAN  
**User Stories :** US-015  
**Écrans principaux :** SCR-009  
**Questions de référence :** Q03, Q08\
**DEC / CT de référence :** CT-001, CT-002, CT-004, CT-005, DEC-004, DEC-005, DEC-006, DEC-007  
**Exigences liées par les US :** EF-004, EF-027, EF-028, ES-011, ES-012, ES-016, ES-018  
**Entrée :** SCR-009 ; ébauche issue d’UF-011, ticket EN_COURS et responsable.

Le responsable valide explicitement le texte final et déclenche l’envoi séparément. Toute modification après validation exige de valider à nouveau. Le brouillon reste privé. À l’enregistrement, revérifier texte validé inchangé, session, responsabilité et EN_COURS. Refuser une action devenue incompatible après clôture ou libération, sans retirer un message déjà enregistré. Actualiser après succès. La mise en œuvre du contrôle et le stockage du brouillon restent à préciser.

```mermaid
flowchart TD
    A["SCR-009 — Relire le brouillon"]
    B{"Modifier le texte ?"}
    C["Ajuster le texte"]
    D{"Texte valide et validation explicite ?"}
    E["Pas de validation — aucun envoi"]
    F["Texte final validé"]
    G{"Texte modifié après validation ?"}
    H{"Envoi explicitement demandé ?"}
    I["Attendre ou quitter sans publication"]
    J{"À l’enregistrement : texte inchangé, session, responsable, EN_COURS ?"}
    K["Refus sans publication"]
    L{"Envoi confirmé ?"}
    M["Erreur ou incertitude — actualiser"]
    N["Texte validé enregistré, actualiser l’échange"]
    O["Retour détail autorisé ou liste"]
    A --> B
    B --> |Oui| C
    B --> |Non| D
    C --> D
    D --> |Non| E
    E --> |Revoir| A
    E --> |Quitter| O
    D --> |Oui| F
    F --> G
    G --> |Oui, revalider| C
    G --> |Non| H
    H --> |Non| I
    I --> |Reprendre| G
    I --> |Quitter| O
    H --> |Oui| J
    J --> |Non| K
    K --> O
    J --> |Oui| L
    L --> |Non| M
    M --> O
    L --> |Oui| N
    N --> O
```


### UF-013 — Clôture du ticket

**Acteur :** TECHNICIAN  
**User Stories :** US-011  
**Écrans principaux :** SCR-008, SCR-009  
**Questions de référence :** Q03, Q09\
**DEC / CT de référence :** CT-001, CT-002, DEC-005  
**Exigences liées par les US :** EF-006, EF-029, EF-030, EF-031, ES-016  
**Entrée :** SCR-009, ticket EN_COURS dont je suis responsable.

Le responsable authentifié confirme explicitement la clôture depuis EN_COURS. Aucun accord client, aucune réponse préalable et aucun classement complet ne sont requis. Une annulation ne change rien. Une libération enregistrée avant la clôture la rend inadmissible. Les messages déjà enregistrés et le dernier responsable sont conservés. Après fermeture, lecture seule et aucun envoi ni réouverture. La vue Traités du dernier responsable est actualisée après succès.

```mermaid
flowchart TD
    A["SCR-009 — Demander clôture"]
    B{"Responsable, EN_COURS, session valide ?"}
    C["Refus sans mutation"]
    D{"Confirmer explicitement ?"}
    E["Annulation — aucun changement"]
    F{"Clôture confirmée et droits toujours valides ?"}
    G["Échec ou conflit — actualiser"]
    H["FERME — dernier responsable et messages conservés"]
    I["SCR-009 — Lecture seule"]
    J["SCR-008 — Retour à la liste"]
    A --> B
    B --> |Non| C
    C --> J
    B --> |Oui| D
    D --> |Non| E
    E --> |Revenir au traitement| A
    E --> |Retour| J
    D --> |Oui| F
    F --> |Non| G
    G --> J
    F --> |Oui| H
    H --> I
    I --> J
```


### UF-014 — Correction manuelle du classement

**Acteur :** TECHNICIAN  
**User Stories :** US-017  
**Écrans principaux :** SCR-009  
**Questions de référence :** Q02, Q04\
**DEC / CT de référence :** CT-001, CT-002, DEC-002, DEC-005, DEC-006, DEC-007  
**Exigences liées par les US :** EF-034, EF-041, ES-006, ES-011, ES-016  
**Entrée :** SCR-009 ; action conditionnelle à habilitation et ticket éligible.

Seul le responsable authentifié d’un EN_COURS corrige la catégorie, la priorité ou les deux. Une valeur non demandée reste intacte ; une entrée invalide ne modifie rien. Toute analyse de classement antérieure encore active devient obsolète après correction enregistrée et son résultat entier est ignoré. Si le tri valide a déjà été enregistré, la correction humaine ultérieure prévaut. La correction ne touche ni contenu initial, ni état, ni attribution.

```mermaid
flowchart TD
    A["SCR-009 — Consulter le classement"]
    B{"Session valide, responsable et EN_COURS ?"}
    C["Action indisponible ou refus"]
    D["Corriger catégorie, priorité ou les deux"]
    E{"Valeurs et droits valides ?"}
    F["Refus — classement valide préservé"]
    G{"Correction enregistrée ?"}
    H["Échec ou perte du droit : aucune correction"]
    I["Préserver les autres champs, invalider l’analyse antérieure"]
    J["Retour détail autorisé ou liste"]
    A --> B
    B --> |Non| C
    C --> J
    B --> |Oui| D
    D --> E
    E --> |Non| F
    F --> |Corriger si autorisé| A
    F --> |Retour| J
    E --> |Oui| G
    G --> |Non| H
    H --> J
    G --> |Oui| I
    I --> J
```


### UF-015 — Relance manuelle du tri échoué

**Acteur :** TECHNICIAN  
**User Stories :** US-018  
**Écrans principaux :** SCR-009  
**Questions de référence :** Q02, Q04, Q08\
**DEC / CT de référence :** CT-001, CT-002, CT-005, DEC-002, DEC-006, DEC-007  
**Exigences liées par les US :** EF-039, EF-041, ES-010, ES-011, ES-020, ES-025, ET-004, ET-015, ET-017  
**Entrée :** SCR-009 ; tri échoué ; action conditionnelle selon habilitation/éligibilité.

Le responsable authentifié d’un EN_COURS peut relancer un tri échoué et incomplet si aucune analyse de classement n’est active. Même filtrage, quota et timeout que le tri initial. Si le résultat est valide et encore pertinent, il complète seulement les champs manquants. Sortie invalide, correction humaine, perte de responsabilité ou d’état compatible : aucun résultat IA enregistré, valeurs existantes conservées. Pas de relance automatique. Après la fin d’une analyse invalidée, une relance demeure possible s’il manque une valeur et que les autres conditions restent satisfaites (RG-006).

```mermaid
flowchart TD
    A["SCR-009 — Tri manquant ou échoué"]
    B{"Responsable EN_COURS, tri échoué et incomplet, aucune analyse active ?"}
    C["Refus ou action indisponible"]
    D["Déclencher manuellement la relance filtrée"]
    E{"Résultat valide, pertinent et droits toujours acquis ?"}
    F["Ignorer le résultat, conserver les valeurs existantes"]
    G["Compléter seulement les champs manquants"]
    H["Retour détail autorisé ou liste"]
    A --> B
    B --> |Non| C
    C --> H
    B --> |Oui| D
    D --> E
    E --> |Panne / quota / timeout / invalide / conflit| F
    F --> H
    E --> |Oui| G
    G --> H
```


## 9. Parcours alternatifs et erreurs — revue sur papier

Jeux de situations fictifs : client A possède un ticket, client B ne le possède pas ; T1 et T2 sont techniciens. Aucun résultat applicatif n’est revendiqué. La revue ci-dessous suit les branches des diagrammes et compare les résultats aux US acceptées. Pour chaque UF, les lettres renvoient à ses nœuds Mermaid. Les branches suivent les arbitrages métier acceptés. Les modalités de mise en œuvre restantes figurent en section 11.


| Parcours | Nominal / attendu | Variantes / attendu | Réserves |
|---|---|---|---|
| UF-001 | A→B→D→F→G→H→I→K→L : ticket créé puis tri valide | B→C→A/L : invalide ; D→E→L : sauvegarde non confirmée ; H→J→K→L : panne, quota, timeout, sortie invalide, obsolète ou FERME ; ticket et corrections humaines conservés | Q04/Q08/Q09 |
| UF-002 | A→B→D→F : compte CLIENT puis connexion | B→C→A/G : champ invalide, email existant ; D→E→A/G : échec création ; rôle forcé CLIENT | Q01/Q06/Q07 |
| UF-003 | A→B→C→D→F→H : connexion ; B→F→I : accès direct autorisé | D→E→C : mauvais identifiants ou limite ; F→G→H : rôle/ressource refusé ; F→K→H : URL inconnue ; C→J : inscription ; erreur de vérification : garde commune | Q06/Q07 |
| UF-004 | A→B→D→E→F→H : session terminée, nouvel accès revérifié | B→C→H : session absente ; E→G→D/H : échec ou incertitude, pas de faux succès | Q07 |
| UF-005 | A→B→D→F→G→I→J→K→M : ticket propre EN_COURS | B→C→A/M : erreur ; D→E→M : vide ; G→H→M : ticket B ou inexistant ; J→L→M : OUVERT/FERME, aucun envoi | Q05/Q06/Q10 |
| UF-006 | A→B→D→E→G→I→J : message du propriétaire EN_COURS | B→C→J : OUVERT/FERME/non propriétaire ; E→F→A/J : vide ou droit perdu ; G→H→A/J : erreur incertaine | Q03/Q05 |
| UF-007 | A→B→C→E→G→H→J→K : trois vues, détail autorisé | C→D→B/K : erreur ; E→F→B/K : vide ; H→I→K : refus/introuvable ; T1 n’accède à aucun EN_COURS ni FERME de T2, même via URL directe | Q02/Q03/Q05/Q06 |
| UF-008 | A→B→D→F→G→H : T1 prend, EN_COURS et listes mises à jour | B→C→H : non technicien, FERME ou attribué ; D→E→H : T2 perd la course ; T1 peut prendre un autre ticket | Q02/Q03/Q09 |
| UF-009 | A→B→I→D→F→G : retour OUVERT, historique intact, reprise possible | B→C→H : autre responsable/statut invalide ; I→J→H : annulation ; D→E→H : échec/conflit ; envoi bloqué tant que OUVERT | Q03/Q09 |
| UF-010 | A→B→C→E→G→H : réponse manuelle, même sans IA | A→H : non publié ; C→D→A/H : texte invalide ou accès perdu ; E→F→H : échec incertain | Q03/Q05 |
| UF-011 | A→B→D→E→G→H : brouillon privé ; G→A : nouvelle demande | B→C→J : non responsable ou statut interdit ; E→F→I/J : panne/quota/timeout/invalide, manuel si autorisé ; G→J : aucun envoi | Q03/Q08/Q10 |
| UF-012 | A→B→D→F→G→H→J→L→N→O : validation puis envoi ; B→C→D : édition facultative | D→E→A/O : non validé ; G→C→D : modification après validation ; H→I→G/O : pas d’envoi ; J→K→O : droit perdu ; L→M→O : échec | Q03/Q08 |
| UF-013 | A→B→D→F→H→I→J : clôture confirmée même sans réponse, accord client ou tri complet ; dernier responsable et messages conservés | B→C→J : autre technicien/statut invalide ; D→E→A/J : annulation ; F→G→J : conflit ; aucun envoi/réouverture après FERME | Q03/Q09 |
| UF-014 | A→B→D→E→G→I→J : correction partielle valide, analyse antérieure invalidée | B→C→J : non habilité ; E→F→A/J : valeur invalide ; G→H→J : échec ou perte du droit | Q02/Q04 |
| UF-015 | A→B→D→E→G→H : relance admissible et valide, seuls champs manquants complétés | B→C→H : non habilité ; E→F→H : panne/timeout/quota/invalide/conflit, aucun retry automatique | Q02/Q04/Q08 |
| UF-016 | A→B→D→E→G→I→K→L : résultats autorisés ; K→D : changer filtre | B→C→M : action indisponible pour le rôle ou la vue ; E→F→D/M : invalide ; G→H→D/M : erreur ; I→J→D/M : vide ; numéro interdit ne révèle rien | Q04/Q05/Q06 |
| UF-017 | A→B→D→F→H→I : indicateur défini sur données autorisées | B→C→I : non habilité ; D→E→A/I : erreur ; F→G→I : zéro pour l’ensemble de référence vide | Q05 |


### Cas transverses relus

- Session absente, expirée ou signature invalide : garde commune et contrôle serveur, aucun rendu protégé ni mutation ; connexion ou erreur récupérable (CT-001, UF-003/004). Accès direct à l’autre espace refusé ; le bouton masqué ne suffit pas.
- Propriétaire B : détail, recherche, statistiques et messages de B ne sont jamais exposés à A. TECHNICIAN non responsable ne peut traiter ni libérer/clôturer le ticket d’autrui. Un technicien ne lit aucun EN_COURS ni FERME d’un autre technicien.
- Concurrence : T1/T2 ne peuvent être simultanément responsables ; un seul succès. Concurrence envoi/libération/clôture et tri/correction : ordre effectif des enregistrements, refus des mutations devenues incompatibles et sortie IA obsolète ignorée.
- Résilience IA : après tri initial échoué, ticket persistant et classement absent ; au traitement, brouillon non publié et rédaction manuelle disponible tant que le responsable et EN_COURS sont valides. Limitation, filtrage, secrets, outputs et System Prompt renvoient à CT-005 ; bonus CT-010 non imposé.
- Navigation : chaque écran fonctionnel a une entrée et un retour autorisé ou une action de déconnexion ; les écrans d’erreur renvoient à l’accueil du rôle ou à la connexion. Les écrans accessibles directement suivent la garde commune. Les chemins de reprise et les fins de parcours n'impliquent pas une clôture automatique du ticket.

## 10. Matrice de couverture US → UF → écran / route

Une ligne par User Story acceptée, avec ses écrans principaux. La garde commune et SCR-010/011 couvrent transversalement les refus et routes inconnues. Les exigences EF/ET/ES sont reprises par référence depuis la story : la matrice originale des 87 exigences et les 130 critères restent dans USER_STORIES.md. CT-003 (seeds, intégrité, immutabilité du ticket initial), CT-007 (stack), CT-008 (production/confidentialité), CT-009 (fournisseur) et CT-010 (bonus) sont transverses et ne nécessitent aucune page dédiée.


| US | Titre | UF | Écrans / routes | EF/ET/ES liés | Q de la story |
|---|---|---|---|---|---|
| US-001 | Créer un ticket | UF-001 | SCR-005 `/client/tickets/create`; SCR-006 `/client/tickets/:id` | EF-001, EF-030, EF-033, EF-041, ET-017, ES-004, ES-006 | Q04, Q09 |
| US-002 | Consulter ses tickets | UF-005 | SCR-003 `/client/dashboard`; SCR-004 `/client/tickets`; SCR-006 `/client/tickets/:id` | EF-002, EF-003, EF-004, EF-006, ES-003, ES-004, ES-005, ES-016 | Q06 |
| US-003 | Prendre en charge un ticket | UF-008 | SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-018, EF-021, EF-023, EF-030, ES-003, ES-004, ES-015, ES-016 | Q02, Q03, Q09 |
| US-004 | Générer une ébauche IA | UF-011 | SCR-009 `/technician/tickets/:id` | EF-014, EF-015, EF-016, EF-025, EF-026, EF-027, ET-003, ET-004, ET-015, ES-008, ES-010, ES-011, ES-012, ES-016, ES-020, ES-023, ES-025 | Q03, Q08, Q10 |
| US-005 | Créer un compte client | UF-002 | SCR-001 `/login`; SCR-002 `/register` | EF-007, EF-043, ET-018, ES-001, ES-002, ES-006, ES-014 | Q01 |
| US-006 | Se connecter | UF-003 | SCR-001 `/login`; SCR-003 `/client/dashboard`; SCR-007 `/technician/dashboard`; SCR-010 `/403` | EF-008, EF-017, ES-001, ES-003, ES-004, ES-019, ES-020 | Q06, Q07 |
| US-007 | Se déconnecter | UF-004 | SCR-001 `/login`; SCR-003 `/client/dashboard`; SCR-004 `/client/tickets`; SCR-005 `/client/tickets/create`; SCR-006 `/client/tickets/:id`; SCR-007 `/technician/dashboard`; SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-009, EF-017, ES-003, ES-019 | Q07 |
| US-008 | Consulter les tickets disponibles et leurs détails | UF-007 | SCR-007 `/technician/dashboard`; SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-018, EF-020, ES-004, ES-016 | Q02, Q06 |
| US-009 | Consulter mes tickets attribués | UF-007 | SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-020, EF-023, ES-004, ES-016 | Q02, Q05 |
| US-010 | Libérer un ticket | UF-009 | SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-022, EF-030, ES-016 | Q03, Q09 |
| US-011 | Clôturer un ticket | UF-013 | SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-006, EF-029, EF-030, EF-031, ES-016 | Q03, Q09 |
| US-012 | Consulter mes tickets traités | UF-007 | SCR-008 `/technician/tickets`; SCR-009 `/technician/tickets/:id` | EF-024, EF-006, ES-004, ES-016 | Q02, Q03 |
| US-013 | Envoyer un message au support | UF-006 | SCR-006 `/client/tickets/:id` | EF-005, EF-028, ET-019, ES-005, ES-006, ES-016, ES-018 | Q03, Q05 |
| US-014 | Rédiger et envoyer une réponse manuelle | UF-010 | SCR-009 `/technician/tickets/:id` | EF-016, EF-025, EF-028, ET-019, ES-006, ES-016, ES-018 | Q03, Q05 |
| US-015 | Valider et envoyer une réponse assistée par IA | UF-012 | SCR-009 `/technician/tickets/:id` | EF-004, EF-027, EF-028, ES-011, ES-012, ES-016, ES-018 | Q03, Q08 |
| US-016 | Obtenir un classement automatique du ticket | UF-001 | SCR-005 `/client/tickets/create`; SCR-006 `/client/tickets/:id` | EF-012, EF-013, EF-016, EF-041, ET-003, ET-004, ET-015, ET-017, ES-010, ES-011, ES-020, ES-023, ES-025 | Q04, Q08 |
| US-017 | Corriger manuellement le classement | UF-014 | SCR-009 `/technician/tickets/:id` | EF-034, EF-041, ES-006, ES-011, ES-016 | Q02, Q04 |
| US-018 | Relancer une classification échouée | UF-015 | SCR-009 `/technician/tickets/:id` | EF-039, EF-041, ET-004, ET-015, ET-017, ES-010, ES-011, ES-020, ES-025 | Q02, Q04, Q08 |
| US-019 | Filtrer les tickets par urgence | UF-016 | SCR-007 `/technician/dashboard`; SCR-008 `/technician/tickets` | EF-019, EF-041, ES-004, ES-016 | Q04, Q05 |
| US-020 | Filtrer les tickets par statut | UF-016 | SCR-004 `/client/tickets`; SCR-008 `/technician/tickets` | EF-030, EF-035, ES-004, ES-005, ES-016 | Q05 |
| US-021 | Rechercher un ticket | UF-016 | SCR-004 `/client/tickets`; SCR-008 `/technician/tickets` | EF-036, ES-004, ES-005, ES-006, ES-007 | Q05, Q06 |
| US-022 | Filtrer les tickets par catégorie | UF-016 | SCR-004 `/client/tickets`; SCR-008 `/technician/tickets` | EF-037, EF-012, ES-004, ES-005, ES-016 | Q04, Q05 |
| US-023 | Consulter des statistiques simples | UF-017 | SCR-003 `/client/dashboard`; SCR-007 `/technician/dashboard` | EF-038, ES-004, ES-005 | Q05 |


## 11. Questions ouvertes — Q01 à Q11

Formulation et rattachement inchangés depuis REQUIREMENTS.md §10 et USER_STORIES.md §9. Les routes frontend répondent à la partie navigation de Q06. Voir [le suivi des onze questions](BUSINESS_RULES.md#11-questions-restantes), dont Q02 résolue métier.

| Réf. | Question à traiter | Sprints responsables |
|---|---|---|
| Q01 | Attributs obligatoires des comptes hors email, mot de passe et entreprise CLIENT ; téléphone ; modalités sécurisées des seeds. | S01/S02/S04 |
| Q02 | Droits de lecture des techniciens sur tickets attribués à d'autres, droits de correction et de relance du tri. | S01 |
| Q03 | Conditions précises de clôture/libération, maintien du responsable final et cas de concurrence avec envoi. | S01/S02 |
| Q04 | Catégorisation des demandes d'évolution, tri absent visible, correction et relance concurrentes, traitement des valeurs invalides. | S01/S06 |
| Q05 | Portée des filtres/recherche/statistiques par rôle, compteurs, modalités d'actualisation des échanges. | S01/S07/S08 |
| Q06 | Routes et contrats API, structure des dossiers, erreurs et configuration des origines. | S01/S03 |
| Q07 | Durées, renouvellement, déconnexion/invalidation JWT, protection CSRF, informations de session frontend, limites de connexion. | S03/S04 |
| Q08 | Fournisseur/modèle LLM définitif, coût/quota, modalités de timeout, filtrage, validation et cadrage des prompts. | S06 |
| Q09 | MCD/MLD/MPD définitifs, contraintes SQL, atomicité de l'attribution. | S02/S05 |
| Q10 | Conservation des données, droits RGPD, suppression légitime distincte de l'interdiction de suppression fonctionnelle, contenu des logs. | S01/S09 |
| Q11 | Hébergement, HTTPS, configuration production et gestion des secrets. | S10 |

| Réf. | Impact sur les parcours |
|---|---|
| Q01 | UF-002 : autres attributs/formats ; seeds transverses, aucune interface de gestion. |
| Q02 | UF-007/008/014/015 : lecture et habilitations de tri résolues métier (ARB-01/10). |
| Q03 | UF-006/008/009/010/011/012/013 : conditions et concurrence ; pas de précondition de réponse ajoutée. |
| Q04 | UF-001/014/015/016 : tri absent, évolution, correction partielle et concurrence. |
| Q05 | UF-005/006/007/010/016/017 : portée par rôle, indicateurs, actualisation. |
| Q06 | UF-002/003/005/007/016 : paramètres, contrats API, erreurs et origines. |
| Q07 | UF-002/003/004 : sessions, invalidation, renouvellement, CSRF, limites. |
| Q08 | UF-001/011/012/015 : fournisseur/modèle, coût, quota, filtrage, validation et prompts. OpenRouter candidat. |
| Q09 | UF-001/008/009/013 : intégrité, atomicité et modèle ; aucune solution SQL imposée. |
| Q10 | UF-005/011 et CT-008 : droits RGPD, filtrage, logs/conservation. |
| Q11 | Toutes routes protégées / CT-008 : production, HTTPS, origines et secrets ; hébergement ouvert. |

Hors V1 : profil, base de connaissances, vérification email, 2FA, récupération du mot de passe, réouverture. Pas d’ADMIN ni audit complexe ; pièces jointes, notifications email et messagerie temps réel hors socle. ES-024 reste bonus.

## 12. Vérifications et validation

- Contrôle documentaire des prérequis, de la version des sources et des choix préparatoires : effectué.
- Contrôle Python : 23 identifiants US source uniques, 17 UF uniques, 11 SCR uniques, 11 routes d’écrans distinctes, 23 US mappées, tous les écrans fonctionnels utilisés ; Q01–Q11 identiques aux lignes de REQUIREMENTS.md importées et du catalogue, vérifié concordant avec main pour ces sections.
- Contrôle des graphes : nœuds et arêtes valides, chaque nœud accessible depuis A, chemin vers une fin depuis chaque nœud, décisions avec au moins deux branches libellées ; chemins de revue §9 contrôlés contre les arêtes. Ces contrôles ne prouvent pas le comportement d’une application.
- Revue documentaire des scénarios nominaux, alternatifs et d’échec §9, conformité aux DEC et CT, absence de nouveau rôle ou statut. Les parcours conditionnels restent soumis aux arbitrages signalés.
- S01-T02 : parsing, rendu SVG et revue visuelle 18/18 dans le [contrôle historique](reviews/S01-T02-mermaid/REPORT.md). La réserve est levée par PM.
- Critère officiel 1 : satisfait documentairement — les deux rôles, la panne IA et les autres variantes sont couverts (§6–9, matrice §10).
- Critère officiel 2 : satisfait. Le catalogue, le handoff et les preuves Mermaid sont disponibles. Validation définitive S01-T02 ACCEPTED.
- Le 10/12/2026, #5 est fermée avec le motif completed, 2/2 critères cochés, carte DONE. Les parcours modifiés par S01-T03 font l’objet d’un [contrôle séparé](reviews/S01-T03-mermaid/REPORT.md).

