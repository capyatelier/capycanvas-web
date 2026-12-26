import shutil
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

from film import FPS, HEIGHT, TITLES, WIDTH, dotted, keep, pixels, shots, smooth
from motion import LEAD_S
from pens import trace


def middle(rect):
    x, y, w, h = rect
    return [x + w / 2, y + h / 2]


def press(app, label, role=None):
    app.tap(middle(app.find(label, role)))
    app.run()
    app.dots.clear()


def panels(app, *wanted):
    asked = {name: list(at) for name, at, _ in wanted}
    for _ in range(4):
        app.show(*((name, tuple(asked[name]), size) for name, _, size in wanted))
        misses = {}
        for name, at, _ in wanted:
            left, top, _, _ = app.find(TITLES[name], 'Group')
            misses[name] = [(aim - got) * app.scale for aim, got in zip(app.on(*at), (left, top))]
            asked[name] = [value + miss for value, miss in zip(asked[name], misses[name])]
        if all(abs(miss) < app.scale for pair in misses.values() for miss in pair):
            return


def adjust(app, effect, **values):
    app.show(('properties', (1200, 60), (640, 960)))
    app.effect('insert', effect=effect)
    layer = app.state()['properties']['layer']
    for key, value in values.items():
        turn(app, layer, key, value)
    app.show()
    return layer


def number(layer, key, value):
    return {'op': 'set', 'layer': layer, 'key': key, 'value': {'kind': 'number', 'value': value}}


def turn(app, layer, key, value):
    app.press('effect', action=number(layer, key, value))


def slide(app, layer, key, stops, at=(1964, 60), size=(580, 960), every=2):
    app.layer('select', id=layer, mask=False)
    panels(app, ('properties', at, size))
    app.sweep(lambda v: {'type': 'effect', 'action': number(layer, key, round(v, 3))}, stops, every, by='press')


class Take:
    def __init__(self, folder, files, dots, seen):
        self.files = files
        self.times = [t for t, _, _ in dots]
        self.dots, self.seen = dots, seen

    def picture(self, frame):
        image = pixels(self.files[min(frame, len(self.files) - 1)])
        near = [d for d in self.dots if abs(d[0] - frame / FPS) < 0.01]
        return dotted(image.copy(), self.seen(*near[0][1]), near[0][2]) if near else image


def take(app, name, hold=False):
    folder = app.frames.parent / 'takes' / name
    shutil.rmtree(folder, ignore_errors=True)
    kept = app.frames, app.shown, app.start_s, app.dots
    app.frames, app.shown, app.start_s, app.dots = folder, 0, 0.0, []
    app.film(hold)
    filmed = Take(folder, shots(folder), app.dots, app.seen)
    app.frames, app.shown, app.start_s, app.dots = kept
    return filmed


def still(app, name, settle_s=0):
    if settle_s:
        app.wait(settle_s)
        app.run()
    app.wait(1 / FPS)
    return take(app, name, hold=True)


def resized(image, size):
    return np.stack([np.asarray(Image.fromarray(band).resize(size, Image.LANCZOS)) for band in np.moveaxis(image.astype(np.float32), 2, 0)], axis=2)


def eased(t, start, seconds, first=0.0, last=1.0):
    return first + (last - first) * smooth(min(max((t - start) / seconds, 0), 1))


def bar(image, x, width=5, colour=255):
    left, right = max(0, round(x - width / 2)), min(WIDTH, round(x + width / 2))
    if 0 < x < WIDTH and right > left:
        image[:, left:right] = colour


def edit(app, ends_s, picture):
    count = round((app.loop_s - LEAD_S) * FPS) + 1
    app.frames.mkdir(parents=True, exist_ok=True)

    def write(k):
        image = picture(k / FPS, k)
        assert image.shape[:2] == (HEIGHT, WIDTH)
        keep(app.frames / f"{k:05}.{'npy' if app.hdr else 'png'}", image)

    with ThreadPoolExecutor(8) as pool:
        list(pool.map(write, range(count)))
    app.shown = count
    app.finish = lambda hold=False: ends_s


def tones(app, low, high, softness, feather=0):
    app.show(('tool_settings', (1200, 60), (640, 960)))
    app.invoke('tonal_select')
    press(app, 'Custom · set or sample a range in stops')
    for setting, value in (('tonal_upper', high), ('tonal_lower', low), ('tonal_softness', softness), ('selection_feather', feather)):
        app.press('set_tool_setting', id=setting, value=value)
    app.show()


def ring(x, y, across, down, points=20):
    return [(x + across * np.cos(a), y + down * np.sin(a)) for a in np.linspace(0, 2 * np.pi, points, endpoint=False)]


def lasso(app, *shapes):
    app.invoke('lasso')
    for mode, shape in shapes:
        app.show(('tool_settings', (1200, 60), (640, 960)))
        press(app, mode)
        app.show()
        app.pen(trace([*shape, shape[0]], seconds=1.2, force=1, thin=0, land=0.01, lift=0.02))
        app.run()


def flat(app, grey):
    app.color([grey] * 3)
    layer = adjust(app, 'solid_color')
    app.show(('properties', (1200, 60), (640, 960)))
    app.press('effect', action={'op': 'use_current_color', 'layer': layer, 'key': 'color'})
    app.show()
    return layer
