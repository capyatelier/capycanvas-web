from art import ASSETS
from kits.bars import bars, dragged, trial

TAB = 'effects'
CLIP = 'effects-vhs'
SHOWN = 1920, 1080
CHIP = 'VHS'
SHOWS = "A painting of a red tree wears out like an old tape. Tracking, Noise and Scanlines are dragged up on the filter's bar: the edges tear into lines, static crawls over the picture and dark bands cross it."
WINDOW = {'scale': 2.1, 'side': 200}
PLAN = {'tracking': [[0, 0], [0.15, 0], [1.0, 0.95], [1.35, 0.6], [1.6, 0.75]], 'noise': [[0, 0], [0.12, 0], [0.8, 0.5], [0.95, 0.45]], 'lines': [[0, 0], [0.12, 0], [0.85, 0.75], [1.0, 0.7]]}


def film(app, plan):
    bars(app)
    app.open(ASSETS / 'effects/scarlet-tree.jpg')
    app.show()
    app.fit()
    trial(app, 'vhs', distance=0, noise=0, lines=0)
    app.wait(0.2)
    for label, stops in (('Tracking', plan['tracking']), ('Noise', plan['noise']), ('Scanlines', plan['lines'])):
        dragged(app, label, [0, 1], stops, glide_s=0.28)
