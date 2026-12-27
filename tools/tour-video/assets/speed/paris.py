import sys
import urllib.request
from pathlib import Path

from PIL import Image

SOURCE = 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Turgot_map_of_Paris_-_Norman_B._Leventhal_Map_Center.jpg'
INK, PAPER = 34, (251, 245, 231)
DARKEST, SPAN, CURVE = 52, 150, 0.92


def brightened(level, paper):
    return round(INK + (paper - INK) * min(1, max(0, (level - DARKEST) / SPAN)) ** CURVE)


target = Path(sys.argv[1])
scan = target.with_name('paris-1739-scan.jpg')
target.parent.mkdir(parents=True, exist_ok=True)
if not scan.exists():
    request = urllib.request.Request(SOURCE, headers={'User-Agent': 'art-research-script/1.0'})
    with urllib.request.urlopen(request, timeout=600) as reply:
        scan.write_bytes(reply.read())
Image.MAX_IMAGE_PIXELS = None
Image.open(scan).convert('RGB').point([brightened(level, paper) for paper in PAPER for level in range(256)]).save(target, quality=90, subsampling=0)
