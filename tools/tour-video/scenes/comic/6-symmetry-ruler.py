import math

from kits.comic import Desk, srgb
from pens import trace

TAB = 'comic'
CLIP = 'comic-symmetry-ruler'
CHIP = 'Symmetry ruler'
SHOWS = 'Two strands drawn in one wedge. The ruler repeats each one twelve ways while the pen moves, and the strands weave into a rosette.'
PLAN = {'pen': 50, 'ink': '#14213d', 'sections': 12, 'center': [960, 540], 'scale': 1.371, 'seconds': [2.3, 2.3], 'gap': 0.35}
STRANDS = [[[74, 0], [150, -0.62], [250, -0.98], [345, -0.6], [418, 0]], [[118, -1], [180, -0.45], [262, -0.12], [330, -0.42], [385, -1]]]
SWELL = [[0.06, 0.85], [0.05, 0.5]]


def strand(turns, plan):
    (x, y), wedge = plan['center'], 2 * math.pi / plan['sections']
    return [[x + plan['scale'] * r * math.cos(turn * wedge), y + plan['scale'] * r * math.sin(turn * wedge)] for r, turn in turns]


def film(app, plan):
    Desk(app, bleed=0, zoom=1, paper='#faf5ea')
    app.invoke('new_symmetry_ruler')
    app.show(('tool_settings', (1100, 60), (640, 900)))
    app.layer('tool', tool={'ruler': {'kind': 'symmetry'}})
    app.press('set_tool_setting', id='ruler_sections', value=plan['sections'])
    app.show()
    app.fit()
    app.layer('tool', tool='paint')
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=plan['pen'])
    app.color(srgb(plan['ink']))
    for turns, (thin, full), seconds in zip(STRANDS, SWELL, plan['seconds']):
        swell = lambda t, x, y, thin=thin, full=full: thin + (full - thin) * math.sin(math.pi * t) ** 1.1
        app.pen(trace(strand(turns, plan), seconds=seconds, force=1.0, thin=0.0, land=0.001, lift=0.001, follow=0.4, pressure=swell), gap=plan['gap'])
