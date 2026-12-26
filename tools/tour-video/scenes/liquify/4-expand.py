from art import checks, picture
from kits.liquify import liquify, rest

TAB = 'liquify'
CLIP = 'liquify-expand'
CHIP = 'Expand'
SHOWS = 'The pen rests on a flat checkerboard, and a ball swells out of it.'
PLAN = {'expand': 38, 'size': 1060, 'strength': 0.0099, 'rate': 60, 'at': [960, 540], 'hold': 5.0, 'press': 0.9}


def film(app, plan):
    app.open(picture(checks, bleed=240))
    app.fit()
    liquify(app, plan['expand'], plan['size'], strength=plan['strength'], timed_emission=plan['rate'])
    rest(app, plan['at'], plan['hold'], press=plan['press'])
