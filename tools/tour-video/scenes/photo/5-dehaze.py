from art import ASSETS
from kits.photo import adjust, slide

TAB = 'photo'
CLIP = 'photo-dehaze'
CHIP = 'Dehaze'
SHOWS = 'The mist lifts off a bay, and the city and the mountains behind it come back.'
PLAN = {'amount': 100, 'stops': [(0, 0), (0.35, 0), (2.6, 0.55), (2.9, 0.55), (4.6, 1)]}
WINDOW = {'side': 330}


def film(app, plan):
    app.open(ASSETS / 'photo/bay.jpg')
    app.show()
    app.fit()
    clear = adjust(app, 'dehaze')
    slide(app, clear, 'amount', [(t, share * plan['amount']) for t, share in plan['stops']])
    app.film(hold=True)
