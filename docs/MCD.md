# MCD Merise

**S02-T01 / #7 — 10/12/2026 — Validation définitive PM ACCEPTED.**

Les 13 décisions étudiantes sont acceptées et consignées dans [DECISIONS v1.3](DECISIONS.md).

**Base de préparation.**

Référence historique du spécialiste : `main` au commit `c103dbef8b184e81f63f6e432286403bff832d04`, BUSINESS_RULES v1.0, DECISIONS v1.2, Task Brief, décisions étudiantes DB-Q01 à DB-Q12 (dont DB-Q02.1), PM Decision Record ACCEPTED du 10/12/2026.

![MCD](MCD.svg)

## Entités

- **UTILISATEUR** : id_utilisateur, nom, prenom, email, password_hash, role, nom_entreprise
- **PRODUIT** : id_produit, nom, description, version
- **CATEGORIE** : id_categorie, libelle
- **TICKET** : id_ticket, titre, description, statut, priorite, date_creation, date_cloture
- **MESSAGE** : id_message, contenu, date_envoi

Le premier attribut est l’identifiant. Aucune clé étrangère au niveau conceptuel. Voir [dictionnaire](DATA_DICTIONARY.md).

## Associations

| Entité | Cardinalité | Association | Entité | Cardinalité |
|---|---|---|---|---|
| UTILISATEUR | 0,N | Créer | TICKET | 1,1 |
| UTILISATEUR | 0,N | Traiter | TICKET | 0,1 |
| PRODUIT | 0,N | Concerner | TICKET | 1,1 |
| CATEGORIE | 0,N | Classifier | TICKET | 0,1 |
| TICKET | 0,N | Contenir | MESSAGE | 1,1 |
| UTILISATEUR | 0,N | Écrire | MESSAGE | 1,1 |

## Contraintes complémentaires

| ID de travail | Règle | Source |
|---|---|---|
| CM-01 | Créateur CLIENT | INV-01 |
| CM-02 | Responsable TECHNICIAN | INV-01 |
| CM-03 | Email unique normalisé | INV-02 |
| CM-04 | Nom et prénom requis TECHNICIAN | RG-012 |
| CM-05 | Entreprise non vide requise CLIENT | RG-012 |
| CM-06 | Unicité normalisée nom/version, absence incluse | DB-Q02/02.1/09–12 |
| CM-07 | Trois catégories officielles, libellé unique | RG-015, DB-Q03 |
| CM-08 | OUVERT sans responsable, EN_COURS avec un responsable, FERME avec dernier responsable | INV-04 |
| CM-09 | Catégorie et priorité facultatives | INV-09 |
| CM-10 | Date création immuable ; clôture présente ssi FERME et >= création | DB-Q06 |
| CM-11 | Envoi seulement EN_COURS par propriétaire ou responsable au moment de l’envoi | INV-08 |
| CM-12 | Contenu initial et messages envoyés préservés, RGPD distinct | INV-12 |
| CM-13 | Pas de réouverture ; FERME en lecture seule | INV-06 |
| CM-14 | Mutations atomiques ; une seule prise concurrente | INV-05/14 |
| CM-15 | Tri invalide ou obsolète ignoré ; correction humaine préservée ; relance seulement après échec/invalidation et manque, aucune analyse concurrente | INV-09/10, RG-006 |
| CM-16 | Brouillon privé ; validation humaine du texte exact avant envoi explicite ; revalidation après édition | INV-11 |
| CM-17 | Accès, recherche, filtres et compteurs limités aux ressources autorisées | INV-07/13 |

Les CM sont des repères documentaires, non de nouvelles règles. Les contrôles temporels, d’autorisation, de concurrence et d’IA dépassent les cardinalités.
