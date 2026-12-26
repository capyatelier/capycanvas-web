from art import picture
from kits.effects import add_filter, coil, cropped, load, rub

TAB = 'effects'
CLIP = 'effects-live-halftone'
CHIP = 'Live halftone'
SHOWS = 'A ball is shaded beside the rocket with a paintbrush, and every stroke turns into print dots as it lands.'
PLAN = {'frame': [180, 100.8, 2700], 'dots': 14, 'gouache': 104, 'at': [1520, 200], 'coats': [
            ['#8d8fa8', 108, [0, 0], 110, 3.6, 1.55],
            ['#d8d0c2', 96, [-22, -18], 84, 3.2, 1.2],
            ['#fffaf0', 72, [-42, -34], 53, 2.8, 0.85]],
        'spots': ['#9a978f', 55, [[[40, 36], [62, 48], [50, 64]], [[90, -34], [104, -17], [97, 0]], [[-34, 70], [-14, 80], [2, 74]], [[30, -78], [48, -72], [58, -60]]]]}


def film(app, plan):
    app.open(picture(cropped, file='shared/shuttle-launch.jpg', left=plan['frame'][0], top=plan['frame'][1], width=plan['frame'][2]))
    app.show()
    app.fit()
    painting = app.layers()[0]['id']
    add_filter(app, 'halftone', size=plan['dots'])
    app.layer('select', id=painting, mask=False)
    app.act('select_brush', id=plan['gouache'])
    x, y = plan['at']

    for colour, size, (right, down), reach, turns, seconds in plan['coats']:
        load(app, colour, size)
        rub(app, coil([x + right, y + down], reach, turns), seconds, gap=0.12)
    colour, size, marks = plan['spots']
    load(app, colour, size)
    for mark in marks:
        rub(app, [[x + a, y + b] for a, b in mark], 0.18, gap=0.07)
