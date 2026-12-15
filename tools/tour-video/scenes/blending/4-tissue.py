import numpy as np

from marks import hairpins, noise, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-tissue'
CHIP = 'Tissue'
SHOWS = 'A dense pencil scribble, near-black and broad at the left, mid-grey through the middle and light, thin and tall across it all, wiped back and forth with a large tissue into a soft grey haze.'
PLAN = {'line': 'ShadingPencil', 'thin': 'Charcoal', 'graphite': [0.014, 0.013, 0.012],
        'layers': [[40, 50, [1.0, 1.0], [470, 660], [312, 325], [260, 340], [30, 42], [6, 6], 5],
                   [40, 48, [1.0, 0.95], [480, 640], [318, 328], [220, 300], [34, 46], [5, 5], 4],
                   [40, 40, [0.76, 0.6], [560, 1090], [345, 375], [250, 380], [26, 44], [6, 9], 6],
                   [78, 18, [0.48, 0.32], [410, 1560], [355, 370], [200, 540], [14, 30], [9, 13], 7],
                   [78, 16, [0.38, 0.26], [440, 1540], [365, 385], [180, 500], [24, 44], [8, 11], 8]],
        'lean': [14, 24], 'scribble_speed': 1400,
        'tissue': 'Tissue', 'size': 420, 'speed': 1500, 'pressure': 0.85, 'rub': {'blender.rate': 7.0, 'wet_mix.pull': 0.8},
        'wipes': [[820, 1180, 378, 0.3], [1290, 1010, 388, 0.6]],
        'paper': 'cold_press', 'tint': '#f4f1e8', 'relief': 100}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for k, (tilt, width, (heavy, light), (x0, x1), (y0, y1), height, step, legs, seed) in enumerate(plan['layers']):
        r = np.random.default_rng(seed)
        lead = plan['line'] if tilt < 60 else plan['thin']
        s.hand.tilt = (tilt, 262.0)
        field = noise(30 + k, 45)
        level = lambda u, x, y, a=heavy, b=light, x0=x0, x1=x1, f=field: (a + (b - a) * min(1.0, max(0.0, (x - x0) / (x1 - x0)))) * (1 + 0.18 * max(-1.5, min(1.5, f(x, y))) / 1.5)
        middle = lambda x, x0=x0, x1=x1, y0=y0, y1=y1: y0 + (y1 - y0) * (x - x0) / (x1 - x0)
        a, j = x0, 0
        while x1 - a > step[1]:
            b = min(x1, a + r.uniform(*legs) * np.mean(step) / 2)
            path, rev = hairpins(a, b, middle, height, step, 10 * seed + j, lean=plan['lean'] if tilt < 60 else (6, 32), bow=(0.02, 0.08), back=0.12 if tilt < 60 else 0.25)
            s.add(lead, width, plan['graphite'], path, plan['scribble_speed'] * r.uniform(0.85, 1.15), level, r.uniform(0.08, 0.2), exit=r.uniform(0.3, 0.6), reversals=rev)
            a, j = b - r.uniform(0, 30), j + 1
    s.roll()
    for k, (x0, x1, y, gap) in enumerate(plan['wipes']):
        path, rev = hairpins(x0, x1, lambda x, y=y: y, (300, 390), (55, 105), 40 + k, lean=(-4, 10), bow=(0.02, 0.06), back=0.0, ease=(0.1, 0.25))
        s.add(plan['tissue'], plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.2, 60 + k, 45), gap, exit=0.4, reversals=rev, **plan['rub'])
    return s
