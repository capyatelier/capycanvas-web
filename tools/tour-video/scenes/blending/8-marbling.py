import math

import numpy as np

from marks import circling, linear, srgb, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-marbling'
CHIP = 'Marbling'
SHOWS = 'Five large, overlapping hand-drawn blobs of indigo, terracotta, teal, ochre and rose, then the Marbling brush drawn through them with intent: a long S-curve, a tight curl, a wavy combing pass and a run of loops, each at its own pace with uneven pauses, until the colours twist into marbled veins and curls.'
PLAN = {'line': 'GPen', 'pen': 96, 'size': 150, 'pressure': 0.9,
        'blobs': [['#2b3a8c', 690, 370, 165, 0.1, 1], ['#d2593a', 905, 315, 130, -0.2, 2], ['#1f8a8a', 1085, 430, 150, 0.3, 3],
                  ['#e2a93b', 1270, 335, 120, -0.1, 4], ['#c94f7c', 830, 520, 105, 0.2, 5]],
        'moves': [['s', [[760, 600], [650, 430], [640, 310], [800, 265], [930, 360], [1060, 480], [1180, 400], [1300, 300]], 1700, 0.12],
                  ['curl', [690, 370, 95, 1.4], 1800, 0.06],
                  ['wave', [560, 1360, 455, 40, 170], 2100, 0.36],
                  ['loops', [840, 1300, 305, 62, 3], 1400, 0.2],
                  ['curl', [830, 522, 68, 1.2], 2000, 0.0]],
        'paper': 'drawing_paper', 'tint': '#f3efe6', 'relief': 40}


def blob(cx, cy, radius, turn, seed, pen, n=360):
    r = np.random.default_rng(seed)
    lumps = [(r.uniform(0.05, 0.1), f, r.uniform(0, 2 * math.pi)) for f in (2, 3)]
    turns = max(1.5, (radius - pen * 0.4) / (pen * 0.7))
    pts = []
    for k in range(n + 1):
        u = k / n
        a = 2 * math.pi * turns * u + turn
        g = (0.32 + 0.68 * u) * (radius - pen * 0.4) * (1 + sum(amp * math.sin(f * a + p) for amp, f, p in lumps))
        pts.append((cx + g * math.cos(a), cy + 0.9 * g * math.sin(a)))
    return pts


def loops(x0, x1, y, radius, count):
    t = np.linspace(0, 2 * math.pi * count, 60 * count)
    travel = (x1 - x0) / (2 * math.pi * count)
    return [(x0 + travel * a - radius * 1.25 * math.sin(a), y - radius * math.cos(a) + 8 * math.sin(a / 3)) for a in t]


def move(kind, spec):
    if kind == 's':
        return [tuple(q) for q in catmull(spec, per=30)]
    if kind == 'curl':
        cx, cy, radius, turns = spec
        return circling(cx, cy, radius, turns, int(cx), wander=0.15, inner=0.25)
    if kind == 'wave':
        a, b, y, amp, wave = spec
        return [(x, y + amp * math.sin(2 * math.pi * (x - a) / wave)) for x in np.linspace(a, b, 160)]
    return loops(*spec)


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for colour, cx, cy, radius, turn, seed in plan['blobs']:
        s.add(plan['line'], plan['pen'], linear(colour), blob(cx, cy, radius, turn, seed, plan['pen']), 900, textured(0.9, 0.12, seed, 40), 0.05, exit=0.4)
        s.add(plan['line'], radius * 0.8, linear(colour), [(cx + radius * 0.3 * v * math.cos(turn), cy + radius * 0.3 * v * math.sin(turn)) for v in np.linspace(-1, 1, 24)], 500, textured(0.9, 0.1, seed + 9, 40), 0.05, exit=0.3)
    s.roll()
    s.wait(s.rolls_s + 0.2)
    r = np.random.default_rng(8)
    for k, (kind, spec, speed, gap) in enumerate(plan['moves']):
        s.add('Marbling', plan['size'], [0, 0, 0], move(kind, spec), speed * r.uniform(0.9, 1.1), textured(plan['pressure'], 0.3, 40 + k, 26), gap, exit=r.uniform(0.4, 0.8))
    return s
