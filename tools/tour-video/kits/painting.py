import math

import numpy as np

from marks import linear, srgb, textured
from motion import Scene
from pens import knead, trace


def sheet(paper, tint, relief=80, seed=3, **options):
    return Scene(paper=paper, tint=srgb(tint), relief=relief, paper_seed=seed, **options)


def pull(s, preset, width, colour, points, seconds, gap=0.08, pressure=None, like=142, settings=None, **hand):
    s.lay(preset, width, linear(colour), trace(points, seconds=seconds, like=like, pressure=pressure, **hand), gap, **(settings or {}))


def scrub(s, preset, width, colour, at, deg, long, wide, passes, seed=1, pace=1.0, bend=None, gap=0.08, settings=None):
    s.lay(preset, width, linear(colour), knead(at, deg, long, wide, passes, seed, pace, bend), gap, **(settings or {}))


def swelling(level, swell, seed, scale=200):
    return textured(level, swell, seed, scale)


def second(colour):
    return {'color_dynamics.secondary_color_rgba_linear': [*linear(colour), 1.0]}


def gray(value):
    return '#%02x%02x%02x' % tuple(int(255 * min(0.97, max(0.05, value)) * m) for m in (1.0, 0.965, 0.91))


def arc(cx, cy, rx, ry, start, stop, n=13):
    return [(cx + rx * math.cos(a), cy + ry * math.sin(a)) for a in np.radians(np.linspace(start, stop, n))]
