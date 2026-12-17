# Dictionnaire des données

**S02-T01 / #7 — 10/12/2026 — Validation définitive PM ACCEPTED.**

Les 13 décisions étudiantes sont acceptées et consignées dans [DECISIONS v1.3](DECISIONS.md).

**Base de préparation.**

Référence historique du spécialiste : `main` au commit `c103dbef8b184e81f63f6e432286403bff832d04`, BUSINESS_RULES v1.0, DECISIONS v1.2, Task Brief, décisions étudiantes DB-Q01 à DB-Q12 (dont DB-Q02.1), PM Decision Record ACCEPTED du 10/12/2026.

23 attributs conceptuels ; les six références sont décrites dans le MLD. Les domaines sont logiques, sans types ni tailles SQL.

## UTILISATEUR

| Attribut | Signification | Domaine | Présence | Unicité |
|---|---|---|---|---|
| id_utilisateur | Identifiant du compte | Identifiant | Oui | PK |
| nom | Nom de famille | Texte | TECHNICIAN obligatoire ; CLIENT facultatif | — |
| prenom | Prénom | Texte | TECHNICIAN obligatoire ; CLIENT facultatif | — |
| email | Adresse de connexion | Email valide normalisé | Oui | Unique tous rôles |
| password_hash | Empreinte du mot de passe | Hachage Argon2id | Oui | — |
| role | Rôle du compte | CLIENT / TECHNICIAN | Oui | — |
| nom_entreprise | Entreprise du client | Texte non vide si obligatoire | CLIENT obligatoire ; TECHNICIAN facultatif | — |

RG-001/012/015, INV-01/02, ARB-05/06/07, DB-Q01. Email : espaces extérieurs retirés, casse ignorée, même comparaison à la connexion. Pas de téléphone, de date de création du compte ni de rôle ADMIN. Inscription publique CLIENT uniquement ; TECHNICIAN par seed. Aucun mot de passe en clair.

## PRODUIT

| Attribut | Signification | Domaine | Présence | Unicité |
|---|---|---|---|---|
| id_produit | Identifiant du produit | Identifiant | Oui | PK |
| nom | Nom commercial | Texte non vide | Oui | Composite nom/version |
| description | Description du produit | Texte | Non | — |
| version | Version commerciale | Texte libre non vide si présente | Non | Composite nom/version |

RG-012, ARB-08/09, DB-Q02/02.1 et DB-Q09–12. Retirer les espaces extérieurs du nom et de la version, conserver leur casse d’affichage, ignorer la casse pour comparer ; espaces intérieurs non transformés. Nom vide interdit. Version et description vides ou uniquement composées d’espaces deviennent absentes. Version texte libre, 1.0 et 1.0.0 distinctes. Unicité de la paire normalisée, y compris au maximum une version absente par nom. Pas de référentiel VERSION. Seeds non destructifs.

## CATEGORIE

| Attribut | Signification | Domaine | Présence | Unicité |
|---|---|---|---|---|
| id_categorie | Identifiant de catégorie | Identifiant | Oui | PK |
| libelle | Libellé officiel | Bug / Demande d’information / Facturation | Oui | Unique |

RG-005/015, DB-Q03. Trois libellés officiels seulement ; absence de classification n’est pas une catégorie.

## TICKET

| Attribut | Signification | Domaine | Présence | Unicité |
|---|---|---|---|---|
| id_ticket | Identifiant de demande | Identifiant | Oui | PK |
| titre | Titre initial | Texte non vide | Oui | — |
| description | Description initiale | Texte non vide | Oui | — |
| statut | État métier | OUVERT / EN_COURS / FERME | Oui | — |
| priorite | Urgence | FAIBLE / MOYEN / CRITIQUE | Non | — |
| date_creation | Instant de création | Date et heure | Oui | — |
| date_cloture | Instant de clôture | Date et heure | Si et seulement si FERME | — |

RG-002/005/006/007/010/011/019, DB-Q04/05/06. Création immuable ; clôture >= création. Titre, description et produit initiaux immuables par les actions ordinaires. Priorité absente autorisée, sans valeur par défaut FAIBLE. Suivi technique IA reporté S05/S06.

## MESSAGE

| Attribut | Signification | Domaine | Présence | Unicité |
|---|---|---|---|---|
| id_message | Identifiant du message | Identifiant | Oui | PK |
| contenu | Texte effectivement envoyé | Texte non vide | Oui | — |
| date_envoi | Instant d’envoi | Date et heure | Oui | — |

RG-008/009/014/019, DB-Q07/08. Seulement les échanges envoyés, immuables dans les actions ordinaires. Pas de date_creation de message. Brouillon privé distinct ; stockage éventuel S05/S06. RGPD distinct.
