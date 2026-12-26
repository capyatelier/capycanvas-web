from art import ASSETS
from kits.bars import bars, dragged, trial

TAB = 'photo'
CLIP = 'photo-dehaze'
CHIP = 'Dehaze'
SHOWS = 'A finger drags the one Dehaze slider. The mist lifts off a bay, and the city and the mountains behind it come back.'
WINDOW = {'scale': 2.8, 'side': 200}
PLAN = {'stops': [(0, 0), (0.3, 0), (2.4, 60), (2.7, 58), (4.4, 100), (4.6, 100)]}


def film(app, plan):
    bars(app)
    app.open(ASSETS / 'photo/bay.jpg')
    app.show()
    app.fit()
    trial(app, 'dehaze', amount=0)
    app.run()
    name = next(row['label'] for row in app.controls() if row['role'] == 'Slider')
    dragged(app, name, (-100, 100), plan['stops'], glide_s=0.3)
