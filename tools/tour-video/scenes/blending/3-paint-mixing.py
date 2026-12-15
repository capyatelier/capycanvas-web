import math

from marks import linear, scrub, srgb, sway, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-paint-mixing'
CHIP = 'Paint mixing'
SHOWS = 'Yellow and blue gouache already on toned canvas, worked together with the gouache\'s own rough stamp as a smudge until green opens between them.'
PLAN = {'line': 'OpaqueGouache', 'width': 250, 'yellow': '#f4cc0c', 'blue': '#2a86d4', 'size': 170, 'speed': 1000, 'pressure': 0.8,
        'paper': 'canvas', 'tint': '#c9b793', 'relief': 100}


def stroke(level, seed):
    field = textured(level, 0.35, seed, 34)
    return lambda u, x, y: field(u, x, y) * min(0.6 + 0.4 * u / 0.12, 1.0, 0.1 + 0.9 * max(0.0, (1 - u) / 0.35) ** 0.8)


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    w, yellow, blue = plan['width'], linear(plan['yellow']), linear(plan['blue'])
    s.add(plan['line'], w, yellow, sway([(360, 515), (620, 418), (880, 350), (1160, 290), (1420, 240)], 16, 3), 1000, stroke(0.92, 4), 0.15, exit=0.6)
    s.add(plan['line'], w * 0.8, yellow, sway([(430, 330), (700, 262), (960, 222)], 12, 5), 1000, stroke(0.85, 5), 0.15, exit=0.6)
    s.add(plan['line'], w, blue, sway([(520, 660), (800, 560), (1080, 470), (1360, 400), (1620, 340)], 16, 6), 1000, stroke(0.92, 7), 0.15, exit=0.6)
    s.add(plan['line'], w * 0.8, blue, sway([(900, 730), (1180, 650), (1460, 560)], 12, 8), 1000, stroke(0.85, 8), 0.15, exit=0.6)
    s.roll()
    s.wait(s.rolls_s + 0.4)
    mix = {'execution': 'Smudge', 'wet_mix.amount_of_paint': 0.0, 'wet_mix.mix_space': 'Paint', 'wet_mix.pull': 0.9}
    s.add(plan['line'], plan['size'], [0, 0, 0], scrub((660, 490), (1010, 415), 95, 0.7, 2.6, 3, bow=-15), plan['speed'], textured(plan['pressure'], 0.3, 3, 60), 0.15, **mix)
    s.add(plan['line'], plan['size'], [0, 0, 0], scrub((1070, 400), (1370, 335), 105, 0.6, 2.2, 11, bow=20), plan['speed'], textured(plan['pressure'], 0.3, 4, 60), 0.1, **mix)
    return s
