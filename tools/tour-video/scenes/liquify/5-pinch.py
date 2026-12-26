from art import picture, plaid
from kits.liquify import liquify, rest

TAB = 'liquify'
CLIP = 'liquify-pinch'
CHIP = 'Pinch'
SHOWS = 'The pen rests on a glowing plaid, and the threads get sucked into one point.'
PLAN = {'pinch': 37, 'size': 1080, 'strength': 0.0142, 'rate': 60, 'at': [960, 540], 'hold': 4.8, 'press': 0.9}


def film(app, plan):
    app.open(picture(plaid, bleed=240))
    app.fit()
    liquify(app, plan['pinch'], plan['size'], strength=plan['strength'], timed_emission=plan['rate'])
    rest(app, plan['at'], plan['hold'], press=plan['press'])
