from art import ASSETS
from kits.photo import adjust, lasso, ring, slide, turn

TAB = 'photo'
CLIP = 'photo-selective-hue'
CHIP = 'Selective hue'
SHOWS = 'A teal car turns red, and the chrome, the glass and the hills keep their own colors.'
BODY = [(46, 1078), (47, 900), (46, 760), (40, 640), (90, 560), (180, 515), (300, 498), (366, 500), (520, 484), (760, 474), (960, 478), (1200, 474), (1360, 478), (1460, 488), (1560, 514),
        (1640, 527), (1700, 538), (1750, 562), (1800, 602), (1840, 660), (1850, 730), (1838, 790), (1832, 910), (1828, 1078)]
CHROME = [ring(182, 709, 125, 116), ring(1722, 718, 119, 112), ring(178, 952, 115, 48), ring(1714, 956, 105, 46),
          [(2, 1060), (120, 1058), (340, 1066), (400, 1078), (2, 1078)], [(1520, 1078), (1600, 1066), (1740, 1056), (1850, 1049), (1860, 1078)],
          [(412, 789), (600, 786), (960, 783), (1160, 786), (1360, 793), (1460, 799), (1520, 808), (1550, 826), (1565, 852), (1566, 980), (1540, 1032), (1500, 1056), (960, 1056), (408, 1054),
           (358, 1010), (342, 850), (366, 805)]]
PLAN = {'hue': 172, 'width': 72, 'feather': 14, 'saturation': 14, 'seconds': 5.2, 'stops': [(0, 0), (0.12, 0), (0.55, 0.6), (0.62, 0.6), (1, 1)]}
WINDOW = {'side': 330}


def film(app, plan):
    app.open(ASSETS / 'photo/car.jpg')
    app.show()
    app.fit()
    lasso(app, ('New selection', BODY), *(('Subtract from selection', part) for part in CHROME))
    paint = adjust(app, 'hue_saturation')
    app.show(('properties', (1200, 60), (640, 960)))
    app.press('effect', action={'op': 'select_page', 'layer': paint, 'page': 'cyans'})
    for key in ('width', 'feather', 'saturation'):
        turn(app, paint, f'cyans_{key}', plan[key])
    slide(app, paint, 'cyans_hue', [(u * plan['seconds'], v * plan['hue']) for u, v in plan['stops']])
    app.film(hold=True)
