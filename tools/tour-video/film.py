import json
import math
import os
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

from motion import HZ, LEAD_S

WIDTH, HEIGHT, FPS = 1920, 1080, 30
WORK = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video'))
EDGE, HEADER, CLOCK = 6, 48, 60
PANELS = ['toolbar', 'commands', 'brushes', 'brush_sets', 'filter_types', 'sculpt_sets', 'tools', 'tool_settings', 'color', 'palettes',
          'sizes', 'layers', 'adjustments', 'properties', 'stats', 'navigator', 'proof', 'histogram', 'waveform']
TITLES = {'tool_settings': 'Tool', 'color': 'Color', 'layers': 'Layers', 'properties': 'Properties', 'histogram': 'Histogram', 'proof': 'Proof',
          'navigator': 'Navigator', 'adjustments': 'Filters', 'brushes': 'Tool Set', 'sizes': 'Brush size', 'palettes': 'Palettes', 'toolbar': 'Tools'}
DOT_PX = 19 * 2.4


def smooth(u):
    return u * u * u * (10 - 15 * u + 6 * u * u)


def key_values(stops):
    times, values = zip(*stops)
    def at(t):
        i = int(np.clip(np.searchsorted(times, t, 'right') - 1, 0, len(times) - 2))
        u = float(np.clip((t - times[i]) / max(times[i + 1] - times[i], 1e-9), 0, 1))
        return values[i] + (values[i + 1] - values[i]) * smooth(u)
    return at


class Refused(Exception):
    pass


def shots(folder):
    return sorted(str(file) for file in Path(folder).iterdir())


def pixels(file):
    if str(file).endswith('.npy'):
        return np.load(file).astype(np.float32) * 255
    return np.asarray(Image.open(file).convert('RGB'), dtype=np.float32)


def keep(file, image):
    if str(file).endswith('.npy'):
        np.save(file, (image / 255).astype(np.float16))
    else:
        Image.fromarray(np.clip(image, 0, 255).astype(np.uint8)).save(file, compress_level=1)


class Film:
    def __init__(self, binary, picker, words, scale=2, theme='light', loop_s=7.0, side=0, above=0, below=0, hdr=False, live=False, refresh=CLOCK):
        self.scale, self.loop_s, self.hdr, self.live, self.words = scale, loop_s, hdr, live, words
        self.window = [round(WIDTH / scale) + 2 * (EDGE + side), round(HEIGHT / scale) + 2 * (HEADER + above) + below]
        self.home = [round((EDGE + side) * scale), round((HEADER + above) * scale), WIDTH, HEIGHT]
        self.crop = list(self.home)
        self.log, self.cues, self.t, self.frames, self.dots, self.camera = [], [], 0.0, None, [], None
        self.shown, self.start_s, self.still, self.checks = 0, 0.0, -1, []
        self.app = subprocess.Popen([picker, 'run', 'test', '--', binary, *map(str, self.window), str(scale), str(refresh), *['--hdr'] * hdr, *['--live'] * live], stdin=subprocess.PIPE,
                                    stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self.answer()
        self.act('set_theme', theme=theme)
        self.act('customize', action={'type': 'header', 'action': {'type': 'canvas_info', 'visible': False}})
        for bar in ('show_canvas_action_bar', 'show_tool_settings_bar'):
            self.act('invoke', command=bar)
        if words.locale != 'en':
            self.speak()

    def speak(self):
        self.act('preferences', action={'type': 'edit', 'id': 'language', 'value': self.words.choice})
        for _ in range(100):
            self.wait(0.05)
            self.run()
            if self.labelled('Application header'):
                return
            time.sleep(0.05)
        raise Refused(f'the app never changed to {self.words.locale}')

    def answer(self):
        line = self.app.stdout.readline()
        if not line:
            raise Refused(f'the app stopped: {self.app.stderr.read()[-2000:]}')
        reply = json.loads(line)
        if isinstance(reply, dict) and 'error' in reply:
            raise Refused(reply['error'])
        return reply

    def ask(self, do, **fields):
        if do not in ('state', 'tree', 'shot', 'settle'):
            self.log.append({'do': do, **{k: v for k, v in fields.items() if k != 'frames'}})
        return self.send(do, **fields)

    def send(self, do, **fields):
        self.app.stdin.write(json.dumps({'do': do, **fields}) + '\n')
        self.app.stdin.flush()
        try:
            return self.answer()
        except Refused as problem:
            raise Refused(f'{do} {json.dumps(fields)[:300]}: {problem}') from None

    def close(self):
        self.app.stdin.close()
        self.app.wait(30)

    def act(self, type, **fields):
        return self.ask('act', action={'type': type, **fields})

    def press(self, type, **fields):
        return self.ask('press', action={'type': type, **fields})

    def invoke(self, command):
        return self.act('invoke', command=command)

    def layer(self, op, **fields):
        return self.act('layer', action={'op': op, **fields})

    def effect(self, op, **fields):
        return self.act('effect', action={'op': op, **fields})

    def color(self, srgb, slot='foreground'):
        return self.act('color', action={'op': 'set_slot', 'slot': slot, 'color': {'space': 'Srgb', 'rgba': [*srgb, 1.0]}})

    def state(self):
        return self.ask('state')

    def layers(self):
        return self.state()['layers']

    def settled(self, ready=lambda state: True):
        last, calm = None, 0
        for _ in range(1000):
            state = self.state()
            shown = [state['camera'], state['canvas'], state['work_area'], [layer['id'] for layer in state['layers']]]
            calm = calm + 1 if shown == last else 0
            if calm >= 3 and ready(state):
                return state
            last = shown
            self.send('play', cues=[], until_s=1 / CLOCK, fps=FPS, hold=False, first=self.shown)
            time.sleep(0.02)
        raise TimeoutError('the app is still busy')

    def named(self, label):
        return next(layer['id'] for layer in self.layers() if layer['label'] in self.words.shown(label))

    def controls(self):
        return self.ask('tree')

    def labelled(self, label, role=None):
        names = self.words.shown(label)
        return [n for n in self.controls() if n['label'] in names and role in (None, n['role'])]

    def find(self, label, role=None):
        found = [n['rect'] for n in self.labelled(label, role) if n['rect'][2] > 0]
        if not found:
            raise Refused(f'nothing on screen is labelled {set(self.words.shown(label))}: {sorted({n["label"] for n in self.controls() if n["label"]})}')
        x, y, w, h = found[0]
        return [x, y, w, h]

    def ends(self, text, role='Button'):
        return next(n['rect'] for n in self.controls() if n['label'].endswith(text) and n['role'] == role)

    def open(self, *files):
        return self.ask('open', files=[str(Path(f).resolve()) for f in files])

    def canvas(self, width=WIDTH, height=HEIGHT):
        made = self.ask('canvas', width=width, height=height)
        for layer in self.settled(lambda state: state['canvas'] == [width, height])['layers']:
            if (name := self.words.first_name(layer['label'])) != layer['label']:
                self.layer('rename', id=layer['id'], name=name)
        return made

    def place(self, file):
        before = {layer['id'] for layer in self.layers()}
        self.ask('choose', files=[str(Path(file).resolve())])
        self.invoke('import_image')
        self.settled(lambda state: any(layer['editing'] and layer['id'] not in before for layer in state['layers']))

    def show(self, *panels):
        kept = {panel for panel, *_ in panels}
        shown = [g['panels'] for g in self.groups()]
        for panel in [p for group in shown for p in group if p not in kept]:
            self.act('customize', action={'type': 'set_panel_visible', 'panel': panel, 'visible': False})
        for panel, (x, y), *size in panels:
            self.act('customize', action={'type': 'set_panel_visible', 'panel': panel, 'visible': True})
            at = self.on(x, y)
            self.act('move_panel', panel=panel, target={'kind': 'float', 'position': at}, viewport=self.window)
            if size:
                self.resize(panel, *size[0])
        if self.camera:
            self.fit(self.camera['zoom'])

    def resize(self, panel, width, height):
        group = next(g['id'] for g in self.groups() if panel in g['panels'])
        x, y, w, h = self.find(TITLES[panel], 'Group')
        corner = [x + w, y + h]
        for phase, at in (('down', corner), ('move', [x + width / self.scale, y + height / self.scale]), ('up', [x + width / self.scale, y + height / self.scale])):
            self.act('resize_floating', group=group, edge='bottom_right', phase=phase, position=at, viewport=self.window)

    def groups(self):
        def tabs(node):
            if 'panels' in node:
                return [node]
            return [g for child in ('first', 'second') if child in node for g in tabs(node[child])]
        layout = self.state()['layout']
        roots = [f['root'] for f in layout['floating']] + [node for band in layout['bands'] for node in walk(band)]
        found = [g for root in roots for g in tabs(root)] + [g for column in layout['collapsed'] for g in walk(column)]
        return [g for g in found if 'panels' in g]

    def fit(self, zoom=None):
        self.settled()
        self.invoke('fit_canvas')
        width, height = self.state()['canvas']
        self.act('set_zoom', zoom=zoom or (1.0 if width >= WIDTH and height >= HEIGHT else max(WIDTH / width, HEIGHT / height)))
        self.camera, self.crop = self.settled()['camera'], list(self.home)
        for axis, (picture, frame) in enumerate(((width, WIDTH), (height, HEIGHT))):
            first = self.camera['translation'][axis]
            last = first + picture * self.camera['zoom'] - frame
            if last > first - 0.01:
                self.crop[axis] = min(max(self.crop[axis], math.ceil(first)), math.floor(last + 0.01))
        return self.camera

    def on(self, x, y):
        return [(x + self.crop[0]) / self.scale, (y + self.crop[1]) / self.scale]

    def seen(self, x, y):
        return [x * self.scale - self.crop[0], y * self.scale - self.crop[1]]

    def cue(self, at, **event):
        self.cues.append({'at': round(at, 9), **event})

    def later(self, type, at=None, **fields):
        self.cue(self.t if at is None else at, act={'type': type, **fields})

    def pen(self, samples, gap=0.08, hover_s=0.12):
        x, y = self.on(*samples[0][1:3])
        self.cue(self.t, pen={'phase': 'hover', 'at': [x, y], 'pressure': 0.0, 'tilt': [0, 0]})
        self.t += hover_s
        for i, (t, x, y, press, altitude, azimuth) in enumerate(samples):
            flat = math.cos(math.radians(altitude)) / max(math.sin(math.radians(altitude)), 1e-3)
            tilt = [round(math.atan(flat * math.cos(math.radians(azimuth))), 4), round(math.atan(flat * math.sin(math.radians(azimuth))), 4)]
            phase = 'down' if i == 0 else 'up' if i == len(samples) - 1 else 'move'
            self.cue(self.t + t, pen={'phase': phase, 'at': [round(v, 2) for v in self.on(x, y)], 'pressure': press, 'tilt': tilt})
        self.t += samples[-1][0]
        self.cue(self.t + 0.01, pen_leave={})
        self.t += gap

    def hold(self, at, seconds, press=0.8, drift=1.5, seed=3):
        r = np.random.default_rng(seed)
        phase = r.uniform(0, 2 * math.pi, 4)
        t = np.arange(0, seconds, 1 / HZ)
        x = at[0] + drift * np.sin(2 * math.pi * 0.7 * t + phase[0]) + drift * 0.5 * np.sin(2 * math.pi * 1.9 * t + phase[1])
        y = at[1] + drift * np.sin(2 * math.pi * 0.6 * t + phase[2]) + drift * 0.5 * np.sin(2 * math.pi * 1.7 * t + phase[3])
        p = press * np.minimum(1, t / 0.12) * np.minimum(1, (seconds - t) / 0.08)
        self.pen([[float(a), float(b), float(c), float(max(q, 0.02)), 60.0, 40.0] for a, b, c, q in zip(t, x, y, p)])

    def touch(self, stops, glide_s=0.35, lift_s=0.12, start=None):
        first = stops[0][1]
        path = [key_values([(t, p[i]) for t, p in stops]) for i in (0, 1)]
        approach = start or [first[0] + 60, first[1] + 90]
        for k in range(int(glide_s * CLOCK)):
            u = smooth(k / (glide_s * CLOCK))
            self.dot(k, [a + (b - a) * u for a, b in zip(approach, first)], False)
        self.t += glide_s
        last = stops[-1][0]
        steps = round(last * CLOCK)
        for k in range(steps + 1):
            at = [round(axis(k / CLOCK), 2) for axis in path]
            self.dot(k, at, True)
            self.cue(self.t + k / CLOCK, touch={'phase': 'down' if k == 0 else 'move', 'at': at, 'slot': 0})
        self.t += last
        self.cue(self.t + 0.02, touch={'phase': 'up', 'at': [axis(last) for axis in path], 'slot': 0})
        for k in range(1, round(lift_s * CLOCK)):
            self.dot(k, [axis(last) for axis in path], False)
        self.t += lift_s

    def dot(self, tick, at, pressed, finger=0):
        self.dots.append((self.start_s + self.t + tick / CLOCK, at, pressed, finger))

    def fingers(self, stops, turn, glide_s=0.17, lift_s=0.1):
        times, *rows = map(np.array, zip(*stops))
        across, down = math.cos(math.radians(turn)) / 2, math.sin(math.radians(turn)) / 2

        def ends(t):
            x, y, apart = (float(np.interp(t, times, row)) for row in rows)
            return [self.on(x + side * apart * across, y + side * apart * down) for side in (-1, 1)]

        last = float(times[-1])
        first, final = ends(0), ends(last)
        for k in range(int(glide_s * CLOCK)):
            away = 1 - smooth(k / (glide_s * CLOCK))
            for finger, (x, y) in enumerate(first):
                self.dot(k, [x + away * (20 if finger else -20), y + away * 46], False, finger)
        self.t += glide_s
        for k in range(round(last * CLOCK) + 1):
            for finger, at in enumerate(ends(k / CLOCK)):
                at = [round(v, 2) for v in at]
                self.dot(k, at, True, finger)
                self.cue(self.t + k / CLOCK, touch={'phase': 'move' if k else 'down', 'at': at, 'slot': finger})
        self.t += last
        for finger, at in enumerate(final):
            self.cue(self.t + 0.017 + finger * 0.002, touch={'phase': 'up', 'at': at, 'slot': finger})
            for k in range(1, round(lift_s * CLOCK)):
                self.dot(k, at, False, finger)
        self.t += lift_s

    def tap(self, at, **fields):
        self.touch([(0.0, at), (0.09, at)], **fields)

    def sweep(self, action, stops, every=2, by='act'):
        value, last = key_values(stops), stops[-1][0]
        for k in range(0, round(last * CLOCK) + 1, every):
            self.cue(self.t + k / CLOCK, **{by: action(value(k / CLOCK))})
        self.t += last

    def wait(self, seconds):
        self.t += seconds

    def run(self, hold=False):
        return self.play(None, hold)

    def film(self, hold=False):
        return self.play(self.frames, hold)

    def play(self, frames, hold):
        cues, until = self.cues, math.ceil(self.t * FPS) / FPS
        crop = {'crop': self.crop} if frames else {}
        reply = self.ask('play', cues=cues, until_s=until, fps=FPS, hold=hold, first=self.shown, **crop, **({'frames': str(frames)} if frames else {}))
        if frames:
            if self.live:
                self.checks += held(cues, reply, self.start_s)
                with open(Path(frames).parent / 'pace.jsonl', 'a' if self.shown else 'w') as pace:
                    print(json.dumps({'start_s': round(self.start_s, 3), 'late_s': reply['late_s'], 'presents': reply['presents']}), file=pace)
            self.shown += reply['frames']
            self.start_s = self.shown / FPS
        self.cues, self.t = [], 0.0
        return reply

    def finish(self, hold=False):
        self.film(hold)
        painted = (self.shown - 1) / FPS
        self.wait(max(1 / FPS, self.loop_s - LEAD_S - painted + 1 / FPS))
        self.film()
        return painted


def walk(node):
    if isinstance(node, dict):
        if 'panels' in node and isinstance(node['panels'], list):
            yield node
        for child in node.values():
            yield from walk(child)
    elif isinstance(node, list):
        for child in node:
            yield from walk(child)


def dotted(image, at, pressed, size=DOT_PX):
    radius = size / 2 * (0.82 if pressed else 1)
    x, y = at
    left, top = max(0, int(x - radius - 2)), max(0, int(y - radius - 2))
    right, bottom = min(image.shape[1], int(x + radius + 3)), min(image.shape[0], int(y + radius + 3))
    if left >= right or top >= bottom:
        return image
    ys, xs = np.mgrid[top:bottom, left:right]
    cover = np.clip(radius + 0.5 - np.hypot(xs - x, ys - y), 0, 1)[..., None]
    under = image[top:bottom, left:right]
    grey, alpha = (72, 0.72) if pressed else (128, 0.65)
    inverted = np.maximum(255 - under @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32), 0)
    dot = grey * alpha + inverted[..., None] * (1 - alpha)
    image[top:bottom, left:right] = under * (1 - cover) + dot * cover
    return image


def held(cues, reply, start_s):
    presents, busy, last = reply['presents'], set(), {}
    for cue in cues:
        move = cue.get('touch') or cue.get('pen') or {}
        finger = move.get('slot', 'pen')
        if move.get('phase') == 'move' and math.dist(move['at'], last[finger]) > 0.2:
            busy.add(int(cue['at'] * FPS) + 2)
        if move:
            last[finger] = move['at']
    found, since = [], 0
    for k in range(1, len(presents) + 1):
        if k < len(presents) and presents[k] == presents[k - 1] and k in busy:
            continue
        if k - since > 1:
            found.append(f'the picture held still for {k - since} frames at {start_s + since / FPS:.2f} s')
        since = k
    if reply['late_s'] > 0.5 / FPS:
        found.append(f"a frame was saved {reply['late_s'] * 1000:.0f} ms late")
    return found


def stamp_dots(frames, dots, seen):
    fingers = {}
    for t, at, pressed, finger in dots:
        fingers.setdefault(finger, []).append((t, at, pressed))
    tracks = [(np.array([t for t, _, _ in track]), track) for track in fingers.values()]

    def stamped(k, file):
        marks = []
        for times, track in tracks:
            i = int(np.searchsorted(times, k / FPS))
            near = min((j for j in (i - 1, i) if 0 <= j < len(times)), key=lambda j: abs(times[j] - k / FPS))
            if abs(times[near] - k / FPS) <= 0.6 / CLOCK:
                marks.append(track[near][1:])
        if marks:
            image = pixels(file).copy()
            for at, pressed in marks:
                dotted(image, seen(*at), pressed)
            keep(file, image)

    with ThreadPoolExecutor(8) as pool:
        list(pool.map(stamped, range(len(frames)), frames))
