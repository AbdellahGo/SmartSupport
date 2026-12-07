# SmartSupport — Catalogue des User Stories

**Version 1.0 — approuvée par l’étudiant, soumise à PM · 07/12/2026 · S01-T01 · [Issue #4](https://github.com/AbdellahGo/SmartSupport/issues/4)**

**Auteur :** 01 — Business Analysis & User Flows. **Validation :** catalogue complet approuvé par l’étudiant le 07/12/2026 à 16 h 08 (heure de Paris), sans remarque ni correction demandée. Validation finale de 00 — Project Management en attente.

## 1. Objectif et sources

Traduire le cahier des charges accepté en besoins et résultats vérifiables pour la conception, le développement et les tests. Ce catalogue complète les exigences et ne les remplace pas. Il ne crée ni issue, ni rôle, ni décision d’architecture.

| Source | Version / preuve |
|---|---|
| REQUIREMENTS.md sur main | v1.0 ACCEPTED ; blob `aca311a8387d839c6e3174892ccbfe3cbb7fc711` |
| DECISIONS.md sur main | v1.1 ACCEPTED ; blob `af0136ecb350082f9b8e0843ecdcceeee11dd75d` |
| AI_WORKSPACE.md sur main | v1.1 ; blob `7443925d38c533488579ada4c555cea504820a22` |
| BACKLOG.md sur main | blob `9797369961edf355a0fa943676cf23249cfc2324` |
| PROJECT_STATE.md sur main | blob `94a315d47b42573bcbc7a90d3693322d6c2a4610` |
| SmartSupport.pdf | p. 1–2, texte extrait et relu le 07/12/2026 |
| Issue #4 et Task Brief | 07/12/2026 ; activation pédagogique autorisée par PM |
| Validation de l’étudiant | Organisation et quatre exemples approuvés ; validation finale des huit éléments du catalogue le 07/12/2026, sans réserve |

Les SHA ci-dessus sont des SHA de blobs, non un commit HEAD. Les données de la matrice importée (ID, libellé, source, nature, priorité) et les lignes Q01–Q11 correspondent aux données distantes consultées : 98 lignes comparées via empreinte FNV-1a sur ces champs, identique (`2639037780`). Les anciens renvois DEC de la copie ne sont pas utilisés comme décisions actuelles : la version distante v1.1 fait foi.

## 2. Convention de rédaction

EP-xx : domaine fonctionnel ; US-xxx : story stable ; US-xxx-CAxx : critère ; CT-xxx : contrainte transverse (CT-xxx-CAxx : contrôle associé). Les numéros US-001 à US-004 sont préservés ; l’ordre documentaire par rôle n’implique pas l’ordre d’implémentation.

Chaque story exprime un acteur, un besoin et un bénéfice ; priorité HIGH ou MEDIUM selon les exigences retenues. Les critères décrivent des résultats observables, pas des tests déjà exécutés. Les contraintes transverses s’appliquent en plus des critères de la story quand elles sont pertinentes. Les critères marqués conditionnels/ouverts exigent une précision avant implémentation ou test définitif. Les acteurs « CLIENT ou TECHNICIAN » désignent les deux rôles existants, jamais un troisième rôle ; la portée exacte des outils EP-06 reste Q05.

La validation humaine impose que le texte final soit explicitement validé puis envoyé par le technicien ; la modification est facultative. Pas d’automatisation de l’envoi. La génération n’est pas une publication. Les statuts sont uniquement OUVERT, EN_COURS et FERME. Les champs et limites non définis, codes HTTP, routes, structures de données et paramètres techniques précis restent à arbitrer.

## 3. Epics et index des stories

| Epic | Domaine | Acteurs | Stories |
|---|---|---|---|
| EP-01 | Authentification et accès | CLIENT / TECHNICIAN | US-005, US-006, US-007 |
| EP-02 | Gestion des tickets client | CLIENT | US-001, US-002 |
| EP-03 | Prise en charge des tickets | TECHNICIAN | US-003, US-008, US-009, US-010, US-011, US-012 |
| EP-04 | Messagerie et échanges | CLIENT / TECHNICIAN | US-013, US-014, US-015 |
| EP-05 | Assistance intelligente | CLIENT / TECHNICIAN (IA service) | US-004, US-016, US-017, US-018 |
| EP-06 | Recherche et tableaux de bord | Selon habilitation ; Q05 | US-019, US-020, US-021, US-022, US-023 |

## 4. User Stories communes

### US-006 — Se connecter

**Epic :** EP-01 · **Acteur :** CLIENT ou TECHNICIAN · **Priorité :** HIGH

En tant que CLIENT ou TECHNICIAN, je souhaite accéder à mon compte avec mes identifiants afin de utiliser l’espace correspondant à mon rôle.

**Exigences :** EF-008, EF-017, ES-001, ES-003, ES-004, ES-019, ES-020.  
**Décisions :** DEC-001, DEC-003, DEC-007.  
**Questions ouvertes :** Q06, Q07.  
**Contraintes associées :** CT-001, CT-002, CT-006.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-006-CA01 | Nominal | Avec un email et un mot de passe valides, le CLIENT ou le TECHNICIAN obtient une session authentifiée et accède à son espace autorisé. |
| US-006-CA02 | Identifiants invalides | Un email inconnu ou un mot de passe incorrect ne crée aucune session et donne un message générique. |
| US-006-CA03 | Saisie invalide | Une donnée obligatoire absente ou invalide est refusée. |
| US-006-CA04 | Rôle | La session ne permet pas d’accéder aux fonctions réservées à l’autre rôle. |
| US-006-CA05 | Abus | Au-delà de la limite configurée de tentatives, les demandes sont limitées selon la politique Q07, sans divulguer les secrets. |

### US-007 — Se déconnecter

**Epic :** EP-01 · **Acteur :** CLIENT ou TECHNICIAN · **Priorité :** HIGH

En tant que CLIENT ou TECHNICIAN, je souhaite mettre fin à ma session afin de empêcher l’utilisation de mon compte après mon départ.

**Exigences :** EF-009, EF-017, ES-003, ES-019.  
**Décisions :** DEC-003, DEC-007.  
**Questions ouvertes :** Q07.  
**Contraintes associées :** CT-001, CT-006.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-007-CA01 | Nominal | Après déconnexion, le navigateur n’a plus de session utilisable et l’espace protégé n’est plus accessible par cette session navigateur. |
| US-007-CA02 | Accès ultérieur | Une nouvelle demande protégée depuis ce navigateur sans session valide est refusée. |
| US-007-CA03 | Session absente | Une demande de déconnexion sans session valide ne crée pas de session et ne divulgue aucune donnée. |

Le mécanisme de révocation, l’expiration et le renouvellement des JWT restent Q07 ; aucun engagement de révocation globale prématuré.

### US-020 — Filtrer les tickets par statut

**Epic :** EP-06 · **Acteur :** CLIENT ou TECHNICIAN · **Priorité :** HIGH

En tant que CLIENT ou TECHNICIAN, je souhaite filtrer les tickets auxquels j’ai accès par statut afin de retrouver les demandes selon leur avancement.

**Exigences :** EF-030, EF-035, ES-004, ES-005, ES-016.  
**Décisions :** DEC-005, DEC-006.  
**Questions ouvertes :** Q05.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-020-CA01 | Nominal | Sur une vue autorisée disposant du filtre, la sélection OUVERT, EN_COURS ou FERME ne retourne que les tickets autorisés de ce statut. |
| US-020-CA02 | Sans résultat | Un filtre sans correspondance produit un état vide. |
| US-020-CA03 | Valeur invalide | Un statut hors des trois valeurs n’est pas utilisé comme filtre valide ; aucune donnée supplémentaire n’est révélée. |
| US-020-CA04 | Sécurité | Le filtre ne rend pas visibles des tickets non autorisés, même lorsque les paramètres sont manipulés. |

Acteurs bénéficiaires potentiels ; Q05 fixe les vues et rôles exacts, sans modifier la fonctionnalité retenue.

### US-021 — Rechercher un ticket

**Epic :** EP-06 · **Acteur :** CLIENT ou TECHNICIAN · **Priorité :** MEDIUM

En tant que CLIENT ou TECHNICIAN, je souhaite rechercher par titre ou numéro parmi mes tickets accessibles afin de retrouver rapidement une demande précise.

**Exigences :** EF-036, ES-004, ES-005, ES-006, ES-007.  
**Décisions :** DEC-003, DEC-006.  
**Questions ouvertes :** Q05, Q06.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-021-CA01 | Nominal | Sur une vue autorisée où la recherche est activée, une recherche par titre ou numéro retourne les correspondances selon la règle Q05. |
| US-021-CA02 | Sans résultat | Une recherche sans correspondance présente un état vide. |
| US-021-CA03 | Accès | Les résultats restent limités aux tickets auxquels le rôle et la session donnent accès ; rechercher le numéro d’un ticket interdit ne révèle pas son contenu. |
| US-021-CA04 | Entrée malveillante | Une saisie contenant des caractères SQL n’altère ni la base ni les restrictions d’accès. |

Les règles de correspondance exacte/partielle, casse, pagination et vues par rôle restent ouvertes.

### US-022 — Filtrer les tickets par catégorie

**Epic :** EP-06 · **Acteur :** CLIENT ou TECHNICIAN · **Priorité :** MEDIUM

En tant que CLIENT ou TECHNICIAN, je souhaite filtrer les tickets accessibles par catégorie afin de repérer les demandes du même type.

**Exigences :** EF-037, EF-012, ES-004, ES-005, ES-016.  
**Décisions :** DEC-002, DEC-006.  
**Questions ouvertes :** Q04, Q05.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-022-CA01 | Nominal | Dans une vue autorisée disposant du filtre, sélectionner Bug, Demande d’information ou Facturation affiche uniquement les tickets autorisés qui correspondent. |
| US-022-CA02 | Sans résultat | Si aucun ticket ne correspond, un état vide est affiché. |
| US-022-CA03 | Catégorie invalide | Une catégorie hors référentiel n’est pas utilisée comme filtre valide. |
| US-022-CA04 | Accès | Le filtre ne contourne pas les permissions ; les tickets non classés ne sont pas associés arbitrairement à une catégorie. |

Portée par rôle et comportement du filtre « non classé » à préciser en Q04/Q05.

### US-023 — Consulter des statistiques simples

**Epic :** EP-06 · **Acteur :** CLIENT ou TECHNICIAN · **Priorité :** MEDIUM

En tant que CLIENT ou TECHNICIAN, je souhaite voir des indicateurs synthétiques sur les tickets autorisés afin de comprendre l’activité et suivre les demandes.

**Exigences :** EF-038, ES-004, ES-005.  
**Décisions :** DEC-005, DEC-006.  
**Questions ouvertes :** Q05.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-023-CA01 | Nominal — conditionnel | Pour un jeu de tickets de référence et un indicateur défini en Q05, le compteur affiché correspond aux données autorisées selon sa définition. |
| US-023-CA02 | Absence de données | Sur une portée vide, les indicateurs définis de comptage affichent zéro ou un état vide approprié, sans valeur fictive. |
| US-023-CA03 | Accès | Un rôle non autorisé à l’indicateur ou une session invalide ne reçoit pas les données ; aucune statistique ne révèle de tickets hors du périmètre autorisé. |

Indicateurs, règles de calcul, vues et rôles restent Q05 ; aucune métrique précise n’est imposée ici.


## 5. User Stories CLIENT

### US-001 — Créer un ticket

**Epic :** EP-02 · **Acteur :** CLIENT · **Priorité :** HIGH

En tant que CLIENT, je souhaite créer un ticket d’assistance afin de signaler un problème concernant un produit et obtenir de l’aide.

**Exigences :** EF-001, EF-030, EF-033, EF-041, ET-017, ES-004, ES-006.  
**Décisions :** DEC-001, DEC-002, DEC-003, DEC-005.  
**Questions ouvertes :** Q04, Q09.  
**Contraintes associées :** CT-001, CT-002, CT-003, CT-005.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-001-CA01 | Nominal | Un CLIENT authentifié soumet un titre, une description détaillée et un produit existant : un ticket OUVERT est enregistré, sans technicien attribué. |
| US-001-CA02 | Entrées invalides | Un champ obligatoire absent ou invalide, ou un produit inexistant, entraîne le refus de la création et un message exploitable ; aucun ticket n’est créé. |
| US-001-CA03 | Non authentifié | Une demande de création sans session valide est refusée. |
| US-001-CA04 | Propriétaire | Le créateur enregistré est le CLIENT authentifié, indépendamment de tout identifiant client fourni par le demandeur. |
| US-001-CA05 | Panne IA | Si le tri initial échoue, le ticket déjà enregistré reste accessible ; catégorie et priorité non renseignées et tri manquant identifiable. |

Exemple étudiant validé ; le tri détaillé relève de US-016.

### US-002 — Consulter ses tickets

**Epic :** EP-02 · **Acteur :** CLIENT · **Priorité :** HIGH

En tant que CLIENT, je souhaite consulter mes tickets d’assistance afin de suivre mes demandes et lire les réponses des techniciens.

**Exigences :** EF-002, EF-003, EF-004, EF-006, ES-003, ES-004, ES-005, ES-016.  
**Décisions :** DEC-001, DEC-003, DEC-004, DEC-005.  
**Questions ouvertes :** Q06.  
**Contraintes associées :** CT-001, CT-002, CT-004.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-002-CA01 | Liste | Seuls les tickets du CLIENT authentifié sont retournés et affichés. |
| US-002-CA02 | Détail | Pour un ticket propre, le titre, la description, le produit, le statut et les messages envoyés sont accessibles. |
| US-002-CA03 | Liste vide | En l’absence de tickets propres, un état vide est affiché. |
| US-002-CA04 | Inexistant | L’accès à un ticket inexistant échoue avec un message approprié. |
| US-002-CA05 | Accès croisé | Étant donné un ticket du client B, quand le client A demande son détail, alors l’accès est refusé sans divulguer ses données. |
| US-002-CA06 | Non authentifié | Sans session valide, aucune liste ni aucun détail protégé n’est accessible. |
| US-002-CA07 | Fermé | Un ticket FERME et ses messages envoyés restent consultables en lecture seule. |
| US-002-CA08 | Non attribué | Un ticket OUVERT reste consultable, mais aucun nouveau message ne peut être envoyé. |
| US-002-CA09 | Brouillon IA | Une ébauche non envoyée n’apparaît jamais dans les données accessibles au client. |

Exemple validé ; la recherche et les filtres relèvent de EP-06.

### US-005 — Créer un compte client

**Epic :** EP-01 · **Acteur :** CLIENT · **Priorité :** HIGH

En tant que CLIENT, je souhaite m’inscrire de manière autonome afin de accéder au service d’assistance.

**Exigences :** EF-007, EF-043, ET-018, ES-001, ES-002, ES-006, ES-014.  
**Décisions :** DEC-001, DEC-003, DEC-005, DEC-006, DEC-007.  
**Questions ouvertes :** Q01.  
**Contraintes associées :** CT-002, CT-003, CT-006.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-005-CA01 | Nominal | Un candidat CLIENT fournit un email valide et unique, un mot de passe valide et un nom d’entreprise non vide ; son compte CLIENT est créé. |
| US-005-CA02 | Champs invalides | Une donnée obligatoire absente ou invalide entraîne un refus sans création de compte ; les règles de format non fixées restent à préciser. |
| US-005-CA03 | Email existant | Une inscription utilisant un email déjà enregistré ne crée pas de deuxième compte. |
| US-005-CA04 | Rôle forcé | Une demande d’inscription publique ne permet jamais de créer un TECHNICIAN ni un ADMIN ; seul CLIENT peut être attribué côté serveur. |
| US-005-CA05 | Protection | Le mot de passe enregistré est haché avec Argon2id ; ni le mot de passe ni son hachage ne sont exposés dans la réponse. |

Q01 : autres attributs et modalités des seeds à préciser ; pas de vérification email ni récupération de mot de passe en V1.

### US-013 — Envoyer un message au support

**Epic :** EP-04 · **Acteur :** CLIENT · **Priorité :** HIGH

En tant que CLIENT, je souhaite compléter ma demande pendant son traitement afin de échanger avec le technicien responsable sans ouvrir un nouveau ticket.

**Exigences :** EF-005, EF-028, ET-019, ES-005, ES-006, ES-016, ES-018.  
**Décisions :** DEC-005, DEC-006.  
**Questions ouvertes :** Q03, Q05.  
**Contraintes associées :** CT-001, CT-002, CT-003, CT-004.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-013-CA01 | Nominal | Le CLIENT propriétaire envoie un texte valide sur son ticket EN_COURS ; le message est conservé avec le ticket et son auteur, et devient lisible par le responsable. |
| US-013-CA02 | Échanges | Plusieurs messages peuvent être envoyés sur le même ticket EN_COURS et les précédents restent disponibles. |
| US-013-CA03 | Entrée invalide | Un texte vide ou invalide est refusé sans ajout de message ; limites exactes à préciser. |
| US-013-CA04 | Statut | Un ticket OUVERT ou FERME refuse tout nouvel envoi même par le propriétaire. |
| US-013-CA05 | Accès | Un client non propriétaire ou une session invalide ne peut ni envoyer ni lire de données non autorisées. |
| US-013-CA06 | Affichage | Un contenu HTML/JavaScript malveillant n’est pas exécuté lors de la consultation. |

### US-016 — Obtenir un classement automatique du ticket

**Epic :** EP-05 · **Acteur :** CLIENT · **Priorité :** HIGH

En tant que CLIENT, je souhaite faire analyser ma demande dès sa création afin de faciliter son orientation et la prise en compte de son urgence.

**Exigences :** EF-012, EF-013, EF-016, EF-041, ET-003, ET-004, ET-015, ET-017, ES-010, ES-011, ES-020, ES-023, ES-025.  
**Décisions :** DEC-002, DEC-004, DEC-007.  
**Questions ouvertes :** Q04, Q08.  
**Contraintes associées :** CT-002, CT-003, CT-005.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-016-CA01 | Nominal | Après l’enregistrement d’un ticket valide, le backend déclenche le tri automatique à partir des données pertinentes filtrées ; il enregistre une catégorie et une priorité validées. |
| US-016-CA02 | Valeurs autorisées | La catégorie appartient à Bug, Demande d’information, Facturation ; la priorité appartient à FAIBLE, MOYEN, CRITIQUE. Le statut métier et l’attribution ne sont pas modifiés par le tri. |
| US-016-CA03 | Sortie invalide | Une catégorie, priorité ou structure invalide n’est pas enregistrée comme résultat valide du tri initial ; le ticket reste conservé, catégorie et priorité non renseignées. |
| US-016-CA04 | Panne/timeout/quota | En cas de panne, de délai dépassé ou de quota atteint, le ticket existe toujours, le tri initial reste non renseigné et le manque est identifiable. |
| US-016-CA05 | Sans relance automatique | Aucune nouvelle tentative automatique en V1 ; une correction ou relance manuelle peut suivre selon habilitation (US-017/018). |

Acteur bénéficiaire CLIENT ; le LLM n’est pas un rôle. Le traitement des demandes d’évolution, les modalités d’affichage et les conflits de tri restent Q04.


## 6. User Stories TECHNICIAN

### US-003 — Prendre en charge un ticket

**Epic :** EP-03 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite m’attribuer volontairement un ticket disponible afin de traiter la demande et apporter une solution au client.

**Exigences :** EF-018, EF-021, EF-023, EF-030, ES-003, ES-004, ES-015, ES-016.  
**Décisions :** DEC-001, DEC-002, DEC-003, DEC-005.  
**Questions ouvertes :** Q02, Q03, Q09.  
**Contraintes associées :** CT-001, CT-002, CT-003.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-003-CA01 | Prise | Un technicien authentifié s’attribue un ticket OUVERT sans responsable ; son identité est enregistrée comme responsable. |
| US-003-CA02 | Transition | La prise réussie fait passer le ticket à EN_COURS. |
| US-003-CA03 | Listes | Après actualisation, le ticket sort de la file disponible et apparaît dans les tickets attribués au responsable. |
| US-003-CA04 | Plusieurs tickets | Un technicien déjà responsable d’un autre ticket peut prendre un ticket disponible. |
| US-003-CA05 | Déjà attribué | La prise d’un ticket déjà attribué est refusée et le responsable actuel reste inchangé. |
| US-003-CA06 | Concurrence | Étant donné deux techniciens authentifiés et un ticket OUVERT sans responsable, quand ils tentent simultanément de le prendre, alors une seule attribution réussit ; le ticket est EN_COURS, possède un seul responsable et l’autre est informé de l’échec. |
| US-003-CA07 | Fermé | Un ticket FERME ne peut pas être pris. |
| US-003-CA08 | Rôle interdit | Une tentative de prise par CLIENT est refusée. |
| US-003-CA09 | Non authentifié | Sans session valide, aucune attribution n’est effectuée. |
| US-003-CA10 | Inexistant | La prise d’un ticket inexistant échoue sans créer de ticket ni modifier un autre ticket. |

Exemple validé ; atomicité à définir en Q09, S02/S05.

### US-004 — Générer une ébauche IA

**Epic :** EP-05 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite obtenir une ébauche de réponse à l’aide de l’IA afin de réduire le temps de rédaction d’une solution adaptée au client.

**Exigences :** EF-014, EF-015, EF-016, EF-025, EF-026, EF-027, ET-003, ET-004, ET-015, ES-008, ES-010, ES-011, ES-012, ES-016, ES-020, ES-023, ES-025.  
**Décisions :** DEC-004, DEC-005, DEC-006, DEC-007.  
**Questions ouvertes :** Q03, Q08, Q10.  
**Contraintes associées :** CT-001, CT-002, CT-004, CT-005.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-004-CA01 | Demande | Le technicien responsable authentifié peut déclencher une génération pour son ticket EN_COURS. |
| US-004-CA02 | Données filtrées | Les données pertinentes du ticket et des échanges sont filtrées avant transmission au fournisseur ; les données personnelles ciblées ne sont pas transmises. |
| US-004-CA03 | Résultat valide | Une ébauche textuelle exploitable fondée sur le ticket est présentée au technicien, sans publication. |
| US-004-CA04 | Nouvelle ébauche | Une nouvelle génération tient compte des échanges pertinents les plus récents, filtrés. |
| US-004-CA05 | Modification | Le texte proposé est modifiable avant validation. |
| US-004-CA06 | Non validé | Aucune génération ni ébauche non validée n’envoie de message au client ; voir US-015. |
| US-004-CA07 | Indisponibilité | Si l’API IA échoue, un message approprié est présenté et la rédaction manuelle reste possible ; ticket et échanges sont conservés. |
| US-004-CA08 | Timeout | La requête est interrompue au délai configuré (initialement 30 secondes) sans relance automatique. |
| US-004-CA09 | Quota | En cas de quota dépassé, l’indisponibilité est signalée sans empêcher le traitement manuel. |
| US-004-CA10 | Sortie invalide | Une sortie ne respectant pas le format attendu est rejetée et n’est pas utilisable comme réponse validée. |
| US-004-CA11 | Non responsable | La génération destinée au traitement du ticket par un technicien non responsable est refusée. |
| US-004-CA12 | Statut interdit | La génération destinée au traitement d’un ticket OUVERT ou FERME est refusée. |
| US-004-CA13 | Rôle/session | Un CLIENT ou un utilisateur sans session valide ne peut pas déclencher cette génération. |

Exemple validé ; la validation et l’envoi effectifs relèvent de US-015. La qualité de fond sera appréciée par le technicien sur des cas de test S06 ; pas de garantie de vérité des sorties.

### US-008 — Consulter les tickets disponibles et leurs détails

**Epic :** EP-03 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite voir les demandes disponibles et leurs informations autorisées afin de choisir une demande à traiter.

**Exigences :** EF-018, EF-020, ES-004, ES-016.  
**Décisions :** DEC-001, DEC-005.  
**Questions ouvertes :** Q02, Q06.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-008-CA01 | Nominal | La file disponible contient les tickets OUVERT sans responsable et exclut ceux attribués ou fermés. |
| US-008-CA02 | Détail | Un technicien peut consulter le contenu d’un ticket disponible selon les permissions ; les informations nécessaires à la prise sont accessibles. |
| US-008-CA03 | Vide | Si aucun ticket n’est disponible, un état vide est affiché. |
| US-008-CA04 | Accès protégé | Un CLIENT ou une session invalide ne donne pas accès à la file technicien. |
| US-008-CA05 | Autre responsable | L’accès à un détail attribué à un autre technicien suit la politique encore ouverte Q02 ; aucune autorisation générale n’est fixée ici. |

Le dernier critère est conditionnel à Q02 ; la lecture des détails disponibles et propres est le socle.

### US-009 — Consulter mes tickets attribués

**Epic :** EP-03 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite retrouver les tickets dont je suis responsable afin de organiser le traitement de mes demandes.

**Exigences :** EF-020, EF-023, ES-004, ES-016.  
**Décisions :** DEC-005.  
**Questions ouvertes :** Q02, Q05.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-009-CA01 | Nominal | La liste de traitement du technicien contient ses tickets EN_COURS dont il est responsable ; leurs détails autorisés sont accessibles. |
| US-009-CA02 | Changement | Après prise ou libération réussie et actualisation, la liste reflète la responsabilité actuelle. |
| US-009-CA03 | Vide | Un technicien sans ticket attribué voit un état vide. |
| US-009-CA04 | Accès | Un CLIENT ou une session invalide n’accède pas à cette liste ; elle ne mélange pas les tickets attribués à d’autres techniciens. |

### US-010 — Libérer un ticket

**Epic :** EP-03 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite libérer un ticket dont je suis responsable afin de permettre à un autre technicien de le traiter.

**Exigences :** EF-022, EF-030, ES-016.  
**Décisions :** DEC-002, DEC-005, DEC-006.  
**Questions ouvertes :** Q03, Q09.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-010-CA01 | Nominal | Le responsable libère son ticket EN_COURS : il devient OUVERT et n’a plus de responsable. |
| US-010-CA02 | Historique | Tous les messages déjà envoyés conservent leurs auteurs et contenus. |
| US-010-CA03 | Reprise | Après actualisation, le ticket redevient disponible et un autre technicien peut le prendre via US-003. |
| US-010-CA04 | Permissions | La libération par un CLIENT, un autre technicien ou une session invalide est refusée, sans mutation. |
| US-010-CA05 | Statut | Une libération d’un ticket OUVERT ou FERME est refusée ; un ticket libéré ne permet plus d’envoyer de message tant qu’il reste OUVERT. |
| US-010-CA06 | Concurrence — à préciser | La concurrence entre libération et envoi est à arbitrer en Q03 ; aucune transition ne doit laisser un ticket avec un état ou une attribution incompatible avec DEC-005. |

### US-011 — Clôturer un ticket

**Epic :** EP-03 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite clôturer une demande dont je suis responsable après confirmation afin de terminer son traitement et conserver les échanges.

**Exigences :** EF-006, EF-029, EF-030, EF-031, ES-016.  
**Décisions :** DEC-005.  
**Questions ouvertes :** Q03, Q09.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-011-CA01 | Nominal | Étant donné un ticket EN_COURS dont je suis responsable, quand je confirme la clôture, alors son statut devient FERME et le dernier responsable est conservé. |
| US-011-CA02 | Annulation | Si la confirmation n’est pas donnée, la clôture ne s’effectue pas. |
| US-011-CA03 | Permissions | Un autre technicien, un CLIENT ou une session invalide ne peut pas clôturer le ticket. |
| US-011-CA04 | Statut | Un ticket OUVERT ou déjà FERME ne subit pas une nouvelle transition de clôture. |
| US-011-CA05 | Lecture seule | Les acteurs habilités peuvent lire le ticket et les échanges conservés ; aucun nouveau message ni réouverture n’est possible. |
| US-011-CA06 | Conditions ouvertes | Les conditions complémentaires de clôture et la concurrence avec un envoi restent Q03 ; aucune exigence de réponse préalable ou d’accord client n’est ajoutée. |

La confirmation doit être explicite ; les détails de l’interface et de la transition sont hors périmètre.

### US-012 — Consulter mes tickets traités

**Epic :** EP-03 · **Acteur :** TECHNICIAN · **Priorité :** MEDIUM

En tant que TECHNICIAN, je souhaite retrouver les tickets fermés dont je suis le dernier responsable afin de consulter les demandes que j’ai terminées.

**Exigences :** EF-024, EF-006, ES-004, ES-016.  
**Décisions :** DEC-005, DEC-006.  
**Questions ouvertes :** Q02, Q03.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-012-CA01 | Nominal | La liste contient uniquement les tickets FERME dont le technicien authentifié est le dernier responsable. |
| US-012-CA02 | Exclusion | Un ticket libéré puis clôturé par un autre technicien ne figure pas dans mes tickets traités. |
| US-012-CA03 | Lecture seule | Le détail autorisé et les messages envoyés restent lisibles sans possibilité de modifier ou rouvrir le ticket. |
| US-012-CA04 | Vide | Sans ticket correspondant, un état vide est affiché. |
| US-012-CA05 | Accès | Un CLIENT ou une session invalide ne peut pas utiliser cette vue technicien. |

Pas d’historique exhaustif des attributions ni de système d’audit complexe.

### US-014 — Rédiger et envoyer une réponse manuelle

**Epic :** EP-04 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite répondre directement à mon ticket afin de assister le client même sans IA.

**Exigences :** EF-016, EF-025, EF-028, ET-019, ES-006, ES-016, ES-018.  
**Décisions :** DEC-004, DEC-005, DEC-006.  
**Questions ouvertes :** Q03, Q05.  
**Contraintes associées :** CT-001, CT-002, CT-003, CT-004.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-014-CA01 | Nominal | Le responsable authentifié rédige un texte valide et déclenche explicitement son envoi pour un ticket EN_COURS ; le message est conservé avec l’auteur et visible au client propriétaire. |
| US-014-CA02 | IA en panne | La rédaction et l’envoi manuels restent possibles si l’IA est indisponible. |
| US-014-CA03 | Sans envoi | Un texte saisi mais non envoyé n’est pas publié au client. |
| US-014-CA04 | Entrée invalide | Un message vide ou invalide est refusé sans publication. |
| US-014-CA05 | Statut et permissions | Un envoi sur ticket OUVERT ou FERME, par un technicien non responsable ou une session invalide, est refusé sans ajout. |
| US-014-CA06 | Historique | Les anciens échanges sont conservés et les textes affichés n’exécutent pas de code malveillant. |

### US-015 — Valider et envoyer une réponse assistée par IA

**Epic :** EP-04 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite relire, ajuster si nécessaire et valider une ébauche avant son envoi afin de rester responsable de la réponse transmise au client.

**Exigences :** EF-004, EF-027, EF-028, ES-011, ES-012, ES-016, ES-018.  
**Décisions :** DEC-004, DEC-005, DEC-006, DEC-007.  
**Questions ouvertes :** Q03, Q08.  
**Contraintes associées :** CT-001, CT-002, CT-004, CT-005.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-015-CA01 | Nominal | Étant donné une ébauche valide du ticket EN_COURS, quand son responsable la relit, la valide explicitement et déclenche l’envoi, alors le texte final validé est enregistré et visible par le client propriétaire. |
| US-015-CA02 | Modification facultative | Une ébauche acceptable peut être validée sans modification ; si modifiée avant validation, seul le texte final validé est envoyé. |
| US-015-CA03 | Sans validation | Un envoi de contenu IA non validé est refusé même si la génération a réussi ; aucun message n’est publié. |
| US-015-CA04 | Modification après validation | Si le texte change après validation, le texte modifié ne peut être envoyé sans nouvelle validation explicite (le texte envoyé doit être celui validé). |
| US-015-CA05 | Accès et statut | Si le technicien n’est plus responsable, le ticket n’est plus EN_COURS ou la session est invalide, l’envoi est refusé. |
| US-015-CA06 | Contenu invalide | Un texte vide ou invalide n’est pas publié ; le contenu affiché ne déclenche pas d’exécution de code. |
| US-015-CA07 | Aucun automatisme | Une génération ou une validation seule ne déclenche pas un envoi automatique ; une action d’envoi explicite du technicien est requise. |

Le découpage est approuvé ; pas de prescription sur le nombre de boutons ou le stockage des brouillons.

### US-017 — Corriger manuellement le classement

**Epic :** EP-05 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite corriger la catégorie ou la priorité d’un ticket selon mes droits afin de rectifier une analyse absente ou inexacte.

**Exigences :** EF-034, EF-041, ES-006, ES-011, ES-016.  
**Décisions :** DEC-002, DEC-005, DEC-006, DEC-007.  
**Questions ouvertes :** Q02, Q04.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-017-CA01 | Nominal — conditionnel | Un technicien habilité peut enregistrer une catégorie et/ou priorité autorisée pour un ticket éligible selon Q02/Q04 ; le classement consulté reflète la correction. |
| US-017-CA02 | Valeurs invalides | Une valeur hors des listes autorisées est refusée sans écraser un classement valide. |
| US-017-CA03 | Permissions | Un CLIENT, une session invalide ou un technicien non habilité ne peut pas modifier le classement. |
| US-017-CA04 | Concurrence — ouverte | Le traitement des corrections concurrentes avec une relance IA reste à arbitrer (Q04) ; aucun classement hors domaine n’est accepté. |

La portée de l’habilitation, les statuts éligibles et la correction partielle restent ouverts ; ce besoin V1 n’est pas reporté.

### US-018 — Relancer une classification échouée

**Epic :** EP-05 · **Acteur :** TECHNICIAN · **Priorité :** MEDIUM

En tant que TECHNICIAN, je souhaite relancer manuellement un tri IA échoué selon mes droits afin de obtenir un classement sans recréer le ticket.

**Exigences :** EF-039, EF-041, ET-004, ET-015, ET-017, ES-010, ES-011, ES-020, ES-025.  
**Décisions :** DEC-002, DEC-006, DEC-007.  
**Questions ouvertes :** Q02, Q04, Q08.  
**Contraintes associées :** CT-001, CT-002, CT-005.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-018-CA01 | Nominal — conditionnel | Sur un ticket dont le tri a échoué et pour lequel il est habilité, le technicien déclenche une nouvelle analyse ; un résultat valide renseigne le classement. |
| US-018-CA02 | Échec | Une relance échouée conserve le ticket, les messages et ne crée aucune valeur invalide ; si le tri reste absent, il demeure identifiable. |
| US-018-CA03 | Permissions | Un CLIENT, une session invalide ou un technicien non habilité ne peut pas relancer. |
| US-018-CA04 | Limite | Une relance utilise les mêmes contraintes de filtrage, quota et timeout ; aucune relance automatique ne suit son échec. |
| US-018-CA05 | Concurrence — ouverte | L’éligibilité précise et la concurrence avec une correction ou une autre relance sont à définir en Q04, notamment la préservation des corrections déjà valides. |

### US-019 — Filtrer les tickets par urgence

**Epic :** EP-06 · **Acteur :** TECHNICIAN · **Priorité :** HIGH

En tant que TECHNICIAN, je souhaite filtrer mon tableau de bord selon l’urgence afin de repérer les demandes prioritaires.

**Exigences :** EF-019, EF-041, ES-004, ES-016.  
**Décisions :** DEC-002, DEC-005.  
**Questions ouvertes :** Q04, Q05.  
**Contraintes associées :** CT-001, CT-002.

| Critère | Scénario | Résultat attendu |
|---|---|---|
| US-019-CA01 | Nominal | Pour une urgence sélectionnée parmi FAIBLE, MOYEN, CRITIQUE, les tickets de la portée autorisée qui correspondent sont affichés, sans autres urgences. |
| US-019-CA02 | Sans résultat | Si aucun ticket ne correspond, un état vide est présenté. |
| US-019-CA03 | Tri absent | Les tickets sans priorité après échec du tri restent identifiables ; ils ne sont pas présentés comme une urgence calculée. |
| US-019-CA04 | Accès | Un CLIENT ou une session invalide ne peut pas utiliser le tableau de bord technicien ; le filtre ne contourne pas les droits. |
| US-019-CA05 | Portée ouverte | La portée précise des vues filtrées et le mode de présentation du tri manquant restent Q04/Q05. |

## 7. Critères et contraintes transverses

Les contraintes ci-dessous sont des obligations ou jalons d’évaluation, pas des User Stories artificielles. Les preuves attendues sont à produire dans les sprints indiqués ; aucune vérification applicative n’est attestée.

### CT-001 — Authentification et autorisations

**Exigences :** EF-043, ES-003, ES-004, ES-005, ES-014, ES-016.  
**Décisions :** DEC-001, DEC-003, DEC-005, DEC-007.  
**Questions ouvertes :** Q02, Q03, Q07.  
**Vérifications futures :** S03/S04/S05/S09.

- **CT-001-CA01 :** Une opération protégée sans JWT valide (absent, expiré ou signature invalide) est refusée côté serveur, sans données protégées ni mutation.
- **CT-001-CA02 :** Les rôles CLIENT et TECHNICIAN sont les seuls rôles ; le LLM n’est pas un utilisateur. Le serveur applique rôle, propriété du CLIENT, responsabilité et statut à chaque opération pertinente ; aucune protection ne dépend uniquement de l’interface.
- **CT-001-CA03 :** Une inscription publique ne permet pas un rôle privilégié. Les permissions de lecture technicien et de tri encore ouvertes sont explicitement conditionnelles à Q02.

### CT-002 — Validation et erreurs

**Exigences :** ET-014, ES-006, ES-007, ES-013.  
**Décisions :** DEC-003, DEC-007.  
**Questions ouvertes :** Q06.  
**Vérifications futures :** S03/S05/S09.

- **CT-002-CA01 :** Les entrées invalides sont rejetées côté serveur par validation Zod sans mutation non autorisée ; la validation frontend est une aide ergonomique.
- **CT-002-CA02 :** Les requêtes SQL utilisent des paramètres ; une entrée hostile ne change pas la structure de la requête.
- **CT-002-CA03 :** Les erreurs visibles ne contiennent ni secrets, ni stack traces, ni données protégées ; codes et contrats précis à définir en S03.

### CT-003 — Intégrité des données et initialisation

**Exigences :** EF-032, EF-033, EF-040, ET-002, ET-007, ET-018, ES-015.  
**Décisions :** DEC-001, DEC-002, DEC-003, DEC-005.  
**Questions ouvertes :** Q01, Q03, Q09, Q10.  
**Vérifications futures :** S02/S04/S05/S09.

- **CT-003-CA01 :** Les cinq entités et six associations de REQUIREMENTS §8 restent inchangées ; email unique, créateur CLIENT obligatoire, responsable TECHNICIAN facultatif, produit obligatoire, catégorie/priorité facultatives selon le tri, auteur et ticket obligatoires pour un message.
- **CT-003-CA02 :** Les seeds créent les comptes techniciens avec mots de passe hachés et le catalogue des produits ; les comptes et produits sont utilisables sans interface ADMIN. Modalités sécurisées Q01.
- **CT-003-CA03 :** Deux prises concurrentes d’un ticket disponible ne produisent qu’un seul responsable ; libération et clôture préservent les échanges.
- **CT-003-CA04 :** Les utilisateurs ne peuvent modifier ni supprimer fonctionnellement le ticket initial, même par requête directe ; la correction autorisée du classement et les transitions ne sont pas interdites. Les obligations RGPD restent distinctes (Q10).

### CT-004 — Messagerie, visibilité et contenu

**Exigences :** ET-019, ES-012, ES-018.  
**Décisions :** DEC-003, DEC-004, DEC-005, DEC-006.  
**Questions ouvertes :** Q03, Q05, Q06.  
**Vérifications futures :** S03/S05/S07/S08/S09.

- **CT-004-CA01 :** Les échanges texte ne sont autorisés qu’en EN_COURS, par le client propriétaire et le technicien responsable ; les autres statuts restent lisibles selon habilitation, sans nouvel envoi.
- **CT-004-CA02 :** Une ébauche IA non envoyée est inaccessible au client ; aucun envoi sans validation humaine du texte final et action explicite du technicien.
- **CT-004-CA03 :** Les messages et sorties IA ne provoquent aucune exécution de HTML/JavaScript malveillant. Le mécanisme d’actualisation reste à définir, sans exigence de temps réel.

### CT-005 — Résilience et sécurité du service IA

**Exigences :** EF-016, EF-041, ET-003, ET-004, ET-015, ET-017, ES-008, ES-009, ES-010, ES-011, ES-020, ES-023, ES-025.  
**Décisions :** DEC-002, DEC-003, DEC-004, DEC-007.  
**Questions ouvertes :** Q04, Q08, Q10.  
**Vérifications futures :** S06/S09.

- **CT-005-CA01 :** Les appels au LLM sont réalisés exclusivement par le backend via API REST externe ; le client ne reçoit ni clé ni accès direct.
- **CT-005-CA02 :** Les secrets sont dans .env côté serveur et les fichiers contenant des secrets sont exclus du dépôt. Les données personnelles ciblées sont filtrées avant tout prompt, y compris les échanges ; aucune garantie d’anonymisation complète.
- **CT-005-CA03 :** Les sorties IA sont validées avant enregistrement/usage ; listes fermées pour le tri, contenu non fiable, System Prompt cadré séparant instructions et données ; le LLM n’a aucun pouvoir d’envoi.
- **CT-005-CA04 :** Le ticket est enregistré avant le tri ; panne, timeout (30 s configurable), quota ou sortie invalide n’annulent pas sa création. Pas de relance automatique ni de fournisseur de secours V1 ; le traitement manuel reste possible et les appels IA sont limités selon configuration.

### CT-006 — Comptes et sessions

**Exigences :** ES-001, ES-002, ES-003, ES-019, ES-020.  
**Décisions :** DEC-003, DEC-007.  
**Questions ouvertes :** Q01, Q07.  
**Vérifications futures :** S03/S04/S09.

- **CT-006-CA01 :** Les mots de passe sont hachés avec Argon2id, jamais conservés en clair, y compris dans les comptes seedés ; aucun secret dans les réponses.
- **CT-006-CA02 :** JWT stocké dans un cookie HttpOnly, Secure en production et SameSite adapté, avec protection CSRF ; signature et expiration vérifiées côté serveur. Les paramètres et tests de session seront précisés en Q07.
- **CT-006-CA03 :** Les tentatives de connexion sont limitées selon la politique configurée ; les informations de session nécessaires au frontend proviennent de réponses serveur autorisées, et non de la lecture du cookie HttpOnly.

### CT-007 — Architecture, stack et outillage

**Exigences :** ET-001, ET-005, ET-006, ET-008, ET-009, ET-010, ET-011, ET-012, ET-013.  
**Décisions :** DEC-003, DEC-007, DEC-008 (proposition seulement).  
**Questions ouvertes :** Q06, Q09.  
**Vérifications futures :** S02/S03/S08/S10.

- **CT-007-CA01 :** La conception et le code respectent MVC adaptée à l’API REST, Node.js/Fastify et React par composants/pages avec TanStack Query, HTTP/JSON, TypeScript, Tailwind CSS, React Router, Vite et pg/SQL direct sans ORM.
- **CT-007-CA02 :** La revue des fichiers et de l’outillage confirme Git, GitHub, Postman ; ni Express ni Docker. La structure détaillée et les contrats ne sont pas décidés ici.

### CT-008 — Production et confidentialité

**Exigences :** ES-017, ES-021, ES-022.  
**Décisions :** DEC-003, DEC-007.  
**Questions ouvertes :** Q06, Q10, Q11.  
**Vérifications futures :** S03/S09/S10.

- **CT-008-CA01 :** Les communications en production utilisent HTTPS ; CORS autorise uniquement les origines prévues par la configuration validée.
- **CT-008-CA02 :** Les journaux techniques n’exposent ni mots de passe, ni jetons, ni données personnelles inutiles ; leur contenu exact, conservation et traitement des droits RGPD restent Q10.
- **CT-008-CA03 :** Les paramètres d’hébergement, d’origine, de secrets et de déploiement sont définis dans les sprints concernés ; pas de choix d’hébergement ici.

### CT-009 — Évaluation du fournisseur IA

**Exigences :** ET-016.  
**Décisions :** DEC-007.  
**Questions ouvertes :** Q08.  
**Vérifications futures :** S06.

- **CT-009-CA01 :** L’évaluation du fournisseur considère OpenRouter comme candidat uniquement. La sélection du fournisseur et du modèle, les coûts et quotas font l’objet d’un arbitrage documenté en S06 ; aucun fournisseur définitif n’est présumé.

### CT-010 — Bonus de sécurité IA

**Exigences :** ES-024.  
**Décisions :** DEC-004, DEC-007.  
**Questions ouvertes :** Q08.  
**Vérifications futures :** S09-T03.

- **CT-010-CA01 :** L’évaluation de la protection renforcée contre les injections de prompt reste un bonus. Le socle ES-023 est obligatoire et ne dépend pas de la réalisation de ce bonus.

## 8. Matrice de couverture des 87 exigences

Une ligne par exigence source ; aucune renumérotation. Nature O/C/B et priorité H/M/L reprises de REQUIREMENTS. « Story » = besoin décrit avec critères ; « Transverse » = contrainte ou jalon de revue ; « Reporté » = hors V1 ; « Bonus » = non indispensable. Les mentions Q indiquent un arbitrage partiel ou une preuve à venir, non un report global. La couverture documentaire ne vaut pas implémentation. Les libellés ci-dessous sont repris du cahier des charges.

| Exigence | Libellé de référence | Nature / priorité | Couverture | Références de vérification | Points ouverts |
|---|---|---|---|---|---|
| EF-001 | Créer un ticket avec titre, description détaillée et produit concerné. | O/H | Story | US-001 | — |
| EF-002 | Consulter la liste de ses propres tickets. | C/H | Story | US-002 | — |
| EF-003 | Consulter les détails et suivre le statut de son ticket. | O/H | Story | US-002 | Q06 |
| EF-004 | Lire les réponses effectivement envoyées par le technicien. | C/H | Story | US-002, US-015 | — |
| EF-005 | Envoyer des messages uniquement sur ses tickets EN_COURS. | C/H | Story | US-013 | — |
| EF-006 | Consulter les tickets fermés en lecture seule. | C/H | Story | US-002, US-011, US-012 | — |
| EF-007 | S'inscrire avec email unique, mot de passe et nom d'entreprise obligatoire ; rôle CLIENT imposé. | C/H | Story | US-005 | Q01 |
| EF-008 | Se connecter avec email et mot de passe. | C/H | Story | US-006 | — |
| EF-009 | Se déconnecter. | C/H | Story | US-007 | Q07 |
| EF-010 | Consulter son profil. | C/L | Reporté | Profil — consultation reportée (DEC-006). | — |
| EF-011 | Modifier ses informations personnelles. | C/L | Reporté | Profil — modification reportée (DEC-006 ; Q01). | Q01 |
| EF-012 | Classifier automatiquement le ticket à sa création : Bug, Demande d'information, Facturation. | O/H | Story | US-016, US-022 | Q04 |
| EF-013 | Déterminer automatiquement l'urgence : FAIBLE, MOYEN, CRITIQUE. | O/H | Story | US-016 | Q04 |
| EF-014 | Générer une ébauche de solution cohérente à partir du ticket, sur demande du technicien. | O/H | Story | US-004 | Q08 |
| EF-015 | Générer une nouvelle ébauche à partir des échanges pertinents, filtrés. | C/H | Story | US-004 | Q08/Q10 |
| EF-016 | Maintenir le traitement manuel en cas de panne IA, sans perdre le ticket. | C/H | Story | US-004, US-014, US-016, CT-005 | — |
| EF-017 | Permettre au technicien de se connecter et se déconnecter. | C/H | Story | US-006, US-007 | Q07 |
| EF-018 | Consulter les tickets disponibles à l'attribution ; les tickets attribués ne figurent plus dans cette file. | C/H | Story | US-003, US-008 | Q02 |
| EF-019 | Fournir un tableau de bord technicien filtrable par urgence. | O/H | Story | US-019 | — |
| EF-020 | Consulter les détails d'un ticket selon les droits autorisés. | C/H | Story | US-008, US-009 | Q02 |
| EF-021 | S'attribuer volontairement un ticket disponible ; plusieurs tickets par technicien, un seul responsable par ticket. | C/H | Story | US-003 | Q09 |
| EF-022 | Libérer un ticket EN_COURS pour permettre sa reprise et conserver tous les échanges. | C/H | Story | US-010 | Q03 |
| EF-023 | Consulter ses tickets attribués. | C/H | Story | US-003, US-009 | — |
| EF-024 | Consulter ses tickets traités : tickets fermés dont on est le dernier responsable. | C/M | Story | US-012 | Q03 |
| EF-025 | Rédiger une réponse manuellement. | C/H | Story | US-004, US-014 | — |
| EF-026 | Proposer sur l'interface technicien une action de génération d'ébauche IA. | O/H | Story | US-004 | — |
| EF-027 | Relire et modifier si nécessaire l'ébauche, puis la valider explicitement avant envoi ; jamais d'envoi automatique. | O/H | Story | US-004, US-015 | — |
| EF-028 | Échanger plusieurs messages dans un même ticket EN_COURS ; conserver les auteurs et le contenu. | C/H | Story | US-013, US-014, US-015 | Q03/Q05 |
| EF-029 | Clôturer un ticket par le technicien responsable. | O/H | Story | US-011 | Q03 |
| EF-030 | Utiliser trois statuts : OUVERT, EN_COURS, FERME ; pas de réouverture en V1. | C/H | Story | US-001, US-003, US-010, US-011, US-020 | — |
| EF-031 | Confirmer la clôture avant de l'exécuter. | C/H | Story | US-011 | Q03 |
| EF-032 | Préparer les comptes techniciens par seed, avec mots de passe hachés. | C/H | Transverse | CT-003 | Q01 |
| EF-033 | Préparer le référentiel produits par seed. | C/H | Story | US-001, CT-003 | Q01/Q09 |
| EF-034 | Corriger manuellement la catégorie et la priorité par un technicien autorisé. | C/H | Story | US-017 | Q02/Q04 |
| EF-035 | Filtrer les tickets par statut. | C/H | Story | US-020 | Q05 |
| EF-036 | Rechercher par titre et numéro de ticket. | C/M | Story | US-021 | Q05 |
| EF-037 | Filtrer par catégorie. | C/M | Story | US-022 | Q05 |
| EF-038 | Afficher des statistiques simples de tableau de bord. | C/M | Story | US-023 | Q05 |
| EF-039 | Relancer manuellement une classification IA échouée. | C/M | Story | US-018 | Q02/Q04 |
| EF-040 | Interdire la modification et la suppression du ticket initial par les utilisateurs. | C/H | Transverse | CT-003 | Q10 |
| EF-041 | Conserver le ticket si le tri échoue ; catégorie et priorité non renseignées et tri manquant identifiable. | C/H | Story | US-001, US-016, US-017, US-018, US-019, CT-005 | Q04 |
| EF-042 | Permettre au LLM de s'appuyer sur une base de connaissances JSON/Markdown. | C/L | Reporté | Base de connaissances JSON/Markdown reportée (DEC-006). | — |
| EF-043 | Limiter l'application à CLIENT et TECHNICIAN ; aucun ADMIN. | C/H | Story | US-005, CT-001 | — |
| ET-001 | Application web avec architecture MVC ; adaptation aux API REST sans templates serveur. | O/H | Transverse | CT-007 | Q06 |
| ET-002 | Utiliser une base de données relationnelle. | O/H | Transverse | CT-003 | — |
| ET-003 | Consommer une API REST externe pour l'intégration IA. | O/H | Story | US-004, US-016, CT-005 | Q08 |
| ET-004 | Gérer les erreurs d'API externe, notamment timeout et quota dépassé. | O/H | Story | US-004, US-016, US-018, CT-005 | Q08 |
| ET-005 | Frontend React, TanStack Query, architecture par composants et pages ; API REST HTTP/JSON. | C/H | Transverse | CT-007 | Q06 |
| ET-006 | Backend Node.js et Fastify ; séparation routes, contrôleurs, modèles et validation. | C/H | Transverse | CT-007 | Q06 |
| ET-007 | PostgreSQL. | C/H | Transverse | CT-003 | — |
| ET-008 | TypeScript frontend et backend. | C/H | Transverse | CT-007 | — |
| ET-009 | Tailwind CSS. | C/H | Transverse | CT-007 | — |
| ET-010 | React Router. | C/H | Transverse | CT-007 | Q06 |
| ET-011 | Vite. | C/H | Transverse | CT-007 | — |
| ET-012 | node-postgres (pg) et SQL direct, sans ORM. | C/H | Transverse | CT-007 | — |
| ET-013 | Git, GitHub et Postman ; ni Express ni Docker. | C/H | Transverse | CT-007 | — |
| ET-014 | Zod pour validation serveur, et frontend pour ergonomie ; ne pas se fier au contrôle client. | C/H | Transverse | CT-002 | — |
| ET-015 | Timeout IA configurable, valeur initiale 30 secondes ; aucune relance automatique en V1 ; traitement manuel sans fournisseur de secours. | C/H | Story | US-004, US-016, US-018, CT-005 | Q08 |
| ET-016 | Évaluer OpenRouter comme candidat ; aucun fournisseur définitif choisi. | C/H | Transverse — arbitrage | CT-009 | Q08 |
| ET-017 | Sauvegarder le ticket avant appel IA ; valider les valeurs retournées avant enregistrement. | C/H | Story | US-001, US-016, US-018, CT-005 | — |
| ET-018 | Conserver cinq entités principales et les cardinalités acceptées ; email unique, rôles contrôlés. | C/H | Story | US-005, CT-003 | Q01/Q09 |
| ET-019 | Utiliser une messagerie texte classique sans exigence de temps réel ; modalités d'actualisation à définir. | C/H | Story | US-013, US-014, CT-004 | Q05/Q06 |
| ES-001 | Hacher les mots de passe avec Argon2id. | C/H | Story | US-005, US-006, CT-006 | — |
| ES-002 | Ne jamais stocker de mot de passe en clair. | C/H | Story | US-005, CT-006 | — |
| ES-003 | Vérifier signature et expiration du JWT côté serveur. | C/H | Story | US-002, US-003, US-006, US-007, CT-001, CT-006 | Q07 |
| ES-004 | Contrôler les permissions selon le rôle côté serveur. | C/H | Story | US-001, US-002, US-003, US-006, US-008, US-009, US-012, US-019, US-020, US-021, US-022, US-023, CT-001 | — |
| ES-005 | Vérifier la propriété des tickets ; interdire l'accès aux tickets d'autrui pour CLIENT. | C/H | Story | US-002, US-013, US-020, US-021, US-022, US-023, CT-001 | — |
| ES-006 | Valider les entrées reçues côté serveur avec Zod. | C/H | Story | US-001, US-005, US-013, US-014, US-017, US-021, CT-002 | — |
| ES-007 | Employer des requêtes SQL paramétrées. | C/H | Story | US-021, CT-002 | — |
| ES-008 | Protéger strictement les clés API dans .env côté serveur. | O/H | Story | US-004, CT-005 | — |
| ES-009 | Exclure les fichiers contenant des secrets du dépôt Git. | O/H | Transverse | CT-005 | — |
| ES-010 | Filtrer ou anonymiser les données personnelles avant transmission au LLM, y compris les échanges ; ne pas promettre une anonymisation complète. | O/H | Story | US-004, US-016, US-018, CT-005 | Q08/Q10 |
| ES-011 | Contrôler les sorties IA : schéma, catégories/priorités autorisées, contenu non fiable. | C/H | Story | US-004, US-015, US-016, US-017, US-018, CT-005 | — |
| ES-012 | Imposer validation humaine avant tout envoi d'une réponse IA ; brouillon invisible au client. | O/H | Story | US-004, US-015, CT-004 | — |
| ES-013 | Ne pas exposer les erreurs internes ou secrets au client. | C/H | Transverse | CT-002 | Q06 |
| ES-014 | Interdire l'inscription publique avec rôle TECHNICIAN ; attribuer CLIENT côté serveur. | C/H | Story | US-005, CT-001 | — |
| ES-015 | Garantir qu'une seule attribution concurrente du même ticket réussit. | C/H | Story | US-003, CT-003 | Q09 |
| ES-016 | Vérifier les restrictions de statut et de responsabilité côté serveur. | C/H | Story | US-002, US-003, US-004, US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-017, US-019, US-020, US-022, CT-001 | Q02/Q03 |
| ES-017 | HTTPS en production. | C/H | Transverse | CT-008 | Q11 |
| ES-018 | Afficher les messages et sorties IA sans exécuter de HTML/JavaScript malveillant. | C/H | Story | US-013, US-014, US-015, CT-004 | — |
| ES-019 | Stocker le JWT dans un cookie HttpOnly, Secure en production, SameSite adapté et protections CSRF nécessaires. | C/H | Story | US-006, US-007, CT-006 | Q07 |
| ES-020 | Limiter les tentatives de connexion et appels IA (rate limiting). | C/H | Story | US-004, US-006, US-016, US-018, CT-005, CT-006 | Q07/Q08 |
| ES-021 | Configurer CORS de manière restrictive. | C/H | Transverse | CT-008 | Q06/Q11 |
| ES-022 | Journaliser simplement les erreurs techniques sans mots de passe, tokens ni contenu personnel inutile. | C/M | Transverse | CT-008 | Q10/Q11 |
| ES-023 | Encadrer le System Prompt, séparer instructions et données non fiables ; aucun pouvoir d'envoi donné au LLM. | C/H | Story | US-004, US-016, CT-005 | Q08 |
| ES-024 | Évaluer une protection renforcée contre les injections de prompt. | B/L | Bonus | CT-010 ; S09-T03 | — |
| ES-025 | Réserver les appels LLM au backend. | C/H | Story | US-004, US-016, US-018, CT-005 | — |

### Bilan de couverture

- 87/87 exigences recensées : 43 EF, 19 ET, 25 ES ; 63 liées à au moins une story, 20 couvertes uniquement par des contraintes ou un jalon d’arbitrage, 3 reportées et 1 bonus.
- Les exigences retenues avec Q restent dans le périmètre V1, sauf ET-016 qui porte sur une évaluation, pas sur l’adoption d’OpenRouter.
- Hors V1 : profil (EF-010/011), base de connaissances (EF-042), vérification email, 2FA, récupération du mot de passe, réouverture. Pas d’audit complexe. Pièces jointes, notifications email et messagerie en temps réel restent hors socle ; pas de nouvelles exigences ni de nouvelles issues.
- ES-024 est le bonus renforcé ; ES-023 reste le socle.

## 9. Questions ouvertes — Q01 à Q11

Formulation et rattachement repris de REQUIREMENTS.md §10. Le catalogue ne clôt aucune question.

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

## 10. Vérifications et validation

### Contrôles effectués

- Contrôle Python : 23 IDs US uniques et six Epics ; 129 critères de stories et 27 contrôles transverses ; tous les IDs de critères sont générés de façon unique.
- Références EF/ET/ES, DEC et Q connues ; aucune exigence sans destination ou motif de report ; 87 lignes uniques et 11 questions conservées.
- Revue documentaire des scénarios nominaux, invalides, accès croisés, absence de session, statuts, panne IA, prise concurrente, validation humaine et clôture. Les cas dépendant de Q sont explicitement signalés.
- Comparaison de la matrice importée avec les champs distants (empreinte identique), lecture de DECISIONS v1.1 sur main et relecture du texte de SmartSupport.pdf. Le contrôle n’est pas une preuve d’exécution des critères.

### Critères officiels de l’issue #4

| Critère | Résultat proposé pour revue |
|---|---|
| Chaque story relie un acteur, un but et des critères observables. | Satisfait documentaire : §§4–6 ; critères conditionnels signalés. |
| Le livrable et les vérifications sont disponibles pour revue. | Satisfait pour remise : présent catalogue, matrice §8 et rapport Handoff. |

### Limites et statut

Aucun test applicatif, Postman, SQL, sécurité dynamique ou rendu du handbook exécuté. Aucun working tree local ou commit HEAD contrôlé. Aucun accès direct au champ Status du Project #5. Issue #4 ouverte, critères non cochés ; dernier BACKLOG TODO, activation pédagogique PM autorisée et statut demandé IN PROGRESS. Issue #4 et BACKLOG revérifiés en lecture seule le 07/12/2026 lors de la transmission finale. Clôture S00 attestée par l’étudiant et les trois issues fermées lors de la vérification initiale du 07/12/2026. PROJECT_STATE contient encore une mention administrative ancienne à synchroniser.

Les règles de portée et modalités non déterminées restent conditionnelles : droits de lecture/correction/relance, conditions détaillées de clôture et concurrence, recherches/compteurs, formats et limites, actualisation, fournisseur, sessions et production. Les références supplémentaires, titres et découpage constituent une formalisation documentaire approuvée par l’étudiant, sans nouvel arbitrage métier ; revue PM en attente.

**Validation étudiante du catalogue complet : ACCEPTED le 07/12/2026, 8/8 éléments approuvés, aucune remarque. Validation finale PM : en attente. Statut proposé à PM : IN REVIEW ; aucun changement distant.** S01-T02 et S01-T03 non commencées. Après acceptation, intégrer ce fichier unique dans docs/ et synchroniser le handbook et PROJECT_STATE par PM/Codex sur autorisation.
