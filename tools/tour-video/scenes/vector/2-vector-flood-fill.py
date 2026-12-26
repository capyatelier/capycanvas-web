import json

from art import ASSETS
from kits.bars import palette, poked, tapped
from kits.comic import crop, curve, drawn
from kits.photo import panels
from kits.vector import finger_edits, pen, vector_desk

TAB = 'vector'
CLIP = 'vector-flood-fill'
CHIP = 'Vector flood fill'
SHOWS = 'Loose vector curves cross two circles. A color is tapped in the Palettes panel, then each space it belongs in, and the spaces fill to the line.'
WINDOW = {'scale': 1.6, 'side': 200}
PLAN = {'at': (246, 24), 'size': (424, 400), 'palette': {'Teal': '#1d7f8c', 'Vermilion': '#e4572e', 'Amber': '#f3a712', 'Blossom': '#f5a3b8'}, 'view': [76, 37, 1458], 'line': 12.7, 'ink': '#1b1a23', 'grain': {'relief': 110},
        'taps': [['Teal', [[1278, 506], [405, 394], [550, 630]]], ['Vermilion', [[822, 242], [286, 650], [1150, 290]]],
                 ['Amber', [[230, 514], [1302, 218], [1230, 726]]], ['Blossom', [[962, 422], [430, 646], [650, 310]]]]}


def film(app, plan):
    view = crop(*plan['view'])
    desk = vector_desk(app, paper='#f5f2ea', grain=plan['grain'])
    pen(app, plan['line'], plan['ink'])
    for line in json.loads((ASSETS / 'vector/loose-curves.json').read_text()):
        desk.lay(drawn(view(curve(line, 4)), lambda t: 0.8))
    desk.ready()
    app.invoke('fill')
    finger_edits(app)
    palette(app, 'Loose curves', plan['palette'])
    panels(app, ('palettes', plan['at'], plan['size']))
    app.wait(0.1)
    for swatch, spots in plan['taps']:
        tapped(app, swatch, 'Button', glide_s=0.25)
        for spot in view(spots):
            poked(app, spot, glide_s=0.16)
