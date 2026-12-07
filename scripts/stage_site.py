"""Assemble the static research site from its published source files."""

import argparse
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"


def stage_site(destination):
    destination = destination.resolve()
    if destination == ROOT or destination.is_relative_to(DOCS) or ROOT.is_relative_to(destination):
        raise ValueError("Choose a separate output directory for the assembled site.")
    if destination.exists() and any(destination.iterdir()):
        raise ValueError("The output directory must be new or empty.")
    shutil.copytree(DOCS, destination, dirs_exist_ok=True)
    (destination / "paper").mkdir()
    shutil.copyfile(ROOT / "paper/skillif.pdf", destination / "paper/skillif.pdf")
    for instruction in sorted((ROOT / "complex-skills").glob("*/SKILL.md")):
        source = instruction.parent
        target = destination / "complex-skills" / source.name
        target.mkdir(parents=True)
        for filename in ("SKILL.md", "SCORING.yaml", "check.py"):
            shutil.copyfile(source / filename, target / filename)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="New or empty output directory")
    stage_site(parser.parse_args().destination)
