"""Render the example presentation and pack it for download.

The example mirrors the course folder that /paper and /slides create:

    <name>/data/milk_survey_compact.csv
    <name>/my-code/paper/paper.qmd, sections/, references.bib
    <name>/my-code/paper/presentation.qmd, hsos.scss, hsos-logo.png, hsos-icon.png

so that `root.dir: "../.."` and `{{< embed paper.qmd#fig-… >}}` work exactly
as in the students' own folder. For each language the script renders the
report (PDF via Typst) and the presentation (one HTML file), then writes to
../media/:

    <name>.zip                  the whole folder, sources and rendered files
    <name>.html                 the rendered presentation, to open directly

Usage (needs R with tidyverse and Quarto 1.10):

    python build.py
"""

import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
MEDIA = HERE.parent / "media"
DATASET = HERE.parents[2] / "media" / "datasets" / "milk_survey_compact.csv"
LANGS = {"de": "milch-praesentation", "en": "milk-presentation"}
KEEP = {"paper.pdf", "presentation.html"}


def build(lang: str, name: str, work: Path) -> None:
    root = work / name
    paper = root / "my-code" / "paper"
    (root / "data").mkdir(parents=True)
    shutil.copy(DATASET, root / "data")
    shutil.copytree(HERE / lang, paper)
    for f in (HERE / "theme").iterdir():
        shutil.copy(f, paper)

    for target in ("paper.qmd", "presentation.qmd"):
        run = subprocess.run(["quarto", "render", target], cwd=paper, capture_output=True, text=True, encoding="utf-8")
        output = run.stdout + run.stderr
        if run.returncode != 0 or "WARN" in output:
            sys.exit(f"{lang}/{target} failed or warned:\n{output[-3000:]}")

    # leave only sources and the two rendered files in the folder
    for p in sorted(paper.rglob("*"), reverse=True):
        if p.is_dir() and (p.name.endswith("_files") or p.name == ".quarto"):
            shutil.rmtree(p)
    for p in paper.iterdir():
        if p.is_file() and p.suffix in {".html", ".pdf", ".ipynb", ".typ"} and p.name not in KEEP:
            p.unlink()

    MEDIA.mkdir(exist_ok=True)
    shutil.copy(paper / "presentation.html", MEDIA / f"{name}.html")
    with zipfile.ZipFile(MEDIA / f"{name}.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(root.rglob("*")):
            if p.is_file():
                z.write(p, p.relative_to(work).as_posix())
    print(f"{lang}: {MEDIA / name}.zip and .html")


def main() -> None:
    langs = sys.argv[1:] or list(LANGS)
    for lang in langs:
        with tempfile.TemporaryDirectory() as tmp:
            build(lang, LANGS[lang], Path(tmp))


if __name__ == "__main__":
    main()
