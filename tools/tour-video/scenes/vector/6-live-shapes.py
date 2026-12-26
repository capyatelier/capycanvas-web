from kits.comic import srgb
from kits.vector import NAVY, drag_slider, figure, panel_scrolled, vector_desk

TAB = 'vector'
CLIP = 'vector-live-shapes'
CHIP = 'Live shapes'
SHOWS = 'A finger drags the Points slider and a plain five-pointed star grows more and more points until it is a bright burst.'
WINDOW = {'scale': 2.4, 'theme': 'dark'}
PLAN = {'center': [690, 500], 'rings': [['#e63946', 382], ['#f1a33c', 315], ['#f1e4c3', 246], ['#2a9d8f', 177], ['#e63946', 112]],
        'panel': [1130, 120], 'panel_size': [550, 300], 'scroll': 300,
        'points': [[0, 0.021], [0.4, 0.095], [1.3, 0.125], [2.5, 0.2], [3.0, 0.217], [3.2, 0.217]], 'inner': [[0, 0.5], [0.9, 0.7], [1.1, 0.72]]}


def film(app, plan):
    vector_desk(app, paper=NAVY)
    for code, radius in plan['rings']:
        app.color(srgb(code))
        figure(app, 'star', plan['center'], radius)
    app.layer('tool', tool='move')
    app.invoke('select_all')
    app.layer('tool', tool='select')
    panel_scrolled(app, 'properties', plan['panel'], plan['panel_size'], plan['scroll'])
    drag_slider(app, 'Points', plan['points'], glide_s=0.25)
    drag_slider(app, 'Inner radius', plan['inner'], glide_s=0.3)
