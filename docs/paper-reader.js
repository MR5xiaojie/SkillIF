const reader = document.querySelector("#paper-reader");
const pageSelect = reader.querySelector(".reader-page");
const zoomSelect = reader.querySelector(".reader-zoom");
const previous = reader.querySelector(".reader-prev");
const next = reader.querySelector(".reader-next");
const frame = reader.querySelector(".reader-frame");
const status = reader.querySelector(".reader-status");
const transcript = reader.querySelector(".reader-transcript");
const text = reader.querySelector(".reader-text");
const fallback = reader.querySelector(".reader-fallback");
const library = new URL("./vendor/pdfjs/6.5.438/", import.meta.url);
let pdf;
let loading = false;
let revision = 0;
let drawing;
let currentPage;
let renderedSize = "";

async function showText() {
  const source = currentPage;
  if (!source || !transcript.open) return;
  text.textContent = "Extracting page text…";
  try {
    const content = await source.getTextContent();
    if (source !== currentPage) return;
    text.textContent = content.items.map(item => item.str + (item.hasEOL ? "\n" : " ")).join("").trim()
      || "This page has no extractable text.";
  } catch {
    if (source === currentPage) text.textContent = "Text could not be extracted for this page.";
  }
}

async function renderPage() {
  if (!pdf || !reader.open) return;
  const number = Number(pageSelect.value);
  const width = Math.min(frame.clientWidth, 900) * Number(zoomSelect.value);
  const key = [number, width, devicePixelRatio].join("/");
  if (!width || key === renderedSize) return;
  renderedSize = key;
  const request = ++revision;
  drawing?.cancel();
  currentPage = undefined;
  previous.disabled = number === 1;
  next.disabled = number === pdf.numPages;
  status.textContent = `Rendering page ${number}…`;
  frame.setAttribute("aria-busy", "true");
  text.textContent = "";
  try {
    const page = await pdf.getPage(number);
    if (request !== revision) return;
    const natural = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / natural.width });
    const density = Math.min(devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width * density);
    canvas.height = Math.ceil(viewport.height * density);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `Paper page ${number} of ${pdf.numPages}`);
    drawing = page.render({ canvas, viewport, transform: [density, 0, 0, density, 0, 0] });
    await drawing.promise;
    if (request !== revision) return;
    drawing = undefined;
    frame.replaceChildren(canvas);
    frame.scrollTo(0, 0);
    status.textContent = `Page ${number} of ${pdf.numPages}`;
    fallback.hidden = true;
    transcript.hidden = false;
    currentPage = page;
    showText();
  } catch {
    if (request !== revision) return;
    renderedSize = "";
    drawing = undefined;
    frame.replaceChildren();
    transcript.hidden = true;
    fallback.hidden = false;
    status.textContent = `Page ${number} could not be displayed.`;
  } finally {
    if (request === revision) frame.removeAttribute("aria-busy");
  }
}

async function openReader() {
  if (!reader.open || loading) return;
  if (pdf) {
    renderPage();
    return;
  }
  loading = true;
  fallback.hidden = true;
  status.textContent = "Loading the paper…";
  try {
    const pdfjs = await import(new URL("pdf.min.js", library));
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.js", library).href;
    pdf = await pdfjs.getDocument({
      url: fallback.querySelector("a").href,
      wasmUrl: library.href,
      useWorkerFetch: true,
    }).promise;
    for (let n = 1; n <= pdf.numPages; n++) pageSelect.add(new Option(n, n));
    pageSelect.disabled = false;
    zoomSelect.disabled = false;
    frame.hidden = false;
    renderPage();
  } catch {
    fallback.hidden = false;
    status.textContent = "The paper could not be loaded. Reopen the reader to retry.";
  } finally {
    loading = false;
  }
}

function openFromHash() {
  if (location.hash === "#paper-reader") reader.open = true;
}

reader.addEventListener("toggle", openReader);
transcript.addEventListener("toggle", showText);
pageSelect.addEventListener("change", renderPage);
zoomSelect.addEventListener("change", renderPage);
previous.addEventListener("click", () => { pageSelect.selectedIndex--; renderPage(); });
next.addEventListener("click", () => { pageSelect.selectedIndex++; renderPage(); });
new ResizeObserver(renderPage).observe(frame);
window.addEventListener("hashchange", openFromHash);
document.querySelectorAll('a[href="#paper-reader"]').forEach(link =>
  link.addEventListener("click", () => { reader.open = true; })
);
openFromHash();
