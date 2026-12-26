import time

import numpy as np
from PIL import Image

from film import HEADER
from kits.hdr import another, card, export, export_list, list_box, scene_light, seen, settled, tone_dial
from kits.photo import adjust, eased, edit, press, slide, still, take

TAB = 'hdr'
CLIP = 'hdr-file-formats'
CHIP = 'HDR file formats'
SHOWS = 'A burning sky saved as an HDR PNG and opened again. Its exposure drops and the brightest clouds are full of detail, then it comes back up and the Export list opens over it.'
SAVED = 'HDR native · PNG'
PLAN = {'gain': 2.2, 'contrast': -30, 'exposure': [(0, 0), (0.15, 0), (1.35, -3.6), (1.75, -3.6), (2.85, 0)], 'dialog': [2.9, 0.22], 'tap': 0.45,
        'lift': [4.75, 0.7], 'list_at': [905, 28], 'close_scale': 3, 'wide_scale': 1.75, 'corner': 17, 'ends_s': 5.5}
WINDOW = {'side': 330}


def bright_sky(app, file, plan):
    app.open(file)
    app.show()
    app.fit()
    tone_dial(app, 0, plan['contrast'])


def beside(app, name, file, plan, **window):
    other = another(app, side=100, **window)
    other.frames = app.frames.parent / name / 'frames'
    bright_sky(other, file, plan)
    return other


def closed_list(app):
    combo = export_list(app)
    press(app, SAVED, 'MenuItemRadio')
    settled(app, lambda: not seen(app, SAVED, 'MenuItemRadio'))
    for _ in range(12):
        app.wait(0.2)
        app.run()
        time.sleep(0.2)
    return combo


def close_up(app, file, plan):
    near = beside(app, 'near', file, plan, scale=plan['close_scale'], above=80)
    export_list(near)
    left, top, right, bottom = (edge + inset for edge, inset in zip(list_box(near), (2, 2, -2, -2)))
    picture = still(near, 'list', settle_s=0.5).picture(0)
    near.close()
    return picture[top:bottom, left:right], card(bottom - top, right - left, plan['corner'] * plan['close_scale'])


def dialog_shot(app, file, plan):
    wide = beside(app, 'wide', file, plan, scale=plan['wide_scale'], above=4 - HEADER)
    wide.invoke('zen_mode')
    wide.wait(1)
    wide.run()
    wide.fit()
    combo = closed_list(wide)
    wide.wait(plan['tap'])
    wide.tap(combo)
    wide.wait(0.5)
    filmed, box = take(wide, 'dialog', hold=True), list_box(wide)
    wide.close()
    return filmed, box


def film(app, plan):
    app.open(scene_light('hdr/fire.avif', plan['gain']))
    file = export(app, SAVED, 'sky.png')
    bright_sky(app, file, plan)
    slide(app, adjust(app, 'exposure'), 'exposure', plan['exposure'])
    move = take(app, 'move', hold=True)
    sky = move.picture(len(move.files))
    dialog, (x, y, right, bottom) = dialog_shot(app, file, plan)
    enlarged, outline = close_up(app, file, plan)
    height, width = enlarged.shape[:2]
    at_x, at_y = plan['list_at']

    def lifted(image, u):
        across = (right - x) + (width - (right - x)) * u
        scale = across / width
        left, top = x + (at_x - x) * u, y + (at_y - y) * u
        size, box = (round(width * scale), round(height * scale)), (round(left), round(top))
        small = np.asarray(Image.fromarray(enlarged.clip(0, 255).astype(np.uint8)).resize(size, Image.LANCZOS), dtype=np.float32)
        shape = np.asarray(Image.fromarray((outline[..., 0] * 255).astype(np.uint8)).resize(size, Image.LANCZOS), dtype=np.float32)[..., None] / 255
        spot = image[box[1]:box[1] + size[1], box[0]:box[0] + size[0]]
        spot += (small - spot) * shape

    def picture(t, k):
        opened, up = eased(t, *plan['dialog']), eased(t, *plan['lift'])
        if opened == 0:
            return move.picture(k)
        shown = dialog.picture(max(0, k - round(plan['dialog'][0] * 30)))
        if up == 0:
            return sky + (shown - sky) * opened
        image = shown + (sky - shown) * min(1, up * 1.6)
        lifted(image, up)
        return image

    edit(app, plan['ends_s'], picture)
