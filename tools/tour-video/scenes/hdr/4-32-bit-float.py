import numpy as np

from film import WIDTH
from kits.hdr import scene_light, tone_dial
from kits.photo import adjust, bar, edit, slide, take

TAB = 'hdr'
CLIP = 'hdr-32-bit-float'
CHIP = '32-bit float'
SHOWS = 'One dark sunset twice, brightened by the same eight stops. The 8-bit sky on the left breaks into bands of false color, and the 32-bit sky on the right stays smooth.'
PLAN = {'darker': 1 / 256, 'contrast': -60, 'left': 438, 'ends_s': 5.5,
        'stops': [(0, 0.8), (0.1, 1.2), (2.3, 8), (2.8, 8), (3.7, 4.2), (3.9, 4.2), (5.4, 8)]}
WINDOW = {'side': 330}


def film(app, plan):
    takes = []
    for kind in ('png', 'exr'):
        app.open(scene_light('hdr/sunset.avif', plan['darker'], kind))
        app.show()
        app.fit()
        if kind == 'exr':
            tone_dial(app, 0, plan['contrast'])
        slide(app, adjust(app, 'exposure'), 'exposure', plan['stops'])
        takes.append(take(app, kind, hold=True))
    half, left = WIDTH // 2, plan['left']

    def picture(t, k):
        image = np.concatenate([filmed.picture(k)[:, left:left + half] for filmed in takes], axis=1)
        bar(image, half)
        return image

    edit(app, plan['ends_s'], picture)
