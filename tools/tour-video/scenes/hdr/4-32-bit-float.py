from kits.bars import bars, dragged, on_bar, trial
from kits.hdr import split_light, tone_dial

TAB = 'hdr'
CLIP = 'hdr-32-bit-float'
CHIP = '32-bit float'
HDR = True
SHOWS = 'One dark sunset twice, brightened together with one Exposure slider. The 8-bit sky on the left breaks into bands of false color, and the 32-bit sky on the right stays smooth.'
WINDOW = {'scale': 2.8, 'side': 200}
PLAN = {'darker': 1 / 256, 'contrast': -60, 'left': 438, 'stops': [(0, 0.8), (0.1, 1.2), (2.3, 8), (2.8, 8), (3.7, 4.2), (3.9, 4.2), (5.4, 8), (5.6, 8)]}


def film(app, plan):
    bars(app)
    on_bar(app, 'filter/exposure', ['exposure'], ['offset', 'gamma'])
    app.open(split_light('hdr/sunset.avif', plan['darker'], plan['left'], plan['darker'] if app.hdr else 1.0))
    app.show()
    app.fit()
    tone_dial(app, 0, plan['contrast'])
    trial(app, 'exposure', exposure=plan['stops'][0][1])
    app.run()
    dragged(app, 'Exposure', (-10, 10), plan['stops'], glide_s=0.2)
