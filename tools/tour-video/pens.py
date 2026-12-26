import gzip
import json
import math
from pathlib import Path

import numpy as np

from motion import HZ

RECORDED = [np.array(stroke, dtype=float) for stroke in json.loads(gzip.decompress((Path(__file__).resolve().parent / 'assets/pen/strokes.json.gz').read_bytes()))]
KNEADING = 137
EASY = 142


def soften(values, reach):
    weights = 1 - np.abs(np.arange(-reach, reach + 1)) / (reach + 1)
    return np.convolve(np.pad(np.asarray(values, dtype=float), reach, mode='edge'), weights / weights.sum(), mode='valid')


def arcs(path):
    return np.concatenate([[0.0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])


def spline(points, n=30):
    p = np.array(points, dtype=float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t = np.concatenate([[0.0], np.cumsum(np.maximum(1e-3, np.sqrt(np.hypot(*np.diff([a, b, c, d], axis=0).T))))])
        u = np.linspace(t[1], t[2], n, endpoint=False)[:, None]
        mix = lambda left, right, i, j: (left * (t[j] - u) + right * (u - t[i])) / (t[j] - t[i])
        a1, a2, a3 = mix(a, b, 0, 1), mix(b, c, 1, 2), mix(c, d, 2, 3)
        out.append(mix(mix(a1, a2, 0, 2), mix(a2, a3, 1, 3), 1, 2))
    raw = np.vstack(out + [p[-2:-1]])
    reach = round(n * 0.45)
    smooth = np.stack([soften(raw[:, 0], reach), soften(raw[:, 1], reach)], axis=1)
    i = np.arange(len(raw))
    keep = np.maximum(np.clip(1 - i / reach, 0, 1), np.clip(1 - (len(raw) - 1 - i) / reach, 0, 1))[:, None]
    return smooth * (1 - keep) + raw * keep


def even(path, n=260):
    s = arcs(path)
    at = np.linspace(0, s[-1], n + 1)
    return np.stack([np.interp(at, s, path[:, 0]), np.interp(at, s, path[:, 1])], axis=1)


class Profile:
    def __init__(self, number, start=0.0, stop=1.0):
        a = RECORDED[number]
        a = a[(a[:, 3] >= start * a[-1, 3]) & (a[:, 3] <= stop * a[-1, 3])]
        self.path = np.stack([soften(a[:, 0], 2), soften(a[:, 1], 2)], axis=1)
        self.seconds = a[-1, 3] - a[0, 3]
        self.time = (a[:, 3] - a[0, 3]) / self.seconds
        s = arcs(self.path)
        self.share, self.press = s / s[-1], soften(a[:, 2] / a[:, 2].max(), 1)
        self.tilt, self.roll = a[:, 4], a[:, 5]

    def ease(self, t):
        return np.interp(t, self.time, self.share)


def sampled(path, share, press, seconds, tilt, roll):
    t = np.arange(0, seconds, 1 / HZ)
    u = t / seconds
    s = arcs(path)
    along = np.interp(u, np.linspace(0, 1, len(share)), share) * s[-1]
    x, y = np.interp(along, s, path[:, 0]), np.interp(along, s, path[:, 1])
    lean = lambda values: np.interp(u, np.linspace(0, 1, len(values)), values)
    tx, ty = np.tan(lean(tilt)), np.tan(lean(roll))
    altitude = np.degrees(np.arctan2(1, np.hypot(tx, ty)))
    azimuth = np.degrees(np.arctan2(ty, tx)) % 360
    p = np.interp(u, np.linspace(0, 1, len(press)), press)
    return [[round(float(v), n) for v, n in zip(row, (5, 2, 2, 4, 2, 2))] for row in zip(t, x, y, p, altitude, azimuth)]


def trace(points, speed=1100, seconds=None, like=EASY, radius=110, law=0.75, follow=0.55, lift=0.06, land=0.05, thin=0.3, force=0.9, floor=0.02, pressure=None, smooth=True):
    path = even(spline(points) if smooth else np.array(points, dtype=float))
    n, length = len(path) - 1, arcs(path)[-1]
    w = 6
    ahead, behind = path[np.minimum(n, np.arange(n + 1) + w)] - path, path - path[np.maximum(0, np.arange(n + 1) - w)]
    turn = np.arctan2(ahead[:, 1], ahead[:, 0]) - np.arctan2(behind[:, 1], behind[:, 0])
    bend = np.abs(np.arctan2(np.sin(turn), np.cos(turn))) / (w * length / n)
    bend[:w], bend[n - w + 1:] = bend[w], bend[n - w]
    bend = soften(bend, 8)
    hand, u = Profile(like), np.linspace(0, 1, n + 1)
    at = np.interp(u, hand.ease(u), u)
    a, z = np.clip(at - 0.03, 0, 1), np.clip(at + 0.03, 0, 1)
    rate = (hand.ease(z) - hand.ease(a)) / (z - a)
    velocity = (1 + radius * bend) ** -law * np.maximum(0.12, rate) ** follow
    time = np.concatenate([[0.0], np.cumsum(2 / (velocity[1:] + velocity[:-1]))])
    share = np.interp(u, time / time[-1], u)
    quick = np.interp(share, u, velocity / velocity.max())
    press = np.minimum(1, 0.45 + 0.55 * np.clip(share / land, 0, 1)) * np.minimum(1, np.clip((1 - share) / lift, 0, 1) ** 0.6 + 0.02) * (1 - thin * quick)
    if pressure:
        press *= np.array([pressure(s, x, y) for s, x, y in zip(share, np.interp(share, u, path[:, 0]), np.interp(share, u, path[:, 1]))])
    return sampled(path, share, np.clip(force * press, floor, 1), seconds or length / speed, hand.tilt, hand.roll)


def replay(number, start, end, stretch=1.0, force=0.9, floor=0.02, flip=False, part=(0.0, 1.0)):
    hand = Profile(number, *part)
    q = (hand.path - hand.path[0]) * (1, -1 if flip else 1)
    e, d = complex(*q[-1]), complex(end[0] - start[0], end[1] - start[1])
    placed = (q[:, 0] + 1j * q[:, 1]) * d / e
    path = np.stack([placed.real + start[0], placed.imag + start[1]], axis=1)
    u = np.linspace(0, 1, 400)
    return sampled(path, hand.ease(u), np.clip(force * np.interp(u, hand.time, hand.press), floor, 1), hand.seconds * stretch,
                   np.interp(u, hand.time, hand.tilt), np.interp(u, hand.time, hand.roll))


def fit(number, at, size, turn=0.0, flip=False, squash=1.0, stretch=1.0, press=(0.0, 1.0), part=(0.0, 1.0), reverse=False):
    a = RECORDED[number]
    a = a[int(len(a) * part[0]):int(len(a) * part[1])]
    if reverse:
        a = np.c_[a[::-1, :3], a[-1, 3] - a[::-1, 3], a[::-1, 4:]]
    xy = (a[:, :2] - (a[:, :2].max(0) + a[:, :2].min(0)) / 2) / np.ptp(a[:, :2], axis=0).max() * (-1 if flip else 1, squash)
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    xy = np.stack([xy[:, 0] * c - xy[:, 1] * s, xy[:, 0] * s + xy[:, 1] * c], axis=1) * size + at
    force = np.clip(press[0] + (press[1] - press[0]) * a[:, 2] / np.percentile(a[:, 2], 95), 0, 1)
    return timed((a[:, 3] - a[0, 3]) * stretch, xy, force, a[:, 4], a[:, 5])


def timed(t, xy, press, tilt, roll):
    keep = np.concatenate([[True], np.diff(t) > 1e-4])
    t, xy, press, tilt, roll = t[keep], xy[keep], press[keep], tilt[keep], roll[keep]
    u = np.linspace(0, 1, max(2, int(t[-1] * HZ)))
    at = u * t[-1]
    s = arcs(xy)
    share = np.interp(at, t, s) / max(s[-1], 1e-9)
    return sampled(xy, share, np.interp(at, t, press), float(t[-1]), np.interp(at, t, tilt), np.interp(at, t, roll))


def reversals(path):
    turns, way = [0], 0.0
    for i in range(2, len(path)):
        dy = path[i, 1] - path[i - 2, 1]
        if way and dy * way < 0:
            turns.append(i)
        way = dy or way
    return turns


def knead(at, deg, long, wide, passes, seed=1, pace=1.0, bend=None, force=0.95):
    r = np.random.default_rng(seed)
    kneading = RECORDED[KNEADING]
    turns = reversals(kneading)
    first = 24 + int(r.random() * (len(turns) - passes - 25))
    a = kneading[turns[first]:turns[first + passes] + 1]
    up = kneading[turns[first + 1], :2] - kneading[turns[first], :2]
    along = up / np.linalg.norm(up)
    drift = kneading[turns[first + passes // 2 * 2], :2] - kneading[turns[first], :2]
    across = drift - (drift @ along) * along
    across /= np.linalg.norm(across) or 1
    e = a[:, :2] - a[0, :2]
    uv = np.c_[e @ along, e @ across]
    uv = (uv - uv.min(0)) / np.maximum(1e-6, np.ptp(uv, axis=0))
    bow = (r.random() - 0.5) * 0.5 if bend is None else bend
    x = (uv[:, 0] - 0.5) * long
    y = (uv[:, 1] - 0.5) * wide + bow * long * ((uv[:, 0] - 0.5) ** 2 - 0.12)
    q = math.radians(deg)
    xy = np.c_[at[0] + x * math.cos(q) - y * math.sin(q), at[1] + x * math.sin(q) + y * math.cos(q)]
    t = (a[:, 3] - a[0, 3]) * pace
    u = t / t[-1]
    press = a[:, 2] / a[:, 2].max() * np.minimum(1, 0.5 + u * 8) * np.minimum(1, (1 - u) * 9 + 0.1) * force
    return timed(t, xy, np.maximum(press, 0.12), a[:, 4], a[:, 5])


def ease_and_press(length, seed, depth, reach=(150, 250)):
    r = np.random.default_rng(seed)
    knots, side = [0.0], r.choice([-1, 1])
    while knots[-1] < length:
        knots.append(knots[-1] + r.uniform(*reach))
    swing = [0.0] + [side * (-1) ** k * r.uniform(0.75, 1.15) * depth for k in range(1, len(knots))]
    return lambda s: np.interp(s, knots, swing)


def paced(points, pace, pressure, seconds=None, like=EASY, follow=0.3, corner=40, law=0.75, depth=0.06, quicken=0.16, seed=1, land=0.0, lift=0.03, floor=0.02, smooth=True, lean=None):
    path = spline(points) if smooth else np.array(points, dtype=float)
    length = arcs(path)[-1]
    n = max(260, int(length / 8))
    path, share = even(path, n), np.linspace(0, 1, n + 1)
    w = min(n // 4, max(2, round(24 * n / length)))
    ahead, behind = path[np.minimum(n, np.arange(n + 1) + w)] - path, path - path[np.maximum(0, np.arange(n + 1) - w)]
    turn = np.arctan2(ahead[:, 1], ahead[:, 0]) - np.arctan2(behind[:, 1], behind[:, 0])
    bend = np.abs(np.arctan2(np.sin(turn), np.cos(turn))) / (w * length / n)
    bend[:w], bend[n - w + 1:] = bend[w], bend[n - w]
    hand = Profile(like)
    a, z = np.clip(share - 0.03, 0, 1), np.clip(share + 0.03, 0, 1)
    rate = (hand.ease(z) - hand.ease(a)) / (z - a)
    brief = max(1, round(60 * n / length))
    velocity = soften(np.interp(share, *zip(*pace)), max(1, n // 30)) * np.clip(rate, 0.4, 1.8) ** follow * (1 + corner * soften(bend, 4)) ** -law
    velocity *= 1 + soften(ease_and_press(length, seed + 50, quicken)(share * length), brief)
    time = np.concatenate([[0.0], np.cumsum(2 * length / n / (velocity[1:] + velocity[:-1]))])
    level = np.array([pressure(u, x, y) for u, (x, y) in zip(share, path)]) * (1 + soften(ease_and_press(length, seed, depth)(share * length), brief))
    if land:
        level *= np.clip(share / land, 0, 1) ** 0.6
    if lift:
        level *= np.clip((1 - share) / lift, 0, 1) ** 0.6
    at = np.linspace(0, 1, 4 * n)
    along = np.interp(at, time / time[-1], share)
    tilt, roll = hand.tilt, hand.roll
    if lean:
        flat, way = 1 / math.tan(math.radians(lean[0])), math.radians(lean[1])
        tilt, roll = (math.atan(flat * axis) + 0.5 * (own - np.mean(own)) for axis, own in ((math.cos(way), tilt), (math.sin(way), roll)))
    return sampled(path, along, np.clip(np.interp(along, share, level), floor, 1), seconds or time[-1], tilt, roll)
