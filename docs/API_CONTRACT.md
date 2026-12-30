# SmartSupport — Contrat d'API REST officiel

**Version 1.1 — Phase 3 Complète (Parties 1/2 et 2/2) · Référence officielle pour le Backend (Phase 3) et le Frontend (Phase 4)**  
**Sources consolidées :** `docs/index.html#api` (proposition préliminaire de 13 endpoints), `docs/BUSINESS_RULES.md` (`RG-001` à `RG-019`), `docs/USER_STORIES.md` (`US-001` à `US-023`), `docs/DECISIONS.md` (`DEC-001` à `DEC-008`), `database/migrations/001_initial_schema.sql`, `002_ai_classification_tracking.sql` et `003_seed_ai_status.sql`.

---

## 1. Conventions générales

- **Préfixe de base :** `/api` (format `application/json; charset=utf-8`).
- **Enveloppes de réponse uniformes :**
  - Succès simple : `{ "data": <objet | tableau> }`
  - Succès paginé : `{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 } }`
  - Erreur : `{ "error": { "code": "<CODE_METIER>", "message": "<Message clair en français>" } }`
- **Codes HTTP utilisés :** `200` (lecture/mise à jour), `201` (création), `400` (saisie invalide), `401` (non authentifié / identifiants invalides), `403` (rôle interdit / CSRF invalide / filtre non autorisé), `404` (ressource introuvable ou hors périmètre), `409` (conflit métier ou concurrence), `429` (rate limit atteint), `503` (service BDD ou IA indisponible), `504` (timeout IA).
- **Aucune fuite technique :** aucune stack trace, requête SQL, secret, `password_hash` ou jeton JWT brut n'est jamais exposé dans les réponses JSON.

### Authentification et protection CSRF
- **Cookie de session :** `smartsupport_session` (`HttpOnly`, `SameSite=Lax`, `Secure` en production ou lorsque `COOKIE_SECURE=true`), contenant un JWT signé (`HS256`, expiration configurable via `JWT_EXPIRES_IN`).
- **Double-submit CSRF :** cookie `csrf_token` (`HttpOnly=false`, `SameSite=Lax`, `Secure` aligné) + en-tête HTTP **`X-CSRF-Token`** exigé sur toute requête mutante authentifiée (`POST`, `PATCH`, `PUT`, `DELETE`). La valeur de `csrfToken` est retournée dans le corps de `POST /api/auth/register`, `POST /api/auth/login` et `GET /api/users/me`.
- **Restauration de session frontend :** le frontend ne lit jamais le cookie `HttpOnly` ; il appelle `GET /api/users/me` au chargement pour récupérer `{ user, csrfToken }`.

### Règle anti-fuite d'existence (`ARB-21`, `RG-003`, `RG-004`)
Pour tout ticket inexistant, appartenant à un autre `CLIENT`, ou au statut `EN_COURS`/`FERME` sous la responsabilité d'un autre `TECHNICIAN`, l'API retourne **strictement la même réponse** :
- HTTP `404`
- `{ "error": { "code": "TICKET_NOT_FOUND", "message": "Ce ticket est introuvable ou vous n'y avez pas accès." } }`

### Note sur la persistance des brouillons IA (`DB-Q08`)
Le stockage serveur des brouillons IA non envoyés reste reporté hors schéma PostgreSQL V1 (`DB-Q08`). Le contrôle humain obligatoire avant envoi (`RG-008`) est appliqué côté serveur sur `POST /api/tickets/:id/messages` : tout envoi avec `source: "AI_ASSISTED"` exige explicitement `validated: true`.

---

## 2. Synthèse des correctifs par rapport à `docs/index.html#api`

- **Ajouts (6 endpoints) :**
  1. `GET /api/health` (public — état API et connectivité PostgreSQL).
  2. `POST /api/auth/register` (public — inscription `CLIENT` uniquement, rôle imposé côté serveur).
  3. `POST /api/auth/logout` (suppression des cookies de session et CSRF).
  4. `GET /api/tickets/stats` (les 4 compteurs exacts du rôle selon `RG-017`, déclaré **avant** `/api/tickets/:id`).
  5. `PATCH /api/tickets/:id/classification` (correction manuelle indépendante de `id_categorie` et/ou `priorite`).
  6. `POST /api/tickets/:id/ai/classify` *(implémenté en Partie 3.2)*.
- **Corrections de permissions (2 endpoints) :**
  1. `GET /api/categories` : autorisé aux **deux rôles (`CLIENT` et `TECHNICIAN`)** (requis par `SCR-004` / `US-022`).
  2. `POST /api/tickets/:id/ai/draft` *(implémenté en Partie 3.2)* : réservé exclusivement au **`TECHNICIAN` responsable actuel d'un ticket `EN_COURS`** (`RG-008`).

---

## 3. Catalogue consolidé des 19 endpoints

| # | Méthode | Endpoint | Accès | Statut Phase 3 | Codes HTTP |
| --- | --- | --- | --- | --- | --- |
| 1 | `GET` | `/api/health` | Public | Implémenté | `200`, `503` |
| 2 | `POST` | `/api/auth/register` | Public (rate limit dédié `RATE_LIMIT_REGISTER_MAX`) | Implémenté | `201`, `400`, `409`, `429` |
| 3 | `POST` | `/api/auth/login` | Public (rate limit strict `RATE_LIMIT_LOGIN_MAX`) | Implémenté | `200`, `400`, `401`, `429` |
| 4 | `POST` | `/api/auth/logout` | Public / Authentifié (+ CSRF si session active) | Implémenté | `200`, `403` |
| 5 | `GET` | `/api/users/me` | `CLIENT`, `TECHNICIAN` | Implémenté | `200`, `401` |
| 6 | `GET` | `/api/products` | `CLIENT`, `TECHNICIAN` | Implémenté | `200`, `401` |
| 7 | `GET` | `/api/products/:id` | `CLIENT`, `TECHNICIAN` | Implémenté | `200`, `400`, `401`, `404` |
| 8 | `GET` | `/api/categories` | `CLIENT`, `TECHNICIAN` *(corrigé)* | Implémenté | `200`, `401` |
| 9 | `POST` | `/api/tickets` | `CLIENT` (+ CSRF) | Implémenté | `201`, `400`, `401`, `403`, `404` |
| 10 | `GET` | `/api/tickets/stats` | `CLIENT`, `TECHNICIAN` | Implémenté | `200`, `401` |
| 11 | `GET` | `/api/tickets` | `CLIENT`, `TECHNICIAN` | Implémenté | `200`, `400`, `401`, `403` |
| 12 | `GET` | `/api/tickets/:id` | `CLIENT` propriétaire / `TECHNICIAN` (`RG-004`) | Implémenté | `200`, `400`, `401`, `404` |
| 13 | `PATCH` | `/api/tickets/:id/assignment` | `TECHNICIAN` (+ CSRF) | Implémenté | `200`, `400`, `401`, `403`, `404`, `409` |
| 14 | `PATCH` | `/api/tickets/:id/status` | `TECHNICIAN` responsable `EN_COURS` (+ CSRF) | Implémenté | `200`, `400`, `401`, `403`, `404`, `409` |
| 15 | `PATCH` | `/api/tickets/:id/classification` | `TECHNICIAN` responsable `EN_COURS` (+ CSRF) | Implémenté | `200`, `400`, `401`, `403`, `404`, `409` |
| 16 | `GET` | `/api/tickets/:id/messages` | `CLIENT` propriétaire / `TECHNICIAN` (`RG-004`) | Implémenté | `200`, `400`, `401`, `404` |
| 17 | `POST` | `/api/tickets/:id/messages` | `EN_COURS`, propriétaire `CLIENT` ou responsable `TECHNICIAN` (+ CSRF) | Implémenté | `201`, `400`, `401`, `403`, `404`, `409` |
| 18 | `POST` | `/api/tickets/:id/ai/classify` | `TECHNICIAN` responsable `EN_COURS` (+ CSRF, rate limit IA) | Implémenté | `200`, `400`, `401`, `403`, `404`, `409`, `429`, `503`, `504` |
| 19 | `POST` | `/api/tickets/:id/ai/draft` | `TECHNICIAN` responsable `EN_COURS` *(corrigé)* (+ CSRF, rate limit IA) | Implémenté | `200`, `400`, `401`, `403`, `404`, `409`, `429`, `503`, `504` |

---

## 4. Détail des contrats par domaine

### 4.1 Santé
#### `GET /api/health`
- **Réponse `200` :** `{ "data": { "status": "ok", "database": "connected" } }`
- **Réponse `503` :** `{ "error": { "code": "DATABASE_UNAVAILABLE", "message": "La base de données est temporairement indisponible." } }`

### 4.2 Authentification & Utilisateur courant (`EP-01`)
#### `POST /api/auth/register`
- **Body :** `{ "email": string, "password": string (8..128), "nom_entreprise": string (1..150), "nom"?: string | null, "prenom"?: string | null }`
- Tout champ `role` ou `telephone` transmis est **ignoré** ; le rôle `CLIENT` est imposé côté serveur.
- `email` normalisé (`trim().toLowerCase()`). Tous les champs texte subissent `.trim()`.
- Mot de passe haché en Argon2id (`v=19, m=65536, t=3, p=1`, sel 16 octets, tag 32 octets).
- **Succès `201` :** pose les cookies `smartsupport_session` et `csrf_token`, retourne `{ "data": { "user": PublicUser, "csrfToken": string } }`.
- **Conflit `409` :** `EMAIL_ALREADY_EXISTS` (unicité tous rôles confondus).

#### `POST /api/auth/login`
- **Rate limit strict :** configurable (`RATE_LIMIT_LOGIN_MAX` / `RATE_LIMIT_LOGIN_WINDOW_MS`, défaut `10 req / 60 s`).
- **Body :** `{ "email": string, "password": string }`
- **Succès `200` :** pose les cookies `smartsupport_session` et `csrf_token`, retourne `{ "data": { "user": PublicUser, "csrfToken": string } }`.
- **Échec `401` :** message générique identique quel que soit le motif : `{ "error": { "code": "INVALID_CREDENTIALS", "message": "Email ou mot de passe incorrect." } }`.

#### `POST /api/auth/logout`
- Supprime les cookies `smartsupport_session` et `csrf_token`.
- Si une session valide est présente, vérifie l'en-tête `X-CSRF-Token` (`403 CSRF_INVALID` sinon).
- Sans session active, renvoie tout de même `200 { "data": { "loggedOut": true } }` sans créer de session ni divulguer d'information (`US-007-CA03`).

#### `GET /api/users/me`
- **Succès `200` :** `{ "data": { "user": PublicUser, "csrfToken": string } }` (émet le cookie `csrf_token` s'il est absent).
- Champs de `PublicUser` : `id_utilisateur`, `email`, `role`, `nom`, `prenom`, `nom_entreprise` (jamais `password_hash`).

### 4.3 Produits & Catégories
#### `GET /api/products` et `GET /api/products/:id`
- Accessibles aux deux rôles.
- Tri lisible : `ORDER BY nom ASC, version ASC NULLS FIRST` (distingue `'1.0'`, `'1.0.0'` et `NULL`).
- Champs : `id_produit`, `nom`, `description`, `version`.

#### `GET /api/categories`
- Accessible aux **deux rôles (`CLIENT` et `TECHNICIAN`)**.
- Retourne les 3 catégories officielles (`Bug`, `Demande d'information`, `Facturation`).
- Champs : `id_categorie`, `libelle`.

### 4.4 Tickets & Statistiques (`EP-02`, `EP-03`, `EP-06`)
#### `POST /api/tickets` (`CLIENT` + CSRF)
- **Body :** `{ "titre": string (1..255), "description": string (1..10000), "id_produit": integer (>0) }`
- Ignore tout `id_client` fourni et utilise `session.id_utilisateur`.
- Initialise `statut = 'OUVERT'`, `id_technicien = NULL`, `id_categorie = NULL`, `priorite = NULL`, `ai_classification_version = 0`, déclenche immédiatement le tri IA asynchrone (`ai_classification_status = 'EN_COURS'`) et retourne immédiatement `201` avec `ai_classification_status: "EN_COURS"` (cohérent avec §4.6).
- **Succès `201` :** `{ "data": TicketRecord }`. `404` si `id_produit` inexistant.

#### `GET /api/tickets/stats` (enregistré avant `/:id`)
- **`CLIENT` :** `{ "data": { "total": number, "ouvert": number, "en_cours": number, "ferme": number } }` (`total = ouvert + en_cours + ferme`, uniquement ses tickets).
- **`TECHNICIAN` :** `{ "data": { "disponibles": number, "mes_en_cours": number, "mes_traites": number, "critiques_a_traiter": number } }` (`critiques_a_traiter` = tickets `CRITIQUE` parmi `OUVERT` sans responsable OU ses propres `EN_COURS`, non cumulable avec les autres compteurs — `RG-017`).

#### `GET /api/tickets` (liste paginée)
- **Query params (tous combinés par `AND`) :**
  - `page` (défaut `1`), `limit` (défaut `20`, max `100`)
  - `search` (titre partiel `ILIKE` paramétré ou `id_ticket` exact si entier positif `<= 2147483647`)
  - `statut` (`OUVERT` | `EN_COURS` | `FERME`)
  - `id_categorie` (entier positif) / `unclassified` (`true` → `id_categorie IS NULL`)
  - `sort` whitelisté : `date_creation_desc` (défaut) | `date_creation_asc`
  - **Réservés `TECHNICIAN` (`403` si fournis par un `CLIENT` — `RG-016`) :**
    - `priorite` (`FAIBLE` | `MOYEN` | `CRITIQUE`)
    - `unrated` (`true` → `priorite IS NULL`)
    - `view` (`available` | `assigned` | `closed` | `all_authorized`, défaut `all_authorized`)
- **Champs de `TicketRecord` :** `id_ticket`, `titre`, `description`, `statut`, `priorite`, `date_creation`, `date_cloture`, `id_client`, `id_technicien`, `id_produit`, `id_categorie`, `ai_classification_status`, `ai_classification_version`, `ai_classification_started_at`, `produit_nom`, `produit_version`, `categorie_libelle`, `client_entreprise`, `client_nom`, `client_prenom`, `technicien_nom`, `technicien_prenom`.

#### `GET /api/tickets/:id`
- Retourne `{ "data": TicketRecord }` ou `404 TICKET_NOT_FOUND` (générique).

#### `PATCH /api/tickets/:id/assignment` (`TECHNICIAN` + CSRF)
- **Body :** `{ "action": "CLAIM" }` ou `{ "action": "RELEASE", "confirmed": true }`.
- `CLAIM` atomique : `UPDATE ticket SET statut = 'EN_COURS', id_technicien = $1 WHERE id_ticket = $2 AND statut = 'OUVERT' AND id_technicien IS NULL`. En cas de 0 ligne : `409` si le ticket existe déjà (empêche `EN_COURS -> EN_COURS` et la prise d'un `FERME`), `404` s'il n'existe pas.
- `RELEASE` atomique : exige `confirmed === true` (`400` sinon). Met `statut = 'OUVERT'`, `id_technicien = NULL` uniquement si `statut = 'EN_COURS' AND id_technicien = $userId`. Conserve les messages. `404` si inexistant ou hors périmètre, `409` si statut incompatible (`OUVERT` ou `FERME`).

#### `PATCH /api/tickets/:id/status` (`TECHNICIAN` responsable `EN_COURS` + CSRF)
- **Body :** `{ "statut": "FERME", "confirmed": true }`. Exige `confirmed === true` (`400` sinon).
- Transition atomique vers `FERME` avec `date_cloture = GREATEST(CURRENT_TIMESTAMP, date_creation)`. Conserve le dernier responsable et tous les messages. `404` si inexistant ou hors périmètre, `409` si déjà `FERME` ou `OUVERT`.

#### `PATCH /api/tickets/:id/classification` (`TECHNICIAN` responsable `EN_COURS` + CSRF)
- **Body :** `{ "id_categorie"?: integer (>0), "priorite"?: "FAIBLE" | "MOYEN" | "CRITIQUE" }` — au moins un champ présent et non nul.
- Correction partielle : ne modifie que les champs fournis.
- Incrémente `ai_classification_version` de `1`, et bascule `ai_classification_status` de `'EN_COURS'` à `'INVALIDE'` (`RG-006`).
- `UPDATE` atomique conditionné à `statut = 'EN_COURS' AND id_technicien = $userId`. `400` si catégorie inexistante ou body vide/invalide, `404` si inexistant ou hors périmètre, `409` si statut incompatible (`OUVERT` ou `FERME`).

### 4.5 Messages (`EP-04`)
#### `GET /api/tickets/:id/messages`
- Mêmes droits et même `404 TICKET_NOT_FOUND` que `GET /api/tickets/:id`.
- Tri chronologique : `date_envoi ASC, id_message ASC`.
- Champs : `id_message`, `id_ticket`, `id_auteur`, `contenu`, `date_envoi`, `auteur_role`, `auteur_nom`, `auteur_prenom`, `auteur_entreprise` (jamais email ni `password_hash`).

#### `POST /api/tickets/:id/messages` (`EN_COURS` + CSRF)
- **Body :** `{ "contenu": string (1..10000), "source"?: "MANUAL" | "AI_ASSISTED", "validated"?: boolean }`
- `source` vaut `"MANUAL"` par défaut. Si `source === "AI_ASSISTED"` : refusé (`403`) pour un `CLIENT`, et refusé (`400`) si `validated !== true` (`RG-008`).
- Transaction atomique (`SELECT ... FOR UPDATE` sur `ticket` + `INSERT` dans `message`) :
  - `404 TICKET_NOT_FOUND` si inexistant ou hors périmètre (`id_client` / `id_technicien`).
  - `409` si le ticket n'est pas `EN_COURS` (`OUVERT` ou `FERME`).
- Stocké en texte brut (échappement XSS assuré côté React).
- **Succès `201` :** `{ "data": MessageRecord }`.

### 4.6 Assistance IA (`EP-05`) — *Implémenté (Partie 3.2)*
- **Sélection manuelle du fournisseur (`AI_PROVIDER`)** : `mock` | `local` (Magnitude OpenAI-compatible sans clé API) | `openrouter` (`Bearer`) | `google` (Gemini REST `x-goog-api-key`). Aucun fallback automatique ni relance automatique (`DEC-007`, `ET-015`). Timeout configurable via `AI_TIMEOUT_MS` (défaut `30000 ms`).
- **Filtrage des données personnelles (`ES-010`)** : emails, téléphones, IBAN/cartes et tokens/mots de passe explicites sont masqués avant envoi (*best-effort*).
- **Rate limit dédié :** `RATE_LIMIT_AI_MAX` / `RATE_LIMIT_AI_WINDOW_MS` (défaut `15 req / 60 s`).
- **Codes d'erreur IA spécifiques :**
  - `504 AI_TIMEOUT` : délai `AI_TIMEOUT_MS` dépassé.
  - `429 AI_QUOTA_EXCEEDED` : quota dépassé côté fournisseur.
  - `503 AI_UNAVAILABLE` : fournisseur injoignable, erreur `401`/`403`/`5xx` ou configuration manquante.
  - `503 AI_INVALID_OUTPUT` : JSON malformé, valeur hors référentiel ou ébauche vide (rejet intégral).
  - `409 CLASSIFICATION_OBSOLETE` : une correction humaine ou transition a invalidé l'analyse pendant son exécution.
  - `409 CLASSIFICATION_ALREADY_COMPLETE` / `CLASSIFICATION_ALREADY_RUNNING` / `CLASSIFICATION_NOT_RETRYABLE`.

#### `POST /api/tickets` (déclenchement asynchrone du tri initial)
- Retourne immédiatement `201` avec `ai_classification_status: "EN_COURS"` après persistance du ticket.
- En arrière-plan, le résultat valide complète les champs encore `NULL` et passe à `"TERMINE"` uniquement si le ticket est toujours `OUVERT`/`EN_COURS` à la même `ai_classification_version` ; en cas d'erreur, passe à `"ECHEC"`.

#### `POST /api/tickets/:id/ai/classify` (`TECHNICIAN` responsable `EN_COURS` + CSRF)
- Relance manuelle du tri IA uniquement si `statut = 'EN_COURS'`, qu'au moins un champ (`id_categorie` ou `priorite`) est absent, qu'aucune analyse n'est active dans le processus et que `ai_classification_status` vaut `'ECHEC'` ou `'INVALIDE'` (ou `'EN_COURS'` expiré > `2 * AI_TIMEOUT_MS`).
- Incrémente `ai_classification_version` au démarrage et rejette tout résultat tardif obsolète (`409 CLASSIFICATION_OBSOLETE`). Ne remplit que les champs encore `NULL` (`COALESCE`).
- **Réponse `200` :** `{ "data": TicketRecord }`.

#### `POST /api/tickets/:id/ai/draft` (`TECHNICIAN` responsable `EN_COURS` + CSRF — *corrigé*)
- Réservé exclusivement au **`TECHNICIAN` responsable actuel d'un ticket `EN_COURS`** (`RG-008`, `US-004`).
- Génère une ébauche privée à partir des données filtrées du ticket et des échanges récents sans jamais la publier ni l'enregistrer dans `message` (`DB-Q08`).
- **Réponse `200` :** `{ "data": { "draft": string, "provider": "mock" | "local" | "openrouter" | "google" } }`.
