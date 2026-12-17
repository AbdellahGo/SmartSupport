# MLD relationnel

**S02-T01 / #7 — 10/12/2026 — Validation définitive PM ACCEPTED.**

Les 13 décisions étudiantes sont acceptées et consignées dans [DECISIONS v1.3](DECISIONS.md).

**Base de préparation.**

Référence historique du spécialiste : `main` au commit `c103dbef8b184e81f63f6e432286403bff832d04`, BUSINESS_RULES v1.0, DECISIONS v1.2, Task Brief, décisions étudiantes DB-Q01 à DB-Q12 (dont DB-Q02.1), PM Decision Record ACCEPTED du 10/12/2026.

![MLD](MLD.svg)

Le signe « ? » indique une absence possible. La présence de trois champs dépend du rôle. Pour CLIENT, nom et prénom sont facultatifs et l’entreprise est obligatoire. Pour TECHNICIAN, nom et prénom sont obligatoires et l’entreprise est facultative.

Un ticket OUVERT est sans responsable. EN_COURS exige un responsable et FERME conserve le dernier responsable. La clôture est datée si et seulement si le ticket est FERME, au plus tôt à sa création. Catégorie et priorité peuvent rester absentes.

## Relations

- `UTILISATEUR(id_utilisateur, nom, prenom, email, password_hash, role, nom_entreprise)`
- `PRODUIT(id_produit, nom, description, version)`
- `CATEGORIE(id_categorie, libelle)`
- `TICKET(id_ticket, titre, description, statut, priorite, date_creation, date_cloture, #id_client, #id_technicien, #id_produit, #id_categorie)`
- `MESSAGE(id_message, contenu, date_envoi, #id_ticket, #id_auteur)`

Premier attribut = PK ; # = FK. 5 relations, 29 attributs, 5 PK, 6 FK.

| Relation porteuse | FK | Cible | Présence |
|---|---|---|---|
| TICKET | id_client | UTILISATEUR.id_utilisateur | Obligatoire |
| TICKET | id_technicien | UTILISATEUR.id_utilisateur | Facultative |
| TICKET | id_produit | PRODUIT.id_produit | Obligatoire |
| TICKET | id_categorie | CATEGORIE.id_categorie | Facultative |
| MESSAGE | id_ticket | TICKET.id_ticket | Obligatoire |
| MESSAGE | id_auteur | UTILISATEUR.id_utilisateur | Obligatoire |

Les deux références de TICKET vers UTILISATEUR sont distinctes : id_client (CLIENT), id_technicien (TECHNICIAN). Une FK simple ne garantit pas le rôle. Auteur historique conservé après réattribution. Les références obligatoires doivent exister.

## Normalisation

1FN : domaines élémentaires, messages en occurrences distinctes. 2FN : PK simples, aucune dépendance partielle identifiée sur les clés alternatives ; aucune dépendance du descriptif de PRODUIT envers le nom seul n’est postulée. 3FN : aucune dépendance transitive non justifiée identifiée dans les dépendances connues. L’identifiant de chaque relation détermine ses autres attributs ; email normalisé et libellé sont des identifiants alternatifs. La paire produit normalisée est une unicité métier avec absence autorisée, non une PK. Conclusion conditionnée aux dépendances métier connues, pas une preuve par tests SQL.

Voir [dictionnaire](DATA_DICTIONARY.md) et [contraintes du MCD](MCD.md#contraintes-complémentaires). Les types, tailles, index, contraintes physiques, stratégie de suppression et mécanismes de contrôle interrelationnel restent S02-T02 et étapes concernées. Aucun SQL.
