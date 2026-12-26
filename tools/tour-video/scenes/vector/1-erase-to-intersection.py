import math

from kits.bars import bars, chosen
from kits.comic import Dice, crop, curve, drawn
from kits.vector import NAVY, pen, vector_desk
from pens import trace

TAB = 'vector'
CLIP = 'vector-erase-to-intersection'
CHIP = 'Erase up to intersection'
SHOWS = "The last lines are drawn right past the edge of a circle, then Erase up to intersection is tapped in the eraser's bar and one swipe trims every tail exactly at the edge."
WINDOW = {'scale': 2.2, 'side': 200}
PLAN = {'view': [60, 10, 1480], 'circle': [800, 450, 318], 'ring': 38, 'line': 21, 'lines': 13, 'live': [12, 11, 10], 'line_s': 0.36, 'eraser': 54, 'swipe_s': 2.4,
        'swipe': [-1.12, 1.2, 347]}


def lines(plan):
    (cx, cy, radius), dice, out = plan['circle'], Dice(8), []
    for i in range(plan['lines']):
        u = (i + 0.5) / plan['lines'] * 2 - 1
        y = 292 * u
        w = math.sqrt(radius ** 2 - y ** 2)
        tilt, over = 46 * math.sin(1.7 * u), 46 + 92 * dice()
        out.append(curve([[cx - w - over, cy + y + 0.6 * tilt], [cx - 0.35 * w, cy + y - 30 * math.cos(1.5 * u)], [cx + 0.35 * w, cy + y + 30 * math.cos(1.5 * u)],
                          [cx + w + over, cy + y - 0.6 * tilt]]))
    return out


def film(app, plan):
    view = crop(*plan['view'])
    desk = vector_desk(app)
    cx, cy, radius = plan['circle']
    pen(app, plan['ring'], NAVY)
    ring = [[cx + radius * math.cos(a), cy + radius * math.sin(a)] for a in (i / 90 * 2 * math.pi for i in range(91))]
    desk.lay(drawn(view(ring), lambda t: 0.75))
    app.run()
    app.act('set_brush_size', value=plan['line'])
    rows = lines(plan)
    for i, row in enumerate(rows):
        if i not in plan['live']:
            desk.lay(drawn(view(row), lambda t: 0.75))
    desk.ready()
    bars(app)
    app.show()
    app.fit()
    app.invoke('eraser')
    app.act('set_brush_size', value=plan['eraser'])
    pen(app, plan['line'], NAVY)
    for i in reversed(plan['live']):
        app.pen(trace(view(rows[i]), seconds=plan['line_s'], force=0.8, thin=0.0), gap=0.06, hover_s=0.06)
    app.later('invoke', command='eraser')
    app.later('invoke', command='show_tool_settings_bar')
    app.wait(0.3)
    chosen(app, 'Erase up to intersection', glide_s=0.4)
    app.wait(0.2)
    start, stop, reach = plan['swipe']
    arc = [[cx + reach * math.cos(a), cy + 0.98 * reach * math.sin(a)] for a in (start + (stop - start) * k / 6 for k in range(7))]
    app.pen(trace(view(arc), seconds=plan['swipe_s'], force=0.7, follow=0.35), gap=0.1)
