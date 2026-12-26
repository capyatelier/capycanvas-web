import math

from kits.comic import crop, drawn
from kits.vector import NAVY, drag_slider, panel_scrolled, pen, vector_desk

TAB = 'vector'
CLIP = 'vector-line-weight'
CHIP = 'Line weight'
SHOWS = 'A finger drags the Outline width slider and one finished line goes from hairline to pen to marker.'
WINDOW = {'scale': 2.4}
PLAN = {'view': [110, 10, 1400], 'drop': 34, 'width': 1.6, 'panel': [650, 56], 'panel_size': [620, 190], 'scroll': 222,
        'drag': [[0, 0.14], [0.2, 0.27], [0.8, 0.48], [1.6, 0.66], [1.9, 0.67], [3.3, 0.92], [3.7, 0.93], [4.4, 0.875]]}


def coil(drop):
    out = []
    for i in range(260):
        u = i / 259
        a = -2.4 + 2 * math.pi * 5.4 * u
        out.append([250 + 1090 * u + 150 * math.cos(a), 450 + drop - 30 * math.sin(3 * u) + 215 * (1 - 0.12 * u) * math.sin(a)])
    return out


def film(app, plan):
    desk = vector_desk(app)
    pen(app, plan['width'], NAVY)
    desk.lay(drawn(crop(*plan['view'])(coil(plan['drop'])), lambda t: 0.7))
    desk.ready()
    app.layer('tool', tool='move')
    app.invoke('select_all')
    app.layer('tool', tool='select')
    panel_scrolled(app, 'properties', plan['panel'], plan['panel_size'], plan['scroll'])
    drag_slider(app, 'Outline width', plan['drag'], glide_s=0.25)
