from art import picture, rays
from kits.liquify import liquify, rest

TAB = 'liquify'
CLIP = 'liquify-twirl'
CHIP = 'Twirl'
SHOWS = 'The pen rests in the middle of a sunburst, and the rays wind round it into a vortex.'
PLAN = {'twirl': 13, 'size': 1070, 'strength': 0.0173, 'rate': 60, 'at': [960, 540], 'hold': 5.2, 'press': 0.9}


def film(app, plan):
    app.open(picture(rays, bleed=240))
    app.fit()
    liquify(app, plan['twirl'], plan['size'], strength=plan['strength'], timed_emission=plan['rate'])
    rest(app, plan['at'], plan['hold'], press=plan['press'])
