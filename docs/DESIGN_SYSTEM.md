# SmartSupport — Design System (Référence Phase 4 React + Tailwind CSS)

**Version 1.0 · Phase 2 — UI/UX Design (Penpot) · 28 décembre 2026**
**Contexte :** TechSolutions France · Thème clair B2B sobre · 100 % en français

Ce document synthétise les tokens, composants, badges et règles visuelles implémentés dans le fichier Penpot **`SmartSupport`** (`4 pages`, `11 écrans`, `48 tokens`, `20 couleurs locales`, `9 styles typographiques`, `24 composants locaux`) afin de guider directement le développement **React + Tailwind CSS** en Phase 4.

---

## 1. Principes directeurs & règles anti-AI-slop

- **Mode clair uniquement** : fond neutre très doux, surfaces blanches plates, hiérarchie par **bordures `1px`** (ombres quasi inexistantes, réservées aux modales).
- **Zéro effet décoratif gratuit** : aucun gradient décoratif, aucun glassmorphism, aucune 3D, aucune lueur néon, aucun graphique fictif.
- **Une seule couleur d'accent interactive** : Bleu Cobalt (`#1D4ED8`) réservé aux CTA primaires, liens actifs et focus de formulaire. Les teintes sémantiques sont strictement réservées aux statuts, priorités et alertes.
- **Lisibilité métier** : identifiants `#id_ticket`, dates, codes d'erreur et compteurs KPI en police monospace tabulaire (`JetBrains Mono`).
- **Zéro invention fonctionnelle** : deux rôles uniquement (`CLIENT`, `TECHNICIAN`), trois statuts métier (`OUVERT`, `EN_COURS`, `FERME`), aucune fonctionnalité reportée hors V1.

---

## 2. Palette de couleurs & Tokens Tailwind CSS

### Surfaces & bordures

| Rôle | Token Penpot (`core`) | Hex | Classe Tailwind |
| --- | --- | --- | --- |
| Fond global (canvas) | `color.surface.canvas` | `#F8FAFC` | `bg-slate-50` |
| Carte / panneau / rail | `color.surface.card` | `#FFFFFF` | `bg-white` |
| Surface subtile / header tableau | `color.surface.subtle` | `#F1F5F9` | `bg-slate-100` |
| Skeleton / muted | `color.surface.muted` | `#E2E8F0` | `bg-slate-200` |
| Bordure par défaut (`1px`) | `color.border.default` | `#E2E8F0` | `border-slate-200` |
| Bordure input / bouton secondaire | `color.border.strong` | `#CBD5E1` | `border-slate-300` |
| Bordure pointillée (valeurs IA absentes) | `color.border.dashed` | `#94A3B8` | `border-dashed border-slate-400` |

### Textes & Accent unique (Cobalt)

| Rôle | Token Penpot (`core`) | Hex | Classe Tailwind |
| --- | --- | --- | --- |
| Texte principal | `color.text.primary` | `#0F172A` | `text-slate-900` |
| Texte secondaire | `color.text.secondary` | `#475569` | `text-slate-600` |
| Texte discret / meta | `color.text.muted` | `#64748B` | `text-slate-500` |
| Texte inverse (sur CTA) | `color.text.inverse` | `#FFFFFF` | `text-white` |
| Accent primaire | `color.accent.primary` | `#1D4ED8` | `bg-blue-700` / `text-blue-700` |
| Accent survol | `color.accent.hover` | `#1E40AF` | `hover:bg-blue-800` |
| Accent tint (nav active, msg tech) | `color.accent.tint` | `#EFF6FF` | `bg-blue-50` |
| Accent bordure | `color.accent.border` | `#BFDBFE` | `border-blue-200` |

### Couleurs sémantiques discrètes

| Sémantique | Texte | Fond | Bordure | Point / Accent |
| --- | --- | --- | --- | --- |
| **Succès** (`OUVERT`, validation) | `#15803D` (`text-green-700`) | `#F0FDF4` (`bg-green-50`) | `#BBF7D0` (`border-green-200`) | `#16A34A` |
| **Info** (`EN_COURS`, `Demande d'information`) | `#1D4ED8` (`text-blue-700`) | `#EFF6FF` (`bg-blue-50`) | `#BFDBFE` (`border-blue-200`) | `#2563EB` |
| **Alerte** (`MOYEN`, `Tri échoué`, brouillon/panne IA) | `#B45309` / `#92400E` (`text-amber-700/800`) | `#FFFBEB` (`bg-amber-50`) | `#FDE68A` / `#F59E0B` (`border-amber-200/500`) | `#D97706` |
| **Danger** (`CRITIQUE`, `Bug`, clôture, erreur) | `#B91C1C` / `#991B1B` (`text-red-700/800`) | `#FEF2F2` (`bg-red-50`) | `#FECACA` (`border-red-200`) | `#DC2626` (`bg-red-600`) |
| **Neutre** (`FERME`, `FAIBLE`, `Facturation`) | `#334155` (`text-slate-700`) | `#F1F5F9` (`bg-slate-100`) | `#CBD5E1` (`border-slate-300`) | `#64748B` |

---

## 3. Typographie, grille & rayons

### Polices

- **Interface (`font-sans`)** : **`Inter`**
- **Identifiants, dates, codes erreur & KPI (`font-mono`)** : **`JetBrains Mono`**

| Niveau | Police | Taille / Graisse / Interligne | Classe Tailwind indicative |
| --- | --- | --- | --- |
| `H1` — Titre d'écran | Inter | `24px` / `600` / `1.33` (`-0.02em`) | `text-2xl font-semibold tracking-tight` |
| `H2` — Titre de section | Inter | `18px` / `600` / `1.35` (`-0.01em`) | `text-lg font-semibold tracking-tight` |
| `H3` — Carte / Modale | Inter | `15px` / `600` / `1.40` | `text-[15px] font-semibold` |
| Corps (`Body`) | Inter | `14px` / `400` / `1.50` | `text-sm leading-6` |
| Label formulaire / bouton | Inter | `13px` / `500` / `1.40` | `text-[13px] font-medium` |
| Caption / aide | Inter | `12px` / `400` / `1.40` | `text-xs text-slate-500` |
| Meta / ID (`#005`, date) | JetBrains Mono | `12px` / `500` / `1.40` | `font-mono text-xs font-medium tabular-nums` |
| Valeur KPI | JetBrains Mono | `28px` / `600` / `1.20` | `font-mono text-[28px] font-semibold tabular-nums` |

### Grille, espacements & rayons

- **Grille** : base `4px / 8px` (`4, 8, 12, 16, 20, 24, 32, 48px` → `spacing.1` à `spacing.12`).
- **Layout Desktop (`1440px`)** : rail latéral fixe **`240px`** (`bg-white border-r border-slate-200`) + zone principale **`1200px`** (padding horizontal `32px`, contenu utile `1136px`).
- **Rayons** : `6px` (`rounded-md`, boutons/inputs/tags/alertes), `8px` (`rounded-lg`, cartes/tableaux/modales), `9999px` (`rounded-full`, pills de statut).
- **Ombres** : `shadow-none` partout, sauf modales (`0 8px 24px -4px rgba(15, 23, 42, 0.10)`).

---

## 4. Mapping exact des badges métier & indicateurs IA

Aucune nouvelle valeur de statut, priorité ou catégorie ne doit être introduite. Les valeurs absentes (`Non évaluée`, `Non classée`) utilisent une **bordure pointillée** pour ne jamais être confondues avec `FAIBLE`.

| Famille | Valeur affichée | Style |
| --- | --- | --- |
| **Statut** (`pill`) | `OUVERT` | Vert (`bg-green-50 border-green-200 text-green-700`, point `#16A34A`) |
| **Statut** (`pill`) | `EN_COURS` | Bleu (`bg-blue-50 border-blue-200 text-blue-700`, point `#2563EB`) |
| **Statut** (`pill`) | `FERME` | Ardoise (`bg-slate-100 border-slate-300 text-slate-700`, point `#64748B`) |
| **Priorité** (`rounded-md`) | `CRITIQUE` | Rouge (`bg-red-50 border-red-200 text-red-700`, point `#DC2626`) |
| **Priorité** (`rounded-md`) | `MOYEN` | Ambre (`bg-amber-50 border-amber-200 text-amber-700`, point `#D97706`) |
| **Priorité** (`rounded-md`) | `FAIBLE` | Ardoise clair (`bg-slate-50 border-slate-300 text-slate-700`, point `#64748B`) |
| **Priorité absente** | `Non évaluée` | Blanc + **pointillé** `border-dashed border-slate-400 text-slate-500` |
| **Catégorie** (`rounded-md`) | `Bug` | Rouge discret (`bg-red-50 border-red-200 text-red-800`) |
| **Catégorie** (`rounded-md`) | `Demande d'information` | Bleu discret (`bg-blue-50 border-blue-200 text-blue-800`) — **apostrophe droite ASCII `'`** |
| **Catégorie** (`rounded-md`) | `Facturation` | Neutre (`bg-slate-50 border-slate-300 text-slate-700`) |
| **Catégorie absente** | `Non classée` | Blanc + **pointillé** `border-dashed border-slate-400 text-slate-500` |
| **Suivi IA** (`rounded`) | `Analyse en cours` | Neutre avec icône horloge (`bg-slate-50 border-slate-300 text-slate-600`) |
| **Suivi IA** (`rounded`) | `Tri échoué` | Ambre avec icône alerte (`bg-amber-50 border-amber-200 text-amber-800`) |
| **Copilote IA** (`rounded`) | `Brouillon privé — non visible client` | Ambre accentué avec icône cadenas (`bg-amber-50 border-amber-500 text-amber-800`) |

---

## 5. Inventaire complet Penpot (`SmartSupport` — 4 pages, 11 écrans)

### Page 1 — `01 — Design System`
- `DS-01 — Fondations` (couleurs, typographie `Inter`/`JetBrains Mono`, grille `4px/8px`, rayons & bordures)
- `DS-02 — Composants UI` (boutons, formulaires avec `Select Produit` réel, badges exacts, 8 cartes KPI `RG-017`)
- `DS-03 — Navigation, Filtres, Modales & États partagés` (rails `240px` CLIENT/TECHNICIAN, onglets/filtres `SCR-008`, modales libération/clôture, 5 états partagés)
- `DS-04 — Composants enregistrés (Bibliothèque)` (`24` composants locaux Penpot)

### Page 2 — `02 — Auth & Erreurs`
| Écran | Route | Contenu & garde-fous |
| --- | --- | --- |
| `SCR-001` | `/login` | `Adresse email *`, `Mot de passe *`, `Se connecter`, lien unique `Créer un compte client`. Variantes : erreur générique (`Email ou mot de passe incorrect.`) & rate limiting. |
| `SCR-002` | `/register` | Note `CLIENT uniquement`, 5 champs exacts (`Email *`, `Mot de passe *`, `Nom de l'entreprise *`, `Nom` fac., `Prénom` fac.), `Créer mon compte`, lien `Se connecter`. |
| `SCR-010` | `/403` | En-tête public sans donnée protégée, `ERREUR 403`, message générique, `Retour au tableau de bord` / `Connexion`. |
| `SCR-011` | `*` | En-tête public sans donnée protégée, `ERREUR 404`, message générique, `Retour au tableau de bord` / `Connexion`. |

### Page 3 — `03 — Espace CLIENT`
| Écran | Route | Contenu & garde-fous |
| --- | --- | --- |
| `SCR-003` | `/client/dashboard` | `Actualiser`, `Créer un ticket`, exactement 4 KPI (`Total`, `OUVERT`, `EN_COURS`, `FERME`), aperçu tickets récents + `Voir tous mes tickets →`. Aucun filtre ni graphique. |
| `SCR-004` | `/client/tickets` | Recherche titre/numéro + `Statut` + `Catégorie` (`+ Non classée`). **Aucun filtre d'urgence.** Tableau + variante `État vide`. |
| `SCR-005` | `/client/tickets/create` | 3 champs exacts (`Titre *`, `Produit concerné *` distinguant `v1.0` / `v1.0.0` / `Sans version`, `Description détaillée *`), note résilience IA, `Annuler` / `Créer le ticket`. |
| `SCR-006` | `/client/tickets/:id` | Infos immuables, fil chronologique des messages envoyés uniquement. Variantes : `EN_COURS` (composer texte), `OUVERT` (lecture seule), `FERME` (lecture seule), erreur générique. **Aucun brouillon IA visible.** |

### Page 4 — `04 — Espace TECHNICIAN`
| Écran | Route | Contenu & garde-fous |
| --- | --- | --- |
| `SCR-007` | `/technician/dashboard` | `Actualiser`, `Gestion des tickets`, exactement 4 KPI (`Disponibles`, `Mes en cours`, `Mes traités`, `Critiques à traiter` — non cumulable), filtres **`Urgence`** + **`Statut`** uniquement. |
| `SCR-008` | `/technician/tickets` | 3 onglets sur la même page (`Disponibles`, `Mes tickets`, `Traités` avec `Date de clôture`), recherche + `Catégorie` (`+ Non classée`) + `Urgence` (`+ Non évaluée`). |
| `SCR-009` | `/technician/tickets/:id` | Disposition 2 colonnes. **Frame A (`EN_COURS`)** : description immuable, messages envoyés, séparation explicite **Réponse manuelle** vs **Copilote IA** (4 étapes distinctes : générer/régénérer → brouillon privé éditable → `Valider le texte final` → `Envoyer au client` séparé et désactivé tant que non validé) + encart `Indisponibilité IA` ; panneau droit Infos + Classement indépendant + cas conditionnel `Relancer le tri IA` (`RG-006`) + `Libérer` / `Clôturer`. **Frame B (`OUVERT`)** : unique action `Prendre en charge`. **Frame C (`FERME`)** : lecture seule, `date_cloture`, dernier responsable. **Modales** : libération (sans motif), clôture, variante `Texte final validé`, erreur locale générique. |

---

## 6. Rappels stricts de périmètre pour la Phase 4

- **Navigation CLIENT** : `Tableau de bord`, `Mes tickets`, `Nouveau ticket`, `Déconnexion` uniquement.
- **Navigation TECHNICIAN** : `Tableau de bord`, `Gestion des tickets`, `Déconnexion` uniquement.
- **Exclusions V1** : pas d'`ADMIN`, pas de profil, pas de base de connaissances, pas de pièces jointes, pas de notifications email, pas de chat temps réel, pas de « Mot de passe oublié », pas de « Se souvenir de moi », pas de 2FA, pas de téléphone, pas de réouverture, pas d'édition/suppression de ticket ou de message.
- **Copilote IA** : aucun bouton unique « Générer et envoyer ». Toute modification après validation réinitialise la validation et désactive l'envoi.
- **Actualisation** : à l'ouverture, après action réussie et sur clic du bouton `Actualiser` (`RG-018`).
