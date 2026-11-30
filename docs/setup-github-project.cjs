"use strict";

const { spawnSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { setTimeout: pause } = require("node:timers/promises");

const owner = "AbdellahGo";
const repo = owner + "/SmartSupport";
const endpoint = "repos/" + repo;
const projectTitle = "SmartSupport — Project Management";
const projectNumber = 5;
const apiVersion = "2026-03-10";
const statusChoices = [
  ["TODO", "GRAY", "Tâche à faire"],
  ["IN PROGRESS", "BLUE", "Travail en cours"],
  ["IN REVIEW", "PURPLE", "Validation en attente"],
  ["BLOCKED", "RED", "Obstacle identifié"],
  ["DONE", "GREEN", "Tâche validée"],
];
const priorities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const priorityMap = { Haute: "HIGH", Normale: "MEDIUM", Basse: "LOW" };

const labelDefinitions = {
  "analysis": [
    "1d76db",
    "Analyse des besoins et cadrage"
  ],
  "user-flow": [
    "5319e7",
    "Parcours utilisateur et règles métier"
  ],
  "database": [
    "006b75",
    "Modèle de données et PostgreSQL"
  ],
  "sql": [
    "0e8a16",
    "SQL et requêtes"
  ],
  "api": [
    "0052cc",
    "Contrat et endpoints REST"
  ],
  "architecture": [
    "3e4b9e",
    "Architecture technique"
  ],
  "backend": [
    "1d76db",
    "Développement backend"
  ],
  "frontend": [
    "bfdadc",
    "Développement frontend"
  ],
  "authentication": [
    "a86b00",
    "Authentification et identité"
  ],
  "ai": [
    "7547b8",
    "Intégration et évaluation de l’IA"
  ],
  "ui-ux": [
    "c83c87",
    "Conception des interfaces"
  ],
  "security": [
    "b60205",
    "Contrôles de sécurité"
  ],
  "testing": [
    "fbca04",
    "Vérifications et tests"
  ],
  "deployment": [
    "137c73",
    "Mise en service"
  ],
  "blocked": [
    "b60205",
    "Travail bloqué par un obstacle identifié"
  ]
};

const milestoneTitles = [
  "Analyse des besoins",
  "User Stories et User Flows",
  "Database Design",
  "API Design et architecture",
  "Authentification et autorisations",
  "Backend métier",
  "AI Integration",
  "UI/UX Design",
  "Frontend Development",
  "Tests et cybersécurité",
  "Déploiement et documentation"
];

const sprintConstraints = [
  "Respecter les exigences officielles et indiquer les sources indisponibles.",
  "Conserver les deux rôles et identifier les propositions soumises à arbitrage.",
  "Conserver une seule entité UTILISATEUR et respecter les décisions de modélisation.",
  "Documenter une API REST Fastify et distinguer les choix confirmés des propositions.",
  "Appliquer les décisions d’authentification et exclure les secrets des sorties et du dépôt.",
  "Respecter le contrat REST et les droits décidés pour chaque ressource.",
  "Appeler le LLM depuis le backend et réserver l’envoi au technicien après validation.",
  "Couvrir CLIENT et TECHNICIAN sur les tailles d’écran retenues.",
  "Respecter les parcours validés et les interfaces des deux rôles.",
  "Utiliser des données de test et documenter uniquement les résultats observés.",
  "Respecter les choix d’hébergement et préserver les secrets."
];

const taskDetails = [
  [
    "S00-T01",
    "analysis",
    "",
    "Synthétiser les problèmes du support, les acteurs et les fonctions attendues à partir du brief.",
    "Synthèse de l’analyse initiale.",
    "Les besoins et le rôle de l’IA sont attribués au brief.",
    "Relire le brief et confronter les rôles et le périmètre à la synthèse. Le brief atteste la réalisation et la validation reste à consigner."
  ],
  [
    "S00-T02",
    "analysis,documentation",
    "S00-T01",
    "Comparer le cahier des charges avec les PDF dès qu’ils sont disponibles et consigner les écarts et questions.",
    "Cahier des charges consolidé.",
    "Chaque exigence obligatoire a une source et chaque écart a une décision ou une question ouverte.",
    "Contrôler la traçabilité en relisant les deux PDF et le brief."
  ],
  [
    "S00-T03",
    "analysis,documentation",
    "S00-T01",
    "Relever les décisions de rôles, stack et modélisation et isoler les points soumis à validation.",
    "Journal de cadrage actualisé.",
    "Les décisions attestées et les arbitrages ouverts sont identifiés, notamment Fastify.",
    "Comparer les mentions du journal à l’état du projet."
  ],
  [
    "S01-T01",
    "user-flow,analysis",
    "S00-T02,S00-T03",
    "Rédiger les user stories des deux rôles avec scénarios nominaux et cas d’échec.",
    "Catalogue de stories et critères.",
    "Chaque story relie un acteur, un but et des critères observables.",
    "Relire la couverture des exigences du cahier des charges."
  ],
  [
    "S01-T02",
    "user-flow,analysis",
    "S01-T01",
    "Parcourir connexion, création, consultation, tri IA, réponse et clôture puis confirmer les routes.",
    "Parcours et sitemap relus.",
    "Les parcours de chaque rôle et l’indisponibilité de l’IA sont couverts.",
    "Simuler chaque parcours et sa variante d’erreur."
  ],
  [
    "S01-T03",
    "user-flow,analysis",
    "S01-T01",
    "Arbitrer les transitions, la réouverture, la réponse après clôture, les comptes, les produits et l’attribution.",
    "Catalogue métier arbitré et journal des décisions.",
    "Les règles validées et les questions restantes sont explicitement tracées.",
    "Relire une matrice rôle, action et état avec les cas limites."
  ],
  [
    "S02-T01",
    "database",
    "S01-T02,S01-T03",
    "Finaliser le MCD Merise et transposer les associations en clés étrangères du MLD.",
    "MCD et MLD validables.",
    "Les six associations et deux références vers UTILISATEUR respectent les cardinalités et règles de rôle.",
    "Relire les cas sans attribution, catégorie ou priorité."
  ],
  [
    "S02-T02",
    "database,sql",
    "S02-T01",
    "Définir le MPD PostgreSQL puis rédiger le script de création et documenter les contraintes.",
    "MPD et script SQL de création.",
    "Les clés, types et champs facultatifs correspondent au MLD.",
    "Exécuter le script dans une base de travail vide et vérifier les objets créés."
  ],
  [
    "S02-T03",
    "database,sql,testing",
    "S02-T02",
    "Préparer les requêtes métier et les scénarios de vérification des contraintes.",
    "Requêtes et relevé de vérification.",
    "Les requêtes couvrent tickets, urgences, attribution et contrôle des références.",
    "Vérifier des jeux valides et des cas rejetés par les contraintes."
  ],
  [
    "S03-T01",
    "api,security",
    "S01-T02,S01-T03,S02-T01",
    "Définir pour chaque route ses entrées, réponses, erreurs, pagination et règles d’accès.",
    "Contrat REST relu.",
    "Les rôles et la propriété des tickets et messages figurent dans les contrats.",
    "Vérifier la matrice de permissions et les réponses de succès et d’erreur."
  ],
  [
    "S03-T02",
    "architecture,api",
    "S03-T01",
    "Préciser les responsabilités des couches, arbitrer les choix techniques et confirmer Fastify avec le professeur.",
    "Architecture et décisions techniques.",
    "Les choix et points ouverts sont tracés. Seul le backend accède au service IA.",
    "Relire les échanges entre couches et les dépendances externes."
  ],
  [
    "S03-T03",
    "api,testing",
    "S03-T01",
    "Préparer les groupes de requêtes Postman et les exemples de réponses documentées.",
    "Collection Postman sans secrets.",
    "Les opérations et exemples correspondent au contrat REST.",
    "Importer la collection et vérifier les variables et les exemples."
  ],
  [
    "S04-T01",
    "backend,authentication,security",
    "S02-T02,S03-T01,S03-T02",
    "Mettre en œuvre le hachage et la connexion conformément au contrat et aux décisions prises.",
    "Connexion backend et vérifications associées.",
    "Le mot de passe est haché et les erreurs de connexion suivent le contrat.",
    "Tester les identifiants valides et invalides sur des comptes de test."
  ],
  [
    "S04-T02",
    "backend,authentication,security",
    "S04-T01",
    "Appliquer la vérification JWT, le contrôle des deux rôles et la propriété des ressources.",
    "Contrôles d’accès partagés.",
    "Les routes protégées vérifient l’identité, le rôle et la propriété selon le contrat.",
    "Tester jeton absent ou expiré, mauvais rôle et accès hors périmètre."
  ],
  [
    "S04-T03",
    "authentication,security,testing",
    "S04-T02",
    "Construire une matrice d’accès par route, rôle et propriété et consigner les résultats.",
    "Matrice et résultats des tests d’accès.",
    "Les cas autorisés et interdits sont documentés et les écarts sont traçables.",
    "Vérifier au minimum deux clients distincts et un technicien de test."
  ],
  [
    "S05-T01",
    "backend,api",
    "S02-T02,S03-T01,S04-T02",
    "Implémenter création, liste, détail et filtrage d’urgence à partir des règles validées.",
    "API de création et consultation des tickets.",
    "Le client voit ses tickets et le technicien peut filtrer par urgence.",
    "Tester champs requis, accès par rôle et présence des tickets en attente de tri."
  ],
  [
    "S05-T02",
    "backend,api",
    "S01-T03,S05-T01",
    "Mettre en œuvre l’envoi de la réponse et la clôture selon les transitions validées.",
    "API de réponse et de clôture.",
    "La réponse visible est celle validée par un technicien et la clôture suit la règle métier.",
    "Tester l’envoi autorisé et les transitions permises ou refusées."
  ],
  [
    "S05-T03",
    "backend,enhancement",
    "S01-T03,S05-T01",
    "Identifier les options retenues dans les décisions et intégrer celles approuvées dans le périmètre.",
    "Options métier retenues et leurs vérifications.",
    "Chaque option implémentée est reliée à une décision de périmètre.",
    "Tester le parcours et les permissions de chaque option retenue."
  ],
  [
    "S06-T01",
    "backend,ai",
    "S03-T02,S05-T01",
    "Intégrer côté serveur l’évaluation de catégorie et de priorité puis valider les valeurs avant leur enregistrement.",
    "Tri assisté des tickets.",
    "Le backend valide les catégories et priorités retournées et conserve le ticket si le tri échoue.",
    "Simuler une réponse valide, une sortie invalide et une indisponibilité."
  ],
  [
    "S06-T02",
    "backend,ai",
    "S05-T02,S06-T01",
    "Exposer la génération de brouillon au technicien et préserver la relecture avant publication.",
    "Génération de brouillons côté backend.",
    "Une génération ne publie aucune réponse et le technicien valide le texte final.",
    "Vérifier la différence de visibilité avant et après l’envoi explicite."
  ],
  [
    "S06-T03",
    "ai,security,testing",
    "S06-T01,S06-T02",
    "Vérifier la gestion des pannes, délais, quotas et minimisation des données envoyées au LLM.",
    "Scénarios de dégradation et relevé des tests.",
    "Une erreur conserve le ticket et la rédaction manuelle reste possible.",
    "Simuler délai dépassé et quota atteint avec des données synthétiques."
  ],
  [
    "S07-T01",
    "ui-ux",
    "S01-T02",
    "Concevoir les maquettes client et technicien à partir des principaux parcours validés.",
    "Maquettes et états d’interface.",
    "Les écrans couvrent les actions principales et les états vide, chargement et erreur.",
    "Parcourir la maquette de bout en bout pour chaque rôle."
  ],
  [
    "S07-T02",
    "ui-ux,testing",
    "S07-T01",
    "Vérifier la lisibilité, les contrastes, les libellés et l’ordre de navigation au clavier.",
    "Revue des maquettes et corrections proposées.",
    "Les écarts d’accessibilité et de parcours sont identifiés et priorisés.",
    "Contrôler les états essentiels, la navigation clavier et les tailles d’écran."
  ],
  [
    "S08-T01",
    "frontend",
    "S05-T01,S07-T02",
    "Réaliser les écrans client React à partir des maquettes et contrats validés.",
    "Parcours client réactif.",
    "Le client peut créer, lister et consulter ses tickets et lire les réponses.",
    "Vérifier le parcours nominal et les erreurs de saisie et de consultation."
  ],
  [
    "S08-T02",
    "frontend",
    "S05-T02,S06-T02,S07-T02",
    "Réaliser les écrans technicien avec filtres, brouillon, validation, envoi et clôture.",
    "Parcours technicien réactif.",
    "Le technicien peut traiter un ticket et vérifier le texte avant l’envoi.",
    "Vérifier filtrage, brouillon, édition, envoi et clôture sur données de test."
  ],
  [
    "S08-T03",
    "frontend,api",
    "S08-T01,S08-T02",
    "Intégrer les requêtes et mutations TanStack Query et l’actualisation des données.",
    "Intégration réseau des deux parcours.",
    "Les états réseau et l’actualisation après mutation sont visibles et cohérents.",
    "Vérifier chargement, erreur, nouvelle tentative et actualisation des listes."
  ],
  [
    "S09-T01",
    "testing",
    "S04-T03,S06-T03,S08-T03",
    "Exécuter les parcours fonctionnels et consigner observations, preuves et écarts.",
    "Plan exécuté et compte rendu de tests.",
    "Les résultats correspondent aux cas effectivement exécutés et les écarts sont identifiés.",
    "Couvrir connexion, ticket, suivi, IA, réponse et clôture."
  ],
  [
    "S09-T02",
    "security,testing",
    "S04-T03,S06-T03,S08-T03",
    "Relire les contrôles d’accès, la validation, les requêtes paramétrées et le traitement des secrets selon le référentiel du projet.",
    "Compte rendu de revue de sécurité et suivi des écarts.",
    "Les contrôles revus et les vérifications exécutées sont traçables.",
    "Vérifier la séparation des rôles, le rejet de données hors schéma et l’absence de secrets dans les sorties."
  ],
  [
    "S09-T03",
    "ai,security,testing",
    "S06-T03,S09-T02",
    "Évaluer les protections renforcées en s’appuyant sur une revue des frontières de confiance et de la validation des sorties.",
    "Synthèse d’évaluation et propositions de protections.",
    "Le périmètre bonus, ses limites et le contrôle humain sont documentés.",
    "Vérifier sur des cas synthétiques que la sortie reste contrôlée et qu’aucun envoi automatique n’a lieu."
  ],
  [
    "S10-T01",
    "deployment,documentation",
    "S09-T01,S09-T02",
    "Préparer les étapes de déploiement sur l’hébergement retenu et inventorier les variables nécessaires.",
    "Guide de mise en service et checklist d’environnement.",
    "Une mise en service est reproductible et les secrets restent hors documentation et dépôt.",
    "Vérifier la procédure sur un environnement autorisé avec valeurs de test."
  ],
  [
    "S10-T02",
    "deployment,documentation",
    "S10-T01",
    "Finaliser le dossier pédagogique, les guides utilisateur et le parcours de démonstration.",
    "Dossier et scénario de démonstration.",
    "Les deux rôles et le rôle de l’IA sont couverts par le dossier et la démonstration.",
    "Relire liens et instructions et répéter les scénarios de démonstration."
  ]
];

function gh(args, payload) {
  const result = spawnSync("gh", args, {
    encoding: "utf8", input: payload === undefined ? undefined : JSON.stringify(payload),
    maxBuffer: 12 * 1024 * 1024, windowsHide: true, timeout: 45000,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error((result.stderr || "Erreur GitHub CLI").trim());
  }
  return result.stdout.trim() ? JSON.parse(result.stdout) : null;
}

function rest(path, { pages = false, body } = {}) {
  const args = ["api", path, "-H", "X-GitHub-Api-Version: " + apiVersion];
  if (pages) args.push("--paginate", "--slurp");
  if (body !== undefined) args.push("-X", "POST", "--input", "-");
  const result = gh(args, body);
  return pages ? result.flat() : result;
}

function graphql(query, variables = {}) {
  const response = gh(["api", "graphql", "--input", "-"], { query, variables });
  if (response.errors?.length) throw new Error(response.errors.map(error => error.message).join(" / "));
  return response.data;
}

function byUnique(items, predicate, label) {
  const matches = items.filter(predicate);
  if (matches.length > 1) throw new Error("Plusieurs éléments correspondent à " + label);
  return matches[0];
}

function readBacklog() {
  const markdown = readFileSync(join(__dirname, "BACKLOG.md"), "utf8");
  const sections = new Map(markdown.split(/(?=^## S\d{2} — )/m).slice(1).map(section => [
    section.match(/^## (S\d{2})/)[1],
    Object.fromEntries([...section.matchAll(/^- \*\*(.*?)\*\* — (.+)$/gm)].map(match => match.slice(1, 3))),
  ]));
  const rows = new Map();
  for (const [, id, title, priority, note] of markdown.matchAll(/^\| (S\d{2}-T\d{2}) \| ([^|]+) \| ([^|]+) \| [^|]+ \| ([^|]+) \|/gm)) {
    if (rows.has(id)) throw new Error("Identifiant en double dans le backlog " + id);
    rows.set(id, { title: title.trim(), priority: priorityMap[priority.trim()] || priority.trim(), note: note.trim() });
  }
  const tasks = taskDetails.map(([id, labels, blockers, instructions, deliverable, acceptance, tests]) => {
    const sprint = id.slice(0, 3);
    const row = rows.get(id);
    if (!row || !priorities.includes(row.priority)) throw new Error("Tâche ou priorité manquante " + id);
    return { id, sprint, ...row, labels: labels.split(","), blockers: blockers ? blockers.split(",") : [],
      instructions, deliverable, acceptance, tests, meta: sections.get(sprint) };
  });
  if (tasks.length !== rows.size || sections.size !== milestoneTitles.length) throw new Error("Périmètre différent du backlog validé.");
  const positions = new Map(tasks.map((task, index) => [task.id, index]));
  for (const [index, task] of tasks.entries()) {
    if (!task.meta || task.blockers.some(id => !positions.has(id) || positions.get(id) >= index)) {
      throw new Error("Dépendance ou sprint invalide " + task.id);
    }
  }
  return tasks;
}

function issueBody(task) {
  const sprintIndex = Number(task.sprint.slice(1));
  return [
    "<!-- smartsupport-task: " + task.id + " -->",
    "## Contexte", task.meta.Objectif + (task.note === "—" ? "" : " " + task.note),
    "## Objectif", task.title + ".",
    "## Prérequis", task.meta.Prérequis,
    "## Instructions", task.instructions,
    "## Contraintes", sprintConstraints[sprintIndex] + " Présenter le travail réalisé et les vérifications pour revue.",
    "## Livrable attendu", task.deliverable,
    "## Critères d’acceptation", "- [ ] " + task.acceptance + "\n- [ ] Le livrable et les vérifications sont disponibles pour revue.",
    "## Tests nécessaires", task.tests,
    "## Dépendances", task.blockers.length ? task.blockers.map(id => "- " + id).join("\n") : "Aucune.",
    "## Suivi", "- Identifiant : " + task.id + "\n- Priorité initiale : " + task.priority +
      "\n- Milestone : " + task.sprint + " — " + milestoneTitles[sprintIndex] +
      "\n- Labels : " + task.labels.join(", ") +
      "\n- Statuts et priorités courants : " + "https://github.com/users/" + owner + "/projects/" + projectNumber,
  ].join("\n\n") + "\n";
}

function readProject({ requireWrite = false } = {}) {
  let cursor = null;
  let project;
  const items = [];
  do {
    project = graphql(
      "query($owner:String!, $n:Int!, $cursor:String) { user(login:$owner) { projectV2(number:$n) {" +
      " id number title url public closed viewerCanUpdate" +
      " repositories(first:100) { nodes { nameWithOwner } pageInfo { hasNextPage } }" +
      " fields(first:100) { nodes { ... on ProjectV2FieldCommon { id name dataType }" +
      " ... on ProjectV2SingleSelectField { options { id name description color } } } pageInfo { hasNextPage } }" +
      " views(first:100) { nodes { id number name layout } pageInfo { hasNextPage } }" +
      " items(first:100, after:$cursor) { nodes { id isArchived content { ... on Issue { id number title state url milestone { number title } repository { nameWithOwner } } }" +
      ' status:fieldValueByName(name:"Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }' +
      ' priority:fieldValueByName(name:"Priority") { ... on ProjectV2ItemFieldSingleSelectValue { name } }' +
      " } pageInfo { endCursor hasNextPage } } } } }", { owner, n: projectNumber, cursor },
    ).user?.projectV2;
    if (!project || project.title !== projectTitle || project.public || project.closed || (requireWrite && !project.viewerCanUpdate)) {
      throw new Error("Projet absent, fermé, public ou inaccessible avec les droits requis.");
    }
    if ([project.fields, project.repositories, project.views].some(list => list.pageInfo.hasNextPage)) {
      throw new Error("Inventaire des champs, vues ou dépôts incomplet.");
    }
    items.push(...project.items.nodes);
    cursor = project.items.pageInfo.hasNextPage ? project.items.pageInfo.endCursor : null;
  } while (cursor);
  return { ...project, items };
}

function fieldsFor(project) {
  return Object.fromEntries(project.fields.nodes.map(field => [field.name, field]));
}

function configureFields(project, stats) {
  const { Status: status, Priority: priority, Milestone: milestone } = fieldsFor(project);
  if (!status?.options || !milestone || (priority && !priority.options)) {
    throw new Error("Champs Status, Priority ou Milestone incompatibles.");
  }
  const expectedNames = statusChoices.map(option => option[0]);
  if (expectedNames.some(name => !status.options.some(option => option.name === name))) {
    const options = statusChoices.map(([name, color, description]) => {
      const existing = status.options.find(option => option.name.toUpperCase() === name);
      return { name, color, description, ...(existing ? { id: existing.id } : {}) };
    });
    const extras = status.options.filter(option => !expectedNames.includes(option.name.toUpperCase()));
    graphql("mutation($input:UpdateProjectV2FieldInput!) { updateProjectV2Field(input:$input) { clientMutationId } }", {
      input: { fieldId: status.id, singleSelectOptions: [...options, ...extras] },
    });
    stats.statusConfigured = true;
  }
  if (!priority) {
    gh(["project", "field-create", String(projectNumber), "--owner", owner, "--name", "Priority", "--data-type",
      "SINGLE_SELECT", "--single-select-options", priorities.join(","), "--format", "json"]);
    stats.priorityCreated = true;
  } else if (priorities.some(name => !priority.options.some(option => option.name === name))) {
    throw new Error("Le champ Priority existe avec des options différentes. Examiner ses valeurs avant toute modification.");
  }
}

function mutateBatch(operation, inputType, inputs) {
  const names = inputs.map((_, index) => "v" + index);
  const args = names.map(name => "$" + name + ":" + inputType + "!").join(",");
  const calls = names.map(name => name + ":" + operation + "(input:$" + name + "){clientMutationId}").join(" ");
  return graphql("mutation(" + args + "){" + calls + "}", Object.fromEntries(names.map((name, index) => [name, inputs[index]])));
}

async function pacedBatches(operation, type, inputs) {
  for (let i = 0; i < inputs.length; i += 8) {
    await pause(1200);
    mutateBatch(operation, type, inputs.slice(i, i + 8));
  }
}

function sameTask(issue, id) {
  return issue.title.startsWith(id + " — ") || (issue.body || "").includes("<!-- smartsupport-task: " + id + " -->");
}

function configureViews(project, stats) {
  const views = project.views.nodes;
  const table = byUnique(views, view => view.name === "Table", "vue Table");
  if (table && table.layout !== "TABLE_LAYOUT") throw new Error("La vue Table a une disposition différente.");
  const columns = fieldsFor(project);
  const names = ["Title", "Status", "Priority", "Milestone", "Labels"];
  if (!table) {
    const original = byUnique(views, view => view.name === "View 1" && view.layout === "TABLE_LAYOUT", "vue Table initiale");
    if (!original) throw new Error("Vue Table initiale introuvable.");
    graphql("mutation($input:UpdateProjectV2ViewInput!) { updateProjectV2View(input:$input) { clientMutationId } }", {
      input: { viewId: original.id, name: "Table", configuration: { visibleFieldIds: names.map(name => columns[name].id) } },
    });
    stats.viewsReused.push("Table");
  }

  const pending = [["Kanban", "board", "BOARD_LAYOUT"], ["Roadmap", "roadmap", "ROADMAP_LAYOUT"]].filter(([name, , type]) => {
    const existing = byUnique(views, view => view.name === name, "vue " + name);
    if (existing && existing.layout !== type) throw new Error("Disposition en conflit pour " + name);
    return !existing;
  });
  if (!pending.length) return;

  const user = rest("user");
  let numericFields = [];
  if (pending.some(([name]) => name === "Kanban")) {
    try {
      numericFields = rest("users/" + owner + "/projectsV2/" + projectNumber + "/fields?per_page=100", { pages: true });
    } catch (error) {
      console.warn("Lecture REST des champs des vues indisponible : " + error.message);
    }
  }
  for (const [name, layout, type] of pending) {
    const board = layout === "board";
    const status = numericFields.find(field => field.name === "Status");
    const show = names.map(name => numericFields.find(field => field.name === name)?.id).filter(Number.isInteger);
    try {
      rest("users/" + user.id + "/projectsV2/" + projectNumber + "/views", {
        body: { name, layout, ...(board && show.length ? { visible_fields: show } : {}),
          ...(board && status ? { vertical_group_by: [status.id] } : {}) },
      });
    } catch (error) {
      if (!/HTTP (403|404|422)/.test(error.message)) throw error;
      console.warn("Création REST de " + name + " indisponible : " + error.message);
      const current = readProject({ requireWrite: true });
      if (!current.views.nodes.some(view => view.name === name)) {
        graphql("mutation($input:CreateProjectV2ViewInput!) { createProjectV2View(input:$input) { clientMutationId } }", {
          input: { projectId: project.id, name, layout: type,
            ...(board ? { configuration: { visibleFieldIds: names.map(name => columns[name].id) } } : {}) },
        });
      }
    }
    stats.viewsCreated.push(name);
  }
}

async function setup() {
  const tasks = readBacklog();
  if (process.argv.includes("--check-backlog")) {
    console.log(JSON.stringify({ tasks: tasks.length, dependencies: tasks.reduce((sum, task) => sum + task.blockers.length, 0) }));
    return;
  }
  const repoInfo = rest(endpoint);
  if (repoInfo.visibility !== "private" || !repoInfo.permissions?.admin || !repoInfo.has_issues || !repoInfo.has_projects) {
    throw new Error("Le dépôt doit être privé, administrable et disposer d’Issues et Projects.");
  }
  let project = readProject({ requireWrite: true });
  const stats = { labels: [], milestones: [], issues: [], itemsAdded: 0, valuesAdded: 0, dependenciesAdded: 0,
    viewsCreated: [], viewsReused: [] };
  const existingLabels = rest(endpoint + "/labels?per_page=100", { pages: true });
  const existingMilestones = rest(endpoint + "/milestones?state=all&per_page=100", { pages: true });
  const existingIssues = rest(endpoint + "/issues?state=all&per_page=100", { pages: true }).filter(issue => !issue.pull_request);
  const issueMap = new Map(tasks.map(task => [task.id, byUnique(existingIssues, issue => sameTask(issue, task.id), task.id)]));
  if (!project.repositories.nodes.some(repository => repository.nameWithOwner === repo)) {
    gh(["project", "link", String(projectNumber), "--owner", owner, "--repo", repo]);
  }
  configureFields(project, stats);

  for (const [name, [color, description]] of Object.entries(labelDefinitions)) {
    if (existingLabels.some(label => label.name.toLowerCase() === name)) continue;
    await pause(850);
    rest(endpoint + "/labels", { body: { name, color, description } });
    stats.labels.push(name);
  }
  const milestones = new Map();
  for (const [index, name] of milestoneTitles.entries()) {
    const sprint = "S" + String(index).padStart(2, "0");
    const title = sprint + " — " + name;
    let entry = byUnique(existingMilestones, milestone => milestone.title.startsWith(sprint + " "), sprint);
    if (entry && (entry.title !== title || entry.state !== "open")) throw new Error("Milestone en conflit " + sprint);
    if (!entry) {
      await pause(850);
      const { Objectif: description } = tasks.find(task => task.sprint === sprint).meta;
      entry = rest(endpoint + "/milestones", { body: { title, description } });
      stats.milestones.push({ number: entry.number, url: entry.html_url });
    }
    milestones.set(sprint, entry);
  }
  console.log("Labels et milestones vérifiés", JSON.stringify(stats));

  for (const task of tasks) {
    const milestone = milestones.get(task.sprint).number;
    const existing = issueMap.get(task.id);
    if (existing) {
      if (existing.milestone?.number !== milestone) throw new Error("Milestone différent pour " + task.id);
      continue;
    }
    await pause(850);
    const issue = rest(endpoint + "/issues", {
      body: { title: task.id + " — " + task.title, body: issueBody(task), milestone, labels: task.labels },
    });
    if (issue.state !== "open") throw new Error("État inattendu pour " + task.id);
    issueMap.set(task.id, issue);
    stats.issues.push({ id: task.id, number: issue.number, url: issue.html_url });
  }
  console.log("Issues vérifiées", JSON.stringify(stats.issues));

  project = readProject();
  const existingItemIds = new Set(project.items.map(item => item.content?.id));
  const additions = [...issueMap.values()].filter(issue => !existingItemIds.has(issue.node_id));
  await pacedBatches("addProjectV2ItemById", "AddProjectV2ItemByIdInput",
    additions.map(issue => ({ projectId: project.id, contentId: issue.node_id })));
  stats.itemsAdded = additions.length;

  project = readProject();
  for (let retry = 0; retry < 4 && [...issueMap.values()].some(issue =>
    !project.items.some(item => item.content?.id === issue.node_id)); retry++) {
    await pause(1500);
    project = readProject();
  }
  const fields = fieldsFor(project);
  const updates = [];
  for (const task of tasks) {
    const issue = issueMap.get(task.id);
    const item = byUnique(project.items, item => item.content?.id === issue.node_id, task.id + " dans le projet");
    if (!item || item.isArchived) throw new Error("Issue absente ou archivée dans le projet " + task.id);
    const wantedStatus = task.id === "S00-T01" ? "IN REVIEW" : "TODO";
    // Remplit les champs d’amorçage en conservant les valeurs déjà renseignées.
    const unfinishedInitialization = !item.priority && item.status?.name === "TODO" && wantedStatus === "IN REVIEW";
    if (!item.status || unfinishedInitialization) {
      if (issue.state === "open") updates.push([item, "Status", wantedStatus]);
    }
    if (!item.priority) updates.push([item, "Priority", task.priority]);
  }
  await pacedBatches("updateProjectV2ItemFieldValue", "UpdateProjectV2ItemFieldValueInput", updates.map(([item, name, option]) => {
    const field = fields[name];
    const selected = field.options.find(value => value.name === option);
    if (!selected) throw new Error("Option du projet indisponible " + option);
    return { projectId: project.id, itemId: item.id, fieldId: field.id, value: { singleSelectOptionId: selected.id } };
  }));
  stats.valuesAdded = updates.length;
  console.log("Champs des issues initialisés", stats.itemsAdded, stats.valuesAdded);

  configureViews(readProject({ requireWrite: true }), stats);
  console.log("Vues configurées", JSON.stringify({ created: stats.viewsCreated, reused: stats.viewsReused }));

  let verifiedDependencies = 0;
  for (const task of tasks.filter(task => task.blockers.length)) {
    const issue = issueMap.get(task.id);
    const path = endpoint + "/issues/" + issue.number + "/dependencies/blocked_by";
    const blockers = rest(path + "?per_page=100", { pages: true });
    for (const id of task.blockers) {
      const blocker = issueMap.get(id);
      if (blockers.some(entry => entry.id === blocker.id)) {
        verifiedDependencies++;
        continue;
      }
      await pause(850);
      rest(path, { body: { issue_id: blocker.id } });
      stats.dependenciesAdded++;
      verifiedDependencies++;
    }
  }
  console.log(JSON.stringify({ ...stats, verifiedDependencies }));
}

if (require.main === module) {
  setup().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { owner, repo, endpoint, projectNumber, graphql, rest, readProject };
