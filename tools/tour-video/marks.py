import math

import numpy as np

from motion import catmull

CREAM = dict(paper='cold_press', tint=[0.946, 0.92, 0.855], relief=50, paper_seed=7)
BLEED = {'water_load': 1.0, 'transport.wet_flow': 1.0, 'transport.distance': 96.0}


def steady(level, wobble=0.08):
    return lambda u, x, y: level * (1 + wobble * math.sin(9 * u))


def lively(level, swell=0.12):
    return lambda u, x, y: level * (1 + swell * math.sin(x / 60 + y / 45))


def noise(seed, scale, waves=7):
    r = np.random.default_rng(seed)
    terms = [(math.cos(a) / scale * f, math.sin(a) / scale * f, p) for a, f, p in zip(r.uniform(0, 2 * math.pi, waves), r.uniform(0.6, 1.6, waves), r.uniform(0, 2 * math.pi, waves))]
    norm = math.sqrt(waves / 2)
    return lambda x, y: sum(math.sin(fx * x + fy * y + p) for fx, fy, p in terms) / norm


def textured(level, swell, seed, scale=32):
    field = noise(seed, scale)
    return lambda u, x, y: level * (1 + swell * max(-1.5, min(1.5, field(x, y))) / 1.5)


def blots(seed, scale, low, high, cut=0.3):
    field = noise(seed, scale)
    return lambda u, x, y: low + high * min(1.0, max(0.0, field(x, y) - cut) / (1.2 - cut))


def scribble(cx, cy, rx, ry, turns, drift, seed, n=240, start=None):
    r = np.random.default_rng(seed)
    a0 = r.uniform(0, 2 * math.pi) if start is None else start
    pts = []
    for k in range(n + 1):
        u = k / n
        a = a0 + 2 * math.pi * turns * u
        g = 0.88 + 0.12 * math.sin(1.7 * a + seed)
        pts.append((cx + drift[0] * u + rx * g * math.cos(a), cy + drift[1] * u + ry * g * math.sin(a) * (0.88 + 0.12 * math.cos(1.3 * a))))
    return pts


def spiral(cx, cy, rx, ry, turns, seed, r0=0.18, n=220):
    r = np.random.default_rng(seed)
    a0, k1, k2 = r.uniform(0, 2 * math.pi), r.uniform(0.08, 0.16), r.uniform(1.2, 2.2)
    pts = []
    for k in range(n + 1):
        u = k / n
        a = a0 + 2 * math.pi * turns * u
        g = (r0 + (1 - r0) * u ** 0.8) * (1 + k1 * math.sin(k2 * a + seed))
        pts.append((cx + rx * g * math.cos(a), cy + ry * g * math.sin(a)))
    return pts


def passes(rows, seed, wave=16, reach=0.9):
    pts = []
    for i, (lo, hi, y) in enumerate(rows):
        a, b = (lo, hi) if i % 2 == 0 else (hi, lo)
        for u in np.linspace(0, 1, 40):
            pts.append((a + (b - a) * u, y + wave * math.sin(math.pi * u) * math.sin(math.pi * 2 * u * 1.3 + seed + i)))
        if i < len(rows) - 1:
            lo2, hi2, y2 = rows[i + 1]
            out = 1 if i % 2 == 0 else -1
            b2 = hi2 if out > 0 else lo2
            edge = (max if out > 0 else min)(b, b2) + out * abs(y2 - y) * reach
            p0, p1, p2, p3 = np.array([b, y]), np.array([edge, y]), np.array([edge, y2]), np.array([b2, y2])
            for u in np.linspace(0, 1, 24)[1:-1]:
                q = (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u ** 2 * p2 + u ** 3 * p3
                pts.append((float(q[0]), float(q[1])))
    return pts


def scrub(start, end, size, aspect, turns, seed, bow=0.0, grow=0.0, n=260):
    r = np.random.default_rng(seed)
    waves = [[(r.uniform(0.3, 1), r.uniform(0.6, 2.2), r.uniform(0, 2 * math.pi)) for _ in range(3)] for _ in range(3)]
    smooth = lambda u, terms: sum(a * math.sin(2 * math.pi * f * u + p) for a, f, p in terms) / len(terms)
    base = math.atan2(end[1] - start[1], end[0] - start[0])
    a0 = r.uniform(0, 2 * math.pi)
    pts = []
    for k in range(n + 1):
        u = k / n
        a = a0 + 2 * math.pi * turns * u
        rx = size * (1 + 0.45 * smooth(u, waves[0])) * (1 + grow * (u - 0.5))
        ry = rx * aspect * (1 + 0.5 * smooth(u, waves[1]))
        tilt = base + 0.6 * smooth(u, waves[2])
        lx, ly = rx * math.cos(a), ry * math.sin(a)
        lean = bow * math.sin(math.pi * u)
        cx, cy = start[0] + (end[0] - start[0]) * u - lean * math.sin(base), start[1] + (end[1] - start[1]) * u + lean * math.cos(base)
        pts.append((cx + lx * math.cos(tilt) - ly * math.sin(tilt), cy + lx * math.sin(tilt) + ly * math.cos(tilt)))
    return pts


def gnarl(x, y, heading, length, bend, seed, kink=(6, 20), segment=(50, 130)):
    r = np.random.default_rng(seed)
    h, side = math.radians(heading), int(r.choice([-1, 1]))
    pts, knots, travelled = [(x, y)], [], 0.0
    while travelled < length - 1:
        run = min(r.uniform(*segment), length - travelled)
        steps = max(int(run / 10), 2)
        curve = r.normal(0, 0.004) + bend
        for _ in range(steps):
            h += curve
            x, y = x + run / steps * math.cos(h), y + run / steps * math.sin(h)
            pts.append((x, y))
        travelled += run
        knots.append((x, y))
        side = -side if r.random() < 0.75 else side
        h += side * math.radians(r.uniform(*kink))
    return pts, knots[:-1]


def knotted(top, knots, reach=30):
    def pressure(u, x, y):
        swell = max((math.exp(-((x - a) ** 2 + (y - b) ** 2) / reach ** 2) for a, b in knots), default=0.0)
        return max(0.16, top * (1 - u ** 1.3) * (0.72 + 0.5 * swell + 0.22 * math.sin(math.pi * u) ** 2))
    return pressure


def lens(left, right, top, bottom, gap, lean=0.0, seed=1, ragged=50):
    r = np.random.default_rng(seed)
    rows = []
    for y in np.arange(top, bottom + 1, gap):
        t = (y - top) / max(1, bottom - top)
        inset = (right - left) * 0.22 * (1 - math.sin(math.pi * t)) ** 1.5
        shift = lean * (t - 0.5)
        rows.append((left + inset + shift + r.uniform(-ragged, ragged), right - inset + shift + r.uniform(-ragged, ragged), float(y)))
    return rows


def stepped(stops, count, seed=1, blur=0.35):
    r = np.random.default_rng(seed)
    return [stops[int(min(len(stops) - 1, max(0, (i + 0.5) / count * len(stops) + r.uniform(-blur, blur))))] for i in range(count)]


def lay_lines(s, preset, width, rows, colours, seed, speed=800, bow=10.0, slope=0.0, **settings):
    r = np.random.default_rng(seed)
    for i, ((a, b, y), colour) in enumerate(zip(rows, colours)):
        mid = (a + b) / 2
        pts = [(a + (b - a) * k / 4, y + slope * ((a + (b - a) * k / 4) - mid) + bow * math.sin(math.pi * k / 4) + r.uniform(-4, 4)) for k in range(5)]
        s.add(preset, width * r.uniform(0.9, 1.1), colour, catmull(pts if i % 2 == 0 else pts[::-1]), speed * r.uniform(0.9, 1.1), textured(0.78, 0.2, seed + i, 22), 0.04, **settings)


def squiggle(start, end, amplitude, wavelength, seed, n=400):
    r = np.random.default_rng(seed)
    (x0, y0), (x1, y1) = start, end
    length = math.hypot(x1 - x0, y1 - y0)
    along, across = ((x1 - x0) / length, (y1 - y0) / length), (-(y1 - y0) / length, (x1 - x0) / length)
    reach, pace, drift = noise(seed, length / 3), noise(seed + 1, length / 2), noise(seed + 2, length / 1.5)
    pts, phase = [], r.uniform(0, 2 * math.pi)
    for k in range(n + 1):
        d = length * k / n
        phase += 2 * math.pi * (length / n) / (wavelength * (1 + 0.3 * pace(d, 0) / 1.5))
        lateral = amplitude * (1 + 0.4 * reach(d, 0) / 1.5) * math.sin(phase) * min(1.0, d / wavelength, (length - d) / wavelength + 0.3) + 0.4 * amplitude * drift(d, 0) / 1.5
        pts.append((x0 + along[0] * d + across[0] * lateral, y0 + along[1] * d + across[1] * lateral))
    return pts
