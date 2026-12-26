from art import ASSETS
from kits.comic import Desk, srgb
from pens import trace

TAB = 'comic'
CLIP = 'comic-extract-line-art'
CHIP = 'Extract line art'
SHOWS = 'Gray ink on yellowed paper. One filter drops the paper and keeps the lines, a second turns them solid black, and flat color goes in underneath.'
PLAN = {'paper': '#fbf7ee', 'black': 0.36, 'white': 0.63, 'lift_s': 0.25, 'darken_s': 0.75, 'look_s': 0.5, 'center': [958, 540],
        'discs': [['#17a6a0', 532, 1.05], ['#ffc02e', 354, 0.9], ['#ff5146', 158, 0.75]], 'gap': 0.22}


def film(app, plan):
    Desk(app, bleed=0, zoom=1, paper=plan['paper'])
    flats = next(layer['id'] for layer in app.layers() if layer['editing'])
    app.place(ASSETS / 'comic/ink-scan.jpg')
    app.show(('properties', (900, 60), (640, 960)))
    app.effect('insert', effect='levels')
    levels = app.named('Levels')
    for key in ('black', 'white'):
        app.press('effect', action={'op': 'set', 'layer': levels, 'key': key, 'value': {'kind': 'number', 'value': plan[key]}})
    app.layer('clip', id=levels, value=True)
    app.effect('insert', effect='brightness_to_opacity')
    lift = app.named('Brightness to Opacity')
    app.layer('clip', id=lift, value=True)
    for layer in (levels, lift):
        app.layer('visibility', id=layer, value=False)
    app.layer('select', id=flats, mask=False)
    app.layer('tool', tool={'figure': {'shape': 'ellipse', 'paint': 'fill'}})
    app.show()
    app.fit()
    app.wait(plan['lift_s'])
    app.later('layer', action={'op': 'visibility', 'id': lift, 'value': True})
    app.wait(plan['darken_s'])
    app.later('layer', action={'op': 'visibility', 'id': levels, 'value': True})
    app.wait(plan['look_s'])
    x, y = plan['center']
    for code, radius, seconds in plan['discs']:
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*srgb(code), 1.0]}})
        path = [[x - radius, y - radius], [x - 0.2 * radius, y + 0.1 * radius], [x + radius, y + radius]]
        app.pen(trace(path, seconds=seconds, follow=0.5), gap=plan['gap'])
