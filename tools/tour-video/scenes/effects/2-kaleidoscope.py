import math

from art import picture
from kits.effects import add_filter, load, paint_with, plain
from pens import replay, trace

TAB = 'effects'
CLIP = 'effects-kaleidoscope'
CHIP = 'Kaleidoscope'
SHOWS = 'One petal is painted, stroke by stroke, and a whole flower opens around it.'
PLAN = {'segments': 14, 'centre': [810, 736], 'reach': 2.2, 'ground': '#060407', 'width': 1.3, 'acrylic': 105, 'pickup': 0.4, 'blooms': [
            ['#4d197c', 'violet', 150], ['#7a2db4', 'purple', 46], ['#b52cd8', 'magenta', 112], ['#ef4bcf', 'pink', 20],
            ['#dd2f6e', 'rose', 84], ['#ff8a3d', 'orange', 58], ['#ffb845', 'amber', 15], ['#ffe08a', 'sun', 40]],
        'strokes': {
            'violet': [['flick', 85, [112, 7], [392, -5.5], 0.42]],
            'purple': [['curl', [[130, 12.5], [215, 11], [292, 6.5], [352, 1]], 900]],
            'magenta': [['flick', 79, [292, 12.8], [120, 12.8], 0.3]],
            'pink': [['flick', 83, [110, 5], [318, 4], 0.24], ['flick', 16, [120, 9], [262, 8.4], 0.2]],
            'rose': [['curl', [[212, 10], [186, 3], [140, 0], [90, 0]], 760]],
            'orange': [['flick', 87, [46, 12.8], [168, 12.8], 0.32]],
            'amber': [['flick', 17, [40, 6], [206, 6.5], 0.24], ['flick', 97, [212, 6.5], [217, 6.5], 0.1]],
            'sun': [['flick', 14, [20, 0], [74, 0], 0.24], ['flick', 97, [14, 6], [20, 6], 0.1]]},
        'hops': [0.0, 0.2, 0.17, 0.2, 0.16, 0.2, 0.15, 0.18]}


def film(app, plan):
    app.open(picture(plain, colour=plan['ground']))
    painting = app.layers()[0]['id']
    x, y = plan['centre']
    add_filter(app, 'kaleidoscope', segments=plan['segments'], center_x=x / 19.2, center_y=y / 10.8)
    app.layer('select', id=painting, mask=False)
    paint_with(app, plan['acrylic'], pull=plan['pickup'])

    def spot(away, degrees):
        turn = math.radians(degrees)
        return [x + away * plan['reach'] * math.cos(turn), y + away * plan['reach'] * math.sin(turn)]

    for (colour, name, size), hop in zip(plan['blooms'], plan['hops']):
        app.wait(hop)
        load(app, colour, size * plan['width'])
        for kind, *stroke in plan['strokes'][name]:
            if kind == 'curl':
                points, speed = stroke
                app.pen(trace([spot(*p) for p in points], speed=speed * plan['reach'], like=142, force=0.9, thin=0.15, floor=0.06, lift=0.16), gap=0.06)
            else:
                number, start, end, seconds = stroke
                samples = replay(number, spot(*start), spot(*end), force=0.9, floor=0.05)
                pace = seconds / samples[-1][0]
                app.pen([[t * pace, *rest] for t, *rest in samples], gap=0.06)
