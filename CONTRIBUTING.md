# Contributing

Small, specific changes are welcome: a clearer explanation, a broken link fixed, or a score that can be traced to its execution records.

## Work on the research site

The research site is a single HTML page in `docs/` with section-specific styles and scripts. From the repository root, stage a preview in a new or empty directory.

```sh
python scripts/stage_site.py ../skillif-preview
python -m http.server 8000 --bind 127.0.0.1 --directory ../skillif-preview
```

On the [local research page](http://localhost:8000/), check the figures in [Method](http://localhost:8000/#method) and [Paper results](http://localhost:8000/#results). In [Released scores](http://localhost:8000/#score-explorer), try sorting, filtering by harness, switching metrics, and downloading the CSV. On a phone, check that the model and harness remain visible while scrolling the full table. In the [Skill catalog](http://localhost:8000/#skills), filter by domain, search by name, and read a package’s instructions, rubric, and checker. Open the [paper reader](http://localhost:8000/#paper-reader) and try the section controls with a keyboard.

Keep skill IDs and domain assignments in `docs/data/skills.json` aligned with the evaluated packages. The staging script copies the canonical PDF and each package’s three source files into the same layout used on GitHub Pages. Release tests compare the published copies with their repository sources when `SKILLIF_SITE_DIR` points to the staged site.

The inline reader loads Mozilla PDF.js on demand from `docs/vendor/pdfjs/6.5.438/`. The two JavaScript files are the unmodified `legacy/build/pdf.min.mjs` and `legacy/build/pdf.worker.min.mjs` from `pdfjs-dist@6.5.438`, served with a `.js` extension. The same package supplies the color-management WebAssembly file and license notices.

## Change results

`results/configuration_scores.csv` is the source of truth. Each row represents one model and harness configuration, followed by nine requirement scores:

```text
model,harness,content,format,coverage,step,evidence,tool,negative,boundary,termination
```

Use numeric percentages from 0 to 100, with two decimal places. Each model and harness pair must be unique. Calculate the values from the underlying results before rounding; adding a zero to a previously rounded number does not recover its precision.

Include enough context in your pull request to explain where a result came from: the model, harness, task set, execution round, scoring procedure, and aggregation. The current GLM-5.3-Flash row uses its first execution round.

After editing the CSV, regenerate the copies used by the site:

```sh
python scripts/build_site_data.py
python scripts/build_site_data.py --check
python -m unittest discover -s scripts -p 'test_*.py'
```

Update the released-score tables in the README as well. Compare those values with the generated JSON and downloadable CSV. The homepage’s overall-adherence table comes from Table 2 of the paper and has a different set of configurations.

## Change a skill or check

Keep the skill's instructions, scoring rules, and mechanical checks consistent with one another. Describe the concrete behavior your change affects, and include a small example when it helps explain the difference.

Changes to reference code or skill packages do not automatically update the displayed scores. Explain whether a change would require a fresh execution or a new judgment of existing records.

## Report an issue

For a display problem, include the page size and the steps that produced it. For a result question, name the model, harness, and score column. A focused report makes it much easier to investigate.
