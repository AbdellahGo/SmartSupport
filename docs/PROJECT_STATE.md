# État du projet SmartSupport

Suivi officiel du projet **SmartSupport** (BTS SIO SLAM — TechSolutions France), organisé selon la méthodologie en vigueur : **Phase 0 + Phases 1 à 5**.

| Phase | Intitulé | Statut | Synthèse |
| --- | --- | --- | --- |
| **Phase 0** | Cadrage et conception initiale | **ACCEPTED** | Exigences (`87`), règles métier (`19` RG, `22` arbitrages), `23` User Stories, `17` parcours, décisions `DEC-001` à `DEC-008`, dictionnaire de données, MCD et MLD. |
| **Phase 1** | Database Implementation (PostgreSQL) | **ACCEPTED** | Base `smartsupport` (PostgreSQL 18.4), `5` tables, `29` colonnes, triggers PL/pgSQL, seed idempotent (`3/6/5/9/10`), suite SQL **`55/55 PASS`**. |
| **Phase 2** | UI/UX Design (Penpot) | **ACCEPTED** | Fichier Penpot `SmartSupport` (`4` pages, `11` écrans `SCR-001` à `SCR-011`, `48` tokens, `24` composants) et [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). |
| **Phase 3** | Backend Development (Fastify & Copilote IA) | **ACCEPTED** | API REST Fastify v5 + TypeScript + `pg` (`19/19` endpoints), JWT `HttpOnly`, CSRF double-submit, Argon2id, migrations `002`/`003`, Copilote IA multi-fournisseurs, Postman v2.1. |
| **Phase 4** | Frontend Development (React & TanStack Query) | **ACCEPTED** | `11` écrans (`SCR-001` à `SCR-011`) et `14` routes, espaces `CLIENT` et `TECHNICIAN`, Copilote IA en 4 étapes strictes, E2E vérifiés (`13/13` + `14/14` PASS). |
| **Phase 5** | Testing, Security & Deployment | **EN COURS** | **Partie 5.1 terminée** (QA, sécurité `24/24 PASS`, audits, smoke tests IA, documentation). **Partie 5.2 à venir** (déploiement Oracle Cloud sans Docker). |

---

## Phase 0 — Cadrage et conception initiale

Conception complète validée avant implémentation :
- **Exigences et périmètre :** [REQUIREMENTS.md](REQUIREMENTS.md) — `87` exigences (`43` EF, `19` ET, `25` ES), deux rôles uniquement (`CLIENT` et `TECHNICIAN`, aucun `ADMIN`), création de ticket résiliente sans IA, validation humaine obligatoire avant tout envoi IA.
- **Règles métier et parcours :** [BUSINESS_RULES.md](BUSINESS_RULES.md) (`19` RG et `22` arbitrages), [USER_STORIES.md](USER_STORIES.md) (`23` User Stories, `129` critères d'acceptation), [USER_FLOWS.md](USER_FLOWS.md) (`17` parcours, `11` écrans, `14` routes).
- **Décisions d'architecture :** [DECISIONS.md](DECISIONS.md) (`DEC-001` à `DEC-008`, `DB-Q01` à `DB-Q12`). Stack retenue : React + TanStack Query, Node.js + Fastify, PostgreSQL (`pg`), Zod, JWT, sans Express, Docker ni ORM.
- **Modélisation des données :** [DATA_DICTIONARY.md](DATA_DICTIONARY.md), [MCD.md](MCD.md) (`5` entités, `6` associations), [MLD.md](MLD.md) (`5` relations, `29` attributs, `5` PK, `6` FK) et [VALIDATION_REPORT.md](VALIDATION_REPORT.md).

## Phase 1 — Database Implementation (PostgreSQL)

Base de données `smartsupport` implémentée et vérifiée sur PostgreSQL 18.4 :
- **Schéma physique ([001_initial_schema.sql](../database/migrations/001_initial_schema.sql)) :** `5` tables (`utilisateur`, `produit`, `categorie`, `ticket`, `message`), clés étrangères `ON DELETE RESTRICT`, contraintes `CHECK`, index uniques fonctionnels (`email` normalisé, paire `nom`/`version` normalisée), `7` triggers PL/pgSQL (immuabilité des tickets et des messages, validation d'envoi, contrôle des rôles et transitions), apostrophe droite ASCII dans `'Demande d''information'`.
- **Jeu de données ([001_seed_demo.sql](../database/seeds/001_seed_demo.sql)) :** seed strictement idempotent et non destructif — `3` catégories, `6` produits (dont `CloudERP` `1.0` et `1.0.0`, et deux produits sans version), `5` utilisateurs (`3` `CLIENT`, `2` `TECHNICIAN`, vrais hashes Argon2id), `9` tickets et `10` messages. Identifiants locaux dans `database/demo_credentials.txt` (à exclure de la production).
- **Vérification SQL ([001_verify_constraints.sql](../database/tests/001_verify_constraints.sql)) :** **`55/55 PASS`** (transaction annulée par `ROLLBACK` final).

## Phase 2 — UI/UX Design (Penpot)

Maquettes complètes réalisées dans Penpot (thème clair B2B sobre, 100 % en français) :
- **4 pages :** `01 — Design System`, `02 — Auth & Erreurs` (`SCR-001`, `SCR-002`, `SCR-010`, `SCR-011`), `03 — Espace CLIENT` (`SCR-003` à `SCR-006`), `04 — Espace TECHNICIAN` (`SCR-007` à `SCR-009`).
- **Référentiel écrit :** [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) formalise la palette, la typographie (`Inter` / `JetBrains Mono`), la grille, les badges métier et IA, les bordures pointillées pour `Non classée` / `Non évaluée` et l'inventaire des `11` écrans.

## Phase 3 — Backend Development (Fastify & Copilote IA)

Architecture MVC REST implémentée dans `backend/` (`Node.js v24`, `Fastify v5`, `TypeScript`, `pg`, `Zod v3`, `JWT HS256` en cookie `HttpOnly`, Argon2id natif `crypto.argon2Sync`) :
- **Contrat REST ([API_CONTRACT.md](API_CONTRACT.md)) :** `19/19` endpoints implémentés, authentification `HttpOnly` + `SameSite=Lax`, CSRF double-submit (`X-CSRF-Token`), anti-IDOR (`404 TICKET_NOT_FOUND` générique), limitation de débit dédiée (`login`, `register`, `IA`).
- **Migrations additives IA :** [002_ai_classification_tracking.sql](../database/migrations/002_ai_classification_tracking.sql) et [003_seed_ai_status.sql](../database/migrations/003_seed_ai_status.sql) (`#1, #5..#8` → `TERMINE`, `#2..#4, #9` → `ECHEC`).
- **Copilote IA multi-fournisseurs (`backend/src/services/ai/`) :** sélection manuelle par `AI_PROVIDER` (`mock` | `local` Magnitude | `openrouter` | `google`) sans fallback ni retry automatique, masquage PII *best-effort* (`piiFilter.ts`), prompts cloisonnés anti-injection (`aiPrompts.ts`), parsing Zod strict (`aiOutputParser.ts`), tri initial asynchrone au `POST /api/tickets`, invalidation sur correction humaine concurrente, relance partielle `COALESCE` (`POST /api/tickets/:id/ai/classify`) et brouillon privé non persisté (`POST /api/tickets/:id/ai/draft`).
- **Collection Postman (`docs/postman/`) :** `SmartSupport.postman_collection.json` (v2.1, `19` endpoints en `8` dossiers) et environnement local sans secret réel.

## Phase 4 — Frontend Development (React & TanStack Query)

Application complète implémentée dans `frontend/` (`React 18`, `TypeScript`, `Vite 6`, `Tailwind CSS 3.4`, `React Router 6`, `TanStack Query 5`, `Zod 3`, polices embarquées hors ligne) :
- **Socle et sécurité :** `apiClient.ts` avec `credentials: 'include'` et CSRF double-submit, restauration de session via `GET /api/users/me`, `parseTicketId` borné à `INT4`, zéro double `404` sur les messages, zéro `dangerouslySetInnerHTML`.
- **Auth, Erreurs & Espace `CLIENT` :** `SCR-001` (`/login`), `SCR-002` (`/register`), `SCR-003` (`/client/dashboard`), `SCR-004` (`/client/tickets`), `SCR-005` (`/client/tickets/create`), `SCR-006` (`/client/tickets/:id`), `SCR-010` (`/403`), `SCR-011` (`*`).
- **Espace `TECHNICIAN` & Copilote IA :** `SCR-007` (`/technician/dashboard` — `4` KPI, `2` filtres), `SCR-008` (`/technician/tickets` — `3` onglets, `3` filtres `AND`), `SCR-009` (`/technician/tickets/:id` — prise en charge/libération/clôture, classement indépendant, relance IA conditionnelle, séparation explicite réponse manuelle vs Copilote IA en 4 étapes strictes).
- **Vérifications :** `typecheck` et `build` sans erreur (`1701` modules), parcours E2E navigateur `CLIENT` (`13/13` PASS) et `TECHNICIAN` (`14/14` PASS).

## Phase 5 — Testing, Security & Deployment

### Partie 5.1 — QA, Audit de sécurité, Tests fournisseurs IA et Documentation (Terminée — 30 décembre 2026)

- **Correctifs mineurs (`LOW`) :**
  - `backend/src/services/ai/piiFilter.ts` : `IBAN_PATTERN` rendu insensible à la casse (`gi`) avec test unitaire dédié dans `backend/src/tests/ai.test.ts`.
  - `frontend/src/pages/technician/TechnicianTicketDetailPage.tsx` : réinitialisation de l'état de réponse manuelle lors de la libération et de la clôture, et indicateur `isLoading` distinct entre envoi manuel et envoi IA validé (les deux boutons restant désactivés pendant l'envoi).
  - `frontend/src/pages/technician/TechnicianDashboardPage.tsx` et `TechnicianTicketsPage.tsx` : allègement léger des paddings/largeurs minimales pour `1280×800`.
- **Suite de sécurité et stabilité des tests :**
  - Nouveau fichier `backend/src/tests/security.test.ts` (SQLi, XSS `ES-018`, JWT absent/falsifié/`alg:none`, RBAC, anti-IDOR `404` identique, CSRF sur les `8` mutations authentifiées, prompt injection `ES-023`, cookies `HttpOnly; SameSite=Lax; Secure` et masquage d'erreur `500` en `NODE_ENV=production`).
  - `backend/src/tests/integration.test.ts` isolé avec `AI_PROVIDER: 'mock'` et exécution séquentielle `--test-concurrency=1` dans `backend/package.json`.
- **Résultats de validation :**
  - `database/tests/001_verify_constraints.sql` : **`55/55 PASS`**.
  - `backend` : `npm run typecheck` (`0` erreur), `npm run build` (`0` erreur), `npm test` (**`24/24 PASS`**, `0` FAIL).
  - `frontend` : `npm run typecheck` (`0` erreur), `npm run build` (`0` erreur, `1701` modules), scan statique XSS (`0` occurrence).
  - `git ls-files` & scan regex secrets : aucun fichier sensible suivi (seul `.env.example`), aucun secret réel dans le dépôt (uniquement des chaînes factices de test dans `backend/src/tests/ai.test.ts`).
  - `npm audit --omit=dev` (aucune montée majeure effectuée, stack `zod` v3 / `react-router-dom` v6 conservée) : alertes `high`/`moderate` documentées (`zod <4.6.6` `GHSA-mrhx-c7xc-m3w5` mitigé par `bodyLimit` 1 Mo et validation bornée ; `react-router` / `react-router-dom` mitigé par architecture SPA sans SSR ni redirections externes dynamiques).
- **Smoke tests IA cloud (non destructifs, `.env` inchangé, zéro écriture BDD) :**
  - `openrouter` (`google/gemma-4-31b-it:free`) : `429 AI_QUOTA_EXCEEDED` (géré proprement sans retry ni fallback).
  - `google` (`gemma-4-26b-a4b-it`) : HTTP `402 Payment Required` / `RESOURCE_EXHAUSTED` (crédits prépayés épuisés), mappé proprement en `503 AI_UNAVAILABLE`.
  - `local` (Magnitude) : validé précédemment par l'étudiant.
- **Documentation actualisée :** [API_CONTRACT.md](API_CONTRACT.md) (§4.4 aligné sur `ai_classification_status: "EN_COURS"`), [PROJECT_STATE.md](PROJECT_STATE.md), [README.md](README.md) et [README racine](../README.md).
- **Base de données locale restaurée et vérifiée :** `3` catégories, `6` produits, `5` utilisateurs, `9` tickets, `10` messages, `trg_message_immutable` actif (`O`), statuts IA `#1, #5..#8` → `TERMINE` et `#2..#4, #9` → `ECHEC`.

### Partie 5.2 — Déploiement (À venir)

- Déploiement **sans Docker** sur un serveur unique **Oracle Cloud** (`2 OCPU`, `16 Go RAM`) hébergeant PostgreSQL, le backend Node.js/Fastify et le frontend React compilé derrière un reverse proxy HTTPS (`Nginx` ou `Caddy`) en **same-origin** (cookies `HttpOnly; SameSite=Lax; Secure`).

---

> *Note : les anciens documents d'analyse, rapports de remise et scripts de suivi antérieurs restent conservés en lecture dans `docs/` à titre d'archives historiques.*
