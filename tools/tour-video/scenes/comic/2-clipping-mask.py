import math

from kits.bars import named, tapped
from kits.comic import PAPER, Desk, Dice, crop, flat, line_art, recolor, srgb, tap
from kits.photo import panels
from pens import trace

TAB = 'comic'
CLIP = 'comic-clipping-mask'
CHIP = 'Clipping mask'
SHOWS = 'A shadow is scribbled right past the edge of a ball. One tap on Clip to Layer Below in the Layers panel and the spill vanishes, and the next strokes stay inside too.'
WINDOW = {'scale': 1.9, 'side': 200}
PLAN = {'at': (245, 30), 'size': (470, 500), 'ink': 30, 'view': [600, 80, 940], 'ball': [1120, 270, 160], 'shade': '#9a8fc4', 'brush': 260, 'press': 0.42, 'first_s': 2.2, 'second_s': 1.8, 'clip_wait': 0.1,
        'ball_areas': [[1049, 170], [1156, 267], [1138, 390]],
        'palette': [['#f4e6c6', [[1400, 105]]], ['#9fcabf', [[800, 267]]], ['#5fa5a8', [[1422, 267]]], ['#2c6f86', [[980, 420]]], ['#d9ddc4', [[1180, 560]]],
                    ['#f0b04c', [[1049, 170], [809, 444], [1342, 595]]], ['#d98a3c', [[768, 516]]], ['#e2674b', [[1156, 267], [602, 600]]], ['#b23a4c', [[1138, 390]]]]}


def zigzag(ball, start, stop, tips, seed, near=0.95, far=1.32):
    x, y, radius = ball
    dice = Dice(seed)
    out = []
    for i in range(tips + 1):
        angle = start + (stop - start) * i / tips
        reach = radius * (far + 0.2 * dice() if i % 2 else near)
        out.append([x + reach * math.cos(angle), y + reach * math.sin(angle)])
    return out


def film(app, plan):
    view = crop(*plan['view'])
    desk = Desk(app, bleed=160, zoom=0.8, paper=PAPER)
    line_art(app, desk, plan['ink'], view=view)
    desk.ready()
    flat(app)
    recolor(app, view, palette=plan['palette'])
    app.run(hold=True)
    app.layer('tool', tool={'region': {'fill': False, 'source': 'editing'}})
    app.invoke('selection_add')
    for spot in view(plan['ball_areas']):
        tap(app, spot)
    app.run(hold=True)
    app.invoke('copy_selection_to_layer')
    app.invoke('deselect')
    app.layer('new', group=False, clipped=False)
    shadow = next(layer['id'] for layer in app.layers() if layer['editing'])
    app.layer('blend', id=shadow, value=1)
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=plan['brush'])
    app.color(srgb(plan['shade']))
    named(app, 'Ink', 'Shadow', 'Ball')
    panels(app, ('layers', plan['at'], plan['size']))
    app.wait(0.1)
    app.pen(trace(view(zigzag(plan['ball'], -0.25, 1.05, 12, 3)), seconds=plan['first_s'], force=plan['press'], thin=0.1), gap=0.1)
    app.wait(plan['clip_wait'])
    tapped(app, 'Clip to Layer Below', 'Button', glide_s=0.4)
    app.wait(0.5)
    app.pen(trace(view(zigzag(plan['ball'], 1.0, 2.0, 10, 5)), seconds=plan['second_s'], force=plan['press'], thin=0.1), gap=0.1)
