import json

from art import ASSETS
from kits.comic import crop, curve, drawn, tap
from kits.vector import pen, swap_color, vector_desk

TAB = 'vector'
CLIP = 'vector-flood-fill'
CHIP = 'Vector flood fill'
SHOWS = 'Loose vector curves cross two circles. Tap after tap, the spaces between them fill with flat color.'
PLAN = {'view': [76, 37, 1458], 'line': 12.7, 'ink': '#1b1a23', 'grain': {'relief': 110}, 'step': 0.34, 'reload': 0.24,
        'taps': [['#1d7f8c', [[1278, 506], [326, 354], [550, 630]]], ['#e4572e', [[822, 242], [286, 650], [1150, 290]]],
                 ['#f3a712', [[230, 514], [1302, 218], [1230, 726]]], ['#f5a3b8', [[962, 422], [430, 646], [650, 310]]]]}


def film(app, plan):
    view = crop(*plan['view'])
    desk = vector_desk(app, paper='#f5f2ea', grain=plan['grain'])
    pen(app, plan['line'], plan['ink'])
    for line in json.loads((ASSETS / 'vector/loose-curves.json').read_text()):
        desk.lay(drawn(view(curve(line, 4)), lambda t: 0.8))
    desk.ready()
    app.invoke('fill')
    app.wait(0.1)
    for code, spots in plan['taps']:
        swap_color(app, code)
        for spot in view(spots):
            tap(app, spot, plan['step'])
        app.wait(plan['reload'])
