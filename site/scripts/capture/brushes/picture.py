import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / 'tools/tour-video'))
from pens import trace  # noqa: E402

DABS, SPONGE, FIREFLY, HALFTONE, WOODCUT, SPECKLE, FLYING, REED, RAIN = range(9)
BANDS = [(FIREFLY, 'Honey', -470, 640, .58), (DABS, 'Rose', 425, 620, .62), (HALFTONE, 'Brick', -88, 440, .72),
         (WOODCUT, 'Sea foam', -292, 490, .66), (SPECKLE, 'Honey', 272, 455, .66), (FLYING, 'Cream', 92, 560, .72)]
FLICK = [(1390, 1030), (1580, 972), (1800, 985)]
HAND = np.random.default_rng(21)


def near(spread):
    return float(np.clip(HAND.normal(0, spread), -2 * spread, 2 * spread))


def drift(depth, count=5):
    knots = HAND.normal(0, depth, count)
    return lambda s: float(np.interp(s, np.linspace(0, 1, count), knots))


def press(*knots):
    sway = drift(.05)
    at, force = zip(*knots)
    return lambda s, x, y: float(np.clip(np.interp(s, at, force) * (1 + sway(s)), .005, 1))


def band(offset, start, stop=2060):
    sway, off, path = drift(13), near(.05), []
    for u in np.linspace(0, 1, 7):
        x = start + (stop - start) * u
        v = (x - 300) / 1700
        path.append((x, 830 - 560 * (v * v * (3 - 2 * v)) + 90 * v * v + offset * (.80 + (.42 + off) * v) + sway(u)))
    return path


def stroke(brush, color, path, seconds, pressure):
    return brush, color, trace(path, seconds=seconds * (1 + near(.08)), thin=.08, force=1, land=.001, lift=.001, floor=.01, pressure=pressure)


strokes = [stroke(brush, color, band(offset, start + near(24)), seconds, press((0, .55 + near(.08)), (.10, .92), (.4, 1), (.75, .9), (1, .7 + near(.08))))
           for brush, color, offset, start, seconds in BANDS]
strokes.append(stroke(RAIN, 'Cream', FLICK, .34, press((0, .45), (.35, 1), (.7, .9), (1, .35))))
Path(sys.argv[1]).write_text(json.dumps(strokes))
