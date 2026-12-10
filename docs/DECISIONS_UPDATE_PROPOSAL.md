# SmartSupport — Proposition d’actualisation ciblée de DECISIONS.md

**Proposition v1.2 · S01-T03 · Issue #6 · 10/12/2026**  
**Base :** `docs/DECISIONS.md` v1.1 ACCEPTED, blob `af0136ecb350082f9b8e0843ecdcceeee11dd75d` sur `main`.  
**Statut :** ARB-01–22 et proposition d’actualisation v1.2 approuvés par l’étudiant le 10/12/2026 (validation finale groupée 9/9, sans réserve). Revue de la formalisation et autorisation d’intégration par 00 — Project Management encore en attente. DECISIONS.md v1.1 demeure la version de référence acceptée ; aucun changement GitHub réalisé.

Ce document est un plan d’édition ciblée, **pas** un remplacement intégral de DECISIONS.md ni un second journal de décisions permanent. Le texte entre les blocs de citation est prêt à être intégré aux sections existantes après approbation. Ne pas copier la proposition dans le journal en lui donnant un statut ACCEPTED avant la revue PM. Le détail normatif des règles, matrices et cas limites est dans `BUSINESS_RULES.md` ; le journal garde la trace des choix. Aucun identifiant DEC existant n’est renuméroté, DEC-008 reste une proposition. Pas de nouvelle décision de stack, modèle de données ou API.

> **Trace historique.** Proposition acceptée le 10/12/2026 et intégrée au [journal DECISIONS.md v1.2](DECISIONS.md). Les mentions d’attente ci-dessous décrivent l’état à la remise.

## 1. En-tête et historique

Après revue PM acceptée et autorisation d’intégration, passer de v1.1 à v1.2 et ajouter la date réelle et le lien de validation S01-T03 / [#6](https://github.com/AbdellahGo/SmartSupport/issues/6). Conserver la mention historique d’acceptation S00-T03 du 03/12/2026 et des validations U1–U3. Ajouter le renvoi à BUSINESS_RULES.md v1.0 et HANDOFF_S01-T03.md. Ne pas prétendre que la clôture ou la mise à jour est déjà effectuée.

## 2. DEC-002 — Cardinalités corrigées et catégorie dédiée

Ajouter après le paragraphe sur le tri initial (complète, ne remplace pas les domaines autorisés) :

> Précisions S01-T03 (ARB-11 à ARB-15 et ARB-18) : une demande d’évolution pure relève de Demande d’information, selon le besoin principal. Les catégories et priorités restent les trois valeurs officielles ; l’absence d’une valeur n’en ajoute aucune. La correction peut porter indépendamment sur chaque champ. Une relance autorisée après tri échoué et incomplet ne complète que les valeurs manquantes ; une sortie invalide, une analyse devenue obsolète ou un ticket FERME ne permettent pas d’enregistrer un résultat IA. Les corrections humaines valides sont préservées. Une analyse de classification active au maximum par ticket. L’absence de catégorie/priorité et la distinction analyse en cours/échouée sont identifiables. Voir RG-005/006/015/016 ; modalités de suivi et d’intégration Q04/Q08/Q09.

Conserver le texte relatif à la persistance avant appel IA, à la catégorie dédiée et aux six associations. L’absence des deux valeurs après l’échec du tri initial vaut en l’absence de correction valide concurrente ; ne pas effacer une correction humaine.

## 3. DEC-004 — Contrôle humain de l’envoi

Ajouter :

> S01-T03 : en cohérence avec US-015 et ARB-04, le texte effectivement envoyé est exactement le texte validé ; une modification après validation impose une nouvelle validation humaine explicite. Générer ou valider seul ne publie rien. Le statut EN_COURS, la responsabilité et la session sont recontrôlés au moment de l’enregistrement d’un envoi. Brouillon non envoyé privé (ARB-22). Voir RG-008/009/013/014/019. Aucun nouveau choix de stockage de brouillon ou de fournisseur IA.

Conserver les protections déjà approuvées, la rédaction manuelle et l’interdiction d’envoi automatique.

## 4. DEC-005 — Navigation, cycle de vie et politique métier

Ajouter après les règles de cadrage ; les précisions suivantes lèvent la partie métier des anciennes formulations ouvertes, sans changer les trois statuts :

> **Permissions et cycle de vie (ARB-01 à ARB-04, ARB-10, ARB-21) :** CLIENT ne consulte que ses tickets ; TECHNICIAN consulte les OUVERT sans responsable, ses EN_COURS et ses FERME en tant que dernier responsable. Aucun droit de lecture des tickets traités par autrui, ni de traitement d’un ticket non attribué à soi. Libération confirmée par le responsable EN_COURS sans motif obligatoire ; clôture confirmée par le responsable EN_COURS sans réponse préalable ni accord client obligatoire. La clôture ne nécessite pas un classement complet. Les messages existants et le dernier responsable à la clôture sont conservés selon RG-007/009/010/011. Les mutations concurrentes produisent un résultat équivalent à un ordre successif valide : droits et état revérifiés à chaque enregistrement, aucune mutation partielle ni perte de message déjà enregistré. La correction et la relance de tri échoué sont réservées au responsable EN_COURS. FERME reste en lecture seule, sans réouverture. Même réponse générique pour un ticket interdit/inexistant, sans révéler son existence. Voir RG-003/004/007/010/011/013/014/018 ; Q03 et Q06 conservent leurs modalités techniques.
>
> **Comptes et produits (ARB-05 à ARB-09) :** nom et prénom facultatifs pour CLIENT, obligatoires pour TECHNICIAN ; entreprise obligatoire CLIENT, non requise TECHNICIAN ; téléphone non collecté V1. Email unique tous rôles, comparaison sans distinction de casse ni espaces extérieurs, y compris connexion. Produit : identifiant et nom obligatoires, description et version facultatives. Seeds non destructifs préservant les données et associations existantes ; aucune interface ADMIN. Voir RG-012/015 ; Q01 reste partielle pour contraintes et sécurité opérationnelle des seeds.
>
> **Conservation (ARB-22) :** aucun utilisateur ne modifie ou supprime le contenu initial du ticket ni les messages envoyés via les fonctions ordinaires de la V1. Les corrections de tri et transitions autorisées sont distinctes de la modification du contenu initial. L’historique est préservé ; la durée de conservation et les demandes RGPD restent Q10/S09, hors actions ordinaires. Voir RG-019.

Dans les phrases historiques « droits précis encore ouverts » et « modalités détaillées ouvertes », ajouter un renvoi aux précisions ci-dessus et à la table de suivi Q ; ne pas les laisser suggérer que Q02 reste entièrement non arbitrée. Conserver la mention des cardinalités et de l’attribution volontaire.

## 5. DEC-006 — Options fonctionnelles et données

Ajouter après le tableau des fonctionnalités V1, sans modifier leurs priorités :

> **Recherche, filtres et indicateurs (ARB-16 à ARB-19) :** SCR-004 recherche titre/numéro, statut et catégorie ; SCR-007 urgence obligatoire et statut ; SCR-008 recherche, catégorie, urgence et statut par les trois onglets. Pas de filtre d’urgence CLIENT. Titre partiel insensible à la casse ; numéro exact ; combinaison par ET. Les options Non classée / Non évaluée correspondent à des valeurs absentes, non à de nouveaux domaines. Toutes les vues, filtres et recherches restent limitées aux tickets autorisés. Compteurs CLIENT : total propre, OUVERT, EN_COURS, FERME propres. Compteurs TECHNICIAN : disponibles, mes EN_COURS, mes FERME comme dernier responsable, critiques disponibles ou sous ma responsabilité. Aucune statistique globale de tickets non autorisés ; le compteur critique recouvre les deux premiers. Définitions : RG-016/017.
>
> **Actualisation (ARB-20) :** à l’ouverture, après action réussie et sur demande manuelle ; pas de temps réel ni interrogation périodique imposés. Les détails d’ergonomie, cache, pagination et articulation des filtres avec les compteurs restent Q05/S07/S08. Voir RG-018.
>
> **Tri IA (ARB-10 à ARB-15) :** droits du responsable EN_COURS, correction partielle, relance uniquement après échec et classement incomplet, résultat pertinent valide complétant les champs manquants sans écraser de valeur existante. Voir DEC-002, RG-005/006 et Q04.

Maintenir les reports déjà validés, le caractère MEDIUM de la relance, recherche, catégorie, compteurs et tickets traités. Le profil, la base de connaissances, la messagerie temps réel et les autres options hors socle ne sont pas réintroduits.

## 6. DEC-007 — Choix d’implémentation

Ajouter à la fin de la section, avant DEC-008 :

> Contraintes découlant des arbitrages S01-T03 (ARB-04/07/09/13/20/21/22) : les mutations garantissent la cohérence métier au moment de l’enregistrement ; la normalisation d’email est commune à la connexion et à l’unicité tous rôles ; seeds préservent les données et ne contiennent aucun secret réel en clair ; analyses obsolètes non enregistrables et une seule analyse de classification active par ticket ; relecture des vues aux événements d’actualisation retenus ; réponses génériques sans fuite d’existence, logs minimisés sans secrets ni données personnelles inutiles. Voir RG-006/012/013/018/019. Aucun choix de verrouillage SQL, d’identifiant/version d’analyse, de mécanisme JWT, de fournisseur/modèle LLM, de contrat HTTP, de cache ou d’hébergement n’est pris ici.

Conserver intégralement les choix d’implémentation antérieurs (Argon2id, cookie HttpOnly, SQL paramétré, Zod, HTTPS en production, timeout configurable 30 s, absence de relance automatique, pas de fournisseur de secours, etc.). DEC-001 et DEC-003 restent inchangées ; DEC-008 reste proposition.

## 7. Questions ouvertes conservées — ajouter une colonne de suivi

Conserver la formulation officielle dans REQUIREMENTS.md §10, les onze identifiants et les sprints initiaux. Après acceptation PM, mettre à jour le tableau de renvoi de DECISIONS.md avec les états suivants (la référence détaillée demeure BUSINESS_RULES.md §11).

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

## 8. Vérification et application

- Vérifier le blob de base actuel avant édition ; si différent, relire et résoudre les écarts avec PM plutôt que d’écraser la version distante.
- Revoir le diff : seulement en-tête/historique, précisions DEC-002/004/005/006/007 et suivi Q ; conserver le texte historique et les références DEC-001–008. La proposition v1.2 ne devient effective qu’après acceptation PM et intégration autorisée.
- Ajouter les liens vers BUSINESS_RULES.md et HANDOFF_S01-T03.md ; actualiser les renvois dans les autres documents identifiés par BUSINESS_RULES.md §10. Ne pas réécrire les 87 exigences, renuméroter les 23 stories ni modifier les 17 UF sans vérification et revue ciblée.
- En cas d’intégration de changements aux diagrammes, revérifier leur parsing et leur rendu. Rafraîchir le suivi GitHub uniquement après opérations autorisées.
- Aucun commit, push, changement distant ou passage à S02 effectué par ce document.
