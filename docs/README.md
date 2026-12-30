# SmartSupport — Index documentaire

Documentation active du projet **SmartSupport** (BTS SIO SLAM — TechSolutions France), organisée selon la méthodologie en vigueur : **Phase 0 + Phases 1 à 5**.

## Suivi global

- [PROJECT_STATE.md](PROJECT_STATE.md) — État synthétique et avancement officiel (**Phase 0 à Phase 5**).

## Phase 0 — Cadrage et conception initiale

- [REQUIREMENTS.md](REQUIREMENTS.md) — Cahier des charges consolidé (`EF`, `ET`, `ES`).
- [BUSINESS_RULES.md](BUSINESS_RULES.md) — Règles métier (`RG-001` à `RG-019`) et arbitrages (`ARB-01` à `ARB-22`).
- [USER_STORIES.md](USER_STORIES.md) — Catalogue des 23 User Stories et critères d'acceptation.
- [USER_FLOWS.md](USER_FLOWS.md) — 17 parcours utilisateurs, 11 écrans et 14 routes.
- [DECISIONS.md](DECISIONS.md) — Journal des décisions d'architecture (`DEC-001` à `DEC-008`) et de modélisation (`DB-Q01` à `DB-Q12`).
- [DATA_DICTIONARY.md](DATA_DICTIONARY.md) — Dictionnaire de données.
- [MCD.md](MCD.md) · [MCD.svg](MCD.svg) · [MCD.png](MCD.png) — Modèle Conceptuel de Données.
- [MLD.md](MLD.md) · [MLD.svg](MLD.svg) · [MLD.png](MLD.png) — Modèle Logique de Données.
- [VALIDATION_REPORT.md](VALIDATION_REPORT.md) — Scénarios de validation du modèle de données.

## Phase 1 — Database Implementation (PostgreSQL)

- Schéma initial : `database/migrations/001_initial_schema.sql`
- Données de démonstration : `database/seeds/001_seed_demo.sql`
- Suite de vérification SQL : `database/tests/001_verify_constraints.sql` (`55/55 PASS`)

## Phase 2 — UI/UX Design (Penpot)

- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — Palette, typographie, grille, composants, badges et inventaire des 11 écrans (`SCR-001` à `SCR-011`).

## Phase 3 — Backend Development (Fastify & Copilote IA)

- [API_CONTRACT.md](API_CONTRACT.md) — Contrat d'API REST officiel (`19/19` endpoints, authentification JWT `HttpOnly`, CSRF double-submit, Copilote IA).
- [postman/SmartSupport.postman_collection.json](postman/SmartSupport.postman_collection.json) — Collection Postman v2.1 (`19` endpoints en `8` dossiers).
- [postman/SmartSupport.local.postman_environment.json](postman/SmartSupport.local.postman_environment.json) — Environnement Postman local (sans secret réel).
- Migrations additives IA : `database/migrations/002_ai_classification_tracking.sql` et `database/migrations/003_seed_ai_status.sql`.

## Phase 4 — Frontend Development (React & TanStack Query)

- Référentiel d'interface : [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) (`SCR-001` à `SCR-011`, espace `CLIENT` et espace `TECHNICIAN`, Copilote IA en 4 étapes).
- Code source : `frontend/src/`.

## Phase 5 — Testing, Security & Deployment

- **Partie 5.1 (Terminée)** : correctifs `LOW`, suite de sécurité (`backend/src/tests/security.test.ts`), régression SQL/Backend/Frontend, audits `npm audit --omit=dev`, scan de secrets, smoke tests IA et nettoyage documentaire (voir [PROJECT_STATE.md](PROJECT_STATE.md)).
- **Partie 5.2 (À venir)** : déploiement sans Docker sur serveur unique Oracle Cloud (PostgreSQL + Fastify + React compilé + reverse proxy HTTPS same-origin).

> *Note : les anciens rapports de remise, scripts de suivi et documents d'analyse antérieurs restent conservés en lecture dans `docs/` à titre d'archives historiques.*
