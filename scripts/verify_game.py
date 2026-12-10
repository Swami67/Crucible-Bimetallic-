"""Smoke verification for Crucible Bimetallic Logic project files."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_FILES = [
    "index.html",
    "style.css",
    "package.json",
    "README.md",
    "js/main.js",
    "js/input.js",
    "js/sfx.js",
    "js/player.js",
    "js/mechanisms.js",
    "js/hazards.js",
    "js/levels.js",
    "js/ui.js",
]


def main() -> None:
    for rel in REQUIRED_FILES:
        path = ROOT / rel
        assert path.exists(), f"Missing required file: {rel}"
        assert path.stat().st_size > 0, f"Empty file: {rel}"

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'id="gameCanvas"' in html, "Canvas element missing in index.html"
    assert 'src="js/main.js"' in html, "ES module entry missing in index.html"

    # Verify relative ES module imports resolve to existing files
    for js_file in (ROOT / "js").glob("*.js"):
        src = js_file.read_text(encoding="utf-8")
        for match in re.findall(r'from\s+"(\.\/[^"]+)"', src):
            target = (js_file.parent / match).resolve()
            assert target.exists(), f"Broken import {match} in {js_file.name}"

    print(f"Verified {len(REQUIRED_FILES)} project files and all JS module imports successfully.")


if __name__ == "__main__":
    main()
