"""Bundle the private Apple Silicon tools and unmodified references outside the website."""
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo

here = Path(__file__).resolve().parent
game = here.parents[1]
folder = "A-Worthy Queens"
out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("A-Worthy-Queens-Mac.zip")
with ZipFile(out, "x", ZIP_DEFLATED, compresslevel=9) as archive:
    for name in ("Queens.command", "shape.txt", "paint.txt", "queens.py", "Start here.html", "viewer.js"):
        info = ZipInfo(f"{folder}/{name}")
        info.create_system = 3
        info.external_attr = (0o100755 if name.endswith(".command") else 0o100644) << 16
        archive.writestr(info, (here / name).read_bytes(), compress_type=ZIP_DEFLATED)
    for boss in ("bunian_queen", "thousand_lamps"):
        art = game / "assets" / "creatures" / "bosses" / (boss + ".webp")
        archive.write(art, f"{folder}/Originals/{art.name}")
print(f"{out}   {out.stat().st_size:,} bytes")
