from art import picture, stripes
from pens import trace

TAB = 'liquify'
CLIP = 'liquify-push'
CHIP = 'Push'
SHOWS = 'Straight stripes, pushed left and right in four easy sweeps until they roll into a wave.'
PLAN = {'push': 12, 'size': 500, 'sweeps': [[144, -1], [396, 1], [672, -1], [936, 1]], 'like': [142, 137, 142, 137], 'seconds': [1.25, 1.3, 1.2, 1.3], 'gap': 0.16}


def film(app, plan):
    app.open(picture(stripes, bleed=240))
    app.show()
    app.fit()
    app.act('select_brush', id=plan['push'])
    app.act('set_brush_size', value=plan['size'])
    for (y, way), seconds in zip(plan['sweeps'], plan['seconds']):
        across = [140, 520, 960, 1400, 1790][::way]
        path = [(x, y + rise) for x, rise in zip(across, (-10, 34, -30, 28, -6))]
        app.pen(trace(path, seconds=seconds, force=0.85, thin=0.1, follow=0.35), gap=plan['gap'])
