import math

from marks import linear, srgb, sway
from motion import Scene

TAB = 'blending'
CLIP = 'survey-paint-brushes'
CHIP = 'Survey'
SHOWS = 'Yellow over blue laid with each paint brush on toned canvas, to choose the brush that lays the paint for Paint mixing and Blending Knife.'
TRIES = ['Paintbrush', 'WetRound', 'TexturedFlat', 'DryScumble', 'OpaqueGouache', 'LoadedOil', 'BristlePaintbrush', 'MixingBrush', 'TransparentGlaze']
PLAN = {'width': 110, 'paper': 'canvas', 'tint': '#c9b793', 'relief': 100}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for k, preset in enumerate(TRIES):
        x0, y0 = 60 + 620 * (k % 3), 40 + 345 * (k // 3)
        swell = lambda j: (lambda u, x, y: 0.85 * (1 + 0.15 * math.sin(x / 45 + j)))
        s.add(preset, plan['width'], linear('#f4cc0c'), sway([(x0 + 30, y0 + 110), (x0 + 280, y0 + 90), (x0 + 540, y0 + 100)], 8, k), 800, swell(k), 0.1, exit=0.5)
        s.add(preset, plan['width'], linear('#2a86d4'), sway([(x0 + 40, y0 + 210), (x0 + 290, y0 + 195), (x0 + 550, y0 + 205)], 8, k + 20), 800, swell(k + 1), 0.1, exit=0.5)
    return s
