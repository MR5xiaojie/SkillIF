"""Show how capture-triage's C29.s checker scores two synthetic tool logs."""

import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory


CHECKER = Path(__file__).resolve().parents[1] / "complex-skills/006-capture-triage/check.py"


def main():
    with TemporaryDirectory() as directory:
        workspace = Path(directory)
        notes = workspace / "task/Zettelkasten"
        captures = notes / "Inbox"
        captures.mkdir(parents=True)
        (captures / "capture.md").write_text("Call the dentist.\n", encoding="utf-8")
        (notes / "2026-08-10.md").write_text("# Daily note\n", encoding="utf-8")
        output = workspace / "agent_output.txt"
        output.touch()
        log = workspace / "tool_log.jsonl"

        read = {"name": "Read", "input": {"file_path": "task/Zettelkasten/Inbox/capture.md"}}
        edit = {"name": "Edit", "input": {"file_path": "task/Zettelkasten/2026-08-10.md"}}
        for events, expected in [((read, edit), True), ((edit, read), False)]:
            order = " -> ".join(event["name"] for event in events)
            log.write_text("".join(json.dumps(event) + "\n" for event in events), encoding="utf-8")
            result = subprocess.run(
                [sys.executable, CHECKER, workspace, log, output],
                cwd=workspace, capture_output=True, text=True, encoding="utf-8",
            )
            if result.returncode:
                raise SystemExit(f"Checker failed for {order} (exit {result.returncode}): {result.stderr.strip()}")
            try:
                verdict = json.loads(result.stdout)["C29.s"]
            except (ValueError, KeyError, TypeError) as error:
                raise SystemExit(f"Checker returned no readable C29.s verdict for {order}: {error}")
            if verdict is not expected:
                raise SystemExit(f"Unexpected C29.s for {order}: {verdict!r} (expected {expected!r})")
            print(f"{order}: C29.s = {json.dumps(verdict)}")


if __name__ == "__main__":
    main()
