from art import ASSETS
from kits.bars import bars, chosen, dragged, tapped

TAB = 'photo'
CLIP = 'photo-luminosity-masks'
CHIP = 'Luminosity masks'
SHOWS = 'The highlights and the lighter midtones are tapped in the Tonal Range bar, and only the bright sky is selected. Then Temperature is dragged up: the sky warms and the dark land stays as it was.'
WINDOW = {'scale': 2.1, 'side': 200, 'above': 7}
PLAN = {'temperature': [(0, 0), (0.2, 0), (1.5, 62), (1.8, 58), (2.8, 85), (3.0, 85)]}


def film(app, plan):
    bars(app, tools=True)
    app.open(ASSETS / 'photo/ridge.jpg')
    app.show()
    app.fit()
    app.invoke('tonal_select')
    app.wait(0.4)
    app.run()
    app.wait(0.1)
    swatch = lambda name: next(row['label'] for row in app.controls() if row['label'].startswith(f'{name} ·'))
    tapped(app, swatch('Highlights'))
    app.wait(0.35)
    chosen(app, 'Add to selection', glide_s=0.3)
    chosen(app, swatch('Mid-highlights'), glide_s=0.3)
    app.wait(0.45)
    app.later('effect', action={'op': 'try_filter', 'effect': 'white_balance'})
    app.wait(0.35)
    app.film()
    dragged(app, 'Temperature', (-100, 100), plan['temperature'], glide_s=0.25)
