# S01-T03 — Contrôle Mermaid et cohérence documentaire

**10/12/2026 · Intégration de la Sprint Review S01 · [Issue #6](https://github.com/AbdellahGo/SmartSupport/issues/6)**

Les 14 diagrammes modifiés ont été parsés, rendus en SVG valide et inspectés à leur taille native. Les quatre blocs inchangés reprennent les preuves du [contrôle S01-T02](../S01-T02-mermaid/REPORT.md). Les assertions ont comparé le DOM SVG aux sources pour les nœuds, textes, flèches, libellés, origines et destinations. Tous les nœuds des 17 parcours sont atteignables et ont un chemin vers une sortie.

| Diagramme | Parsing | SVG | Visuel | Chemin et règle contrôlés |
|---|---|---|---|---|
| [SITEMAP](../S01-T02-mermaid/SITEMAP.svg) | Preuve S01-T02 | Preuve S01-T02 | Preuve S01-T02 | Navigation des espaces. Preuve historique conservée. |
| [UF-001](UF-001.svg) | PASS | PASS | PASS | TR-01/08. Persistance avant tri. Résultat invalide, obsolète ou FERME ignoré. Corrections préservées. |
| [UF-002](UF-002.svg) | PASS | PASS | PASS | ARB-05 à 07. Inscription CLIENT, entrées requises et unicité de l’email normalisé tous rôles. |
| [UF-003](UF-003.svg) | PASS | PASS | PASS | ARB-07/21. Connexion, ticket interdit ou inexistant avec même refus et branche distincte pour route inconnue. |
| [UF-004](../S01-T02-mermaid/UF-004.svg) | Preuve S01-T02 | Preuve S01-T02 | Preuve S01-T02 | Déconnexion. Preuve historique conservée. |
| [UF-005](UF-005.svg) | PASS | PASS | PASS | ARB-20/21/22. Lecture des tickets propres et actualisation, refus générique, lecture seule hors EN_COURS. |
| [UF-006](UF-006.svg) | PASS | PASS | PASS | TR-05. Session, propriété et état contrôlés à l’enregistrement. Succès avec conservation et actualisation. |
| [UF-007](UF-007.svg) | PASS | PASS | PASS | ARB-01/21. Trois files et même contrôle de portée sur URL directe. Refus générique en cas d’exclusion. |
| [UF-008](../S01-T02-mermaid/UF-008.svg) | Preuve S01-T02 | Preuve S01-T02 | Preuve S01-T02 | TR-02. Prise concurrente unique. Preuve historique conservée. |
| [UF-009](UF-009.svg) | PASS | PASS | PASS | TR-03. Confirmation explicite, annulation sans mutation, échec serveur et retour OUVERT distincts. |
| [UF-010](UF-010.svg) | PASS | PASS | PASS | TR-05. Envoi manuel explicite et droits recontrôlés, retour après refus ou résultat incertain. |
| [UF-011](../S01-T02-mermaid/UF-011.svg) | Preuve S01-T02 | Preuve S01-T02 | Preuve S01-T02 | Génération privée et réponse manuelle de secours. Preuve historique conservée. |
| [UF-012](UF-012.svg) | PASS | PASS | PASS | TR-05. Validation, revalidation et envoi distincts. Refus si texte, statut ou droits ne concordent plus. |
| [UF-013](UF-013.svg) | PASS | PASS | PASS | TR-04. Confirmation, annulation, conflit et lecture seule. La sortie commune ne présume aucun succès. |
| [UF-014](UF-014.svg) | PASS | PASS | PASS | TR-06. Correction partielle par le responsable EN_COURS, préservation des autres champs et invalidation de l’analyse. |
| [UF-015](UF-015.svg) | PASS | PASS | PASS | TR-07. Règle d’admissibilité, échec sans écrasement et résultat valide limité aux champs manquants. |
| [UF-016](UF-016.svg) | PASS | PASS | PASS | ARB-16 à 18/21. Urgence SCR-007, critères par ET, filtre hors portée et détail autorisé. |
| [UF-017](UF-017.svg) | PASS | PASS | PASS | ARB-19/20. Les quatre compteurs du rôle, récupération sur erreur et zéro sur ensemble vide. |

En revue visuelle, le tracé de reprise traverse le cartouche « Oui » dans UF-006 et UF-016. Les branches et leurs pointes restent distinctes. Dans UF-003, un tracé frôle le bloc d’inscription. Les libellés restent lisibles. UF-013 et UF-016 ont été parsés, rendus puis relus une seconde fois après clarification de la sortie commune de clôture et mention explicite de l’urgence en SCR-007. Aucun texte tronqué ni chevauchement bloquant à l’échelle native.

## Empreintes

SHA-256 du catalogue complet avant intégration · `bec208e79e16ecee6aeabcb202c450b43c21bda3dff0fc3a5d49de8e7ede1ccb`

SHA-256 du catalogue complet après intégration · `088cca1d75a9d322abdeec73b1543f4bb9152e2b1b49ee94eac2fc34f19328f6`

Les empreintes de bloc portent sur le contenu exact à l’intérieur des clôtures Mermaid, avec la fin de ligne du dernier énoncé. Total des 17 parcours après intégration · **173 nœuds et 227 flèches**, contre 171 et 224. UF-009 ajoute deux nœuds et trois connexions nettes pour la confirmation et l’annulation de la libération. Le sitemap est hors de ce total.

| Bloc | Nœuds / flèches (après) | SHA-256 avant | SHA-256 après |
|---|---:|---|---|
| SITEMAP | 17 / 16 | `d0b9661b75eff6a4afe10b8d89f8ab71b8446c27a5a4f168286008fc79c666b0` | Identique |
| UF-001 | 12 / 15 | `0cea2a1d7c6312c2682e5e6122b3b5e669ac1f80dc4b3fd03083543dec3b602e` | `0ecf121cb7a66d6c6ac2330c769aefcac08d91650becb12cb677ffecb22142d0` |
| UF-002 | 7 / 9 | `03c86e71eec136a1d3fba3ec9dbd117ef9754ba47628044be1f12afd456f68e8` | `a88a5e8d64075c26c1b88d3adaf1100da32266fd349455bc960639b0d220e645` |
| UF-003 | 11 / 14 | `566fc32fa5cf3d18a5ea5820faf8bf9c455271aafa3b3cd0e0a7f177d9556925` | `4ac1d29b03c66568fceae681463aa746cd0f7921ac1ccbeaa4791b509f06115c` |
| UF-004 | 8 / 10 | `166c7c09e3275cc0d04266e8d353fa00017eee3e1aff13f2310037df86b97804` | Identique |
| UF-005 | 13 / 17 | `2ad4b1f4655f604238647804d20d4a72f28a1e71a89386335efba479616975c1` | `f8e75a1227cd4b0e881e3bf97f938ba6615d6e36cab3032badfd1ce8bdd57050` |
| UF-006 | 10 / 15 | `7fe1dc7d3ab687b09e3f08c5e44f712a4d4a948ea3ecd964034ecddebab5eb97` | `d6e4d22bf0d23dff39b3be442972c43f0a956858a3460b1b57cb8a635b41070f` |
| UF-007 | 11 / 15 | `1528b1511da9bee5c17c5f0b44379237f4c52842ab17548875b4a37263b99220` | `2ffa8b7de8e561e372124bdacbec98d5f7b4cce7e561cfa97d52d34089644ced` |
| UF-008 | 8 / 9 | `7352106c94bc9fe08822ea7adcb7c11d58c66d52f3f690c013a2e8902297d69d` | Identique |
| UF-009 | 10 / 11 | `6a60427a0c7533005615105f31dc24cf13edf9e1499ba608b7481db6f7f5274a` | `50ca9ecb3ef0b0833a0fc40f655f7cb24c35d80b5b90669e176b3c8e2589e8dd` |
| UF-010 | 8 / 11 | `f5f164501cb89badb7d9ada5625aec488d4a63eed0218b65a557ccff53273ed3` | `67c81d4966f520a466cde6022c47e5041fff7bb1f7f76685a474370c6d31b850` |
| UF-011 | 10 / 12 | `320f4f7b391e2c709dd81c741ae9c5f1111761eb4d4b8283c350f112e5ffe95b` | Identique |
| UF-012 | 15 / 22 | `43bfa6f4dca576561e61e3803a61b92539ba057e2a40790308fbb661fdf85776` | `2337aad6e236a8497837580834e0b73991805055ff1eef22b4cceb17bd140cc9` |
| UF-013 | 10 / 13 | `78158b65b1b88c1dbc434b4de02366a20b20926299817e196bc9a740596e6058` | `82f7e99bf920e485716fae0d8cde0fcc23fc14027ee268be9fcb1b696365b576` |
| UF-014 | 10 / 13 | `c3293ccc8c83f7b220eb90adcbe44b4abd6e67c0a479232083b7841736c8e42c` | `a234d29e44e235b31a8ebd9a5032475dd19714c3acd20b555f0e59bfb9456b4a` |
| UF-015 | 8 / 9 | `cbcf4bf85737d899ee8e114ad26a1c62a07bf80d92d966e7a3daf3f09099c2dc` | `6033b8cb0d893c9ddb8169495c1f6cd2e9f82a8b3904c64714ebfde0f64bfa89` |
| UF-016 | 13 / 20 | `96ac927224a2d71a8155362828eaeb0a1b3a0bfe59e3c448eb3ce3671413c511` | `60c353baef5cc5e4f36595e382bbfdf438a87ff132910b76e8a2c8640ceca646` |
| UF-017 | 9 / 12 | `339e4b14fef1f45e4138b0e83d4680912b15a9a787cd3b7edd524ec1cfd3983f` | `1cefc979e9096ce774610e40ff23095e21ffa5c86c4a2212693fa103be361e48` |

## Vérifications documentaires

Les 92 chemins nominaux et alternatifs de [USER_FLOWS §9](../../USER_FLOWS.md#9-parcours-alternatifs-et-erreurs--revue-sur-papier) ont été contrôlés contre les arêtes, y compris les variantes après une barre oblique. La revue des scénarios a rapproché la confirmation de libération (avec annulation), l’ordre des mutations, la préservation des corrections humaines, les droits de filtres et les compteurs des ARB et transitions approuvés. Les 47 simulations abstraites PASS consignées dans BUSINESS_RULES sont les résultats du spécialiste. Aucun test applicatif, SQL, de concurrence réelle ou Postman n’a été exécuté.

Vérifications locales · 87 lignes d’exigences identiques, 23 US, 129 identifiants de critères conservés et US-010-CA07 ajouté pour l’annulation, 27 critères CT conservés, 17 UF, 11 écrans, 14 routes, 19 RG, 22 ARB avec renvois réciproques, 14 invariants, 8 transitions, 120 cellules de permissions, 11 questions et leurs sprints, 6 associations et cardinalités. Les liens documentaires, le MCD, les sections de suivi générées et le maintien de DEC-008 comme proposition ont été contrôlés. Le handbook a été testé en fichier local dans Chrome en clair et sombre, avec recherche, filtres, copies, navigation, impression et affichage responsive de 320 à 1 440 px.

## Reproduction du contrôle

Windows, Node.js 22.12.0, Python 3.12.1, Mermaid CLI 11.12.0 (moteur Mermaid 11.17.2), Google Chrome local 158.0.8127.37 en mode headless. Les dépendances temporaires de S01-T02 ont été réutilisées. Les commandes suivantes ont été exécutées depuis la racine du dépôt avec les scripts de contrôle temporaires. Les SVG finaux sont liés dans le tableau.

```powershell
$dir = Join-Path $env:TEMP 'smartsupport-s01-t02-mermaid'
& (Join-Path $dir 'node_modules/.bin/mmdc.cmd') --version
python (Join-Path $dir 'extract-t03.py')
$env:PUPPETEER_EXECUTABLE_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node (Join-Path $dir 'check-t03.cjs')
node (Join-Path $dir 'recheck-t03.cjs')
python (Join-Path $env:TEMP 'smartsupport-s01-t03/verify.py')
node (Join-Path $env:TEMP 'smartsupport-s01-t03-qa.cjs')
git diff --check
```

Le contrôle Node appelle `mermaid.parse(source)`, puis `node node_modules/@mermaid-js/mermaid-cli/src/cli.js -i <source.mmd> -o <rendu.svg>` pour chaque diagramme modifié. Chrome ouvre les SVG locaux pour comparer leur contenu et produire les captures relues.
