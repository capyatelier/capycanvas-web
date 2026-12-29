from art import ASSETS
from kits.bars import bars, dragged, tapped, trial

TAB = 'effects'
CLIP = 'effects-pencil'
MOST = 1_200_000
CHIP = 'Pencil'
SHOWS = "A photo of a marble head turns into a pencil drawing. Radius and Contrast are dragged up on the filter's bar, and the lines grow soft, then dark."
WINDOW = {'scale': 2.4, 'side': 200}
PLAN = {'photo_s': 0.7, 'radius': [[0, 0.31], [0.15, 0.31], [1.4, 0.8], [1.55, 0.76]], 'contrast': [[0, 0.4], [0.15, 0.4], [1.3, 0.92], [1.5, 0.88]]}


def film(app, plan):
    bars(app)
    app.open(ASSETS / 'effects/marble-head.jpg')
    app.show()
    app.fit()
    app.wait(plan['photo_s'])
    app.film()
    trial(app, 'pencil', sigma=2)
    dragged(app, 'Radius', [0, 1], plan['radius'], glide_s=0.3)
    dragged(app, 'Contrast', [0, 1], plan['contrast'], glide_s=0.3)
    app.wait(0.3)
    tapped(app, 'Apply', glide_s=0.3)
