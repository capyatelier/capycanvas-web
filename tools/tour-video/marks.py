import math

import numpy as np

from motion import catmull

CREAM = dict(paper='cold_press', tint=[0.946, 0.92, 0.855], relief=50, paper_seed=7)
BLEED = {'water_load': 1.0, 'transport.wet_flow': 1.0, 'transport.distance': 96.0}


def srgb(code):
    return [int(code[i:i + 2], 16) / 255 for i in (1, 3, 5)]


def linear(code):
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb(code)]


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


def hatch(edge, start, end, seed, tilt=25.0, spread=12.0, up=(50, 95), down=(45, 90), turn=(16, 28), bow=6.0, rise=True, back=False):
    if back:
        return [(-x, y) for x, y in hatch(lambda x: edge(-x), -start, -end, seed, -tilt, spread, up, down, turn, bow, rise)]
    r = np.random.default_rng(seed)
    lean = lambda k: math.radians(tilt + r.uniform(-spread, spread)) + (-1 if k % 2 == 0 else 1) * math.pi / 2
    k = 0 if rise else 1
    pos, h = np.array([start, edge(start) + (r.uniform(*down) if rise else -r.uniform(*up))]), lean(k)
    pts = [tuple(pos)]
    while pos[0] < end:
        d = np.array([math.cos(h), math.sin(h)])
        goal = edge(pos[0]) - r.uniform(*up) if k % 2 == 0 else edge(pos[0]) + r.uniform(*down)
        length = max((goal - pos[1]) / d[1], 20.0)
        side, sway = np.array([-d[1], d[0]]), r.uniform(-bow, bow)
        pts += [tuple(pos + d * length * u + side * sway * math.sin(math.pi * u)) for u in np.linspace(0, 1, 12)[1:]]
        pos = pos + d * length
        nxt = lean(k + 1)
        sweep = (nxt - h) % (2 * math.pi) if k % 2 == 0 else -((h - nxt) % (2 * math.pi))
        radius, sign = r.uniform(*turn), (1 if sweep > 0 else -1)
        centre = pos + radius * np.array([math.cos(h + sign * math.pi / 2), math.sin(h + sign * math.pi / 2)])
        arc = [centre + radius * np.array([math.cos(h - sign * math.pi / 2 + f), math.sin(h - sign * math.pi / 2 + f)]) for f in np.linspace(0, sweep, 14)[1:]]
        pts += [tuple(p) for p in arc]
        pos, h, k = arc[-1], nxt, k + 1
    return pts


def sway(points, amp, seed, every=170):
    r = np.random.default_rng(seed)
    base = catmull(points)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(base, axis=0), axis=1))])
    stops = [0.0]
    while stops[-1] + every * 0.75 < s[-1]:
        stops.append(stops[-1] + every * r.uniform(0.7, 1.35))
    stops[-1] = s[-1]
    out = []
    for k, d in enumerate(stops):
        i = min(int(np.searchsorted(s, d)), len(base) - 2)
        t = (base[i + 1] - base[i]) / np.linalg.norm(base[i + 1] - base[i])
        off = 0.0 if k in (0, len(stops) - 1) else (1 if k % 2 else -1) * amp * r.uniform(0.5, 1.2)
        out.append((np.interp(d, s, base[:, 0]) - off * t[1], np.interp(d, s, base[:, 1]) + off * t[0]))
    return catmull(out)


def filleted(points, radius, step=4.0):
    pts = [np.array(p, dtype=float) for p in points]
    out = [pts[0]]
    for a, p, b in zip(pts, pts[1:], pts[2:]):
        u, v = a - p, b - p
        lu, lv = float(np.linalg.norm(u)), float(np.linalg.norm(v))
        u, v = u / lu, v / lv
        theta = math.acos(max(-1.0, min(1.0, float(u @ v))))
        if theta > math.pi - 1e-3:
            out.append(p)
            continue
        t = min(radius / math.tan(theta / 2), 0.45 * lu, 0.45 * lv)
        r = t * math.tan(theta / 2)
        centre = p + (u + v) / np.linalg.norm(u + v) * (r / math.sin(theta / 2))
        a1, a2 = [math.atan2(*(q - centre)[::-1]) for q in (p + u * t, p + v * t)]
        sweep = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
        n = max(3, int(abs(sweep) * r / step))
        out += [centre + r * np.array([math.cos(a1 + sweep * k / n), math.sin(a1 + sweep * k / n)]) for k in range(n + 1)]
    out.append(pts[-1])
    dense = []
    for p, q in zip(out, out[1:]):
        n = max(1, int(np.linalg.norm(q - p) / step))
        dense += [tuple(map(float, p + (q - p) * k / n)) for k in range(n)]
    return dense + [tuple(map(float, out[-1]))]


def along(line):
    pts = np.array(line, dtype=float)
    seg = np.diff(pts, axis=0)
    lens = np.hypot(seg[:, 0], seg[:, 1])
    cum = np.concatenate([[0.0], np.cumsum(lens)])

    def at(s):
        s = min(max(s, 0.0), cum[-1])
        i = min(int(np.searchsorted(cum, s, 'right')) - 1, len(seg) - 1)
        d = seg[i] / lens[i]
        return pts[i] + d * (s - cum[i]), d
    return at, float(cum[-1])


def zigzag(line, reach, step, seed, tip=(44, 70), back=0.0, sides=(1.0, 1.0), first=1, lean=(0.0, 0.0)):
    at, length = along(line)
    r = np.random.default_rng(seed)
    tips, s, side, way = [], 0.0, first, 1.0
    while 0.0 <= s <= length:
        w, h, angle = r.uniform(*tip), r.uniform(*reach) * sides[0 if side > 0 else 1], math.radians(r.uniform(*lean))
        p, d = at(s)
        d = way * d
        across = np.array([-d[1], d[0]]) * way
        leg = across * math.cos(angle) + d * math.sin(angle)
        ahead = d * math.cos(angle) - across * math.sin(angle)
        start = p + leg * side * h / math.cos(angle)
        tips.append([tuple(map(float, start)), tuple(map(float, start + ahead * w))])
        if r.random() < back:
            way = -way
        s += way * (w + r.uniform(*step))
        side = -side
    return tips


def circling(cx, cy, radius, turns, seed, wander=0.25, inner=0.35, rate=(0.7, 1.4)):
    r = np.random.default_rng(seed)
    size, speed, drift = noise(seed, 1.0), noise(seed + 1, 1.0), noise(seed + 2, 1.0)
    pts, a, u = [], r.uniform(0, 2 * math.pi), 0.0
    total = 2 * math.pi * turns
    while u < total:
        k = u / total
        g = radius * (inner + (1 - inner) * (0.5 + 0.5 * size(k * 3.1, 0.4)))
        ox, oy = radius * wander * drift(k * 2.3, 0.0), radius * wander * drift(0.0, k * 2.3 + 5)
        pts.append((cx + ox + g * math.cos(a), cy + oy + 0.92 * g * math.sin(a)))
        da = 0.06 * (rate[0] + (rate[1] - rate[0]) * (0.5 + 0.5 * speed(k * 4.0, 1.0)))
        a += da
        u += da
    return pts


def gesture(tips, radius, seed, bow=(0.03, 0.08), arch=(0.0, -1.0), ease=(0.04, 0.14), step=4.0):
    r = np.random.default_rng(seed)
    up = np.array(arch, dtype=float)
    bent, marks = [], []
    for k, (p0, p1) in enumerate(tips):
        p0, p1 = np.array(p0, dtype=float), np.array(p1, dtype=float)
        if bent:
            a = bent[-1]
            d = p0 - a
            n = np.array([-d[1], d[0]]) / np.linalg.norm(d)
            n = n if n @ up >= 0 else -n
            bent.append(a + d * r.uniform(0.4, 0.6) + n * r.uniform(*bow) * np.linalg.norm(d))
        bent += [p0, p1] if len(tips) == 1 else [p1] if k == 0 else [p0] if k == len(tips) - 1 else [p0, p1]
        if 0 < k < len(tips) - 1 or len(tips) == 1:
            marks.append((p0 + p1) / 2)
    path = np.array(filleted(bent, radius, step))
    s = np.concatenate([[0.0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])
    reversals, i = [], 0
    for m in marks:
        d = np.hypot(*(path[i:] - m).T)
        i += int(np.argmin(d[:max(8, int(len(d) * 0.6))]))
        reversals.append((float(s[i] / s[-1]), float(r.uniform(*ease))))
    return [tuple(q) for q in path], reversals


def lifts(points, sizes, seed):
    r = np.random.default_rng(seed)
    groups, i = [], 0
    while i < len(points) - 1:
        n = int(r.integers(sizes[0], sizes[1] + 1))
        n = len(points) - 1 - i if len(points) - 1 - i - n < 2 else n
        groups.append(points[i:i + n + 1])
        i += n
    return [g for g in groups if len(g) >= 2]


def work(s, preset, size, tips, speed, level, seed, groups=(3, 5), radius=24, gap=0.2, exit=(0.3, 0.6), bow=(0.03, 0.08), arch=(0.0, -1.0), swell=0.2, scale=120, file=None, **settings):
    r = np.random.default_rng(seed)
    for k, group in enumerate(lifts(tips, groups, seed)):
        path, rev = gesture(group, radius, seed * 31 + k, bow=bow, arch=arch)
        s.add(preset, size, [0, 0, 0], path, speed * r.uniform(0.85, 1.15), textured(level, swell, seed * 7 + k, scale), gap * r.uniform(0.7, 1.4),
              exit=r.uniform(*exit), reversals=rev, **settings)
        if file:
            s.strokes[-1]['brush']['file'] = file


def hairpins(x0, x1, middle, height, step, seed, lean=(14.0, 24.0), bow=(0.01, 0.05), back=0.12, ease=(0.08, 0.2)):
    r = np.random.default_rng(seed)
    tips, x, up, way = [], x0, bool(r.integers(2)), 1.0 if x1 >= x0 else -1.0
    while (x1 - x) * way >= 0 or len(tips) < 3:
        y = middle(x) + r.uniform(*height) / 2 * (-1 if up else 1)
        tips.append(np.array([x + (middle(x) - y) * math.tan(math.radians(r.uniform(*lean))), y]))
        x += way * r.uniform(*step) * (-0.5 if r.random() < back else 1.0)
        up = not up
    bend = r.choice([-1.0, 1.0])
    points = [tips[0]]
    for a, b in zip(tips, tips[1:]):
        points += [(a + b) / 2 + np.array([bend * r.uniform(*bow) * np.linalg.norm(b - a), 0.0]), b]
    path = catmull(points, per=24)
    s = np.concatenate([[0.0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])
    reversals = [(float(s[2 * k * 24] / s[-1]), float(r.uniform(*ease))) for k in range(1, len(tips) - 1)]
    return [tuple(map(float, q)) for q in path], reversals


def sweeps(y0, y1, centre, length, step, seed, **settings):
    path, reversals = hairpins(y0, y1, lambda y: centre, length, step, seed, **settings)
    return [(x, y) for y, x in path], reversals
