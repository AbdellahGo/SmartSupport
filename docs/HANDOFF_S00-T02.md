# HANDOFF REPORT — SmartSupport

- **Task ID / Issue / Assistant / Date :** S00-T02 — Consolider le cahier des charges / [#2](https://github.com/AbdellahGo/SmartSupport/issues/2) / 01 — Business Analysis & User Flows / 03/12/2026.
- **Destinataire :** 00 — Project Management.
- **Travail réalisé et livrables :** cahier des charges consolidé `REQUIREMENTS.md` v1.0, matrice de traçabilité, cycle de vie, contraintes de données, comparaison des sources, questions ouvertes et contrôles documentaires. Les 19 propositions de validation groupée ont été approuvées par l'étudiant, en plus de ses choix fonctionnels précédents.
- **Fichiers modifiés :** aucun fichier du dépôt. Deux fichiers de livraison créés dans ChatGPT : `REQUIREMENTS.md` et `HANDOFF_S00-T02.md`. Destination proposée du premier : `docs/REQUIREMENTS.md`. Le rapport peut rester dans les conversations, conformément à AI_WORKSPACE v1.1.

## Critères d'acceptation : résultat et preuve

| Critère de l'issue #2 | Résultat de revue | Preuve |
|---|---|---|
| Chaque exigence obligatoire a une source et chaque écart a une décision ou une question ouverte. | Satisfait au niveau documentaire | REQUIREMENTS §§4–6 : 87 entrées sourcées dont 17 de nature officielle obligatoire (plusieurs entrées couvrent des aspects d'une même obligation) ; §9 : écarts et résolutions ; §10 : 11 questions ouvertes ; §11 : couverture des deux pages du sujet officiel. |
| Le livrable et les vérifications sont disponibles pour revue. | Satisfait pour la transmission à PM | REQUIREMENTS.md v1.0 et le présent Handoff ; §11 présente les contrôles réalisés. Intégration au dépôt non effectuée. |

## Tests réellement exécutés et résultats

| Contrôle | Résultat |
|---|---|
| Relecture des PDF | 3 pages relues, sujet officiel distingué du modèle historique. |
| Relecture du Task Brief, des validations étudiant et des décisions | Cohérence du périmètre, nouvelles décisions distinguées des DEC déjà consignées. |
| Vérification de couverture du sujet | Toutes les fonctionnalités et contraintes explicites de P1/P2 sont associées à des références ; base de connaissances reportée et protection renforcée identifiée comme bonus. |
| Comparaison des cardinalités et de la politique métier | Compatible avec les cardinalités acceptées ; attributs et permissions détaillés renvoyés aux sprints concernés. |
| Contrôles de cohérence sur papier | Panne IA, accès client, attribution concurrente, libération, clôture, contrôle humain : comportement attendu décrit. Aucun test applicatif. |
| Contrôle automatique de structure de la matrice (Python) | PASS : 87 lignes ; 43 EF, 19 ET, 25 ES ; 87 identifiants uniques ; 6 champs non vides par ligne ; valeurs de nature et priorité autorisées. 17 O, 69 C (dont reportées), 1 B. Ce contrôle ne prouve pas l'implémentation ni à lui seul l'exactitude des sources. |
| Lecture GitHub | Issues #1 et #2 et cinq documents distants relus le 03/12/2026 ; détails ci-dessous. |

## Tests non exécutés

Aucun test applicatif, Postman, SQL ou sécurité dynamique ; non requis par l'issue. Aucun test de rendu de index.html, aucun script de synchronisation exécuté, aucun contrôle du working tree local. Statut direct du Project #5 et HEAD Git non vérifiés. Aucune vérification indépendante auprès du professeur.

## Décisions appliquées / nouvelles propositions

- DEC-001 à DEC-004 : deux rôles, modèle corrigé avec CATEGORIE, stack principale, contrôle humain. Fastify accepté selon confirmation étudiante du 30/11/2026.
- DEC-005/006 à compléter : trois statuts, prise volontaire, plusieurs tickets par technicien, prise concurrente unique, libération et conservation des échanges, messagerie EN_COURS seulement, clôture confirmée, lecture seule après clôture, pas de réouverture, inscription CLIENT (entreprise obligatoire), comptes techniciens et produits par seed, correction manuelle IA, recherche/filtres/statistiques et relance manuelle, historique des tickets fermés dont le technicien est dernier responsable ; pas d'audit complexe ; profil et base de connaissances reportés.
- DEC-007 à compléter : TypeScript, Tailwind CSS, React Router, Vite, pg et SQL direct, JWT HttpOnly avec protections adaptées, Argon2id, timeout IA configurable 30 s, pas de relance automatique, traitement manuel, OpenRouter candidat seulement ; rate limiting, CORS restrictif, journalisation simple. Vérification email, 2FA et récupération de mot de passe reportées.
- Clarification DEC-004 à consigner : modification du brouillon si nécessaire, validation humaine systématique avant envoi.
- Convention EF/ET/ES et fichier REQUIREMENTS.md approuvés par l'étudiant. Numéros supplémentaires, découpage et rattachements aux DEC/RG sont des choix documentaires de l'assistant, soumis à revue PM. Q01–Q11 consignent les détails non arbitrés ; pas de décision transverse définitive supplémentaire.

## Blocages et risques

- Le statut direct du Project #5 n'a pas été vérifié : le dernier BACKLOG versionné affiche S00-T01 DONE et S00-T02 IN PROGRESS, mais les paragraphes anciens de PROJECT_STATE sont contradictoires. PM doit confirmer les statuts, notamment le prérequis S00-T01.
- Les choix approuvés par l'étudiant ne figurent pas encore dans les DEC versionnées ; ne pas confondre approbation du cadrage et validation finale PM.
- Les droits précis des techniciens, les transitions détaillées, les attributs des comptes et le traitement des demandes d'évolution restent à formaliser en S01/S02. Le fournisseur LLM, le renouvellement des JWT et l'hébergement restent ouverts.
- L'interdiction fonctionnelle de suppression d'un ticket ne dispense pas de traiter les obligations RGPD. Le filtrage des données avant LLM ne garantit pas une anonymisation complète.
- Le handbook contient un ancien cycle à quatre statuts et des propositions obsolètes ; synchroniser après autorisation. La section exigences du handbook a été inspectée ; aucun REQUIREMENTS.md n'était présent dans le listing docs/ consulté le 30/11 ; présence actuelle à vérifier avant intégration.

## Validation et statut

- **Validation technique :** validée au niveau de la revue documentaire par le spécialiste ; validation finale PM en attente.
- **Statut proposé :** IN REVIEW (pas DONE).
- **Statut GitHub réellement constaté :** issue #2 ouverte, deux cases non cochées ; issue #1 fermée avec motif completed et deux cases cochées ; statut direct Project #5 NON VÉRIFIÉ, mise à jour en attente d'autorisation. Aucun changement distant.

## Métadonnées communes

- **Branche Git / commit ou version :** main selon les références du dépôt ; HEAD NON VÉRIFIÉ ; livrable v1.0.
- **Working tree :** NON VÉRIFIÉ (aucun accès au dépôt local).
- **Sources consultées / versions :** SmartSupport.pdf p.1–2 ; data base end project instraction.pdf p.1 ; Task Brief ; échanges de validation U1–U3 ; issues #1/#2 ; documents GitHub (SHA de blob, pas des commits) :
  - DECISIONS.md : `75c823dee4998501cf8b7a9cf68ff958552c7d66`
  - BACKLOG.md : `48dde27b276d05f452d05f8c93541a2f97ddbad6`
  - PROJECT_STATE.md : `04e5bbb2cad38cddaab6a398449d8f120799fbc8`
  - AI_WORKSPACE.md v1.1 : `7443925d38c533488579ada4c555cea504820a22`
  - index.html : `cd9f2b8e80106ece7437afa0f4e766c5b7f14f32` (sections pertinentes consultées).
- **Date de vérification :** 03/12/2026.
- **Documentation actualisée :** livrables ChatGPT uniquement ; aucun fichier versionné actualisé.
- **Synchronisations restantes :** intégrer REQUIREMENTS.md après contrôle d'absence de doublon ; coordonner la consignation des DEC (S00-T03), mettre à jour le handbook et PROJECT_STATE, vérifier puis actualiser le suivi GitHub sur autorisation ; rafraîchir BACKLOG et le relevé via le script prévu si approprié.
- **Prochaine action :** transmettre les deux livrables à 00 — Project Management. PM examine les preuves, confirme les prérequis et le statut, valide ou demande correction, coordonne l'intégration et la mise à jour autorisée, puis sélectionne la tâche suivante selon les dépendances. Aucun démarrage autonome de S00-T03 ou S01.
