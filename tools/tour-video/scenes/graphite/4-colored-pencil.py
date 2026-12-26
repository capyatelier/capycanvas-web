import math

import numpy as np

from marks import linear, srgb
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-colored-pencil'
CHIP = 'Colored pencil'
SHOWS = 'Two circles of light hatching cross, and heavy pressure works crimson into the blue where they overlap.'
PLAN = {'pencil': 'ColorLead', 'radius': 390, 'apart': 260, 'at': [960, 520], 'lean': [28, 250],
        'cool': [-0.95, 1, ['#a5dcc4', '#39acae', '#2a72bd', '#2f3f94']], 'warm': [0.75, -1, ['#fbd24a', '#f59a2e', '#e2542f', '#c02a4a']],
        'layers': [[64, 0.5, 33, 0.0], [48, 0.75, 31, 0.22], [35, 0.92, 40, 0.5], [27, 1.0, 40, 0.74]],
        'live': [['warm', 2, 2.45], ['cool', 3, 1.6], ['warm', 3, 1.6]], 'gap': 0.1, 'swing': 16, 'paper': 'cold_press', 'tint': '#f6f1e7', 'relief': 75, 'seed': 3}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    r = np.random.default_rng(plan['seed'])
    big = plan['radius']

    def lines(name, layer):
        angle, side, _ = plan[name]
        _, _, gap, least = plan['layers'][layer]
        centre = np.array([plan['at'][0] - side * plan['apart'], plan['at'][1]])
        along = np.array([math.cos(angle), math.sin(angle)])
        across = np.array([-along[1], along[0]])
        depth = lambda p: float(np.clip(0.5 + 0.62 * side * (p[0] - centre[0]) / big + 0.2 * (p[1] - centre[1]) / big, 0, 1))
        v, found = -0.98 * big, []
        while v < 0.98 * big:
            half = math.sqrt(max(big ** 2 - v ** 2, 0)) * r.uniform(0.95, 1.03)
            middle = centre + across * v
            on = [t for t in np.linspace(-1, 1, 40) if depth(middle + along * half * t) >= least]
            if len(on) > 4:
                a, b = middle + along * half * on[0], middle + along * half * on[-1]
                found.append([a, (a + b) / 2 + across * r.normal(6, 5), b])
            v += gap * r.uniform(0.8, 1.2)
        return found, depth

    def press(layer, depth):
        _, gain, _, least = plan['layers'][layer]
        return lambda u, x, y: float(np.clip(gain * (0.18 + 0.95 * (depth((x, y)) - least) / (1.02 - least)), 0.05, 1))

    live = [(name, layer) for name, layer, _ in plan['live']]
    for name, layer in [(name, layer) for layer in range(4) for name in ('cool', 'warm') if (name, layer) not in live]:
        found, depth = lines(name, layer)
        for k, line in enumerate(found):
            s.lay(plan['pencil'], plan['layers'][layer][0], linear(plan[name][2][layer]),
                  paced(line if k % 2 else line[::-1], [[0, 5000], [1, 5000]], press(layer, depth), seed=k, lean=plan['lean']), 0.02)
    s.roll()
    for name, layer, seconds in plan['live']:
        found, depth = lines(name, layer)
        found = [line if k % 2 else line[::-1] for k, line in enumerate(found)]
        turns = [(line[2] + after[0]) / 2 + (line[2] - line[0]) / np.hypot(*(line[2] - line[0])) * plan['swing'] for line, after in zip(found, found[1:])]
        path = [p for line, turn in zip(found, turns) for p in (*line, turn)] + found[-1]
        s.lay(plan['pencil'], plan['layers'][layer][0], linear(plan[name][2][layer]),
              paced(path, [[0, 1800], [0.1, 3200], [0.9, 3200], [1, 1800]], press(layer, depth), seconds=seconds, corner=45, seed=layer, lean=plan['lean']), plan['gap'])
    return s
