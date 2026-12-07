"""Check the public site's internal links, released skills, and canonical paper."""

import json
import os
import re
import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SITE = Path(os.environ.get("SKILLIF_SITE_DIR", ROOT / "docs")).resolve()
PAGES = "https://mr5xiaojie.github.io/skillexperiment/"
PAPER = Path("paper/skillif.pdf")

# Figure 2 in the paper groups the 96 evaluated packages by application domain.
DOMAIN_SIZES = {
    "Frontend, Design & Games": 12,
    "Marketing & Content": 11,
    "Product & Project Management": 10,
    "Legal Practice": 10,
    "Software Dev & Tooling": 10,
    "Startup & Strategy": 9,
    "Eng Process & QA": 9,
    "Data & Analytics": 9,
    "Compliance & Governance": 8,
    "Finance & Investment": 8,
}


class PageLinks(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.links = []
        self.ids = Counter()
        self.tags = Counter()
        self.anchors = []
        self.canonical = []
        self.feed(page.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        self.tags[tag] += 1
        if attr.get("id"):
            self.ids[attr["id"]] += 1
        if tag == "a" and attr.get("href"):
            self.anchors.append(attr["href"])
        if tag == "link" and "canonical" in attr.get("rel", "").split():
            self.canonical.append(attr["href"])
        for key in ("href", "src", "poster"):
            if attr.get(key):
                self.links.append(attr[key])
        if tag == "meta" and attr.get("property") == "og:image" and attr.get("content"):
            self.links.append(attr["content"])


class SiteReleaseTests(unittest.TestCase):
    def test_skill_catalog_matches_the_release(self):
        catalog = json.loads((SITE / "data/skills.json").read_text(encoding="utf-8"))
        packages = {p.parent.name for p in (ROOT / "complex-skills").glob("*/SKILL.md")}
        self.assertCountEqual([entry["id"] for entry in catalog], packages)
        self.assertEqual(Counter(entry["domain"] for entry in catalog), DOMAIN_SIZES)
        for entry in catalog:
            with self.subTest(skill=entry["id"]):
                self.assertTrue(entry["title"].strip())
                self.assertTrue(entry["description"].strip())
                for filename in ("SKILL.md", "SCORING.yaml", "check.py"):
                    relative = Path("complex-skills") / entry["id"] / filename
                    source = ROOT / relative
                    self.assertTrue(source.is_file(), source)
                    if "SKILLIF_SITE_DIR" in os.environ:
                        self.assertTrue((SITE / relative).is_file(), relative)
                        self.assertTrue((SITE / relative).read_bytes() == source.read_bytes(), relative)

    def test_single_page_sections_and_legacy_entries(self):
        home = PageLinks(SITE / "index.html")
        self.assertEqual(home.canonical, [PAGES])
        self.assertEqual(home.tags["main"], 1)
        self.assertEqual(home.tags["h1"], 1)
        self.assertEqual([name for name, count in home.ids.items() if count > 1], [])
        sections = {"method", "results", "score-explorer", "skills", "paper", "paper-reader"}
        self.assertTrue(sections <= home.ids.keys(), sections - home.ids.keys())

        targets = {urljoin(PAGES, href) for href in home.anchors}
        for section in sections:
            self.assertIn(PAGES + "#" + section, targets)
        for filename, section in (("results.html", "score-explorer"), ("skills.html", "skills")):
            legacy_url = urljoin(PAGES, filename)
            self.assertNotIn(legacy_url, {url.split("#")[0].split("?")[0] for url in targets})
            legacy = PageLinks(SITE / filename)
            destination = PAGES + "#" + section
            self.assertEqual(legacy.canonical, [destination])
            self.assertIn(destination, {urljoin(legacy_url, href) for href in legacy.anchors})

    def test_canonical_paper(self):
        source = (ROOT / PAPER).read_bytes()
        self.assertTrue(source.startswith(b"%PDF-"))
        self.assertTrue(source.rstrip().endswith(b"%%EOF"))
        if "SKILLIF_SITE_DIR" in os.environ:
            self.assertEqual((SITE / PAPER).read_bytes(), source, "Pages must serve the repository PDF")

    def test_site_assets_and_links(self):
        pages = {path: PageLinks(path) for path in SITE.rglob("*.html")}
        for entry in ("index.html", "results.html", "skills.html"):
            self.assertIn(SITE / entry, pages)
        sources = {path: data.links for path, data in pages.items()}
        for path in SITE.rglob("*.css"):
            sources[path] = re.findall(r"""url\(\s*['"]?([^'")\s]+)""", path.read_text(encoding="utf-8"))

        for path, links in sources.items():
            page_url = urljoin(PAGES, path.relative_to(SITE).as_posix())
            for link in links:
                with self.subTest(page=path.name, link=link):
                    url = urlsplit(urljoin(page_url, link))
                    if url.hostname == "github.com":
                        source = re.fullmatch(r"/MR5xiaojie/skillexperiment/(blob|tree)/main/(.+)", unquote(url.path))
                        if source:
                            target = ROOT / source[2]
                            self.assertTrue(target.is_file() if source[1] == "blob" else target.is_dir(), target)
                    if url.hostname != urlsplit(PAGES).hostname:
                        continue

                    # Resolve paths as GitHub Pages does under the repository's subpath.
                    prefix = urlsplit(PAGES).path
                    target_path = unquote(url.path)
                    self.assertTrue(target_path.startswith(prefix), "Link escapes the Pages project")
                    target = (SITE / target_path[len(prefix):]).resolve()
                    self.assertTrue(target.is_relative_to(SITE))
                    if "SKILLIF_SITE_DIR" not in os.environ and (
                        target == SITE / PAPER or target.is_relative_to(SITE / "complex-skills")
                    ):
                        target = ROOT / target.relative_to(SITE)
                    if target.is_dir():
                        target = target / "index.html"
                    self.assertTrue(target.is_file(), target)
                    if url.fragment and target in pages:
                        self.assertIn(unquote(url.fragment), pages[target].ids)


if __name__ == "__main__":
    unittest.main()
