from kits.hdr import scene_light
from kits.photo import adjust, panels

TAB = 'hdr'
CLIP = 'hdr-curves'
CHIP = 'HDR curves'
HDR = True
SHOWS = 'A finger pulls down the lower part of a curve that runs in stops, past white. The sky over a city at night goes deep and dark, while the towers stay lit.'
PLAN = {'at': (850, -354), 'size': (830, 936), 'curve_top': 24, 'pins': [[0.62, 0.62], [0.8, 0.8]],
        'path': [(0, (0.38, 0.38)), (0.15, (0.38, 0.38)), (2.1, (0.42, 0.16)), (2.45, (0.42, 0.16)), (3.35, (0.4, 0.33)), (3.6, (0.4, 0.33)), (5.2, (0.42, 0.17))]}
WINDOW = {'scale': 3, 'theme': 'dark', 'side': 200, 'above': 150}


def film(app, plan):
    app.open(scene_light('hdr/skyline.avif', 2.0))
    app.show()
    app.fit()
    curve = adjust(app, 'curves')
    (left, top), (width, height) = plan['at'], plan['size']
    panels(app, ('properties', (left, top), (width, height)))
    lower = plan['curve_top'] - app.seen(0, app.find('RGB', 'Canvas')[1])[1]
    if abs(lower) > app.scale:
        panels(app, ('properties', (left, top + lower), (width, height - lower)))
    for point in plan['pins']:
        app.press('effect', action={'op': 'curve_point', 'layer': curve, 'key': 'rgb', 'index': None, 'point': point, 'remove': False})
    x, y, w, h = app.find('RGB', 'Canvas')
    app.touch([(t, [x + u * w, y + (1 - v) * h]) for t, (u, v) in plan['path']], glide_s=0.2)
