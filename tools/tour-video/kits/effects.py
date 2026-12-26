import numpy as np
from PIL import Image

from art import ASSETS, HEIGHT, WIDTH, grid
from film import CLOCK
from kits.liquify import floated
from pens import trace


def cropped(file, left, top, width):
    image = Image.open(ASSETS / file).convert('RGB')
    box = (left, top, left + width, top + width * HEIGHT / WIDTH)
    return image.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS, box=box)


def plain(colour):
    return Image.new('RGB', (WIDTH, HEIGHT), colour)


def shaded_ball(centre=(960, 520), radius=360, ramp=((0.23, 0.06, 0.33), (0.62, 0.10, 0.36), (0.93, 0.33, 0.27), (1, 0.70, 0.30), (1, 0.97, 0.82)),
                sky=(0.09, 0.32, 0.50), floor=(0.20, 0.62, 0.66)):
    x, y = grid()
    across, down = (x - centre[0]) / radius, (y - centre[1]) / radius
    out = np.hypot(across, down)
    toward = np.sqrt(np.clip(1 - out ** 2, 0, 1))
    light = np.clip(-0.52 * across - 0.58 * down + 0.63 * toward, 0, 1)
    bounce = np.clip(0.55 * across + 0.5 * down, 0, 1) ** 3 * 0.28
    tone = np.clip(light + bounce * (1 - light), 0, 1)
    ball = np.stack([np.interp(tone, np.linspace(0, 1, len(ramp)), channel) for channel in zip(*ramp)], -1)
    depth = np.clip(y / HEIGHT, 0, 1)[..., None]
    shadow = 0.55 * np.exp(-(((x - centre[0] - 170) / 380) ** 2 + ((y - centre[1] - 395) / 70) ** 2))[..., None]
    behind = (np.array(sky) * (1 - depth) + np.array(floor) * depth) * (1 - shadow)
    cover = np.clip((1 - out) * radius + 0.5, 0, 1)[..., None]
    return 255 * (ball * cover + behind * (1 - cover))


def value_of(layer, key, value, kind='number'):
    return {'type': 'effect', 'action': {'op': 'set', 'layer': layer, 'key': key, 'value': {'kind': kind, 'value': value}}}


def add_filter(app, effect, **values):
    app.effect('insert', effect=effect)
    layer = app.layers()[0]['id']
    set_values(app, layer, **values)
    app.show()
    app.fit()
    return layer


def add_moving_filter(app, effect, **values):
    app.effect('insert', effect='posterize')
    spare = app.layers()[0]['id']
    app.layer('delete', id=spare)
    layer = spare + 1
    app.cue(0.0, act={'type': 'effect', 'action': {'op': 'insert', 'effect': effect}})
    app.cue(0.1, press=value_of(layer, 'animate', False, 'toggle'))
    app.wait(0.15)
    app.run()
    set_values(app, layer, **values)
    app.show()
    app.fit()
    return layer


def set_values(app, layer, **values):
    for key, value in values.items():
        app.press(**value_of(layer, key, value))


def turn(app, layer, key, stops, every=2):
    began = app.t
    app.sweep(lambda v: value_of(layer, key, round(v, 4)), stops, every, by='press')
    app.t = began


def slider_panel(app, label, at, size=(484, 212)):
    floated(app, ('properties', at, size))
    return app.find(label, 'Slider')


def drag(app, slider, limits, stops, **finger):
    x, y, w, h = slider
    low, high = limits
    app.touch([(t, [x + w * (value - low) / (high - low), y + h / 2]) for t, value in stops], **finger)


def run_clock(app, layer, seconds, start=0.0, every=2):
    for k in range(0, round(seconds * CLOCK) + 1, every):
        app.cue(app.t + k / CLOCK, press=value_of(layer, 'time', round(start + k / CLOCK, 4)))


def coil(centre, reach, turns, start_deg=200, squash=1.0, points=16):
    share = np.linspace(0, 1, round(turns * points) + 1)
    angle = np.radians(start_deg) + share * turns * 2 * np.pi
    away = reach * np.minimum(1, 0.12 + share * 1.1)
    return [[centre[0] + a * np.cos(t), centre[1] + a * squash * np.sin(t)] for a, t in zip(away, angle)]


def rub(app, path, seconds, force=0.8, gap=0.1, **shape):
    app.pen(trace(path, seconds=seconds, force=force, thin=0.08, follow=0.3, **shape), gap=gap)


def paint_with(app, preset, **settings):
    app.show(('tool_settings', (1200, 60), (600, 960)))
    app.act('select_brush', id=preset)
    for setting, value in settings.items():
        app.press('set_tool_setting', id=setting, value=value)
    app.show()
    app.fit()


def load(app, colour, size=None):
    app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*(int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)), 1.0]}})
    if size:
        app.later('set_brush_size', value=size)
    app.wait(1 / CLOCK)
