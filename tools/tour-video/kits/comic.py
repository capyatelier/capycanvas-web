import math

import numpy as np

from film import HEIGHT, WIDTH
from motion import HZ

INK = '#11131c'
PAPER = '#fbf7ee'


def srgb(code):
    return [int(code[i:i + 2], 16) / 255 for i in (1, 3, 5)]


class Dice:
    def __init__(self, seed):
        self.seed = seed & 0xffffffff

    def __call__(self):
        imul = lambda a, b: (a * b) & 0xffffffff
        self.seed = (self.seed + 0x6D2B79F5) & 0xffffffff
        s = self.seed
        t = imul(s ^ s >> 15, 1 | s)
        t = ((t + imul(t ^ t >> 7, 61 | t)) & 0xffffffff) ^ t
        return ((t ^ t >> 14) & 0xffffffff) / 4294967296


def curve(points, n=26):
    at = lambda i: points[max(0, min(len(points) - 1, i))]
    out = []
    for i in range(len(points) - 1):
        a, p, c, e = at(i - 1), at(i), at(i + 1), at(i + 2)
        for j in range(n):
            t = j / n
            out.append([0.5 * (2 * p[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * p[k] + 4 * c[k] - e[k]) * t * t + (3 * p[k] - a[k] - 3 * c[k] + e[k]) * t ** 3) for k in (0, 1)])
    return out + [list(points[-1])]


def blob(cx, cy, rx, ry, seed, tilt=0.0, n=400):
    dice = Dice(seed)
    a = [dice() * 6 for _ in range(3)]
    c, s = math.cos(tilt), math.sin(tilt)
    out = []
    for i in range(n + 1):
        t = 2 * math.pi * i / n
        k = 1 + 0.07 * math.sin(2 * t + a[0]) + 0.05 * math.sin(3 * t + a[1]) + 0.025 * math.sin(5 * t + a[2])
        x, y = rx * k * math.cos(t), ry * k * math.sin(t)
        out.append([cx + x * c - y * s, cy + x * s + y * c])
    return out


def crop(x, y, width):
    k = WIDTH / width
    return lambda points: [[(a - x) * k, (b - y) * k] for a, b in points]


def drawn(points, pressure, speed=3400, seconds=None, tilt=60.0, lean=40.0):
    path = np.array(points, dtype=float)
    s = np.concatenate([[0.0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])
    seconds = seconds or max(0.12, s[-1] / speed)
    u = np.linspace(0, 1, max(3, int(seconds * HZ)))
    x, y = np.interp(u * s[-1], s, path[:, 0]), np.interp(u * s[-1], s, path[:, 1])
    return [[float(t * seconds), float(a), float(b), float(np.clip(pressure(t), 0.01, 1)), tilt, lean] for t, a, b in zip(u, x, y)]


class Desk:
    def __init__(self, app, bleed=120, zoom=0.85, paper=None):
        self.app, self.zoom = app, zoom
        app.canvas(WIDTH + 2 * bleed, HEIGHT + 2 * bleed)
        app.show()
        app.fit()
        if paper:
            tone(app, paper)
        app.act('set_zoom', zoom=zoom)

    def lay(self, samples):
        cx, cy, z = WIDTH / 2, HEIGHT / 2, self.zoom
        self.app.pen([[t, cx + (x - cx) * z, cy + (y - cy) * z, *rest] for t, x, y, *rest in samples], gap=0.02, hover_s=0.03)

    def ready(self):
        self.app.run()
        self.app.fit()


def tone(app, code, **values):
    working = next(layer['id'] for layer in app.layers() if layer['editing'])
    paper = next(layer['id'] for layer in app.layers() if layer['bottom_paper'])
    app.show(('properties', (900, 60), (640, 900)))
    app.layer('select', id=paper, mask=False)
    app.color(srgb(code))
    app.press('effect', action={'op': 'use_current_color', 'layer': paper, 'key': 'color'})
    for key, value in values.items():
        kind = 'choice' if key == 'texture' else 'number'
        app.press('effect', action={'op': 'set', 'layer': paper, 'key': key, 'value': {'kind': kind, 'value': value}})
    app.layer('select', id=working, mask=False)
    app.show()


LINE_ART = crop(96, 54, 1408)


def waves():
    dice = Dice(23)
    base = [[190, 250, 130, 250, 150, 220], [360, 270, 420, 290, 410, 330], [450, 560, 440, 590, 470, 560], [690, 600, 730, 620, 700, 740]]
    return [curve([[46 + k * 1508 / 5 + ((dice() - 0.5) * 80 if 0 < k < 5 else 0), y] for k, y in enumerate(row)], 60) for row in base]


def pebbles():
    around = lambda ring, start: [ring[(i + start) % (len(ring) - 1)] for i in range(len(ring) + 8)]
    return [(around(blob(1120, 270, 170, 165, 4), 90), 90), (around(blob(470, 640, 150, 140, 9), 210), 210),
            (around(blob(800, 470, 74, 70, 6, n=300), 30), 30), (around(blob(1330, 640, 96, 90, 14, n=300), 60), 60)]


def hatching(path, start, stop, count, length, seed, lean=-0.35):
    dice, out = Dice(seed), []
    for i in range(count):
        u = start + (stop - start) * (i + 0.25 * (dice() - 0.5)) / count
        x, y = path[round(u * (len(path) - 1))]
        reach = length * (0.65 + 0.5 * math.sin(math.pi * i / count)) * (0.8 + 0.4 * dice())
        out.append(curve([[x, y + 3], [x + lean * reach * 0.45, y + reach * 0.52], [x + lean * reach, y + reach]]))
    return out


def onstage(points, margin=185):
    runs, run = [], []
    for x, y in points:
        if -margin < x < WIDTH + margin and -margin < y < HEIGHT + margin:
            run.append([x, y])
        elif run:
            runs, run = runs + [run], []
    return [r for r in runs + [run] if len(r) > 2]


def line_art(app, desk, size, hatch_ink=0.55, view=LINE_ART):
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=size)
    app.color(srgb(INK))
    rows = waves()
    lay = lambda points, pressure, speed=3400: [desk.lay(drawn(run, pressure, speed)) for run in onstage(view(points))]
    for i, row in enumerate(rows):
        lay(row, lambda t, i=i: 0.3 + 0.55 * (0.5 + 0.5 * math.sin(t * 13 + i * 2)))
    for ring, k in pebbles():
        lay(ring, lambda t, k=k: 0.35 + 0.4 * (0.5 + 0.5 * math.sin(t * 6.3 + k)), 2800)
    (left, top), (right, bottom) = view([[46, 40], [1554, 860]])
    left, top, right, bottom = max(left, -130), max(top, -130), min(right, WIDTH + 130), min(bottom, HEIGHT + 130)
    corners = [[left, top], [right, top], [right, bottom], [left, bottom], [left, top]]
    for a, b in zip(corners, corners[1:]):
        desk.lay(drawn([a, b], lambda t: 0.8))
    for row, *place in ((0, 0.35, 0.49, 8, 56, 3), (1, 0.06, 0.17, 6, 58, 4), (3, 0.5, 0.68, 9, 58, 6)):
        for hatch in hatching(rows[row], *place):
            lay(hatch, lambda t: hatch_ink * (1 - t) ** 0.8 + 0.03, 4200)


PALETTE = [['#1d2f4d', [[533, 818]]], ['#2c6f86', [[427, 415]]], ['#d9ddc4', [[1067, 600]]], ['#f4e6c6', [[284, 89]]], ['#9fcabf', [[800, 267]]],
           ['#86b8b4', [[142, 551]]], ['#5fa5a8', [[1422, 267]]], ['#f0b04c', [[1049, 170], [809, 444], [1342, 622], [1307, 721]]],
           ['#d98a3c', [[768, 516], [400, 542]]], ['#e2674b', [[480, 587], [1156, 267]]], ['#b23a4c', [[1138, 390], [427, 693]]]]


def recolor(app, view=LINE_ART, step=0.15, reload=0.09, palette=PALETTE):
    for code, spots in palette:
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*srgb(code), 1.0]}})
        for x, y in view(spots):
            if 0 < x < WIDTH and 0 < y < HEIGHT:
                tap(app, [x, y], step)
        app.wait(reload)


def tap(app, at, step=0.2, press=0.6):
    app.pen([[k * 0.01, at[0], at[1], press, 60.0, 40.0] for k in range(7)], gap=max(0.0, step - 0.09), hover_s=0.03)


def exact_fill(app):
    app.layer('tool', tool={'region': {'fill': True, 'source': 'editing'}})
    for command in ('close_gaps_off', 'edges_exact'):
        app.invoke(command)
    app.show(('tool_settings', (900, 60), (640, 900)))
    app.press('set_tool_setting', id='tolerance', value=0.0)
    app.show()
    app.fit()


def flat(app):
    app.invoke('flat_all_areas')
    app.wait(0.5)
    app.run(hold=True)
    exact_fill(app)
