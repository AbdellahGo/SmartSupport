# S01-T02 — Rapport de contrôle Mermaid

**07/12/2026 · Phase A · Destinataire 00 — Project Management · [Issue #5](https://github.com/AbdellahGo/SmartSupport/issues/5)**

**Résultat technique** — 18/18 parsings réussis, 18/18 SVG valides et non vides et 18/18 revues visuelles au format natif. Le contenu fonctionnel bénéficie de la validation étudiante `ACCEPTED` et de la validation PM `ACCEPTED WITH RESERVATION`. Project Management doit confirmer la levée de la réserve au vu des preuves.

## Résultats par diagramme

| Identifiant et SVG | Parsing | Rendu SVG | Revue visuelle | Défaut ou constat | Correction et résultat |
|---|---|---|---|---|---|
| [SITEMAP](SITEMAP.svg) | PASS | PASS | PASS | Grand format (2 210 × 454 px). Les quatre branches et les 11 écrans sont lisibles à l’échelle native. | — |
| [UF-001](UF-001.svg) | PASS | PASS | PASS | Boucle de correction distincte. L’échec du tri rejoint le détail avec un ticket conservé. | — |
| [UF-002](UF-002.svg) | PASS | PASS | PASS | Inscription, corrections et deux sorties vers la connexion distinctes. | — |
| [UF-003](UF-003.svg) | PASS | PASS | PASS | L’identifiant UF-002 se replie sur deux lignes. Une flèche frôle le coin du bloc d’inscription. Les destinations restent lisibles. | — |
| [UF-004](UF-004.svg) | PASS | PASS | PASS | La sortie commune vers UF-003 et les retours après échec sont lisibles. | — |
| [UF-005](UF-005.svg) | PASS | PASS | PASS | Chargement, liste vide, refus, messagerie et lecture seule se distinguent. | — |
| [UF-006](UF-006.svg) | PASS | PASS | PASS | Le retour « Reconsulter » passe sous le cartouche « Oui » à un croisement. Les deux tracés restent suivables. | Décaler le croisement si une présentation plus aérée est nécessaire. |
| [UF-007](UF-007.svg) | PASS | PASS | PASS | Files, reprises, refus et sortie vers le détail ou les listes lisibles. | — |
| [UF-008](UF-008.svg) | PASS | PASS | PASS | Le refus, le conflit et le succès de prise en charge restent distincts jusqu’au retour à la file. | — |
| [UF-009](UF-009.svg) | PASS | PASS | PASS | Le retour de refus ou d’échec et la remise à disposition sont distincts. | — |
| [UF-010](UF-010.svg) | PASS | PASS | PASS | Le retour de correction croise le nominal. Chaque flèche et sa destination restent identifiables. | — |
| [UF-011](UF-011.svg) | PASS | PASS | PASS | Deux branches se croisent près des sorties. La réponse manuelle et la revue restent distinctes. | — |
| [UF-012](UF-012.svg) | PASS | PASS | PASS | Schéma haut (2 495 px). Les boucles d’édition, de revalidation et de reprise, puis l’envoi explicite, restent lisibles. | — |
| [UF-013](UF-013.svg) | PASS | PASS | PASS | L’annulation, le refus, l’échec et la lecture seule après clôture restent distincts. | — |
| [UF-014](UF-014.svg) | PASS | PASS | PASS | Les branches de refus, de correction, de concurrence et de retour sont lisibles. | — |
| [UF-015](UF-015.svg) | PASS | PASS | PASS | La relance, le conflit ou le ticket conservé et le succès sont lisibles. | — |
| [UF-016](UF-016.svg) | PASS | PASS | PASS | L’original pouvait soumettre l’urgence de SCR-007 à Q05. Le tracé « Modifier » passe sous un cartouche « Oui », les deux branches restent suivables. | Texte et deux libellés clarifiés. Parsing, rendu et revue visuelle avant et après correction. Même graphe. |
| [UF-017](UF-017.svg) | PASS | PASS | PASS | Reprise, erreur, sortie sans données et résultat autorisé visibles. | — |

La comparaison du DOM rendu avec les sources a confirmé les nœuds, textes, libellés des branches, l’origine et la destination des flèches ainsi que la présence de leurs pointes. Les sorties et les croisements ont été contrôlés dans les captures Chrome de chaque SVG. Aucun texte n’était tronqué ou illisible à l’échelle native. Les quelques croisements relevés restent suivables. Les fichiers larges peuvent être consultés en ouvrant le SVG séparément et en zoomant.

## UF-016 et intégrité des documents

Le tableau de bord technicien SCR-007 fournit le filtre d’urgence prévu par EF-019 et US-019. La branche « Non » est limitée à une option conditionnelle selon Q05. La portée et les modalités des autres filtres et de la recherche restent ouvertes. Les formulations du catalogue, du diagramme et de la revue sur papier se lisent désormais de la même façon.

Le contrôle documentaire a retrouvé 11 écrans et 14 routes dont 3 redirections, les 17 UF et les 23 lignes de couverture des User Stories. Les références EF/ET/ES de chaque ligne correspondent à la story source. Les couples écran/route correspondent à la table des routes. Les 87 exigences sources sont intactes. Les 11 lignes de questions, libellés et sprints sont identiques dans les documents comparés. Les 17 UF comptent toujours 171 nœuds et 224 connexions. Tous leurs nœuds sont accessibles depuis l’entrée et ont un chemin vers une sortie.

Les fichiers `USER_FLOWS.md` et `HANDOFF_S01-T02.md` correspondaient aux blobs de `main` avant la clarification. Les blobs constatés étaient `e3e2c8b96936f6e2ec0bcba57c8bea6894108ac9` et `91d102f5ead5ff7a79ed5f8f11ff5390cbe5e9d9`. Le handoff historique et les autres documents de référence ont été vérifiés identiques à HEAD.

## Environnement et exécution

Windows, Node.js `22.12.0`, Python `3.12.1`, Mermaid CLI `11.12.0`, moteur Mermaid `11.17.2`, Google Chrome `158.0.8127.37` via Puppeteer, en mode headless local. Le CLI et ses dépendances ont été installés sous `$env:TEMP`. Le moteur et les SVG ont été lus localement. Un script Python temporaire a extrait par titre les octets entre les clôtures Mermaid, incluant la fin de ligne du dernier énoncé. Un script Node.js a appelé explicitement `mermaid.parse(source)`, puis le CLI pour chaque bloc et l’original d’UF-016. Chaque SVG a été ouvert dans Chrome avec un viewport à ses dimensions natives et capturé en PNG pour la revue. Un second script Python a vérifié la matrice et la validité XML des 18 SVG conservés.

Commandes principales réellement exécutées. Le chemin temporaire est abrégé par `$dir`.

```powershell
Get-Command mmdc,node,npm,gh,python -ErrorAction SilentlyContinue
npm list --global --depth=0
$dir = Join-Path $env:TEMP 'smartsupport-s01-t02-mermaid'
$env:PUPPETEER_SKIP_DOWNLOAD = 'true'
npm install --prefix $dir --no-audit --no-fund @mermaid-js/mermaid-cli@11.12.0
& (Join-Path $dir 'node_modules/.bin/mmdc.cmd') --version
python (Join-Path $dir 'extract.py')
$env:PUPPETEER_EXECUTABLE_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
& (Join-Path $dir 'node_modules/.bin/mmdc.cmd') -i (Join-Path $dir 'SITEMAP.mmd') -o (Join-Path $dir 'SITEMAP.svg')
node (Join-Path $dir 'check.cjs')
python (Join-Path $env:TEMP 'smartsupport-s01-t02-doc-check/verify.py')
git diff --check
git hash-object -- docs/USER_FLOWS.md docs/HANDOFF_S01-T02.md
gh project item-list 5 --owner AbdellahGo --limit 100 --format json
```

Le script `check.cjs` lance `node node_modules/@mermaid-js/mermaid-cli/src/cli.js -i <source.mmd> -o <rendu.svg>` pour chaque entrée. Les lectures GitHub ont aussi utilisé `gh api repos/AbdellahGo/SmartSupport/issues/<n>`, `gh api repos/AbdellahGo/SmartSupport/issues/<n>/dependencies/blocked_by` et `gh api "repos/AbdellahGo/SmartSupport/contents/docs/<fichier>?ref=main"`.

Le blocage `ERR_BLOCKED_BY_ADMINISTRATOR` est une observation historique du handoff, survenue avant le chargement du rendu dans ChatGPT. L’audit local est passé par Chrome installé, sans serveur. Pendant la préparation, npm a signalé la dépréciation de sa dépendance Puppeteer `23.11.1`. Le script de vérification a d’abord échoué avec `ERR_PACKAGE_PATH_NOT_EXPORTED`, puis a fonctionné via le point d’entrée déclaré par le CLI. L’extraction a aussi été relancée après correction du contrôle des graphes dont une boucle revient au nœud d’entrée. Aucune erreur de parsing ou de génération SVG n’a subsisté.

## Empreintes des sources contrôlées

- SHA-256 de `USER_FLOWS.md` sur HEAD · `17096f0e65071285bf3bd2f1b1be57ba2ddfc81a71c375269f38a15a9c4b4367`
- SHA-256 de `USER_FLOWS.md` après clarification · `bec208e79e16ecee6aeabcb202c450b43c21bda3dff0fc3a5d49de8e7ede1ccb`
- SHA-256 du bloc UF-016 original · `2e19aecb05e40c1b09db98be839ddb8e719fdddc166c8ebae75bd25226cb0f16`

| Diagramme | Nœuds | Connexions | SHA-256 du bloc final |
|---|---:|---:|---|
| SITEMAP | 17 | 16 | `d0b9661b75eff6a4afe10b8d89f8ab71b8446c27a5a4f168286008fc79c666b0` |
| UF-001 | 12 | 15 | `0cea2a1d7c6312c2682e5e6122b3b5e669ac1f80dc4b3fd03083543dec3b602e` |
| UF-002 | 7 | 9 | `03c86e71eec136a1d3fba3ec9dbd117ef9754ba47628044be1f12afd456f68e8` |
| UF-003 | 11 | 14 | `566fc32fa5cf3d18a5ea5820faf8bf9c455271aafa3b3cd0e0a7f177d9556925` |
| UF-004 | 8 | 10 | `166c7c09e3275cc0d04266e8d353fa00017eee3e1aff13f2310037df86b97804` |
| UF-005 | 13 | 17 | `2ad4b1f4655f604238647804d20d4a72f28a1e71a89386335efba479616975c1` |
| UF-006 | 10 | 15 | `7fe1dc7d3ab687b09e3f08c5e44f712a4d4a948ea3ecd964034ecddebab5eb97` |
| UF-007 | 11 | 15 | `1528b1511da9bee5c17c5f0b44379237f4c52842ab17548875b4a37263b99220` |
| UF-008 | 8 | 9 | `7352106c94bc9fe08822ea7adcb7c11d58c66d52f3f690c013a2e8902297d69d` |
| UF-009 | 8 | 8 | `6a60427a0c7533005615105f31dc24cf13edf9e1499ba608b7481db6f7f5274a` |
| UF-010 | 8 | 11 | `f5f164501cb89badb7d9ada5625aec488d4a63eed0218b65a557ccff53273ed3` |
| UF-011 | 10 | 12 | `320f4f7b391e2c709dd81c741ae9c5f1111761eb4d4b8283c350f112e5ffe95b` |
| UF-012 | 15 | 22 | `43bfa6f4dca576561e61e3803a61b92539ba057e2a40790308fbb661fdf85776` |
| UF-013 | 10 | 13 | `78158b65b1b88c1dbc434b4de02366a20b20926299817e196bc9a740596e6058` |
| UF-014 | 10 | 13 | `c3293ccc8c83f7b220eb90adcbe44b4abd6e67c0a479232083b7841736c8e42c` |
| UF-015 | 8 | 9 | `cbcf4bf85737d899ee8e114ad26a1c62a07bf80d92d966e7a3daf3f09099c2dc` |
| UF-016 | 13 | 20 | `96ac927224a2d71a8155362828eaeb0a1b3a0bfe59e3c448eb3ce3671413c511` |
| UF-017 | 9 | 12 | `339e4b14fef1f45e4138b0e83d4680912b15a9a787cd3b7edd524ec1cfd3983f` |

## Relevé GitHub en lecture seule

| Tâche | Issue et checklist | Dépendances natives | [Project #5](https://github.com/users/AbdellahGo/projects/5) |
|---|---|---|---|
| S01-T01 | [#4](https://github.com/AbdellahGo/SmartSupport/issues/4) fermée `completed`, 2/2 | #2 et #3 fermées `completed` | `DONE` |
| S01-T02 | [#5](https://github.com/AbdellahGo/SmartSupport/issues/5) ouverte, 0/2 | #4 fermée `completed` | `IN PROGRESS` |
| S01-T03 | [#6](https://github.com/AbdellahGo/SmartSupport/issues/6) ouverte, 0/2 | #4 fermée `completed` | `TODO` |

Compteurs directs · 31 cartes, 11 milestones, 4 `DONE`, 1 `IN PROGRESS` et 26 `TODO`. Le backlog local affiche encore `TODO` pour les trois tâches S01. La branche est `main`, HEAD `be72e61ab8de3090e202c8dda43ff096dce3272d`. Le répertoire de travail était propre au démarrage et contient désormais le diff de clarification et les preuves locales.

**Après levée de la réserve par PM** — Consigner la validation et actualiser la synthèse du handbook et l’état du projet. Après autorisation de l’étudiant, vérifier les prérequis, faire passer S01-T02 en `IN REVIEW` si nécessaire, consigner la validation dans #5, cocher les deux critères, fermer #5 avec le motif `completed` et passer la carte en `DONE`. Relire GitHub, puis exécuter `node docs/refresh-github-project.cjs` et vérifier les fichiers générés. S01-T03 reste `TODO`. Aucun test applicatif n’a été exécuté.
