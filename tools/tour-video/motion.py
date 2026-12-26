import math
from pathlib import Path

import numpy as np

HZ = 240
LEAD_S = 0.5
LAST_HOLD_S = 0.5
ABRUPT_DEG_PER_S = 1800
SHARPEST_DEG_PER_30PX = 110
REVERSAL_SPEED = 0.25
SWELLS_PER_400PX = 1.5
PRESS_SWING = 0.35
PRESS_SWING_S = 0.1
TOP_SPEED = 4500


def catmull(points, per=40):
    p = [points[0]] + list(points) + [points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = map(np.array, p[i - 1:i + 3])
        for s in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (-p0 + 3 * p1 - 3 * p2 + p3) * s ** 3))
    out.append(np.array(points[-1]))
    return np.array(out)


def ripple(x, rng, *bands):
    return sum(a * np.sin(2 * math.pi * x / rng.uniform(lo, hi) + rng.uniform(0, 2 * math.pi)) for a, lo, hi in bands)


def rounded(path, sigma):
    seg = np.linalg.norm(np.diff(path, axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    u = np.linspace(0, s[-1], int(s[-1] / 2) + 2)
    even = np.stack([np.interp(u, s, path[:, 0]), np.interp(u, s, path[:, 1])], axis=1)
    k = max(int(3 * sigma / 2), 1)
    w = np.exp(-0.5 * (np.arange(-k, k + 1) * 2 / sigma) ** 2)
    w /= w.sum()
    padded = np.pad(even, ((k, k), (0, 0)), mode='edge')
    return np.stack([np.convolve(padded[:, i], w, mode='valid') for i in (0, 1)], axis=1)


def distinct(path):
    seg = np.linalg.norm(np.diff(path, axis=0), axis=1)
    return path[np.concatenate([[True], seg > 1e-6])]


def movements(s, heading, speed, r, exit=None, reversals=None):
    if reversals is None:
        h_back = np.interp(s - 25, s, heading)
        h_ahead = np.interp(s + 25, s, heading)
        turn = np.abs(h_ahead - h_back)
        peaks = [i for i in range(1, len(s) - 1) if turn[i] > 0.6 and turn[i] >= turn[i - 1] and turn[i] >= turn[i + 1]]
        joints = []
        for i in sorted(peaks, key=lambda i: -turn[i]):
            if s[i] > 40 and s[-1] - s[i] > 40 and all(abs(s[i] - s[j]) > 70 for j in joints):
                joints.append(i)
        joints.sort()
        reversals = [(s[i] / s[-1], float(np.clip(1 - turn[i] / math.pi, 0.16, 0.92) ** 0.9)) for i in joints]
    bounds = [0.0] + [u * s[-1] for u, _ in reversals] + [s[-1]]
    ease = [e for _, e in reversals]
    peak = [speed * math.exp(r.normal(0, 0.11)) * float(np.clip(((b - a) / 300) ** 0.2, 0.72, 1.08)) for a, b in zip(bounds, bounds[1:])]
    at = [speed * r.uniform(0.02, 0.06)] + [e * min(p, q) for e, p, q in zip(ease, peak, peak[1:])] + [peak[-1] * (exit if exit is not None else r.uniform(0.08, 0.45))]
    v = np.empty_like(s)
    for k, (a, b) in enumerate(zip(bounds, bounds[1:])):
        top = r.uniform(0.36, 0.56)
        inside = (s >= a) & (s <= b)
        x = (s[inside] - a) / max(b - a, 1e-6)
        rise = at[k] + (peak[k] - at[k]) * np.sin(np.pi / 2 * np.clip(x / top, 0, 1)) ** (2 / 3)
        fall = at[k + 1] + (peak[k] - at[k + 1]) * np.sin(np.pi / 2 * np.clip((1 - x) / (1 - top), 0, 1)) ** (2 / 3)
        v[inside] = np.where(x < top, rise, fall)
    return np.maximum(v, speed * 0.02)


class Hand:
    def __init__(self, seed=11, law_radius=300, omega=900, tilt=(63.0, 262.0)):
        self.rng = np.random.default_rng(seed)
        self.law_radius, self.omega, self.tilt = law_radius, omega, tilt

    def stroke(self, path, speed, pressure, round_px=0.0, exit=None, reversals=None):
        r = np.random.default_rng(int(self.rng.integers(1 << 30)))
        path = distinct(np.asarray(path, dtype=float))
        if round_px > 0:
            path = rounded(path, round_px)
        path = distinct(path)
        seg = np.linalg.norm(np.diff(path, axis=0), axis=1)
        s = np.concatenate([[0], np.cumsum(seg)])
        heading = np.unwrap(np.arctan2(*np.gradient(path, s, axis=0)[:, ::-1].T))
        curvature = np.abs(np.convolve(np.gradient(heading, s), np.ones(7) / 7, mode='same'))
        bend = np.maximum(curvature, 1e-4)
        v = np.minimum(movements(s, heading, speed, r, exit, reversals), speed * (self.law_radius * bend) ** (-1 / 3))
        v = np.minimum(v, math.radians(self.omega) / bend)
        v = np.convolve(np.pad(v, 4, mode='edge'), np.ones(9) / 9, mode='valid')
        t = np.concatenate([[0], np.cumsum(seg / np.maximum((v[1:] + v[:-1]) / 2, 1))])
        times = np.arange(0, t[-1], 1 / HZ)
        xs, ys = np.interp(times, t, path[:, 0]), np.interp(times, t, path[:, 1])
        vs = np.interp(times, t, v)
        u = times / t[-1]
        base = np.array([pressure(a, x, y) for a, x, y in zip(u, xs, ys)])
        attack = (1 - np.exp(-times / r.uniform(0.035, 0.06))) * (1 + r.uniform(0.04, 0.1) * np.exp(-((times - 0.1) / 0.05) ** 2))
        drift = 1 + ripple(times, r, (0.08, 0.8, 1.6), (0.035, 0.25, 0.45)) - r.uniform(0.04, 0.1) * u
        press = 0.1 * (1 - np.clip(vs / speed, 0, 1))
        lift = np.clip((t[-1] - times) / r.uniform(0.06, 0.12), 0, 1) ** 1.4
        p = np.clip((base * drift + press) * attack, 0.03, 1.0) * np.maximum(lift, 0.12)
        window = min(41, len(times))
        turn = np.convolve(np.sin(np.interp(times, t, heading)), np.ones(window) / window, mode='same')
        alt = self.tilt[0] + ripple(times, r, (3.0, 1.2, 2.2)) - 9 * (p - 0.6)
        az = self.tilt[1] + ripple(times, r, (6, 1.5, 3.0)) + 8 * turn
        return [[round(float(a), 5), round(float(x), 2), round(float(y), 2), round(float(q), 4), round(float(b), 2), round(float(c), 2)]
                for a, x, y, q, b, c in zip(times, xs, ys, p, alt, az)]

    def pause(self, gap):
        return gap * self.rng.uniform(0.75, 1.4)


def inside(mask, point):
    return 0 <= point[0] < mask.shape[1] and 0 <= point[1] < mask.shape[0]


def follow_edge(mask, centre, points, inset):
    if mask is None:
        return points
    c = np.array(centre)
    rays = []
    for p in points:
        u = (np.array(p) - c) / np.linalg.norm(np.array(p) - c)
        r = 0
        while inside(mask, c + u * (r + 1)) and mask[int(c[1] + u[1] * (r + 1)), int(c[0] + u[0] * (r + 1))]:
            r += 1
        rays.append((u, r))
    radii = np.convolve(np.pad([r for _, r in rays], 1, mode='edge'), np.ones(3) / 3, mode='valid')
    return [tuple(c + u * (r - inset)) for (u, _), r in zip(rays, radii)]


class Scene:
    def __init__(self, width=1920, height=1080, paper='cold_press', tint=(0.957, 0.945, 0.91), relief=100, paper_seed=7,
                 loop_s=7.0, round=0.04, mask=None, **hand):
        self.canvas = {'width_px': width, 'height_px': height, 'paper_seed': paper_seed, 'paper': paper,
                       'paper_color_srgb': list(tint), 'paper_relief': relief}
        self.hand, self.round, self.loop_s, self.mask = Hand(**hand), round, loop_s, mask
        self.strokes, self.t, self.masked_from, self.rolls_s = [], 0.0, None, 0.0

    def painted(self):
        if self.masked_from is None:
            self.masked_from = len(self.strokes)
        return self.mask

    def add(self, preset, diameter, colour, path, speed, pressure, gap=0.0, exit=None, reversals=None, **settings):
        samples = self.hand.stroke(path, speed, pressure, round_px=self.round * diameter, exit=exit, reversals=reversals)
        brush = {'preset': preset, 'diameter_px': diameter, 'overrides': settings}
        self.strokes.append({'start_s': round(self.t, 4), 'brush': brush, 'color_linear': list(colour), 'samples': samples})
        self.t += samples[-1][0] + self.hand.pause(gap)

    def lay(self, preset, diameter, colour, samples, gap=0.0, **settings):
        brush = {'preset': preset, 'diameter_px': diameter, 'overrides': settings}
        self.strokes.append({'start_s': round(self.t, 4), 'brush': brush, 'color_linear': list(colour), 'samples': samples})
        self.t += samples[-1][0] + self.hand.pause(gap)

    def roll(self, gap=0.3):
        self.t += gap
        self.rolls_s = self.t

    def wait(self, until_s):
        self.t = max(self.t, until_s)

    def painting_ends(self):
        return max(s['start_s'] + s['samples'][-1][0] for s in self.strokes)

    def finished_s(self):
        return self.rolls_s + self.loop_s - LEAD_S

    def json(self, capture_fps=30):
        rolls = round(self.rolls_s * (capture_fps or 30)) / (capture_fps or 30)
        return {'canvas': self.canvas, 'frames_per_second': 60, 'capture_fps': capture_fps, 'capture_from_s': max(0.0, round(rolls - 0.002, 4)),
                'until_s': round(self.finished_s() + 1 / capture_fps, 4), 'strokes': self.strokes}


class Recording:
    def __init__(self, path, lead_s=0.4, loop_s=None):
        self.path, self.lead_s, self.loop_s = Path(path).resolve(), lead_s, loop_s
        self.strokes, self.masked_from, self.rolls_s, self.contacts = [], None, 0.0, None

    def measured(self, summary):
        width, height = summary['canvas']['width_px'], summary['canvas']['height_px']
        if (width, height) != (1920, 1080):
            raise SystemExit(f'{self.path.name}: the drawing is {width} × {height}; record on a 1920 × 1080 drawing')
        self.contacts = summary['contacts']
        if self.loop_s is None:
            self.loop_s = max(7.0, math.ceil((self.painting_ends() + LAST_HOLD_S + LEAD_S) * 2) / 2)
        return self

    def painting_ends(self):
        return max(c['end_s'] for c in self.contacts)

    def finished_s(self):
        return self.rolls_s + self.loop_s - LEAD_S

    def json(self, capture_fps=30):
        data = {'recording': str(self.path), 'lead_s': self.lead_s, 'frames_per_second': 60, 'capture_fps': capture_fps}
        return data if self.contacts is None else {**data, 'until_s': round(self.finished_s() + 1 / capture_fps, 4)}


def late(scene):
    ends, finished = scene.painting_ends() - scene.rolls_s, scene.finished_s() - scene.rolls_s
    if ends > finished - LAST_HOLD_S:
        return f"the painting ends at {ends:.2f} s, but the {scene.loop_s} s loop shows the finished painting from {finished:.2f} s; finish by {finished - LAST_HOLD_S:.2f} s"
    return None


def swells(values, depth):
    floor = depth * np.median(values)
    count, direction, extreme = 0, 0, values[0]
    for x in values[1:]:
        if direction == 0:
            if abs(x - extreme) > floor:
                direction, extreme = (1 if x > extreme else -1), x
        elif (x - extreme) * direction > 0:
            extreme = x
        elif abs(x - extreme) > floor:
            count, direction, extreme = count + 1, -direction, x
    return count


def quickest_swing(t, pressure, depth):
    inner = (t > 0.15) & (t < t[-1] - 0.15)
    turns, direction, extreme = [], 0, None
    for when, x in zip(t[inner], pressure[inner]):
        if extreme is None:
            extreme = x
        elif direction == 0:
            if abs(x - extreme) > depth:
                direction, extreme = (1 if x > extreme else -1), x
                turns.append(when)
        elif (x - extreme) * direction > 0:
            extreme = x
        elif abs(x - extreme) > depth:
            direction, extreme = -direction, x
            turns.append(when)
    return min(np.diff(turns), default=None)


def liveliness(pressure, s):
    if s[-1] < 300:
        return None
    grid = np.arange(0.1 * s[-1], 0.9 * s[-1], 10)
    speed = np.gradient(s) * HZ
    return (swells(np.interp(grid, s, pressure), 0.12) + swells(np.interp(grid, s, speed), 0.15)) * 400 / s[-1]


def check(scene, from_s=0.0):
    rows, problems = [], []
    for i, st in enumerate(scene.get('strokes', [])):
        if st['start_s'] < from_s:
            continue
        a = np.array(st['samples'])
        xy = a[:, 1:3]
        velocity = np.gradient(xy, axis=0) * HZ
        speed = np.hypot(*velocity.T)
        heading = np.unwrap(np.arctan2(velocity[:, 1], velocity[:, 0]))
        swing = np.degrees(np.abs(np.gradient(heading)) * HZ)
        s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(xy, axis=0).T))])
        stops = s[speed < REVERSAL_SPEED * speed.max()]
        reversing = lambda a, b: bool(((stops >= a - 15) & (stops <= b + 15)).any())
        moving = (speed > 0.1 * speed.max()) & ~np.array([reversing(x, x) for x in s])
        sharpest = max((abs(np.interp(x + 30, s, heading) - np.interp(x, s, heading)) for x in np.arange(0, s[-1] - 30, 3) if not reversing(x, x + 30)), default=0)
        row = {'stroke': i, 'brush': f"{st['brush']['preset']} {st['brush']['diameter_px']:.0f}px", 'start_s': st['start_s'],
               'seconds': a[-1, 0], 'length_px': s[-1], 'peak_px_s': speed.max(), 'fastest_turn': swing[moving].max() if moving.any() else 0.0,
               'sharpest_30px': math.degrees(sharpest), 'pressure': (a[:, 3].min(), a[:, 3].max()), 'swells': liveliness(a[:, 3], s),
               'quickest_swing_s': quickest_swing(a[:, 0], a[:, 3], PRESS_SWING)}
        rows.append(row)
        if row['fastest_turn'] > ABRUPT_DEG_PER_S:
            problems.append(f"stroke {i} swings round at {row['fastest_turn']:.0f}°/s; a hand stays under {ABRUPT_DEG_PER_S}")
        if row['sharpest_30px'] > SHARPEST_DEG_PER_30PX:
            problems.append(f"stroke {i} turns {row['sharpest_30px']:.0f}° within 30 px; make the turn an arc")
        if row['peak_px_s'] > TOP_SPEED:
            problems.append(f"stroke {i} moves at {row['peak_px_s']:.0f} px/s; a painting hand stays under {TOP_SPEED}")
        if row['quickest_swing_s'] is not None and row['quickest_swing_s'] < PRESS_SWING_S:
            problems.append(f"stroke {i} swings its pressure by {PRESS_SWING} and back within {row['quickest_swing_s']:.2f} s; "
                            f"a hand takes at least {PRESS_SWING_S} s to press and ease that far")
        if row['swells'] is not None and row['swells'] < SWELLS_PER_400PX:
            problems.append(f"stroke {i} keeps an even pressure and speed ({row['swells']:.1f} swells every 400 px); a hand presses and eases, "
                            f"speeds up and slows, at least {SWELLS_PER_400PX} times every 400 px")
    return rows, problems
