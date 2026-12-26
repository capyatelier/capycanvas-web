import numpy as np

from kits.graphite import contour_sweeps, drop_edge, lay_marks, store_drops
from marks import textured
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-pencil-shading'
CHIP = 'Pencil shading'
SHOWS = 'Pencil hatching gets heavier along the edges until a flat outline turns into a clear drop of water.'
PLAN = {'from': [1160, 662], 'to': [762, 436], 'zoom': 0.84, 'drop': [636, 569], 'radius': 302, 'flat': 0.54, 'light': 0.88,
        'graphite': [0.02416, 0.02416, 0.02732], 'side': [32, 228], 'point': [58, 228],
        'shadow': [['GrainPencil', 50, 0.76, [0.08, 0.28, 0.5], 1.45, 3, 0], ['GrainPencil', 40, 0.66, [0.04, 0.17], 0.8, 4, 1]],
        'body': [['GrainPencil', 48, 0.75, [0.08, 0.25, 0.43, 0.62], 1.75, 5, 0], ['GrainPencil', 36, 0.73, [0.02, 0.1], 0.8, 6, 0]],
        'glints': [[532, 457, 74], [606, 414, 74]], 'fade': 300,
        'line': ['GrainPencil', 17, 0.8, [205, 238, 258, 266, 271, 276], 0.55], 'gap': 0.08,
        'paper': 'hot_press', 'tint': [0.968, 0.955, 0.925], 'relief': 60, 'paper_seed': 7}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=plan['tint'], relief=plan['relief'], paper_seed=plan['paper_seed'], mask=mask)
    edge = lambda a: drop_edge(a, plan['drop'], plan['radius'])
    onto = (np.array(plan['from']), np.array(plan['to']))
    marks = store_drops()
    lay_marks(s, [m for m in marks if m['drop']], plan['zoom'], onto)
    lay_marks(s, [m for m in marks if not m['drop'] and (m['stage'] < 2 or (m['stage'] == 2 and m['samples'][:, 3].max() < plan['flat']))], plan['zoom'], onto, force=plan['light'])
    for a, b in ((135, 275), (268, 420), (400, 505)):
        ring = edge(np.linspace(a, b, 40))
        s.lay('Pencil', 11, plan['graphite'], paced(np.c_[ring.real, ring.imag], [[0, 1800], [1, 1800]], lambda u, x, y: 0.55, lean=plan['point']), 0.05)
    s.roll()

    centre = complex(*plan['drop'])
    ring = edge(np.linspace(-135, 245, 900)) - centre

    def cast(u, depth):
        unit = np.exp(1j * np.radians(-22 + 154 * u))
        inner = np.interp(np.degrees(np.angle(unit)), np.degrees(np.angle(ring)), abs(ring), period=360)
        d = (0.34 + 0.42j) * np.conj(unit)
        outer = plan['radius'] * (d.real + np.sqrt(1.15 ** 2 - d.imag ** 2))
        return centre + unit * (inner + 16 + depth * max(0, outer - inner - 16))

    def rim(u, depth):
        p = edge(140 + 121 * u)
        return p + (centre - p) * (0.075 + depth * (0.35 + 0.65 * np.sin(np.pi * (0.25 + 0.72 * u))))

    def shade(place, tool, size, force, depths, seconds, seed, first):
        grain = textured(force, 0.16, seed, 160)
        lift = lambda x, y: min(np.clip((np.hypot(x - gx, (y - gy) * 1.25) / reach - 0.55) * 2.2, 0, 1) for gx, gy, reach in plan['glints'])
        away = lambda x, y: abs(ring + centre - complex(x, y)).min()
        s.lay(tool, size, plan['graphite'], paced(contour_sweeps(place, depths, seed, first), [[0, 1300], [0.15, 2400], [0.85, 2700], [1, 1500]],
                                                  lambda u, x, y: grain(u, x, y) * lift(x, y) * max(0.4, 1 - away(x, y) / plan['fade']),
                                                  seconds=seconds, corner=110, seed=seed, land=0.05, lift=0.06, lean=plan['side']), plan['gap'])

    for row in plan['shadow']:
        shade(cast, *row)
    for row in plan['body']:
        shade(rim, *row)
    tool, size, force, stops, seconds = plan['line']
    p = edge(np.interp(np.linspace(0, 1, 60), np.linspace(0, 1, len(stops)), stops))
    p += (centre - p) * 0.03
    s.lay(tool, size, plan['graphite'], paced(np.c_[p.real, p.imag], [[0, 1100], [0.6, 1700], [1, 1300]], textured(force, 0.2, 9, 120), seconds=seconds, corner=90, land=0.1, lift=0.08, lean=plan['side']))
    return s
