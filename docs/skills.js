"use strict";

(() => {
  const catalog = document.getElementById("skills");
  if (!catalog) return;

  const search = catalog.querySelector("#skill-search");
  const domain = catalog.querySelector("#skill-domain");
  const list = catalog.querySelector("#skill-list");
  const status = catalog.querySelector("#catalog-status");
  const reset = catalog.querySelector("#catalog-reset");
  const more = catalog.querySelector("#catalog-more");
  const empty = catalog.querySelector("#catalog-empty");
  const documents = {
    instructions: {file: "SKILL.md", label: "Instructions"},
    rubric: {file: "SCORING.yaml", label: "Scoring rubric"},
    checker: {file: "check.py", label: "Checker"}
  };
  const pageSize = 6;
  let skills = [];
  let filtered = [];
  let visible = 0;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function makeFileViewer(skill) {
    const panel = element("div", "package-viewer");
    const controls = element("div", "package-files");
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Files for " + skill.title);
    const source = element("a", "package-source", "GitHub source");
    const note = element("p", "package-status");
    note.setAttribute("role", "status");
    const preview = element("pre", "package-text");
    preview.id = "file-" + skill.id;
    preview.tabIndex = 0;
    preview.setAttribute("role", "region");
    let selected;

    async function show(type, highlight) {
      selected = type;
      const { file, label } = documents[type];
      const path = "complex-skills/" + skill.id + "/" + file;
      source.href = "https://github.com/MR5xiaojie/skillexperiment/blob/main/" + path;
      source.setAttribute("aria-label", "GitHub source for " + skill.title + ", " + file);
      for (const button of controls.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", String(button.dataset.file === type));
      }
      preview.setAttribute("aria-label", skill.title + " " + label);
      preview.hidden = true;
      note.textContent = "Loading " + file + "…";
      try {
        const response = await fetch("./" + path);
        if (!response.ok) throw new Error("Unavailable file");
        const content = await response.text();
        if (selected !== type) return;
        const match = highlight && /^.*\bC29\b.*$/m.exec(content);
        if (match) {
          const mark = element("mark", "", match[0]);
          preview.replaceChildren(content.slice(0, match.index), mark, content.slice(match.index + match[0].length));
          preview.hidden = false;
          preview.scrollTop = mark.getBoundingClientRect().top - preview.getBoundingClientRect().top + preview.scrollTop - 20;
        } else {
          preview.textContent = content;
          preview.hidden = false;
          preview.scrollTop = 0;
        }
        note.textContent = file;
      } catch {
        if (selected !== type) return;
        note.textContent = file + " could not be loaded. Select the file to retry or open its GitHub source.";
      }
    }

    for (const [type, {label}] of Object.entries(documents)) {
      const button = element("button", "", label);
      button.type = "button";
      button.dataset.file = type;
      button.setAttribute("aria-controls", preview.id);
      button.addEventListener("click", () => show(type));
      button.addEventListener("show-criterion", () => show(type, true));
      controls.append(button);
    }
    controls.append(source);
    panel.append(controls, note, preview);
    return panel;
  }

  function skillRow(skill) {
    const row = element("li", "skill-row");
    row.id = "package-" + skill.id;
    const disclosure = element("details", "skill-package");
    disclosure.name = "skill-packages";
    const summary = element("summary", "skill-summary");
    const title = element("span", "skill-title-block");
    title.append(element("strong", "skill-name", skill.title), element("span", "skill-description", skill.description));
    const meta = element("span", "skill-meta");
    meta.append(element("span", "skill-id", "ID " + skill.id.split("-")[0]), element("span", "", skill.domain));
    summary.append(title, meta);
    const viewer = makeFileViewer(skill);
    disclosure.append(summary, viewer);
    disclosure.addEventListener("toggle", () => {
      if (disclosure.open && !viewer.querySelector('[aria-pressed="true"]')) {
        viewer.querySelector("button").click();
      }
    });
    row.append(disclosure);
    return row;
  }

  function appendRows(limit) {
    const next = filtered.slice(visible, limit).map(skillRow);
    list.append(...next);
    visible += next.length;
    status.textContent = filtered.length
      ? "Showing " + visible + " of " + filtered.length + (filtered.length === 1 ? " skill" : " skills")
      : "No matching skills";
    more.hidden = visible >= filtered.length;
    more.textContent = "Show all " + filtered.length + " skills";
    return next;
  }

  function setFilterUrl() {
    const url = new URL(location.href);
    for (const [key, value] of [["q", search.value.trim()], ["domain", domain.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = "skills";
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
    appendRows(pageSize);
    if (updateUrl) setFilterUrl();
  }

  function openBookmark() {
    const match = /^#skill-(.+)-(instructions|rubric|checker)$/.exec(location.hash);
    if (!match || !skills.some(skill => skill.id === match[1])) return;
    let row = document.getElementById("package-" + match[1]);
    if (!row) {
      search.value = match[1];
      domain.value = "";
      filterSkills(false);
      row = list.firstElementChild;
    }
    row.querySelector("details").open = true;
    const button = row.querySelector('[data-file="' + match[2] + '"]');
    if (match[1] === "006-capture-triage" && match[2] !== "instructions") {
      button.dispatchEvent(new Event("show-criterion"));
    } else {
      button.click();
    }
    button.focus({preventScroll: true});
    row.scrollIntoView({block: "start"});
  }

  function readFilters() {
    const params = new URLSearchParams(location.search);
    const selectedDomain = params.get("domain");
    const nextDomain = [...domain.options].some(option => option.value === selectedDomain) ? selectedDomain : "";
    const nextSearch = params.get("q") || "";
    if (visible && nextDomain === domain.value && nextSearch === search.value) return;
    search.value = nextSearch;
    domain.value = nextDomain;
    filterSkills(false);
  }

  async function loadCatalog() {
    try {
      const response = await fetch("./data/skills.json");
      if (!response.ok) throw new Error("Catalog unavailable");
      skills = await response.json();
      const counts = new Map();
      for (const skill of skills) counts.set(skill.domain, (counts.get(skill.domain) || 0) + 1);
      domain.options[0].textContent = "All domains (" + skills.length + ")";
      for (const name of [...counts.keys()].sort()) domain.add(new Option(name + " (" + counts.get(name) + ")", name));
      readFilters();
      openBookmark();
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
  more.addEventListener("click", () => appendRows(filtered.length)[0]?.querySelector("summary").focus());
  reset.addEventListener("click", () => {
    search.value = "";
    domain.value = "";
    filterSkills();
    search.focus();
  });

  window.addEventListener("hashchange", openBookmark);
  window.addEventListener("popstate", () => {
    if (skills.length) readFilters();
  });
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#skill-"]');
    if (link && link.hash === location.hash) {
      event.preventDefault();
      openBookmark();
    }
  });
  loadCatalog();
})();
