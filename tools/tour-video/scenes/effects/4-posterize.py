from art import picture
from kits.bars import bars, dragged, trial
from kits.effects import shaded_ball

TAB = 'effects'
CLIP = 'effects-posterize'
CHIP = 'Posterize'
SHOWS = "Levels is dragged down on the filter's bar, and a smoothly shaded ball breaks into fewer and fewer flat bands of color, until it looks like a screen print."
WINDOW = {'scale': 2.8, 'side': 200}
PLAN = {'limits': [2, 256], 'levels': [[0, 252], [0.45, 40], [0.8, 27], [1.2, 18], [1.7, 13], [2.2, 10.6], [2.8, 9], [3.3, 8], [3.9, 7], [4.5, 6], [5.1, 5]]}


def film(app, plan):
    bars(app)
    app.open(picture(shaded_ball))
    app.show()
    app.fit()
    trial(app, 'posterize', levels=256)
    dragged(app, 'Levels', plan['limits'], plan['levels'], glide_s=0.15)
