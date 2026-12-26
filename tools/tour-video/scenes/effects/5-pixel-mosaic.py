from art import ASSETS
from kits.effects import add_filter, drag, slider_panel

TAB = 'effects'
CLIP = 'effects-pixel-mosaic'
CHIP = 'Pixel Mosaic'
SHOWS = 'Cell size is dragged up, and a sharp old still life breaks into small squares that keep growing.'
PLAN = {'panel': [240, 40], 'limits': [1, 96], 'cells': [[0.25, 9], [5.5, 48]], 'curve': 1.4}


def film(app, plan):
    app.open(ASSETS / 'effects/lemons-oranges-rose.jpg')
    app.fit()
    add_filter(app, 'pixel_mosaic', size=1)
    slider = slider_panel(app, 'Cell size', plan['panel'])
    (starts, first), (ends, last) = plan['cells']
    grown = [[0, 1]] + [[starts + (ends - starts) * k / 80, first + (last - first) * (k / 80) ** plan['curve']] for k in range(81)]
    drag(app, slider, plan['limits'], grown, glide_s=0.15)
