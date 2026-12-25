"""Makes src/data/towns.ts, the places offered for a birth, from GeoNames (CC BY 4.0).

Usage: python scripts/towns.py <folder holding cities15000.txt and admin1CodesASCII.txt>
"""
import re
import sys
from pathlib import Path

BENGALI = re.compile(r"^[\u0980-\u09ff .\-\u200c\u200d]+$")
PARTS = {"PPLX", "PPLH", "PPLQ", "PPLW"}  # parts of a town, and places no longer lived in
SOUTH_ASIA = {"IN": 15_000, "BD": 15_000, "NP": 50_000, "LK": 50_000, "BT": 50_000, "PK": 50_000}

folder = Path(sys.argv[1])
states = {}
for line in (folder / "admin1CodesASCII.txt").read_text("utf-8").splitlines():
    code, _, plain, _ = line.split("\t")
    states[code] = plain


def index(items: list[str], item: str) -> int:
    if item not in items:
        items.append(item)
    return items.index(item)


zones: list[str] = []
regions: list[str] = []
rows = []
for line in (folder / "cities15000.txt").read_text("utf-8").splitlines():
    r = line.split("\t")
    name, others, country, people = r[2] or r[1], r[3], r[8], int(r[14])
    if r[7] in PARTS or (people < SOUTH_ASIA.get(country, 150_000) and r[7] != "PPLC"):
        continue
    south = country in {"IN", "BD"}
    bengali = next((o for o in others.split(",") if BENGALI.match(o)), "") if south else ""
    # The country, and for India and Bangladesh the state or division, tells apart towns of one name.
    region = f"{country}/{states.get(f'{country}.{r[10]}', '')}" if south else country
    rows.append((-people, name.replace("|", " "), bengali, index(regions, region), round(float(r[4]) * 100), round(float(r[5]) * 100), index(zones, r[17])))
rows.sort()
text = "\n".join("|".join(map(str, row)) for _, *row in rows)
assert "`" not in text and "\\" not in text and "$" not in text
Path("src/data/towns.ts").write_text(
    "/** Made by scripts/towns.py from GeoNames (CC BY 4.0). Largest first: name | Bengali name | region | latitude x 100 | longitude x 100 | zone. */\n"
    f"export const ZONES = '{'|'.join(zones)}';\n"
    f"export const REGIONS = '{'|'.join(regions)}';\n"
    f"export const ROWS = `{text}`;\n",
    "utf-8",
)
