from art import ASSETS
from kits.bars import bars, dragged, trial

TAB = 'effects'
CLIP = 'effects-pixel-mosaic'
MOST = 1_100_000
CHIP = 'Pixel Mosaic'
SHOWS = "Cell size is dragged up on the filter's bar, and a sharp old still life breaks into small squares that keep growing."
WINDOW = {'scale': 2.8, 'side': 200}
PLAN = {'limits': [1, 96], 'cells': [[0.25, 9], [5.5, 48]], 'curve': 1.4}


def film(app, plan):
    bars(app)
    app.open(ASSETS / 'effects/lemons-oranges-rose.jpg')
    app.show()
    app.fit()
    trial(app, 'pixel_mosaic', size=1)
    (starts, first), (ends, last) = plan['cells']
    grown = [[0, 1]] + [[starts + (ends - starts) * k / 80, first + (last - first) * (k / 80) ** plan['curve']] for k in range(81)]
    dragged(app, 'Cell size', plan['limits'], grown, glide_s=0.15)
