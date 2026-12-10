# Rapport de validation — S02-T01

10/12/2026 — revue documentaire, non test applicatif. Base : c103dbef8b184e81f63f6e432286403bff832d04 ; BUSINESS_RULES v1.0, décisions étudiantes et arbitrage PM du 10/12.

## Cas papier

Chaque cas suppose les autres champs valides et les acteurs habilités sauf indication contraire. « Compatible » signifie que le modèle et les contraintes écrites permettent le résultat, pas que le refus est déjà implémenté. Identifiants DB-VM locaux au rapport (aucune renumérotation des VM historiques).

| ID | Cas | Attendu | Revue |
|---|---|---|---|
| DB-VM-01 | CLIENT sans nom/prénom, entreprise présente | Accepter | Compatible sur papier |
| DB-VM-02 | CLIENT sans entreprise | Refuser | Compatible sur papier |
| DB-VM-03 | TECHNICIAN sans entreprise, nom/prénom présents | Accepter via seed | Compatible sur papier |
| DB-VM-04 | TECHNICIAN sans prénom | Refuser | Compatible sur papier |
| DB-VM-05 | Email normalisé déjà utilisé, même autre rôle | Refuser | Compatible sur papier |
| DB-VM-06 | ADMIN | Refuser | Compatible sur papier |
| DB-VM-07 | Même nom, versions différentes | Accepter | Compatible sur papier |
| DB-VM-08 | Même paire nom/version normalisée | Refuser | Compatible sur papier |
| DB-VM-09 | Même nom, deux versions absentes | Refuser | Compatible sur papier |
| DB-VM-10 | Produit sans description/version | Accepter | Compatible sur papier |
| DB-VM-11 | Catégorie Bug dupliquée | Refuser | Compatible sur papier |
| DB-VM-12 | Quatrième catégorie | Refuser | Compatible sur papier |
| DB-VM-13 | OUVERT sans responsable | Accepter | Compatible sur papier |
| DB-VM-14 | Catégorie absente | Accepter | Compatible sur papier |
| DB-VM-15 | Priorité absente | Accepter | Compatible sur papier |
| DB-VM-16 | Classement partiel | Accepter | Compatible sur papier |
| DB-VM-17 | Produit absent | Refuser | Compatible sur papier |
| DB-VM-18 | Client absent | Refuser | Compatible sur papier |
| DB-VM-19 | TECHNICIAN créateur | Refuser | Compatible sur papier |
| DB-VM-20 | CLIENT responsable | Refuser | Compatible sur papier |
| DB-VM-21 | EN_COURS avec TECHNICIAN | Accepter | Compatible sur papier |
| DB-VM-22 | EN_COURS sans responsable | Refuser | Compatible sur papier |
| DB-VM-23 | OUVERT avec responsable | Refuser | Compatible sur papier |
| DB-VM-24 | Libération confirmée | OUVERT, responsable absent, messages conservés | Compatible sur papier |
| DB-VM-25 | FERME avec dernier responsable | Accepter depuis EN_COURS après confirmation | Compatible sur papier |
| DB-VM-26 | FERME sans responsable | Refuser | Compatible sur papier |
| DB-VM-27 | Clôture sans classement complet | Accepter si responsable habilité | Compatible sur papier |
| DB-VM-28 | Produit inexistant | Refuser | Compatible sur papier |
| DB-VM-29 | Ticket sans message | Accepter | Compatible sur papier |
| DB-VM-30 | Plusieurs messages | Accepter en EN_COURS, auteurs habilités | Compatible sur papier |
| DB-VM-31 | Message sans auteur | Refuser | Compatible sur papier |
| DB-VM-32 | Message sans ticket | Refuser | Compatible sur papier |
| DB-VM-33 | Message vide | Refuser | Compatible sur papier |
| DB-VM-34 | Clôture antérieure à création | Refuser | Compatible sur papier |
| DB-VM-35 | FERME sans date de clôture | Refuser | Compatible sur papier |
| DB-VM-36 | OUVERT avec date de clôture | Refuser | Compatible sur papier |

## Invariants

| INV | Couverture documentaire | Mise en œuvre différée |
|---|---|---|
| 01 | Rôles, FK distinctes | Contrôle des rôles |
| 02 | Email unique, hash, références | Auth et intégrité |
| 03 | Client et produit requis, catégorie facultative | Contraintes |
| 04 | Statut/responsabilité | Contraintes |
| 05 | Une seule attribution concurrente | Atomicité |
| 06 | FERME lecture seule, pas de réouverture | Backend |
| 07 | Portée des lectures | Backend |
| 08 | Auteur et ticket requis, autorisation à l’envoi | Backend + intégrité |
| 09 | Classement facultatif, sortie invalide ignorée | IA |
| 10 | Analyse unique, correction préservée, relance conditionnelle | S05/S06 |
| 11 | Validation et envoi distincts | S06 |
| 12 | Historique conservé, RGPD distinct | Backend/S09 |
| 13 | Filtres/compteurs selon habilitation | Backend |
| 14 | Mutations atomiques, refus sans fuite | Backend/transactions |

## Vérifications réellement effectuées

- Comptage automatisé des 5 entités, 23 attributs conceptuels, 5 relations, 29 attributs logiques et 6 associations/FK via le générateur.
- Parsing XML des deux SVG et conversion PNG via CairoSVG ; revue visuelle des rendus, correction du raccord MESSAGE et des identifiants soulignés.
- 36 scénarios documentaires ; 14 invariants mappés aux contraintes et travaux futurs.
- Aucun test SQL, backend, concurrence réelle ou LLM ; aucun MPD.
