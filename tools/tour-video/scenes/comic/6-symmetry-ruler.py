import math

from kits.bars import bars, chosen, tapped
from kits.comic import Desk, srgb
from kits.photo import middle
from pens import trace

TAB = 'comic'
CLIP = 'comic-symmetry-ruler'
CHIP = 'Symmetry ruler'
SHOWS = "×12 is picked in the ruler's Mirror menu, then two strands are drawn in one wedge. The ruler repeats each one twelve ways while the pen moves, and the strands weave into a rosette."
WINDOW = {'scale': 1.95, 'side': 200}
PLAN = {'pen': 50, 'ink': '#14213d', 'sections': 12, 'center': [960, 540], 'scale': 1.371, 'seconds': [1.8, 1.8], 'gap': 0.25}
STRANDS = [[[74, 0], [150, -0.62], [250, -0.98], [345, -0.6], [418, 0]], [[118, -1], [180, -0.45], [262, -0.12], [330, -0.42], [385, -1]]]
SWELL = [[0.06, 0.85], [0.05, 0.5]]


def strand(turns, plan):
    (x, y), wedge = plan['center'], 2 * math.pi / plan['sections']
    return [[x + plan['scale'] * r * math.cos(turn * wedge), y + plan['scale'] * r * math.sin(turn * wedge)] for r, turn in turns]


def film(app, plan):
    Desk(app, bleed=0, zoom=1, paper='#faf5ea')
    bars(app, actions=True)
    app.show()
    app.fit()
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=plan['pen'])
    app.color(srgb(plan['ink']))
    app.layer('tool', tool='move')
    app.invoke('new_symmetry_ruler')
    app.wait(0.3)
    app.run()
    app.wait(0.2)
    app.tap(middle(app.ends('×2')))
    app.wait(0.2)
    chosen(app, f"×{plan['sections']}", 'MenuItemRadio', glide_s=0.3)
    app.wait(0.2)
    app.later('layer', action={'op': 'tool', 'tool': 'paint'})
    for turns, (thin, full), seconds in zip(STRANDS, SWELL, plan['seconds']):
        swell = lambda t, x, y, thin=thin, full=full: thin + (full - thin) * math.sin(math.pi * t) ** 1.1
        app.pen(trace(strand(turns, plan), seconds=seconds, force=1.0, thin=0.0, land=0.001, lift=0.001, follow=0.4, pressure=swell), gap=plan['gap'])
