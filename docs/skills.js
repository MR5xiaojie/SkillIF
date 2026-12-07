"use strict";

const catalog = document.querySelector("#catalog-main");
const search = catalog.querySelector("#skill-search");
const domain = catalog.querySelector("#skill-domain");
const list = catalog.querySelector("#skill-list");
const status = catalog.querySelector("#catalog-status");
const reset = catalog.querySelector("#catalog-reset");
const more = catalog.querySelector("#catalog-more");
const empty = catalog.querySelector("#catalog-empty");
const filesBase = "https://github.com/MR5xiaojie/skillexperiment/blob/main/complex-skills/";
const pageSize = 12;
let skills = [];
let filtered = [];
let visible = 0;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function fileLink(skill, filename, text) {
  const link = element("a", "", text);
  link.href = new URL(skill.id + "/" + filename, filesBase).href;
  if (text !== skill.title) link.setAttribute("aria-label", text + " for " + skill.title);
  return link;
}

function skillRow(skill) {
  const row = element("li", "skill-row");
  const summary = element("div", "skill-summary");
  const heading = element("h2", "skill-name");
  heading.append(fileLink(skill, "SKILL.md", skill.title));
  summary.append(heading, element("p", "skill-description", skill.description));

  const meta = element("div", "skill-meta");
  meta.append(element("span", "skill-id", "ID " + skill.id.split("-")[0]), element("span", "", skill.domain));

  const links = element("div", "skill-links");
  links.append(fileLink(skill, "SKILL.md", "Instructions"), fileLink(skill, "SCORING.yaml", "Rubric"), fileLink(skill, "check.py", "Checker"));
  row.append(summary, meta, links);
  return row;
}

function showNextPage(focusNewRow) {
  const next = filtered.slice(visible, visible + pageSize).map(skillRow);
  list.append(...next);
  visible += next.length;
  status.textContent = filtered.length
    ? "Showing " + visible + " of " + filtered.length + (filtered.length === 1 ? " skill" : " skills")
    : "No matching skills";
  more.hidden = visible >= filtered.length;
  if (focusNewRow && next.length) next[0].querySelector("a").focus();
}

function setFilterUrl() {
  const url = new URL(location.href);
  for (const [key, value] of [["q", search.value.trim()], ["domain", domain.value]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, "", url);
}

function filterSkills(updateUrl = true) {
  const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  filtered = skills.filter(skill => {
    if (domain.value && skill.domain !== domain.value) return false;
    const text = [skill.id, skill.title, skill.description, skill.domain].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
  visible = 0;
  list.replaceChildren();
  empty.hidden = filtered.length > 0;
  reset.hidden = !search.value && !domain.value;
  showNextPage(false);
  if (updateUrl) setFilterUrl();
}

async function loadCatalog() {
  try {
    const response = await fetch("./data/skills.json");
    if (!response.ok) throw Error("Catalog unavailable");
    skills = await response.json();
    const counts = new Map();
    for (const skill of skills) counts.set(skill.domain, (counts.get(skill.domain) || 0) + 1);
    domain.options[0].textContent = "All domains (" + skills.length + ")";
    for (const name of [...counts.keys()].sort()) domain.add(new Option(name + " (" + counts.get(name) + ")", name));
    const params = new URLSearchParams(location.search);
    search.value = params.get("q") || "";
    if (counts.has(params.get("domain"))) domain.value = params.get("domain");
    filterSkills(false);
  } catch {
    status.textContent = "The skill catalog could not be loaded. ";
    const link = element("a", "", "Browse the packages on GitHub");
    link.href = "https://github.com/MR5xiaojie/skillexperiment/tree/main/complex-skills";
    status.append(link);
    search.disabled = true;
    domain.disabled = true;
  }
}

catalog.querySelector("form").addEventListener("submit", event => event.preventDefault());
search.addEventListener("input", () => filterSkills());
domain.addEventListener("change", () => filterSkills());
more.addEventListener("click", () => showNextPage(true));
reset.addEventListener("click", () => {
  search.value = "";
  domain.value = "";
  filterSkills();
  search.focus();
});
loadCatalog();
