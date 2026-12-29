from art import picture
from kits.bars import bars, dragged, on_bar, tapped, trial
from kits.effects import coil, cropped, load, rub

TAB = 'effects'
CLIP = 'effects-live-halftone'
MOST = 1_300_000
CHIP = 'Live halftone'
SHOWS = "Dot spacing is dragged up on the filter's bar and a photo breaks into print dots. Then a ball is painted beside the rocket, and every stroke turns into dots as it lands."
WINDOW = {'scale': 2.8, 'side': 200}
PLAN = {'frame': [180, 100.8, 2700], 'limits': [3, 48], 'dots': [[0, 3.5], [0.12, 3.5], [0.95, 16], [1.15, 14], [1.2, 14]], 'gouache': 104, 'at': [1520, 200], 'coats': [
            ['#8d8fa8', 108, [0, 0], 110, 3.2, 1.05],
            ['#d8d0c2', 96, [-22, -18], 84, 2.8, 0.8],
            ['#fffaf0', 72, [-42, -34], 53, 2.5, 0.56]],
        'spots': ['#9a978f', 55, [[[40, 36], [62, 48], [50, 64]], [[90, -34], [104, -17], [97, 0]], [[-34, 70], [-14, 80], [2, 74]], [[30, -78], [48, -72], [58, -60]]]]}


def film(app, plan):
    bars(app)
    on_bar(app, 'filter/halftone', ['size', 'ink', 'paper'], ['angle', 'contrast'])
    app.open(picture(cropped, file='shared/shuttle-launch.jpg', left=plan['frame'][0], top=plan['frame'][1], width=plan['frame'][2]))
    app.show()
    app.fit()
    painting = app.layers()[0]['id']
    app.act('select_brush', id=plan['gouache'])
    trial(app, 'halftone', size=plan['dots'][0][1])
    dragged(app, 'Dot spacing', plan['limits'], plan['dots'], glide_s=0.15)
    tapped(app, 'Apply', glide_s=0.25)
    app.later('layer', action={'op': 'select', 'id': painting, 'mask': False})
    x, y = plan['at']

    for colour, size, (right, down), reach, turns, seconds in plan['coats']:
        load(app, colour, size)
        rub(app, coil([x + right, y + down], reach, turns), seconds, gap=0.06)
    colour, size, marks = plan['spots']
    load(app, colour, size)
    for mark in marks:
        rub(app, [[x + a, y + b] for a, b in mark], 0.14, gap=0.05)
