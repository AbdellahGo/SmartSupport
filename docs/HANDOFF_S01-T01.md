# HANDOFF REPORT — SmartSupport

- **Task ID / Issue / Assistant / Date :** S01-T01 — Rédiger les User Stories et leurs critères / [#4](https://github.com/AbdellahGo/SmartSupport/issues/4) / 01 — Business Analysis & User Flows / 07/12/2026.
- **Destinataire :** 00 — Project Management, validation étudiante obtenue le 07/12/2026 à 16 h 08 (heure de Paris).
- **Travail réalisé :** organisation des six Epics, rédaction du catalogue fonctionnel, critères nominaux et cas d’échec/limites, critères transverses, matrice des 87 exigences, maintien de Q01–Q11 et contrôle documentaire.
- **Livrable :** `USER_STORIES.md` v1.0 approuvée par l’étudiant, soumise à PM ; destination après acceptation `docs/USER_STORIES.md`.
- **Fichiers modifiés :** deux fichiers de remise dans ChatGPT (`USER_STORIES.md`, `HANDOFF_S01-T01.md`) ; aucun fichier du dépôt, aucun MCD, contrat API, code, issue ou statut modifié.

## Critères d’acceptation

| Critère officiel de #4 | Résultat proposé | Preuve |
|---|---|---|
| Chaque story relie un acteur, un but et des critères observables. | Satisfait documentaire, sous réserve de revue | Catalogue §§4–6 : 23 stories, chacune avec acteur, objectif, bénéfice, priorité, EP, EF/ET/ES, DEC, Q et critères. Les cas dépendant d’un arbitrage sont signalés et ne constituent pas des tests définitifs. |
| Le livrable et les vérifications sont disponibles pour revue. | Satisfait pour remise | Catalogue §§7–10, matrice exhaustive, résultats des contrôles et ce Handoff. Intégration distante non effectuée. |

## Résultats

- 6 Epics approuvées par l’étudiant, 23 User Stories (18 HIGH, 5 MEDIUM), dont 5 CLIENT, 12 TECHNICIAN et 6 communes ou conditionnelles selon habilitation.
- US-001 à US-004 : exemples approuvés ; IDs conservés, formulations harmonisées et renvois complémentaires ajoutés. Séparations génération/validation-envoi et attribution/libération/clôture respectées. 129 critères US et 27 contrôles dans 10 groupes CT ; aucune nouvelle issue.
- 87 exigences recensées : 43 EF, 19 ET, 25 ES. 63 liées à au moins une story, 19 uniquement transverses, 1 jalon transverse d’arbitrage (ET-016), 3 reportées (EF-010, EF-011, EF-042), 1 bonus (ES-024). Certaines exigences liées à des stories ont également des contrôles CT. Q associées indiquent des modalités encore à préciser, pas un retrait de la V1.
- 11 questions Q01–Q11 conservées à l’identique (libellés et sprints). Les autres reports du cahier des charges sont également maintenus.

## Vérifications réellement effectuées

| Contrôle | Résultat |
|---|---|
| Consultation GitHub | Lecture en accès privé de #4 et des documents de référence sur main ; #1–#3 fermées completed, six cases cochées constatées lors de l’initialisation S01-T01 du 07/12. #4 ouverte, critères non cochés, dépendances #2/#3 décrites dans le corps. Dépendances natives attestées par PM, non revérifiées par ce spécialiste. |
| Relecture du sujet | Texte des deux pages de SmartSupport.pdf extrait avec pdftotext et relu ; exigences imposées conservées, base de connaissances reportée et protection renforcée bonus. |
| Concordance des données de travail | 98 lignes (87 exigences, 11 Q) ; empreinte FNV-1a des cinq premiers champs des exigences et lignes Q complètes identique entre copie importée et version distante : 2639037780. Les champs de renvoi DEC modifiés après S00-T03 ne sont pas inclus ; la version distante de DECISIONS fait foi. Ce n’est pas une comparaison intégrale des fichiers. |
| Identifiants et références (Python) | PASS : 23 IDs US uniques, 129 IDs CA uniques, 27 IDs CT-CA uniques, 10 CT, six Epics ; références EF/ET/ES, DEC, Q et CT valides, aucune exigence sans référence ou motif de report ; 87 lignes uniques de matrice ; 11 lignes Q à l’identique. |
| Revue des cas métier | Revue documentaire des scénarios nominal, entrée invalide, absence de session, propriété client, rôle et responsabilité, états des tickets, attribution concurrente, sauvegarde malgré panne IA, tri manquant, envoi validé, libération, clôture/lecture seule. Aucun arbitrage ajouté pour les Q. |
| Cohérence des choix | DEC-001 à DEC-007 respectées, DEC-008 seulement proposition, OpenRouter candidat. Les critères de sécurité et techniques sont transverses ou rattachés aux stories pertinentes. |

## Vérifications non exécutées

Aucun test applicatif, Postman, SQL, sécurité dynamique, test de concurrence réel, appel LLM ni rendu du handbook : N/A au stade documentaire. Aucun contrôle du working tree local ou commit HEAD, aucun statut direct du Project #5, aucune vérification indépendante auprès du professeur. Les contrôles Python établissent la cohérence structurelle, pas la conformité d'une application ni la validité sémantique de chaque scénario par eux-mêmes.

## Décisions appliquées et propositions

- DEC-001 à DEC-007 appliquées sans modification ; DEC-008 demeure une proposition. Les six Epics, la convention EP/US/CA/CT, les quatre exemples et les séparations fonctionnelles ont été approuvés par l’étudiant avant rédaction.
- Les 19 stories supplémentaires, les 10 groupes CT, la granularité des critères, les renvois et l’ordre du document sont des choix de formalisation approuvés par l’étudiant ; revue PM en attente. Les critères conditionnels Q02/Q03/Q04/Q05 ne fixent ni nouvelles permissions, ni transitions détaillées, ni compteurs définitifs. Le contrôle du texte final validé avant envoi découle de DEC-004 ; aucun stockage particulier de brouillon ou nombre de boutons n’est imposé.
- Les seeds, contraintes de sécurité, stack et obligations de production ne deviennent pas artificiellement des stories avec un troisième rôle.

## Blocages et risques

- Q01–Q11 restent ouvertes : notamment permissions technicien, concurrence libération/clôture/envoi, tri et correction/relance, portée des filtres/indicateurs, JWT, fournisseur IA, RGPD et hébergement. Les scénarios concernés devront être précisés dans les sprints affectés. Aucun blocage à la revue du catalogue.
- Statut direct Project #5 non vérifié. BACKLOG distant affiche S00 DONE et S01-T01 TODO ; PM a autorisé l’activation pédagogique et demandé IN PROGRESS. Ne pas confondre ce statut demandé avec celui enregistré. PROJECT_STATE contient encore une mention administrative de clôture S00 en attente malgré la confirmation de l’étudiant.
- Catalogue complet approuvé par l’étudiant ; validation PM en attente ; les futurs critères de test dépendant de questions ouvertes ne sont pas considérés comme exécutables dans leur intégralité à ce stade.

## Validation étudiante finale — 07/12/2026, 16 h 08 (heure de Paris)

Les huit éléments sont acceptés : les 23 stories et leur périmètre, les 129 critères, les priorités HIGH/MEDIUM, les dix groupes CT, la matrice des 87 exigences, les onze questions ouvertes, les reports et le bonus, et les deux livrables. Aucun élément à revoir ni remarque. Aucun changement fonctionnel demandé.

Contrôle de transmission effectué : comparaison Python exacte des sections 2 à 9 du catalogue avant/après mise à jour des seules mentions de validation ; contenu identique. Comptage renouvelé : 23 stories, 129 critères US distincts, 27 critères CT distincts, 87 lignes d’exigences distinctes et 11 questions distinctes. Nouvelle lecture de l’issue #4 et de BACKLOG.md sur main : issue ouverte, 0/2 critères cochés, backlog TODO (blob inchangé). Statut direct Project #5 toujours non vérifié. Aucun test applicatif ni modification distante.

## Validation / statut

- **Validation technique :** revue documentaire du spécialiste satisfaisante ; validation étudiante ACCEPTED le 07/12/2026 (8/8, aucune remarque) ; validation PM en attente.
- **Statut proposé :** IN REVIEW ; pas DONE.
- **État GitHub constaté :** #4 ouverte, 0/2 critères cochés ; dernier BACKLOG TODO ; statut direct Project #5 NON VÉRIFIÉ. Aucun changement distant.

## Métadonnées et synchronisations

- **Branche :** `main` pour les documents consultés ; HEAD NON VÉRIFIÉ. **Working tree :** NON VÉRIFIÉ.
- **Date de vérification :** 07/12/2026. **Sources :** Task Brief S01-T01, validations de l’étudiant, SmartSupport.pdf p. 1–2, issues et documents GitHub (SHA blobs, non commits) :
  - REQUIREMENTS.md v1.0 : `aca311a8387d839c6e3174892ccbfe3cbb7fc711`
  - DECISIONS.md v1.1 : `af0136ecb350082f9b8e0843ecdcceeee11dd75d`
  - AI_WORKSPACE.md v1.1 : `7443925d38c533488579ada4c555cea504820a22`
  - BACKLOG.md : `9797369961edf355a0fa943676cf23249cfc2324`
  - PROJECT_STATE.md : `94a315d47b42573bcbc7a90d3693322d6c2a4610`
- **Documentation actualisée :** seulement les deux livrables ChatGPT. Après validation, PM/Codex vérifie l’absence de doublon puis intègre `docs/USER_STORIES.md`, ajoute un lien et une synthèse dans `docs/index.html`, consigne la revue dans `PROJECT_STATE.md`, et rafraîchit le suivi via `node docs/refresh-github-project.cjs` après les opérations autorisées. Conserver REQUIREMENTS, DECISIONS, Q et modèles sans changement. Ne pas écraser une version plus récente sans comparaison.
- **Prochaine action :** validation étudiante obtenue sans réserve ; PM vérifie le catalogue et les critères #4, confirme le statut direct du projet, coordonne l’intégration et la mise à jour des cases/statuts après autorisation. Ne commencer S01-T02 qu’après validation de S01-T01 et confirmation de ses prérequis. S01-T03 reste hors périmètre.
