"use strict";

const citationButton = document.querySelector("#copy-citation");
if (citationButton && navigator.clipboard?.writeText) {
  citationButton.hidden = false;
  citationButton.addEventListener("click", async () => {
    const authors = document.querySelector(".authors").textContent.trim();
    const title = document.querySelector("#paper-title").textContent.trim();
    const url = new URL("paper/skillif.pdf", document.querySelector('link[rel="canonical"]').href).href;
    const status = document.querySelector("#citation-status");
    try {
      await navigator.clipboard.writeText(`${authors} ${title} ${url}`);
      status.textContent = "Citation copied.";
    } catch {
      status.textContent = "Select the authors and title to copy the citation.";
    }
  });
}

const sectionLinks = [...document.querySelectorAll('.nav-shell nav a[href^="#"]')];
const navSections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
const header = document.querySelector(".site-header");
let navFrame = 0;

function markCurrentSection() {
  navFrame = 0;
  const threshold = header.offsetHeight + Math.min(window.innerHeight * 0.22, 140);
  let active = -1;
  navSections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= threshold) active = index;
  });
  sectionLinks.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function scheduleNavUpdate() {
  if (!navFrame) navFrame = requestAnimationFrame(markCurrentSection);
}

window.addEventListener("scroll", scheduleNavUpdate, { passive: true });
window.addEventListener("resize", scheduleNavUpdate);
window.addEventListener("pageshow", scheduleNavUpdate);
document.addEventListener("toggle", scheduleNavUpdate, true);
markCurrentSection();
