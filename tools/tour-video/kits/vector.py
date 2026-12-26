import math

from film import TITLES
from kits.comic import Desk, srgb, tone
from kits.liquify import floated

CREAM = '#f8f1e3'
NAVY = '#14213d'
PALM_REST_S = 1.5


def vector_desk(app, paper=CREAM, grain=None, **frame):
    desk = Desk(app, **frame)
    tone(app, paper, **(grain or {}))
    app.fit()
    app.act('set_zoom', zoom=desk.zoom)
    app.layer('new_vector')
    return desk


def pen(app, size, code):
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=size)
    app.color(srgb(code))


def swap_color(app, code):
    app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*srgb(code), 1.0]}})


def figure(app, shape, center, radius, seconds=0.3, rise=None):
    (x, y), rise = center, rise or radius
    app.layer('tool', tool={'figure': {'shape': shape, 'paint': 'fill'}})
    steps = [i / 20 for i in range(21)]
    app.pen([[round(seconds * u, 4), x - radius + 2 * radius * u, y - rise + 2 * rise * u, 0.6, 60, 45] for u in steps], gap=0.05, hover_s=0.04)
    app.run()


def panel_scrolled(app, panel, at, size, by):
    floated(app, (panel, at, size))
    x, y, w, h = app.find(TITLES[panel], 'Group')
    steps = math.ceil(by / (0.32 * h))
    step, low = by / steps, y + 0.68 * h
    for _ in range(steps):
        app.touch([(0.0, [x + 16, low]), (0.2, [x + 16, low - step]), (0.5, [x + 16, low - step])])
        app.run()
    app.dots.clear()


def finger_edits(app):
    app.act('preferences', action={'type': 'edit', 'id': 'finger_drawing', 'value': 1})
    app.wait(PALM_REST_S)
    app.run()


def drag_slider(app, label, stops, **touch):
    x, y, w, h = app.find(label, 'Slider')
    app.touch([(t, [x + w * share, y + h / 2]) for t, share in stops], **touch)
