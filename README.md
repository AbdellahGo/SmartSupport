# SmartSupport — TechSolutions France

Application web de gestion de tickets de support client assistée par intelligence artificielle, développée dans le cadre du **BTS SIO SLAM**.

SmartSupport permet aux clients de soumettre et suivre leurs demandes de support, et aux techniciens de les qualifier, les prendre en charge et rédiger leurs réponses avec l'aide d'un **Copilote IA soumis à validation humaine obligatoire**.

---

## Périmètre fonctionnel

- **Deux rôles uniquement :** `CLIENT` et `TECHNICIAN` (aucun rôle `ADMIN`).
- **Espace `CLIENT` (`SCR-003` à `SCR-006`) :** tableau de bord (4 indicateurs), liste filtrable de ses tickets (sans filtre d'urgence), création de ticket avec sélection précise du produit/version, suivi chronologique des échanges et envoi de réponses sur les tickets `EN_COURS`.
- **Espace `TECHNICIAN` (`SCR-007` à `SCR-009`) :** tableau de bord (4 indicateurs + filtres urgence/statut), gestion des tickets en 3 files (`Disponibles`, `Mes tickets`, `Traités`), prise en charge atomique, correction indépendante du classement (`Bug`, `Demande d'information`, `Facturation` et `FAIBLE`, `MOYEN`, `CRITIQUE`), libération ou clôture définitive avec confirmation.
- **Copilote IA encadré :**
  - La création d'un ticket reste **toujours possible** même si le fournisseur IA est indisponible.
  - Le tri initial s'exécute de manière asynchrone en arrière-plan (`EN_COURS` → `TERMINE` ou `ECHEC`), sans écraser une correction humaine concurrente.
  - La relance manuelle du tri IA est conditionnelle et complète uniquement les champs manquants (`COALESCE`).
  - La génération d'ébauche produit un **brouillon privé non visible du client** et non persisté en base. **Validation humaine explicite obligatoire en 4 étapes** (générer → relire/modifier → valider → envoyer) ; toute modification du texte réinitialise la validation.

---

## Stack technique validée

| Couche | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3.4, React Router 6, TanStack Query 5, Zod 3, `lucide-react`, polices embarquées `Inter` & `JetBrains Mono` |
| **Backend** | Node.js (≥ 24), Fastify v5, TypeScript, `node-postgres` (`pg`, SQL paramétré direct), Zod 3, JWT `HS256` en cookie `HttpOnly`, Argon2id natif Node (`crypto.argon2Sync`) |
| **Base de données** | PostgreSQL (contraintes `CHECK`, triggers d'immuabilité et de transitions, index uniques fonctionnels) |
| **Tests & Outils** | `node:test`, suite SQL `001_verify_constraints.sql`, Git, GitHub, Postman (v2.1), Penpot |

> **Contraintes d'architecture respectées :** aucun Express, aucun Docker, aucun ORM et aucun rôle `ADMIN`.

---

## Structure du dépôt

```text
SmartSupport/
├── backend/              # API REST Fastify (architecture MVC : routes, controllers, services, repositories)
├── database/
│   ├── migrations/       # 001_initial_schema.sql, 002_ai_classification_tracking.sql, 003_seed_ai_status.sql
│   ├── seeds/            # 001_seed_demo.sql (idempotent, non destructif)
│   └── tests/            # 001_verify_constraints.sql (55 vérifications SQL en transaction ROLLBACK)
├── docs/                 # Documentation officielle (MCD/MLD, Design System, API Contract, Postman)
├── frontend/             # Application React + Vite + TanStack Query (SCR-001 à SCR-011)
├── .env.example          # Modèle des variables d'environnement (sans secrets réels)
└── README.md             # Ce guide
```

---

## Méthodologie de développement

Le projet suit **Phase 0 + 5 phases successives** (suivi détaillé dans [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md)) :

1. **Phase 0 — Cadrage et conception initiale** : analyse du besoin, règles métier, user stories, parcours utilisateurs, décisions `DEC-001` à `DEC-008`, dictionnaire de données, MCD et MLD.
2. **Phase 1 — Database Implementation** : schéma PostgreSQL, triggers PL/pgSQL, seed de démonstration idempotent et suite de tests SQL (`55/55 PASS`).
3. **Phase 2 — UI/UX Design** : maquettes Penpot (4 pages, 11 écrans `SCR-001` à `SCR-011`) et [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).
4. **Phase 3 — Backend Development** : API REST Fastify (`19/19` endpoints), authentification sécurisée, module IA multi-fournisseurs, migrations `002`/`003` et collection Postman v2.1.
5. **Phase 4 — Frontend Development** : intégration React des 11 écrans (`SCR-001` à `SCR-011`), espaces `CLIENT` et `TECHNICIAN`, Copilote IA en 4 étapes et vérifications E2E.
6. **Phase 5 — Testing, Security & Deployment** :
   - *Partie 5.1 (Terminée)* : correctifs mineurs, suite automatisée de sécurité, audits de dépendances/secrets, tests des fournisseurs IA et nettoyage documentaire.
   - *Partie 5.2 (À venir)* : déploiement sans Docker sur serveur unique Oracle Cloud (PostgreSQL + Fastify + React compilé derrière reverse proxy HTTPS en same-origin).

---

## Installation et lancement en local

### Prérequis

- **Node.js** `>= 24.0.0` (requis pour `crypto.argon2Sync` natif)
- **PostgreSQL** `>= 16` (testé avec PostgreSQL 18.4)
- **npm** (fourni avec Node.js)

### 1. Préparer les variables d'environnement

Copier `.env.example` vers `.env` à la racine du dépôt et renseigner vos paramètres locaux (ne jamais commiter `.env`) :

```powershell
Copy-Item .env.example .env
```

Renseigner notamment :
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` (ou `DATABASE_URL`).
- `JWT_SECRET` (chaîne aléatoire cryptographique d'au moins 32 caractères).
- `CORS_ORIGIN=http://localhost:5173` en développement local.
- `COOKIE_SECURE=false` en HTTP local (`true` / automatique en `NODE_ENV=production` derrière HTTPS).

### 2. Initialiser la base de données PostgreSQL

Créer la base `smartsupport`, puis appliquer les migrations dans l'ordre, le seed et la migration de statut IA :

```powershell
createdb -U postgres smartsupport
psql -U postgres -d smartsupport -v ON_ERROR_STOP=1 -f database/migrations/001_initial_schema.sql
psql -U postgres -d smartsupport -v ON_ERROR_STOP=1 -f database/migrations/002_ai_classification_tracking.sql
psql -U postgres -d smartsupport -v ON_ERROR_STOP=1 -f database/seeds/001_seed_demo.sql
psql -U postgres -d smartsupport -v ON_ERROR_STOP=1 -f database/migrations/003_seed_ai_status.sql
```

> **Comptes de démonstration locaux :** les identifiants des comptes de test sont regroupés dans `database/demo_credentials.txt`. Ce fichier est réservé exclusivement au développement local et **doit être exclu de la production**.

### 3. Installer les dépendances et lancer le backend

```powershell
cd backend
npm install
npm run dev
```

L'API écoute par défaut sur `http://127.0.0.1:3000` (endpoint de santé : `GET /api/health`).

### 4. Installer les dépendances et lancer le frontend

Dans un second terminal :

```powershell
cd frontend
npm install
npm run dev
```

L'interface est accessible sur `http://localhost:5173`. Le proxy Vite redirige automatiquement `/api` vers `http://127.0.0.1:3000`.

### 5. Exécuter les vérifications et tests

```powershell
# Contraintes et triggers PostgreSQL (55 tests, annulés par ROLLBACK final)
psql -U postgres -d smartsupport -v ON_ERROR_STOP=1 -f database/tests/001_verify_constraints.sql

# Backend : typage, build et tests (unitaires IA, intégration, sécurité)
cd backend
npm run typecheck
npm run build
npm test

# Frontend : typage et build de production
cd ..\frontend
npm run typecheck
npm run build
```

---

## Configuration des fournisseurs IA

Le fournisseur actif est sélectionné **manuellement** via `AI_PROVIDER` dans `.env` (**aucun fallback ni retry automatique**).

| Valeur `AI_PROVIDER` | Mode | Variables requises dans `.env` |
| --- | --- | --- |
| `mock` | Simulation déterministe locale (recommandée pour les tests et démos hors ligne) | Aucune clé API |
| `local` | Moteur local compatible OpenAI (ex. Magnitude) | `LOCAL_AI_BASE_URL`, `LOCAL_AI_MODEL` (aucune clé API requise) |
| `openrouter` | API cloud OpenRouter | `OPENROUTER_BASE_URL`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` |
| `google` | API REST Google AI Studio / Gemini | `GOOGLE_AI_API_KEY`, `GOOGLE_AI_MODEL` |

Avant tout envoi vers un fournisseur IA, le module `backend/src/services/ai/piiFilter.ts` applique un masquage *best-effort* des données sensibles (emails, téléphones, IBAN insensibles à la casse, numéros de carte et tokens/mots de passe explicites), puis cloisonne le contenu utilisateur dans des balises échappées (`<ticket_data>`, `<conversation_history>`).

---

## Sécurité mise en œuvre

- **Authentification & sessions :** mots de passe hachés avec Argon2id natif (`crypto.argon2Sync`, comparaison à temps constant `timingSafeEqual`), JWT `HS256` stocké exclusivement en cookie `HttpOnly`, `SameSite=Lax` (`Secure` en production).
- **Protection CSRF :** mécanisme double-submit (`csrf_token` + en-tête `X-CSRF-Token`) exigé sur toutes les mutations authentifiées (y compris `POST /api/auth/logout`).
- **Autorisations & anti-IDOR :** contrôle strict des rôles (`CLIENT` / `TECHNICIAN`) et de la propriété des ressources ; réponse `404 TICKET_NOT_FOUND` strictement identique pour un ticket inexistant ou hors périmètre.
- **SQL & validation :** requêtes SQL **100 % paramétrées** via `pg`, validation Zod stricte côté serveur, liste blanche sur les paramètres de tri.
- **XSS & durcissement HTTP :** en-têtes sécurisés via `@fastify/helmet`, CORS restreint, limitation de débit (`@fastify/rate-limit`) globale et dédiée (`login`, `register`, `IA`), rendu React en texte brut (zéro `dangerouslySetInnerHTML`, `innerHTML`, `eval` ou `new Function`).
- **Résilience & erreurs :** gestionnaire d'erreurs centralisé ne divulguant jamais de stack trace, de secret ni de requête SQL en HTTP `500`.

---

## Collection Postman

Les 19 endpoints de l'API sont prêts à tester dans `docs/postman/` :

1. Importer `docs/postman/SmartSupport.postman_collection.json`.
2. Importer `docs/postman/SmartSupport.local.postman_environment.json` (aucun secret prérempli).
3. Renseigner `baseUrl` (`http://127.0.0.1:3000`) et les identifiants depuis `database/demo_credentials.txt` dans l'environnement local Postman.
4. Appeler `Login` : le script de test capture automatiquement `csrfToken` pour les requêtes mutantes suivantes.

Pour le contrat détaillé des endpoints, consulter [docs/API_CONTRACT.md](docs/API_CONTRACT.md).

---

## Documentation de référence

- [docs/README.md](docs/README.md) — Index documentaire complet
- [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md) — État d'avancement (**Phase 0 + Phases 1 à 5**)
- [docs/API_CONTRACT.md](docs/API_CONTRACT.md) — Contrat d'API REST officiel (`19` endpoints)
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — Design System et inventaire des `11` écrans
- [docs/MCD.md](docs/MCD.md) · [docs/MLD.md](docs/MLD.md) · [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) — Modélisation PostgreSQL
