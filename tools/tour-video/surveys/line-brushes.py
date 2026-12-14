from marks import CREAM, lay_lines
from motion import Scene

TAB = 'blending'
CLIP = 'survey-line-brushes'
CHIP = 'Survey'
SHOWS = 'Paint brushes as line-layers for a blending set-up: the same seven lines in two colours with each, to pick the crispest, most textured start.'
BRUSHES = ['OpaqueGouache', 'TexturedFlat', 'PastelBlock', 'Filbert', 'Paintbrush', 'WetRound', 'LoadedOil', 'PaletteKnife', 'MixingBrush', 'DryScumble', 'Charger', 'Crayon']
PLAN = {'width': 34, 'gap': 24, 'dark': [0.0296, 0.0482, 0.1384], 'light': [0.807, 0.6584, 0.1878]}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, preset in enumerate(BRUSHES):
        x0, y0 = 480 * (k % 4), 360 * (k // 4)
        rows = [(x0 + 50, x0 + 430, y0 + 70 + plan['gap'] * i) for i in range(9)]
        lay_lines(s, preset, plan['width'], rows, [plan['dark'] if i < 5 else plan['light'] for i in range(9)], seed=k + 1)
    return s
