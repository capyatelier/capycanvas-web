import time

import numpy as np

from kits.gamut import chart, grown, outward, smoothed
from kits.hdr import settled
from kits.photo import adjust, eased, edit, panels, press, still, turn

TAB = 'hdr'
CLIP = 'hdr-color-spaces'
CHIP = 'Color spaces'
SHOWS = 'A chart of colors with only sRGB lit. The light spreads outward to the edges of Adobe RGB, then Display P3, then ProPhoto RGB.'
SPACES = ['sRGB', 'Adobe RGB (1998)', 'Display P3', 'ProPhoto RGB']
WARNING, BACKDROP = 187, 40
PLAN = {'line_px': 3, 'margin_px': 6, 'stops': [-4.6, -0.95, -0.95, -2.5], 'open': [(0.12, 1.25), (1.65, 1.1), (3.05, 2.35)], 'line_s': 0.22, 'ends_s': 5.62}


def proof(app, name, now):
    panels(app, ('proof', (260, 60), (700, 900)))
    press(app, now)
    settled(app, lambda: any(n['label'] == name for n in app.controls()))
    press(app, name, 'MenuItemRadio')
    settled(app, lambda: any((n['label'], n['role']) == (name, 'Button') for n in app.controls()))


def rest(app, turns=8):
    for _ in range(turns):
        app.wait(0.2)
        app.run()
        time.sleep(0.15)


def proofs(app, file, names):
    app.open(file)
    app.show()
    app.fit()
    panels(app, ('proof', (260, 60), (700, 900)))
    press(app, 'Print')
    now, views = 'Proof profile', []
    for name in names:
        proof(app, name, now)
        rest(app)
        if now == 'Proof profile':
            press(app, 'Gamut warning')
        now = name
        app.show()
        rest(app, 3)
        views.append(still(app, f'{file.stem}-{len(views)}').picture(0))
    return views


def dimmed(app, stops):
    app.open(chart('plain'))
    app.show()
    app.fit()
    light = adjust(app, 'exposure')
    views = []
    for stop in stops:
        panels(app, ('properties', (260, 60), (580, 900)))
        turn(app, light, 'exposure', stop)
        app.show()
        views.append(still(app, f'dim{-stop}', settle_s=1).picture(0))
    return views


def film(app, plan):
    views = proofs(app, chart('plain'), SPACES)
    assert (np.abs(views[0] - WARNING).max(-1) < 6).mean() > 0.1, 'the gamut warning is off'
    shapes = []
    for view in views:
        coloured = (view.max(-1) > BACKDROP) & (np.abs(view - WARNING).max(-1) > 6)
        shapes.append(grown(grown(coloured, 3), -3))
    line, whole = plan['line_px'], grown(shapes[-1], -plan['margin_px'])
    shapes = [smoothed(shape & whole, 7) for shape in shapes[:-1]] + shapes[-1:]
    edges = [grown(shape, line) & ~grown(shape, -line) for shape in shapes]
    traced = proofs(app, chart('lined', grown(grown(np.any(edges, axis=0), 4), -4)), SPACES[-1:])[0]
    unlit, *lit = dimmed(app, plan['stops'])
    steps, known = [], shapes[0]
    for shape, light in zip(shapes[1:], lit):
        steps.append((light, np.clip(outward(known, shape | known), 0, 0.985), shape & ~known))
        known = known | shape
    start_picture = np.where(shapes[0][..., None], views[0], np.where(shapes[-1][..., None], unlit, views[-1]))

    def picture(t, k):
        image = start_picture.copy()
        for (light, reach, added), (start, seconds) in zip(steps, plan['open']):
            image += (light - image) * (np.clip((eased(t, start, seconds) - reach) * 70, 0, 1) * added)[..., None]
        for edge, start in zip(edges, [-1, *(start + seconds - 0.1 for start, seconds in plan['open'])]):
            image += (traced - image) * edge[..., None] * eased(t, start, plan['line_s'])
        return image

    edit(app, plan['ends_s'], picture)
