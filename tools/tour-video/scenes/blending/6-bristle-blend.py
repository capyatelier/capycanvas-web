import numpy as np

from kits.blending import there_and_back
from kits.painting import sheet, swelling
from marks import linear, textured
from motion import catmull
from pens import trace

TAB = 'blending'
CLIP = 'blending-bristle-blender'
CHIP = 'Bristle Blender'
SHOWS = 'Nine upright stripes of gouache on linen. The Bristle Blender combs across them, there and back, a row at a time, and every seam stays straight and frays like ikat cloth.'
PLAN = {'stripes': ['#1d2f6f', '#f1e2bd', '#c5352f', '#f1e2bd', '#0f7a78', '#f0a52c', '#7a1f4f', '#f1e2bd', '#1d2f6f'], 'left': 330, 'step': 158, 'width': 178,
        'size': 200, 'arc': 6, 'grain': 0.35, 'pull': 0.65, 'follow': 0.3,
        'combs': [[[365, 165], [1560, 164], [338, 181], 0.79, 0.03], [[322, 283], [1602, 280], [362, 305], 0.8, 0.04],
                  [[352, 409], [1548, 405], [330, 421], 0.76, 0.02], [[326, 526], [1610, 530], [372, 547], 0.8, 0.03],
                  [[362, 646], [1556, 646], [336, 661], 0.76, 0.04], [[330, 771], [1596, 767], [366, 788], 0.79, 0.02],
                  [[356, 888], [1564, 892], [332, 903], 0.77, 0.0]]}


def build(plan, mask):
    s = sheet('linen', '#efe6d2', 80, mask=mask)
    r = np.random.default_rng(4)
    for k, colour in enumerate(plan['stripes']):
        x = plan['left'] + plan['step'] * k
        stripe = [(x + r.normal(0, 6), y) for y in np.linspace(110, 960, 6)][::-1 if k % 2 else 1]
        s.add('GouacheFlat', plan['width'], linear(colour), catmull(stripe), 1700, textured(0.97, 0.03, k, 100), 0.04)
    s.roll()
    s.wait(s.rolls_s + 0.3)
    for k, (start, turn, end, seconds, gap) in enumerate(plan['combs']):
        s.lay('BristleBlender', plan['size'], [0, 0, 0], trace(there_and_back(start, turn, end, plan['arc']), seconds=seconds, force=0.85, thin=0.1, law=1.1, follow=plan['follow'], pressure=swelling(1.0, 0.25, k, 110)), gap,
              **{'grain.depth': plan['grain'], 'wet_mix.pull': plan['pull']})
    return s
