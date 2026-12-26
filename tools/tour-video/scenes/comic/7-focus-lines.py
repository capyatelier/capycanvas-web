import math

from kits.comic import Desk, Dice, crop, drawn, srgb, tap
from art import HEIGHT, WIDTH

TAB = 'comic'
CLIP = 'comic-focus-lines'
CHIP = 'Focus lines'
SHOWS = 'Quick flicks of the pen come in from every edge, and the radial ruler pulls each one straight to a single point.'
PLAN = {'paper': '#ffc21a', 'ink': '#17131f', 'pens': [9, 15, 25, 38], 'view': [128, 68, 1400], 'center': [830, 455], 'flick_s': 0.055, 'gap_s': 0.012, 'seed': 11, 'stray': 26}
ORDER = [0, 3, 1, 4, 2]


def flicks(plan):
    dice, (cx, cy), angle, out, pen = Dice(plan['seed']), plan['center'], 0.0, [], 0
    angles = []
    while angle < 2 * math.pi - 0.03:
        angles.append(angle)
        angle += 0.055 + 0.075 * dice()
    for angle in angles:
        pen, near, swing = plan['pens'][int(4 * dice())], 210 + 150 * dice(), (dice() - 0.5) * 0.03
        start = [cx + 1000 * math.cos(angle + swing), cy + 800 * math.sin(angle + swing)]
        out.append([pen, angle, start, [cx + near * 1.25 * math.cos(angle), cy + near * math.sin(angle)]])
    return [line for step in ORDER for line in out[step::len(ORDER)]]


def bowed(start, end, stray):
    (ax, ay), (bx, by) = start, end
    length = math.hypot(bx - ax, by - ay)
    nx, ny = (ay - by) / length, (bx - ax) / length
    steps = [i / 240 for i in range(241)]
    return [[ax + (bx - ax) * u + nx * stray * math.sin(math.pi * u), ay + (by - ay) * u + ny * stray * math.sin(math.pi * u)] for u in steps]


def film(app, plan):
    view = crop(*plan['view'])
    Desk(app, bleed=40, zoom=1, paper=plan['paper'])
    app.layer('tool', tool={'ruler': {'kind': 'radial'}})
    tap(app, view([plan['center']])[0])
    app.run()
    app.layer('tool', tool='paint')
    app.act('select_brush', id=1)
    app.color(srgb(plan['ink']))
    dice = Dice(4)
    app.act('set_brush_size', value=plan['pens'][0])
    size = plan['pens'][0]
    for pen, angle, start, end in flicks(plan):
        path = [[x, y] for x, y in view(bowed(start, end, plan['stray'] * (dice() - 0.5))) if -8 < x < WIDTH + 8 and 1 < y < HEIGHT + 30]
        if len(path) < 3:
            continue
        if pen != size:
            app.later('set_brush_size', value=pen)
            size = pen
        app.pen(drawn(path, lambda t: max(0.02, 1 - t), seconds=plan['flick_s']), gap=plan['gap_s'], hover_s=0.012)
