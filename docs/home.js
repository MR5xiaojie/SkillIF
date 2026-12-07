"use strict";

const citationButton = document.querySelector("#copy-citation");
if (citationButton && navigator.clipboard?.writeText) {
  citationButton.hidden = false;
  citationButton.addEventListener("click", async () => {
    const authors = document.querySelector(".authors").textContent.trim();
    const title = document.querySelector("#paper-title").textContent.trim();
    const url = document.querySelector(".paper-actions a").href;
    const status = document.querySelector("#citation-status");
    try {
      await navigator.clipboard.writeText(`${authors} ${title} ${url}`);
      status.textContent = "Citation copied.";
    } catch {
      status.textContent = "Select the authors and title to copy the citation.";
    }
  });
}
