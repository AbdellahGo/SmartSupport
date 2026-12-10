# HANDOFF REPORT — S02-T01

- **Task ID / Issue :** S02-T01 / #7 — Finaliser le MCD et le MLD.
- **Assistant :** 02 — Database Engineering → 00 — Project Management.
- **Date :** 10/12/2026.
- **Branche / base documentaire :** main, c103dbef8b184e81f63f6e432286403bff832d04 ; AI_WORKSPACE v1.1, DECISIONS v1.2, BUSINESS_RULES v1.0, US/UF v1.0, Task Brief et PM Decision Record ACCEPTED du 10/12.
- **Statut proposé :** IN REVIEW. Validation technique documentaire : validée sur les livrables nouveaux ; intégration des actualisations à vérifier dans le dépôt local.

## Travail réalisé

Sept étapes traitées ; étudiant a approuvé dictionnaire, entités, MCD, MLD et scénarios. 5 entités, 23 attributs conceptuels, 6 associations, 5 relations, 29 attributs logiques, 5 PK et 6 FK. Une seule entité UTILISATEUR et deux références distinctes de TICKET vers elle. Pas de nouvelle entité VERSION.

## Fichiers

Nouveaux fichiers préparés hors dépôt : `docs/database/DATA_DICTIONARY.md`, `MCD.md`, `MLD.md`, `MCD.svg`, `MLD.svg`, aperçus PNG, `VALIDATION_REPORT.md` et ce Handoff. `APPLY_DOC_UPDATES.py` prépare les actualisations de BUSINESS_RULES (RG-012 et §6), DECISIONS (DEC-005), USER_STORIES (US-001-CA01), USER_FLOWS (SCR-005 et UF-001) et index.html (section données). Il ne modifie aucun statut ; les versions historiques et identifiants sont conservés. Les copies existantes du dépôt n’ont pas été modifiées.

## Critères d’acceptation / preuves

1. Six associations et deux références vers UTILISATEUR respectant cardinalités et rôles : satisfait documentairement, voir MCD.md, MLD.md et SVG. Les FK seules ne garantissent pas les rôles.
2. Livrable et vérifications disponibles : satisfait pour le paquet local ; intégration Git et revue PM restantes. Voir VALIDATION_REPORT.md.
3. Cas sans attribution, catégorie ou priorité : relus sur papier (DB-VM-13 à 16, 22–27).

## Décisions appliquées

| Choix | Résultat |
|---|---|
| DB-Q01 A | Pas de date de création du compte |
| DB-Q02 C, DB-Q02.1 A | Unicité métier nom/version, une absence par nom ; PM ACCEPTED |
| DB-Q03 A | Libellé de catégorie unique |
| DB-Q04 A, DB-Q05 A | Suivi et invalidation IA à spécifier S05/S06 |
| DB-Q06 A | Dates création et clôture uniquement, cohérence conditionnelle |
| DB-Q07 B | MESSAGE : date_envoi uniquement |
| DB-Q08 A | Persistance éventuelle des brouillons reportée |
| DB-Q09 A | Nom : espaces extérieurs ignorés et casse ignorée en comparaison |
| DB-Q10 A | Nom vide interdit ; version/description vides absentes |
| DB-Q11 A | Version texte libre |
| DB-Q12 A | Version : espaces extérieurs et casse ignorés en comparaison, pas d’équivalence numérique |

Les choix étudiants hors arbitrage explicite DB-Q02/02.1 restent soumis à la revue PM. Aucun nouveau choix de type physique, index, taille, convention Unicode détaillée, suppression référentielle ou mécanisme de suivi IA.

## Tests et limites

- 36 scénarios sur papier, 14 invariants couverts documentairement.
- Comptages automatisés, parsing XML, conversion CairoSVG PNG, inspection visuelle des deux rendus finaux.
- Compilation syntaxique Python du script d’actualisation ; pas d’exécution sur une copie intégrale du dépôt ni de validation du handbook complet dans un navigateur.
- Aucun test SQL, backend, LLM, concurrence réelle. Aucun MPD ni script SQL.
- Les scores des questionnaires interactifs précédents ne sont pas vérifiables ici et ne constituent pas une preuve de test.
- Issue #7 relue le 10/12 : ouverte, deux critères non cochés. Carte Project #5 non vérifiable directement avec le connecteur. Aucun commit/push/changement de statut ni modification distante.

## Prochaine action

PM : examiner le paquet, valider les choix étudiants et les limites, autoriser l’intégration locale via Codex, vérifier le diff et le rendu handbook, puis décider de la clôture #7 et de la mise à jour Project #5. Ne pas commencer S02-T02 avant validation. Ne pas rouvrir S01 ; rafraîchir le suivi local seulement après une modification GitHub autorisée.
