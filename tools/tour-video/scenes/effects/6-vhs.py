from art import ASSETS
from kits.effects import add_moving_filter, run_clock, turn

TAB = 'effects'
CLIP = 'effects-vhs'
CHIP = 'VHS'
SHOWS = 'A painting of a red tree wears out like an old tape: the edges tear into lines, the colors bleed and static crawls over it.'
PLAN = {'tracking': [[0, 0], [0.5, 10], [1.4, 28], [2.1, 14], [3.0, 30], [3.9, 18], [5.0, 25], [6.2, 25]], 'noise': [[0, 0], [0.7, 45], [6.2, 45]], 'lines': [[0, 0], [0.6, 60], [6.2, 60]], 'seconds': 6.3}


def film(app, plan):
    app.open(ASSETS / 'effects/scarlet-tree.jpg')
    app.show()
    app.fit()
    layer = add_moving_filter(app, 'vhs', distance=0, noise=0, lines=0)
    for key, name in (('distance', 'tracking'), ('noise', 'noise'), ('lines', 'lines')):
        turn(app, layer, key, plan[name])
    run_clock(app, layer, plan['seconds'])
    app.wait(plan['seconds'])
    app.film(hold=True)
