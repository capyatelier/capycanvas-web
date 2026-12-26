from art import ASSETS
from kits.bars import bars, dragged, tapped, trial
from kits.photo import lasso, ring

TAB = 'photo'
CLIP = 'photo-selective-hue'
CHIP = 'Selective hue'
SHOWS = 'The cyan dot is tapped and the Hue slider dragged. A teal car turns red, and the chrome, the glass and the hills keep their own colors.'
BODY = [(46, 1078), (47, 900), (46, 760), (40, 640), (90, 560), (180, 515), (300, 498), (366, 500), (520, 484), (760, 474), (960, 478), (1200, 474), (1360, 478), (1460, 488), (1560, 514),
        (1640, 527), (1700, 538), (1750, 562), (1800, 602), (1840, 660), (1850, 730), (1838, 790), (1832, 910), (1828, 1078)]
CHROME = [ring(182, 709, 125, 116), ring(1722, 718, 119, 112), ring(178, 952, 115, 48), ring(1714, 956, 105, 46),
          [(2, 1060), (120, 1058), (340, 1066), (400, 1078), (2, 1078)], [(1520, 1078), (1600, 1066), (1740, 1056), (1850, 1049), (1860, 1078)],
          [(412, 789), (600, 786), (960, 783), (1160, 786), (1360, 793), (1460, 799), (1520, 808), (1550, 826), (1565, 852), (1566, 980), (1540, 1032), (1500, 1056), (960, 1056), (408, 1054),
           (358, 1010), (342, 850), (366, 805)]]
WINDOW = {'scale': 2.3, 'side': 200, 'above': 7}
PLAN = {'range': 'Cyans', 'hue': [(0, 0), (0.25, 0), (1.9, 95), (2.2, 92), (4.0, 172), (4.2, 172)]}


def film(app, plan):
    bars(app)
    app.open(ASSETS / 'photo/car.jpg')
    app.show()
    app.fit()
    lasso(app, ('New selection', BODY), *(('Subtract from selection', part) for part in CHROME))
    trial(app, 'hue_saturation')
    app.wait(0.3)
    app.run()
    tapped(app, plan['range'])
    app.wait(0.2)
    app.film()
    dragged(app, 'Hue', (-180, 180), plan['hue'], glide_s=0.35)
