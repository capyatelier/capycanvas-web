from art import ASSETS
from kits.photo import adjust, panels

TAB = 'photo'
CLIP = 'photo-on-image-curves'
CHIP = 'On-image curves'
SHOWS = 'A finger touches the dark side of the bowl and drags up. The blue pattern comes out of the shadow, and the sunlit fruit barely changes.'
PLAN = {'pins': [[0.05, 0.05], [0.5, 0.62], [0.78, 0.845]], 'touch': [960, 232], 'rise': 75, 'stops': [(0, 0), (0.18, 0), (2.2, 0.8), (2.5, 0.78), (4.4, 1), (4.7, 1)]}
WINDOW = {'side': 330, 'above': 40}


def film(app, plan):
    app.open(ASSETS / 'photo/bowl.jpg')
    app.show()
    app.fit()
    curve = adjust(app, 'curves')
    panels(app, ('properties', (1964, 60), (580, 960)))
    for point in plan['pins']:
        app.press('effect', action={'op': 'curve_point', 'layer': curve, 'key': 'rgb', 'index': None, 'point': point, 'remove': False})
    app.press('effect', action={'op': 'target_curve', 'layer': curve, 'epoch': app.state()['properties']['epoch']})
    x, y = plan['touch']
    app.touch([(t, app.on(x, y - plan['rise'] * up)) for t, up in plan['stops']], glide_s=0.25)
