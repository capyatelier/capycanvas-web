import math
import subprocess
import sys
from pathlib import Path

from film import FPS, WIDTH, WORK
from kits.navigate import Hand, centred, entered, placed
from pens import trace

TAB = 'speed'
CLIP = 'speed-paris'
MOST = 2_000_000
CHIP = 'A gigapixel map'
LIVE = False
SHOWS = 'Two fingers fly around a map of Paris with a billion pixels, from Notre-Dame to the Bastille, the Louvre and the Invalides. Zoomed out, the brush size goes to 10,000 pixels and three strokes color the whole city.'
WINDOW = {'scale': 2.5, 'side': 106, 'above': 20, 'loop_s': 23.0, 'refresh': 240}
WINDOWS = {'pt-BR': {'scale': 2.4}}
MAP = WORK / 'art' / 'paris-1739.jpg'
RECIPE = Path(__file__).resolve().parents[2] / 'assets/speed/paris.py'
WIDE = 35690
UNIT = WIDE / WIDTH
G_PEN, MULTIPLY = 1, 1
CORAL, GREEN, GOLD = (0.97, 0.70, 0.60), (0.78, 0.87, 0.62), (0.99, 0.86, 0.56)
STROKES = [(CORAL, [(-270, 60), (30, 330), (320, 560), (550, 830), (700, 1130), (780, 1420)]),
           (GREEN, [(1410, -120), (1420, 190), (1530, 480), (1710, 730), (1970, 930), (2290, 1040)]),
           (GOLD, [(764, 46), (800, 180), (930, 480), (1090, 760), (1300, 1010), (1500, 1300)])]
PANELS = {'tool_settings': (28, (625, 232)), 'navigator': (1392, (500, 465))}
PLAN = {'size': 10000, 'stroke_s': 1.7, 'gap_s': 0.16, 'look_s': 0.35, 'open_s': 0.5, 'dive_s': 0.1, 'settle_s': 2.0, 'rehearsals': 2}


def at(x, y, zoom):
    return x * UNIT, y * UNIT, zoom


CITY = (17845, 11700, 1 / UNIT)
NOTRE_DAME, BASTILLE, LOUVRE, INVALIDES = at(985, 628, 1.0), at(572, 412, 0.9), at(1086, 905, 0.85), at(1768, 1092, 0.95)


def ready(app, plan):
    if not MAP.exists():
        subprocess.run([sys.executable, RECIPE, MAP], check=True)
    app.open(MAP)
    app.act('select_brush', id=G_PEN)
    layers = []
    for _ in STROKES:
        app.layer('new', group=False, clipped=False)
        layers.append(next(layer['id'] for layer in app.layers() if layer['selected']))
        app.layer('blend', id=layers[-1], value=MULTIPLY)
    app.act('set_zoom', zoom=CITY[2])
    app.show(*((panel, (WIDTH / 2, 60), size) for panel, (_, size) in PANELS.items()))
    for panel, (left, size) in PANELS.items():
        placed(app, panel, left, 28 + 18 * app.scale, size)
    return layers


def explore(app, hand, plan):
    hand.go(at(745, 490, 0.15), 0.75)
    hand.go(BASTILLE, 0.8)
    app.wait(plan['look_s'])
    hand.go(at(760, 560, 0.1), 0.75)
    hand.go(at(1040, 850, 0.25), 0.6, under=at(1000, 800, 1))
    hand.go(LOUVRE, 0.7)
    app.wait(plan['look_s'])
    hand.go(at(1400, 960, 0.1), 0.75)
    hand.go(at(1700, 1040, 0.3), 0.6)
    hand.go(INVALIDES, 0.7)
    app.wait(plan['look_s'])
    hand.go(at(1640, 1000, 0.2), 0.75)
    hand.go(CITY, 0.85)


def dive(hand, view):
    hand.go(at(990, 660, 0.235), 0.95)
    hand.go(view, 1.0)


def film(app, plan):
    layers = ready(app, plan)
    hand = Hand(app)
    hand.go(CITY, 0.5)
    hand.settle()
    dive(hand, NOTRE_DAME)
    hand.settle()
    for _ in range(plan['rehearsals']):
        explore(app, hand, plan)
        hand.settle()
        dive(hand, NOTRE_DAME)
        hand.settle()
    opened = hand.view

    app.wait(plan['open_s'])
    explore(app, hand, plan)
    entered(app, 'Brush size', plan['size'])
    for layer, (color, path) in zip(layers, STROKES):
        app.later('layer', action={'op': 'select', 'id': layer, 'mask': False})
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*color, 1.0]}})
        app.wait(1 / FPS)
        app.pen(trace(hand.on_stage([(x * UNIT, y * UNIT) for x, y in path]), seconds=plan['stroke_s'], pressure=lambda *_: 1.0), gap=plan['gap_s'], hover_s=0.16)
        app.film()
        app.wait(plan['settle_s'])
        app.run()
    app.still = int((app.start_s + app.t) * FPS)
    app.wait(plan['dive_s'])
    dive(hand, opened)
    app.film()
    off = max(abs(a - b) for a, b in zip(centred(app)[:2], opened[:2]))
    if off > 1:
        app.checks.append(f'the loop closes {off:.1f} px away from where it opened')
