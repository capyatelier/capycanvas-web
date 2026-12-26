from kits.bars import bars, palette, poked, searched, tapped
from kits.comic import LINE_ART, PAPER, Desk, exact_fill, line_art
from kits.photo import panels
from kits.vector import finger_edits

TAB = 'comic'
CLIP = 'comic-auto-flatting'
CHIP = 'Auto-flatting'
SHOWS = 'Flat All Areas, picked from the command search, fills every closed area of the line art on a layer of its own. Then each color is tapped in the Palettes panel and dropped into the areas that need it.'
WINDOW = {'scale': 1.75, 'side': 200, 'loop_s': 8.5}
PLAN = {'ink': 20.5, 'hatch_ink': 0.42, 'look_s': 0.45, 'at': (246, 24), 'size': (424, 400),
        'palette': {'Cream': '#f4e6c6', 'Mint': '#9fcabf', 'Lagoon': '#2c6f86', 'Navy': '#1d2f4d', 'Amber': '#f0b04c', 'Coral': '#e2674b', 'Berry': '#b23a4c'},
        'taps': [['Cream', [[948, 133], [1067, 600]]], ['Mint', [[800, 267], [1422, 267], [142, 551]]], ['Lagoon', [[889, 360]]], ['Navy', [[533, 818]]],
                 ['Amber', [[1049, 170], [809, 444], [768, 516], [1342, 622], [1307, 721], [400, 542]]], ['Coral', [[1156, 267], [480, 587]]], ['Berry', [[1138, 390], [427, 693]]]]}


def film(app, plan):
    desk = Desk(app, paper=PAPER)
    line_art(app, desk, plan['ink'], plan['hatch_ink'])
    desk.ready()
    exact_fill(app)
    bars(app)
    app.show()
    app.fit()
    finger_edits(app)
    app.wait(0.25)
    searched(app, 'flat', 'Flat All Areas')
    app.wait(plan['look_s'])
    app.film(hold=True)
    exact_fill(app)
    palette(app, 'Waves', plan['palette'])
    panels(app, ('palettes', plan['at'], plan['size']))
    for swatch, spots in plan['taps']:
        tapped(app, swatch, glide_s=0.2)
        for spot in LINE_ART(spots):
            poked(app, spot)
