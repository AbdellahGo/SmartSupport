"use strict";

const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { endpoint, repo, readProject, rest } = require("./setup-github-project.cjs");

const badges = { TODO: "neutral", "IN PROGRESS": "info", "IN REVIEW": "proposal", BLOCKED: "warn", DONE: "ok" };
const priorities = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const slug = /^S(?:0\d|10)-T\d{2}$/;

function replaceOnce(source, expression, replacement, context) {
  let hits = 0;
  const result = source.replace(expression, (...match) => {
    hits++;
    return typeof replacement === "function" ? replacement(...match) : replacement;
  });
  if (hits !== 1) throw new Error("Section locale manquante ou dupliquée : " + context);
  return result;
}

function badge(status) {
  return '<span class="badge badge-' + badges[status] + '">' + status + "</span>";
}

function progress(done, total, prefix = "") {
  return '<progress value="' + done + '" max="' + total + '" aria-label="' + prefix +
    done + ' tâche(s) terminée(s) sur ' + total + '">' + done + " sur " + total + "</progress>";
}

function sprintStatus(tasks) {
  if (tasks.every(task => task.status === "DONE")) return "DONE";
  if (tasks.every(task => task.status === "TODO")) return "TODO";
  if (tasks.every(task => ["DONE", "BLOCKED"].includes(task.status))) return "BLOCKED";
  return "IN PROGRESS";
}

function wikiLink(url, expected) {
  if (url !== expected) throw new Error("URL GitHub inattendue : " + url);
  return url;
}

function refresh() {
  const originals = new Map();
  const load = name => {
    const text = readFileSync(join(__dirname, name), "utf8");
    originals.set(name, text);
    return text.replace(/\r\n/g, "\n");
  };
  const markdown = load("BACKLOG.md");
  const html = load("index.html");
  const state = load("PROJECT_STATE.md");
  const localTasks = [...markdown.matchAll(/^\| (S\d{2}-T\d{2}) \|/gm)].map(match => match[1]);
  if (!localTasks.length || new Set(localTasks).size !== localTasks.length || localTasks.some(id => !slug.test(id))) {
    throw new Error("Les identifiants de tâche du backlog sont absents, invalides ou en double.");
  }
  const project = readProject();
  if (!project.repositories.nodes.some(repository => repository.nameWithOwner === repo) || rest(endpoint).visibility !== "private") {
    throw new Error("Confirmer que le projet est lié au dépôt privé SmartSupport.");
  }

  const remoteMilestones = rest(endpoint + "/milestones?state=all&per_page=100", { pages: true });
  const tasks = localTasks.map(id => {
    const matches = project.items.filter(item => item.content?.repository?.nameWithOwner === repo && item.content.title.startsWith(id + " — "));
    if (matches.length !== 1) throw new Error("Issue manquante ou en double dans le projet : " + id);
    const [item] = matches;
    const issue = item.content;
    const sprint = id.slice(0, 3);
    const status = item.status?.name;
    const priority = item.priority?.name;
    if (!Object.hasOwn(badges, status) || !priorities.includes(priority)) {
      throw new Error("Status ou Priority absent ou inconnu pour " + id);
    }
    const milestone = remoteMilestones.find(entry => entry.number === issue.milestone?.number && entry.title.startsWith(sprint + " — "));
    if (!milestone) throw new Error("Milestone absent ou incohérent pour " + id);
    return { id, sprint, status, priority, number: issue.number, state: issue.state, milestone,
      url: wikiLink(issue.url, "https://github.com/" + repo + "/issues/" + issue.number) };
  });

  let nextMarkdown = markdown;
  let nextHtml = html;
  for (const { id, sprint, status, priority, number, url } of tasks) {
    nextMarkdown = replaceOnce(nextMarkdown, new RegExp(
      "^\\| " + id + " \\| ([^|]+) \\| [^|]+ \\| [^|]+ \\| ([^|]+) \\| [^|]+ \\|$", "gm"
    ), (_, title, note) => "| " + id + " | " + title + " | " + priority + " | " + status +
      " | " + note + " | [#" + number + "](" + url + ") |", id);

    const pattern = new RegExp('<tr data-sprint="' + sprint + '" data-priority="[^"]+" data-status="[^"]+" data-issue-url="[^"]*">' +
      '(<th scope="row"><button[^>]+data-copy="' + id + '"[^>]*>[^<]+</button></th><td>[^<]+</td>)' +
      '<td>[^<]+</td><td><span class="badge badge-[^"]+">[^<]+</span></td>(<td>[^<]+</td>)' +
      '<td class="issue-link">.*?</td></tr>', "g");
    nextHtml = replaceOnce(nextHtml, pattern, (_, heading, note) =>
      '<tr data-sprint="' + sprint + '" data-priority="' + priority + '" data-status="' + status +
      '" data-issue-url="' + url + '">' + heading + "<td>" + priority + "</td><td>" + badge(status) +
      '</td>' + note + '<td class="issue-link"><a href="' + url + '">#' + number + '</a></td></tr>', id);
  }

  const sprints = [...new Set(tasks.map(task => task.sprint))].map(sprint => {
    const group = tasks.filter(task => task.sprint === sprint);
    const [milestone] = group.map(task => task.milestone);
    if (group.some(task => task.milestone.number !== milestone.number)) {
      throw new Error("Plusieurs milestones correspondent au sprint " + sprint);
    }
    return { sprint, status: sprintStatus(group), title: milestone.title, number: milestone.number,
      url: wikiLink(milestone.html_url, "https://github.com/" + repo + "/milestone/" + milestone.number),
      done: group.filter(task => task.status === "DONE").length, total: group.length };
  });

  for (const sprint of sprints) {
    const { sprint: code, status, number, url, done, total } = sprint;
    const block = new RegExp("(^## " + code + " — [^\\n]+\\n\\n- \\*\\*Statut\\*\\* — )[^\\n]+" +
      "(?:\\n- \\*\\*Milestone GitHub\\*\\* — [^\\n]+)?", "gm");
    nextMarkdown = replaceOnce(nextMarkdown, block, (_, heading) => heading + status +
      "\n- **Milestone GitHub** — [#" + number + "](" + url + ")", code);

    const section = new RegExp('(<li id="sprint-' + code + '">)([\\s\\S]*?)(</li>)', "g");
    nextHtml = replaceOnce(nextHtml, section, (_, start, contents, end) => {
      let body = replaceOnce(contents, /<span class="badge badge-[^"]+">[^<]+<\/span>/g, badge(status), code + " statut");
      body = replaceOnce(body, /<div class="sprint-progress">.*?<\/div>/g,
        '<div class="sprint-progress">' + progress(done, total, code + " · ") + "<span>" + done + " / " + total + "</span></div>", code + " progression");
      const oldLink = /    <a class="milestone-link"[^>]*>[^<]+<\/a>\n/g;
      body = body.replace(oldLink, "");
      body = replaceOnce(body, /^    <a class="backlog-link"/gm,
        '    <a class="milestone-link" href="' + url + '">Milestone #' + number + "</a>\n" +
        '    <a class="backlog-link"', code + " lien");
      return start + body + end;
    }, code);
  }

  const completed = tasks.filter(task => task.status === "DONE").length;
  const active = sprints.find(sprint => sprint.status === "IN PROGRESS") ||
    sprints.find(sprint => sprint.status !== "DONE") || sprints.at(-1);
  nextHtml = replaceOnce(nextHtml, /(<article class="card" id="github-sprint">).*?(<\/article>)/g,
    (_, start, end) => start + '<p class="card-label">Sprint de suivi</p><h2>' + active.sprint +
      '</h2>' + badge(active.status) + end, "carte sprint");
  nextHtml = replaceOnce(nextHtml, /(<article class="card" id="github-progress">).*?(<\/article>)/g,
    (_, start, end) => start + '<p class="card-label">Tâches terminées</p><h2>' + completed + " / " +
      tasks.length + "</h2>" + progress(completed, tasks.length) + end, "carte progression");

  const statusCounts = Object.fromEntries(Object.keys(badges).map(status => [status, tasks.filter(task => task.status === status).length]));
  const summary = "Relevé GitHub · **" + tasks.length + " issues**, **" + sprints.length + " milestones**, **" +
    completed + " tâches terminées**. " + Object.entries(statusCounts).map(([status, count]) => count + " " + status).join(", ") + ".\n\n" +
    "Sprint de suivi · [" + active.sprint + "](" + active.url + "), \`" + active.status + "\`.";
  const nextState = replaceOnce(state, /(<!-- github-summary:start -->)[\s\S]*?(<!-- github-summary:end -->)/g,
    (_, start, end) => start + "\n\n" + summary + "\n\n" + end, "état du projet");

  const files = [["BACKLOG.md", nextMarkdown], ["index.html", nextHtml], ["PROJECT_STATE.md", nextState]];
  const changes = files.map(([name, next]) => [
    name, originals.get(name).includes("\r\n") ? next.replace(/\n/g, "\r\n") : next,
  ]).filter(([name, next]) => originals.get(name) !== next);
  for (const [name, next] of changes) writeFileSync(join(__dirname, name), next, "utf8");
  console.log(JSON.stringify({ project: project.url, private: !project.public, linked: true, tasks: tasks.length,
    open: tasks.filter(task => task.state === "OPEN").length, statusCounts, views: project.views.nodes,
    priorities: Object.fromEntries(priorities.map(priority => [priority, tasks.filter(task => task.priority === priority).length])),
    milestones: sprints.map(({ sprint, number, url }) => ({ sprint, number, url })),
    filesUpdated: changes.map(([name]) => name) }));
}

try {
  refresh();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
