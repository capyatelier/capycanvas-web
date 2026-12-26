import numpy as np
from PIL import Image, ImageDraw

from art import HEIGHT, WIDTH
from film import CLOCK, EDGE, HEADER, TITLES


def liquify(app, preset, size, spacing=None, **settings):
    app.show(('tool_settings', (1200, 60), (600, 960)))
    app.act('select_brush', id=preset)
    app.act('set_brush_size', value=size)
    for setting, value in settings.items():
        app.press('set_tool_setting', id=setting, value=value)
    if spacing:
        app.act('brush_settings', action={'type': 'open'})
        app.press('set_tool_setting', id='spacing', value=spacing)
        app.act('brush_settings', action={'type': 'close'})
    app.show()
    app.fit()


def rest(app, at, seconds, press=0.9, land_s=0.12, lift_s=0.08):
    land = [[k / CLOCK, *at, max(0.02, press * k / CLOCK / land_s), 60.0, 40.0] for k in range(round(land_s * CLOCK) + 1)]
    lift = [[seconds - lift_s + k / CLOCK, *at, max(0.02, press * (1 - k / CLOCK / lift_s)), 60.0, 40.0] for k in range(round(lift_s * CLOCK) + 1)]
    app.pen(land + lift)


def glide(app, samples, gap=0.08):
    stroke = np.array(samples)
    times = np.arange(0, stroke[-1, 0], 1 / CLOCK)
    even = [[float(np.interp(t, stroke[:, 0], stroke[:, k])) for k in range(6)] for t in times]
    app.pen(even + [[float(v) for v in stroke[-1]]], gap=gap)


def shape(kind, colour, centre, half, border=None, bleed=0, scale=3):
    width, height = WIDTH + 2 * bleed, HEIGHT + 2 * bleed
    image = Image.new('RGBA', (width * scale, height * scale), (*(int(colour[i:i + 2], 16) for i in (1, 3, 5)), 0))
    draw = ImageDraw.Draw(image)
    ink = (*image.getpixel((0, 0))[:3], 255)
    boxes = [centre] if isinstance(centre[0], (int, float)) else centre
    for x, y in boxes:
        box = [round((v + bleed) * scale) for v in (x - half[0], y - half[1], x + half[0], y + half[1])]
        if kind == 'bar':
            draw.rectangle([box[0], box[1], box[2] - 1, box[3] - 1], fill=ink)
        else:
            draw.ellipse(box, fill=None if border else ink, outline=ink if border else None, width=round((border or 0) * scale))
    return image.resize((width, height), Image.Resampling.LANCZOS)


def floated(app, *panels):
    app.show(*panels)
    for panel, (x, y), *_ in panels:
        left, top, _, _ = app.find(TITLES[panel], 'Group')
        gap = [x / app.scale + EDGE - left, y / app.scale + HEADER - top]
        target = {'kind': 'float', 'position': [x / app.scale + EDGE + gap[0], y / app.scale + HEADER + gap[1]]}
        app.act('move_panel', panel=panel, target=target, viewport=app.window)
    app.fit(app.camera['zoom'])


def tick_box(app, layer):
    _, top, _, height = app.find(f'{layer} layer row', 'ListItem')
    boxes = [n['rect'] for n in app.controls() if n['label'] == 'Select layer without changing drawing target']
    x, y, w, h = next(r for r in boxes if top <= r[1] + r[3] / 2 <= top + height)
    return [x + w / 2, y + h / 2]
