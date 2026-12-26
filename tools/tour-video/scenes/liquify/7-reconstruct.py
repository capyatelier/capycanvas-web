from art import ASSETS
from kits.liquify import glide, liquify
from pens import trace

TAB = 'liquify'
CLIP = 'liquify-reconstruct'
CHIP = 'Reconstruct'
SHOWS = 'A melted skyline. The brush runs over the tall tower, and it stands up straight again.'
PLAN = {'push': 12, 'push_size': 768, 'reconstruct': 64, 'size': 430, 'strength': 0.3, 'force': 0.9,
        'melt': [[[776, 587], [936, 587], [1096, 635]], [[232, 555], [392, 555], [552, 603]], [[1096, 555], [1000, 523], [872, 507]]],
        'droop_size': 470, 'droop': [[[1560, 660], [1470, 640], [1390, 610]], [[1440, 400], [1540, 380], [1640, 400]], [[1500, 190], [1610, 180], [1720, 270], [1760, 380]]],
        'mend': [[[1440, 900], [1450, 660], [1540, 420], [1570, 210]], [[1650, 220], [1590, 420], [1490, 640], [1500, 860]],
                 [[1540, 780], [1500, 560], [1620, 360], [1770, 350], [1760, 520]], [[1730, 620], [1660, 380], [1530, 180], [1470, 380], [1520, 620]]],
        'seconds': [1.35, 1.15, 1.1, 1.3], 'gap': 0.13}


def film(app, plan):
    app.open(ASSETS / 'liquify/green-valley.jpg')
    app.fit()
    liquify(app, plan['push'], plan['push_size'])
    for path in plan['melt']:
        app.pen(trace(path, seconds=0.45, force=0.8, thin=0.1))
    app.run()
    liquify(app, plan['push'], plan['droop_size'])
    for path in plan['droop']:
        app.pen(trace(path, seconds=0.6, force=0.8, thin=0.1))
    app.run()
    liquify(app, plan['reconstruct'], plan['size'], strength=plan['strength'])
    for path, seconds in zip(plan['mend'], plan['seconds']):
        glide(app, trace(path, seconds=seconds, force=plan['force'], thin=0.1, follow=0.4), gap=plan['gap'])
