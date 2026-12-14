import math

import numpy as np

from motion import Scene, catmull, follow_edge

TAB = 'watercolor'
CLIP = 'watercolor'
CHIP = 'Wet-in-wet'
SHOWS = 'Two drops: a light wash, darker paint run into it while it is still wet, and a deep charge along one side that bleeds out to the edge.'
PLAN = {
    'paper': 'cold_press', 'tint': [0.946, 0.92, 0.855], 'relief': 50, 'seed': 7, 'flaw_seed': 4,
    'speed': 2200, 'big_brush': 240, 'small_brush': 140, 'floor': 0.5, 'point': 0.04, 'point_curve': 0.9,
    'top_turn': 26, 'top_hub': 0.2, 'base_high': 0.72, 'base_mid': 0.8, 'slant': 0.1, 'dark_exit': 0.8,
    'spiral_v': 0.8, 'spiral_reach': 104, 'spiral_lift': 22,
    'big_shade': 74, 'big_shadow': 0.5, 'big_inset': 26, 'swell': 1.9,
    'small_shade': 56, 'flick_from': 0.9, 'flick_to': 0.5, 'small_inset': 26,
}
LIGHT, DARK, DEEP = [0.11, 0.29, 0.52], [0.05, 0.08, 0.25], [0.025, 0.03, 0.11]
WET = {'water_load': 1.0, 'capacity': 1.8, 'wet_mix.pull': 0.2222222089767456, 'wet_mix.dilution': 0.0, 'wet_mix.density': 1.0,
       'hardness': 1.0, 'watercolor_tip': 'Round'}
SOAKED = {**WET, 'capacity': 3.0, 'wet_mix.amount_of_paint': 1.0}


class Drop:
    def __init__(self, cx, top, width, height, lean, sharp=1.25, angle=0.0, flaw=0.0, seed=0):
        t = np.linspace(0, math.pi, 600)
        hx = np.sin(t) * np.sin(t / 2) ** sharp
        self.hy, self.hx = (1 - np.cos(t)) / 2, hx / hx.max()
        self.cx, self.top, self.width, self.height, self.lean = cx, top, width, height, lean
        self.turn = math.radians(angle)
        r = np.random.default_rng(seed)
        self.swell = {side: [(flaw * a, r.uniform(0.7, 1.6), r.uniform(0, 2 * math.pi)) for a in (0.09, 0.04)] for side in (-1, 1)}
        self.bend = [(flaw * width * a, r.uniform(0.5, 1.1), r.uniform(0, 2 * math.pi)) for a in (0.035,)]
        self.pivot = (cx, top + 0.65 * height)

    def half(self, v):
        return float(np.interp(v, self.hy, self.hx)) * self.width / 2

    def wide(self, v, side):
        if side == 0:
            return self.half(v)
        terms = self.swell[1 if side > 0 else -1]
        return self.half(v) * (1 + sum(a * math.sin(2 * math.pi * f * v + p) for a, f, p in terms) * math.sin(math.pi * min(v * 1.4, 1)))

    def at(self, v, side=0.0, inset=0.0):
        centre = self.cx + self.lean * (1 - v) ** 2.2 + sum(a * math.sin(2 * math.pi * f * v + p) for a, f, p in self.bend) * math.sin(math.pi * v)
        dx, dy = centre + side * max(self.wide(v, side) - inset, 0.0) - self.pivot[0], self.top + v * self.height - self.pivot[1]
        c, s = math.cos(self.turn), math.sin(self.turn)
        return self.pivot[0] + dx * c - dy * s, self.pivot[1] + dx * s + dy * c

    def v_of(self, x, y):
        dx, dy = x - self.pivot[0], y - self.pivot[1]
        c, s = math.cos(self.turn), math.sin(self.turn)
        return float(np.clip((self.pivot[1] - dx * s + dy * c - self.top) / self.height, 0, 1))


def reach(drop, brush, share, floor=0.0):
    least = brush * (0.15 + 0.85 * floor)
    return lambda v: max(min(2 * drop.half(v) / share, brush), least)


def sized(drop, brush, share, cap=0.8, floor=0.02):
    d = reach(drop, brush, share, floor)
    return lambda u, x, y: float(np.clip((d(drop.v_of(x, y)) / brush - 0.15) / 0.85, floor, cap))


def pointed(drop, brush, share, floor, point, curve, span=0.34, cap=0.8):
    d = reach(drop, brush, share, point)
    def pressure(u, x, y):
        v = drop.v_of(x, y)
        least = point + (floor - point) * float(np.clip(v / span, 0, 1)) ** curve
        return float(np.clip((d(v) / brush - 0.15) / 0.85, least, cap))
    return pressure


def eased(pressure, start, span):
    return lambda u, x, y: min(pressure(u, x, y), start + (1 - start) * min(u / span, 1))


def whole(drop, brush, low, floor, plan):
    d = reach(drop, brush, 2.25, floor)
    pts = [drop.at(v) for v in (0.0, 0.05)] + [drop.at(v, -1, d(v) / 2) for v in np.linspace(0.12, low, 8)]
    pts += [drop.at(low + 0.02, -0.3, 0)] + [drop.at(v, 0.0, 0) for v in np.linspace(low - 0.08, 0.26, 6)]
    radius = plan['top_turn']
    hub = np.array(drop.at(plan['top_hub'], 0.0, 0)) + [radius, 0]
    pts += [tuple(hub + radius * np.array([-math.cos(a), -math.sin(a)])) for a in np.radians([0, 45, 90, 135, 180])]
    pts += [drop.at(v, 1, d(v) / 2) for v in np.linspace(0.25, low, 8)] + [drop.at(0.95, 0.25, 0), drop.at(0.95, -0.2, 0)]
    return catmull(pts)


def rows(drop, brush, vs, floor):
    d = reach(drop, brush, 1.8, floor)
    pts = [drop.at(0.0)]
    for i, v in enumerate(vs):
        first = -1 if i % 2 == 0 else 1
        pts += [drop.at(v, first, d(v) / 2), drop.at(v + 0.03, -first, d(v) / 2)]
    last = 1 if len(vs) % 2 == 0 else -1
    pts += [drop.at(0.84, -last, d(0.84) / 2), drop.at(0.93, -last * 0.3, 0), drop.at(0.93, last * 0.3, 0), drop.at(0.84, last, d(0.84) / 2),
            drop.at(0.72, last * 0.9, d(0.72) / 2), drop.at(0.68, last * 0.4, 0)]
    return catmull(pts)


def base(drop, brush, high, middle, floor, slant):
    d = reach(drop, brush, 2.3, floor)
    pts = [drop.at(v, -1, d(v) / 2) for v in np.linspace(high + slant, 0.86, 5)] + [drop.at(0.93, -0.35, 0), drop.at(0.95, 0.1, 0), drop.at(0.92, 0.5, 0)]
    pts += [drop.at(v, 1, d(v) / 2) for v in np.linspace(0.84, high - slant, 5)]
    pts += [drop.at(high - slant + 0.02, 0.3, 0), drop.at(high + 0.04, -0.05, 0), drop.at(middle - 0.02, -0.15, 0), drop.at(middle + 0.04, -0.45, 0)]
    return catmull(pts)


def spiral(drop, centre_v, turns, reach_px, lift):
    cx, cy = drop.at(centre_v, 0.05, 0)
    a = np.linspace(0, 2 * math.pi * turns, 700)
    grow = (a / a[-1]) ** 0.8
    radius = 34 + (reach_px - 34) * grow
    return np.stack([cx + radius * np.cos(a + math.pi), cy + 0.85 * radius * np.sin(a + math.pi) - lift * grow * np.clip(np.cos(a + math.pi), 0, 1)], axis=1)


def shadow(drop, edge, side, v0, turn, inset):
    down = [drop.at(v, side, 0) for v in np.linspace(v0, 0.97, 9)]
    back = [drop.at(v, -side, 0) for v in np.linspace(0.985, turn, 3)]
    return catmull(follow_edge(edge, drop.at(0.72, 0, 0), down + back, inset))


def flick(drop, edge, side, v0, v1, inset):
    under = [drop.at(v, -side, 0) for v in np.linspace(v0, 0.985, 2)]
    up = [drop.at(v, side, 0) for v in np.linspace(0.97, v1, 7)]
    return catmull(follow_edge(edge, drop.at(0.72, 0, 0), under + up, inset))


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=plan['tint'], relief=plan['relief'], paper_seed=plan['seed'], mask=mask)
    big = Drop(cx=1265, top=100, width=540, height=830, lean=-95, sharp=1.6, angle=-5, flaw=1.0, seed=plan['flaw_seed'])
    small = Drop(cx=615, top=200, width=380, height=480, lean=60, sharp=1.35, angle=13, flaw=0.5, seed=plan['flaw_seed'] + 1)
    B, S, speed, floor = plan['big_brush'], plan['small_brush'], plan['speed'], plan['floor']

    s.add('WatercolorWash', B, LIGHT, whole(big, B, 0.84, floor, plan), speed, pointed(big, B, 2.25, floor, plan['point'], plan['point_curve']), 0.14,
          **WET, **{'wet_mix.amount_of_paint': 0.325})
    s.add('WatercolorWash', S * 1.1, LIGHT, rows(small, S * 1.1, [0.16, 0.33, 0.5, 0.66], floor), speed * 0.95, eased(sized(small, S * 1.1, 1.8, floor=floor), 0.22, 0.1), 0.16,
          **WET, **{'wet_mix.amount_of_paint': 0.27625})
    s.add('WatercolorWash', B, DARK, base(big, B, plan['base_high'], plan['base_mid'], 0.5, plan['slant']), speed, sized(big, B, 2.3, floor=0.5), 0.14,
          exit=plan['dark_exit'], **WET, **{'wet_mix.amount_of_paint': 0.625})
    s.add('WatercolorWash', S, DARK, spiral(small, plan['spiral_v'], 1.7, plan['spiral_reach'], plan['spiral_lift']), speed * 0.75,
          lambda u, x, y: 0.55 + 0.25 * math.sin(math.pi * min(u * 3.0, 1) / 2), 0.16, **WET, **{'wet_mix.amount_of_paint': 0.6875})

    edge = s.painted()
    swell = lambda u, x, y: 0.32 + 0.55 * math.sin(math.pi * u ** plan['swell'])
    s.add('Charger', plan['big_shade'], DEEP, shadow(big, edge, 1, plan['big_shadow'], 0.84, plan['big_inset']), speed, swell, 0.12, **SOAKED)
    fade = lambda u, x, y: 0.3 + 0.55 * (1 - u) ** 1.3 * min(u * 8, 1) ** 0.5
    s.add('Charger', plan['small_shade'], DEEP, flick(small, edge, 1, plan['flick_from'], plan['flick_to'], plan['small_inset']), speed * 1.25, fade, **SOAKED)
    return s
