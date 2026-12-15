import math

from marks import linear, noise, passes, sway
from motion import Scene

TAB = 'blending'
CLIP = 'survey-paint-mix-blenders'
CHIP = 'Survey'
SHOWS = 'Eight blenders in Paint mixing, each working the border between a yellow and a blue gouache stroke, to find the one that mixes the clearest green.'
TRIES = ['NaturalBlender', 'SoftBlender', 'Smudge', 'BlendingStump', 'WetBlender', 'ColorMixer', 'PainterlyBlender', 'BlendingKnife']
PLAN = {'yellow': '#f4cc0c', 'blue': '#1c4fae', 'size': 120, 'speed': 900, 'pressure': 0.8, 'paper': 'gesso_panel', 'tint': '#f3f0e8'}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=[int(plan['tint'][i:i + 2], 16) / 255 for i in (1, 3, 5)], relief=60, paper_seed=None, mask=mask)
    cells = [(480 * (k % 4), 540 * (k // 4)) for k in range(8)]
    for c, (x0, y0) in enumerate(cells):
        for colour, y in ((plan['yellow'], 205), (plan['blue'], 330)):
            field = noise(200 + 2 * c + (y > 250), 200)
            s.add('OpaqueGouache', 140, linear(colour), sway([(x0 + 40, y0 + y), (x0 + 240, y0 + y - 8), (x0 + 440, y0 + y + 4)], 8, c), 1200,
                  lambda u, x, yy, f=field: 0.9 + 0.06 * f(x, yy) / 1.5, 0.05)
    s.roll()
    for (x0, y0), blender in zip(cells, TRIES):
        rows = passes([(x0 + 60, x0 + 280, y0 + 200 + 30 * k) for k in range(6)], 3, wave=10, reach=0.5)
        s.add(blender, plan['size'], [0, 0, 0], rows, plan['speed'], lambda u, x, y: plan['pressure'], 0.1, **{'wet_mix.mix_space': 'Paint'})
    return s
