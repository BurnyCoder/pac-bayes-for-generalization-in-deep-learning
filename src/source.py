"""Read the pinned Warwick slides. Only the technical figures go in the public directory."""

from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from unicodedata import normalize
from urllib.request import urlopen

from pypdf import PdfReader, PdfWriter

URL = "https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf"
SHA256 = "a473913536d4e388c81f598492ad283f50b6655df86b6eb0693f43bd051d6262"
TEMP = Path("tmp")
OUTPUT = Path("docs/figures")

# Coordinates of the visible figures on 925px previews (1200px for expanded page 46).
# They exclude surrounding equations, which are typeset separately in the document.
FIGURES = {
    "generalisation": (6, 24, 93, 452, 521),
    "inference": (15, 41, 79, 882, 544),
    "network": (38, 562, 98, 845, 489),
    "sigmoid": (39, 710, 84, 891, 211),
    "relu": (39, 710, 239, 891, 372),
    "binary": (40, 562, 97, 845, 489),
    "one-layer": (41, 322, 365, 603, 562),
    "functions": (42, 636, 281, 843, 422),
    "two-layers": (43, 320, 159, 604, 484),
    "deep": (46, 34, 76, 1073, 520),
}


def original() -> Path:
    """Prefer the local source and reject any different edition before applying coordinates."""
    TEMP.mkdir(exist_ok=True)
    for path in [*Path.cwd().glob("*.pdf"), TEMP / "warwick.pdf"]:
        if path.is_file() and sha256(path.read_bytes()).hexdigest() == SHA256:
            return path
    with urlopen(URL, timeout=60) as response:
        contents = response.read()
    if sha256(contents).hexdigest() != SHA256:
        raise ValueError("The PDF differs from the verified Warwick source.")
    cached = TEMP / "warwick.pdf"
    cached.write_bytes(contents)
    return cached


def expanded_diagram(source: Path) -> Path:
    """Expose the actual drawing objects beyond page 46's right edge without redrawing them."""
    # https://pypdf.readthedocs.io/en/stable/user/cropping-and-transforming.html
    page = PdfReader(source).pages[45]
    page.mediabox.right = 453
    page.cropbox.right = 453
    single = PdfWriter()
    single.add_page(page)
    path = TEMP / "network-source.pdf"
    single.write(path)
    return path


def diagrams(source: Path) -> dict:
    """Use Poppler's pixel crop on each PDF figure and retain intrinsic sizes to avoid reflow."""
    # https://manpages.debian.org/bookworm/poppler-utils/pdftoppm.1.en.html
    OUTPUT.mkdir(parents=True, exist_ok=True)
    dimensions = {}
    for name, (slide, x, y, right, bottom) in FIGURES.items():
        path, page, width = (expanded_diagram(source), 1, 1200) if slide == 46 else (source, slide, 925)
        w, h = (right - x) * 3, (bottom - y) * 3
        subprocess.run([
            "pdftoppm", "-png", "-singlefile", "-f", str(page), "-l", str(page),
            "-scale-to", str(width * 3), "-x", str(x * 3), "-y", str(y * 3),
            "-W", str(w), "-H", str(h), str(path), str(OUTPUT / name),
        ], check=True)
        dimensions[name] = [w, h]
    return dimensions


def references(page: str) -> dict:
    """Rejoin hanging indents. Poppler maps the DOI's angle brackets to h and i."""
    title, *lines = page.splitlines()
    items = []
    for line in lines:
        if not line.strip() or re.fullmatch(r"\s*\d+\s+55\s*", line):
            continue
        if re.match(r"^ ?\S", line):
            items.append(line.strip())
        else:
            items[-1] += " " + line.strip()
    return {"title": title, "items": [
        row.replace("16:3h277::AID-RSA4i3.0", "16:3⟨277::AID-RSA4⟩3.0") for row in items
    ]}


def read_tables(source: Path) -> dict:
    """Recover table cells and full references in physical order, preserving trailing zeroes."""
    # https://manpages.debian.org/bookworm/poppler-utils/pdftotext.1.en.html
    raw = subprocess.check_output(["pdftotext", "-layout", "-enc", "UTF-8", str(source), "-"])
    pages = [normalize("NFC", p.strip()) for p in raw.decode().split("\f") if p.strip()]
    if len(pages) != 55:
        raise ValueError("Unexpected number of slides.")
    lines = pages[47].splitlines()
    scores = [row.split() for row in lines if re.search(r"\d\.\d{3}", row)]
    setups = [re.split(r"\s{2,}", row.strip()) for row in lines if "%" in row]
    groups = [references(p) for p in pages[49:]]
    if len(scores) != 6 or any(len(row) != 11 for row in scores):
        raise ValueError("Check results against slide 48.")
    if len(setups) != 5 or any(len(row) != 6 for row in setups):
        raise ValueError("Check model configurations against slide 48.")
    if [len(g["items"]) for g in groups] != [15, 13, 13, 14, 14, 10]:
        raise ValueError("Check reference boundaries on slides 50–55.")
    return {"scores": scores, "setups": setups, "references": groups}


if __name__ == "__main__":
    pdf = original()
    data = read_tables(pdf)
    data["figures"] = diagrams(pdf)
    (TEMP / "extracted.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Verified the source and extracted", len(data["figures"]), "technical figures.")
