import time

from kits.bars import chosen
from kits.gamut import chart
from kits.hdr import settled
from kits.photo import panels, press

TAB = 'hdr'
CLIP = 'hdr-color-spaces'
CHIP = 'Color spaces'
SHOWS = 'A chart of colors in the Proof panel, with Gamut warning on, so every color sRGB cannot hold is gray. Adobe RGB is picked, then Display P3, then ProPhoto RGB, and each one lets more of the chart through.'
WINDOW = {'scale': 1.6, 'side': 200, 'loop_s': 7.5}
PLAN = {'at': (246, 24), 'size': (400, 420), 'spaces': ['sRGB', 'Adobe RGB (1998)', 'Display P3', 'ProPhoto RGB'], 'open_s': 0.35, 'look_s': 0.9}


def proofed(app):
    for _ in range(3):
        app.wait(0.2)
        app.run()
        time.sleep(0.1)
    settled(app, lambda: not any(n['label'].startswith('Preparing') for n in app.controls()))


def film(app, plan):
    app.open(chart())
    app.show()
    app.fit()
    panels(app, ('proof', plan['at'], plan['size']))
    press(app, 'Print')
    first, *others = plan['spaces']
    press(app, 'Proof profile')
    settled(app, lambda: any(n['label'] == first for n in app.controls()))
    press(app, first, 'MenuItemRadio')
    settled(app, lambda: any((n['label'], n['role']) == (first, 'Button') for n in app.controls()))
    proofed(app)
    press(app, 'Gamut warning')
    proofed(app)
    for now, name in zip(plan['spaces'], others):
        chosen(app, now, 'Button', glide_s=0.3)
        app.wait(plan['open_s'])
        chosen(app, name, 'MenuItemRadio', glide_s=0.3)
        app.film()
        proofed(app)
        app.wait(plan['look_s'])
