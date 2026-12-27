import json, math, shutil, sys, threading, time
sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from pathlib import Path
import numpy as np
from fingers import Hands
import film as F
from kits.bars import typed
from kits.photo import middle
from pens import trace
ROOT = Path('/mnt/localssd/speed'); OUT = ROOT / 'takes'; Q = 35690 / 1920; FIT = 1920 / 35690
FULL = (17845, 11700, FIT)
at = lambda x, y, z: (x * Q, y * Q, z)
ROSE, GREEN, OCHRE, BLUE, RED = (.97, .70, .60), (.78, .87, .62), (.99, .86, .56), (.60, .80, .92), (.92, .32, .26)
WASHES = {'rose': (ROSE, 10000, [(-120, 60), (180, 330), (470, 560), (700, 830), (850, 1130), (930, 1420)], 1.7),
          'green': (GREEN, 10000, [(1230, -120), (1240, 190), (1350, 480), (1530, 730), (1790, 930), (2110, 1040)], 1.7),
          'ochre': (OCHRE, 10000, [(-330, 700), (30, 800), (250, 980), (340, 1290)], 1.2)}


class City(Hands):
    def __init__(self, picture, panels=True, scale=2.5, shrink=1):
        self.shrink = shrink; super().__init__(scale=scale, loop_s=600, side=max(0, math.ceil((980 - 1920 / scale) / 2)), above=20)
        self.open(ROOT / picture); self.act('select_brush', id=1)
        self.layer('new', group=False, clipped=False); top = next(l['id'] for l in self.layers() if l['selected']); self.layer('blend', id=top, value=1)
        home = list(self.crop); self.fit(FIT * self.shrink); self.act('set_zoom', zoom=FIT * self.shrink); self.crop = home; self.camera = None
        k = scale / 2; tool, nav = (round(500 * k), round(186 * k)), (round(400 * k), round(372 * k))
        if panels:
            self.show(('tool_settings', (300, 60), tool), ('navigator', (1400, 60), nav))
            for panel, x, size in (('tool_settings', 28, tool), ('navigator', 1920 - 28 - nav[0], nav)):
                self.act('move_panel', panel=panel, target={'kind': 'float', 'position': self.on(x + size[0] / 2, 28 + 18 * scale)}, viewport=self.window)
        else: self.show()
        self.where = self.seen_at(); self.go(FULL, .5); self.run(True); self.settle()

    def settle(self): self.where = self.seen_at(); self.dots.clear(); self.second.clear()

    def clear(self, stops, turn):
        boxes = [n['rect'] for n in self.controls() if n['role'] == 'Group' and n['label'] in ('Tool', 'Navigator')]; _, x, y, w = stops[0]; c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        return all(not (bx - 8 < q[0] < bx + bw + 8 and by - 8 < q[1] < by + bh + 8) and 10 < self.seen(*q)[0] < 1910 and 10 < self.seen(*q)[1] < 1070 for q in (self.on(x - w / 2 * c, y - w / 2 * s), self.on(x + w / 2 * c, y + w / 2 * s)) for bx, by, bw, bh in boxes)

    def seen_at(self):
        c = self.state()['camera']; z = c['zoom'] / self.shrink
        return tuple((960 * (1 if i == 0 else 540 / 960) + self.crop[i] - c['translation'][i]) / z for i in (0, 1)) + (z,)

    def go(self, to, seconds=1.0, anchor=None, turn=-38, rest=.05):
        a, b = self.where, to; ratio = b[2] / a[2]
        d = anchor or (b if ratio >= 1 else a); wide = 820; s0 = wide / ratio if ratio > 1 else wide if ratio < 1 else 420
        s0 = max(120, s0); stops = []
        for k in range(13):
            u = F.smooth(k / 12); z = math.exp(math.log(a[2]) * (1 - u) + math.log(b[2]) * u)
            w = u if abs(ratio - 1) < 1e-6 else (1 / z - 1 / a[2]) / (1 / b[2] - 1 / a[2]); c = [a[i] + (b[i] - a[i]) * w for i in (0, 1)]
            stops.append((seconds * k / 12, (d[0] - c[0]) * z + 960, (d[1] - c[1]) * z + 540, s0 * z / a[2]))
        good = next((k for k in (turn, -turn, -25, 25, -60, 60, 0, 90) if self.clear(stops, k)), None); assert good is not None, ('fingers land on a panel', stops[0]); self.stream(stops, good); self.where = b; self.wait(rest)

    def stream(self, stops, turn, glide_s=.17, lift_s=.1):
        t, *rows = map(np.array, zip(*stops)); axis = lambda i, q: float(np.interp(q, t, rows[i]))
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        def ends(q):
            x, y, w = (axis(i, q) for i in range(3)); return [self.on(x - w / 2 * c, y - w / 2 * s), self.on(x + w / 2 * c, y + w / 2 * s)]
        dots, last = (self.dots, self.second), float(t[-1]); first, final = ends(0), ends(last); tick = lambda n, at, down: dots[n].append((self.start_s + self.t + at, [round(v, 2) for v in down[0]], down[1]))
        for k in range(int(glide_s * F.CLOCK)):
            u = 1 - F.smooth(k / (glide_s * F.CLOCK))
            for n in (0, 1): tick(n, k / F.CLOCK, ([first[n][0] + u * (20 if n else -20), first[n][1] + u * 46], False))
        self.t += glide_s
        for k in range(round(last * F.CLOCK) + 1):
            for n, p in enumerate(ends(k / F.CLOCK)):
                tick(n, k / F.CLOCK, (p, True)); self.cue(self.t + k / F.CLOCK, touch={'phase': 'move' if k else 'down', 'at': [round(v, 2) for v in p], 'slot': n})
        self.t += last
        for n in (0, 1):
            self.cue(self.t + .017 + n * .002, touch={'phase': 'up', 'at': final[n], 'slot': n})
            for k in range(1, round(lift_s * F.CLOCK)): tick(n, k / F.CLOCK, (final[n], False))
        self.t += lift_s

    def size(self, value, step=.09):
        field = next(n for n in self.controls() if n['label'] == 'Edit Brush size')
        self.tap(middle(field['rect']), glide_s=.25); self.wait(.16); self.film(); typed(self, str(value), step); self.wait(.08)
        self.cue(self.t, key={'keysym': 0xff0d, 'text': '\r', 'modifiers': []}); self.wait(.12); self.film()

    def points(self, path):
        x, y, z = self.where; return [((px * Q - x) * z + 960, (py * Q - y) * z + 540) for px, py in path]

    def paint(self, colour, path, seconds, gap=.16):
        self.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*colour, 1.0]}}); self.wait(.03)
        self.pen(trace(self.points(path), seconds=seconds, pressure=lambda *_: 1.0), gap=gap, hover_s=.16)


RIVER = (BLUE, 1000, [(832, 64), (838, 180), (852, 300), (864, 400), (806, 474), (826, 536), (860, 578), (888, 624), (912, 670), (936, 716), (972, 772), (1020, 818), (1060, 848), (1104, 884), (1186, 962), (1262, 1040), (1312, 1118), (1392, 1230)], 1.6)
SEINE = {'rose': (ROSE, 10000, [(x - 150, y) for x, y in WASHES['rose'][2]], 1.7), 'green': (GREEN, 10000, [(x + 180, y) for x, y in WASHES['green'][2]], 1.7),
         'ochre': (OCHRE, 10000, [(764, 46), (800, 180), (930, 480), (1090, 760), (1300, 1010), (1500, 1300)], 1.7)}
near = lambda *pts: [((17194 + x) / Q, (10130 + y) / Q) for x, y in pts]
BOAT = (RED, 60, near((336, 168), (333, 270), (329, 372)), .5)
GARDEN = (GREEN, 400, near((770, 720), (900, 760), (1010, 870)), .6)
ISLAND = (OCHRE, 2600, [(18300 / Q, 12480 / Q), (18750 / Q, 13250 / Q), (19550 / Q, 14600 / Q)], .8)
SKIFF, YARD, ISLE = (17640, 10440, 1.4), (17760, 10560, .8), (18900, 13100, .19)


def laid(stroke, where=FULL):
    colour, size, path, seconds = stroke; x, y, z = where
    line = trace([((px * Q - x) * z + 960, (py * Q - y) * z + 540) for px, py in path], seconds=seconds, pressure=lambda *_: 1.0)
    return colour, size, [((s[1] - 960) / z + x, (s[2] - 540) / z + y) for s in line]


def stamp(app, files):
    from concurrent.futures import ProcessPoolExecutor
    tracks = [(np.array([t for t, _, _ in dots]), dots) for dots in (app.dots, app.second) if dots]; jobs = []
    for k, file in enumerate(files):
        marks = []
        for times, dots in tracks:
            i = int(np.searchsorted(times, k / F.FPS)); near = min((j for j in (i - 1, i) if 0 <= j < len(times)), key=lambda j: abs(times[j] - k / F.FPS))
            if abs(times[near] - k / F.FPS) <= .6 / F.CLOCK: marks.append((app.seen(*dots[near][1]), dots[near][2]))
        if marks: jobs.append((file, marks))
    with ProcessPoolExecutor(4) as pool: list(pool.map(mark, jobs))


def mark(job):
    file, marks = job; im = F.pixels(file).copy()
    for at_, pressed in marks: im = F.dotted(im, at_, pressed)
    F.keep(file, im)


def take(name, picture, work, limit=45):
    import os, signal, subprocess
    folder = OUT / name; shutil.rmtree(folder, ignore_errors=True); began = time.time()
    app = City(picture); app.frames = folder; notes = {'ready': round(time.time() - began)}; print('ready', notes['ready'], flush=True)
    def act():
        try: work(app); notes['done'] = True
        except Exception as e: notes['error'] = repr(e)[-300:]
    t = threading.Thread(target=act, daemon=True); t.start(); start, seen, since = time.time(), 0, time.time()
    while t.is_alive() and time.time() - start < limit:
        t.join(.5); n = len(list(folder.iterdir())) if folder.exists() else 0
        if n != seen: seen, since = n, time.time()
        if n and getattr(app, 'last', False) and time.time() - since > 9: notes['froze'] = True; break
    for p in subprocess.run(['pgrep', '-P', str(app.app.pid)], capture_output=True, text=True).stdout.split(): os.kill(int(p), signal.SIGTERM)
    app.app.kill(); files = F.shots(folder) if folder.exists() else []; stamp(app, files)
    print(name, len(files), 'frames', notes, round(time.time() - began), 's', flush=True); os._exit(0)
