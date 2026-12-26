from art import lines, picture
from kits.liquify import glide, liquify
from pens import trace

TAB = 'liquify'
CLIP = 'liquify-edge'
CHIP = 'Edge'
SHOWS = 'One long, wavy stroke runs through straight black lines, and they bunch up along it.'
PLAN = {'edge': 63, 'size': 830, 'strength': 0.031, 'spacing': 0.01, 'line': 30, 'seconds': 4.3, 'force': 0.9,
        'path': [[60, 650], [300, 440], [560, 350], [980, 520], [1390, 690], [1640, 560], [1880, 330]]}


def film(app, plan):
    app.open(picture(lines, height=plan['line'], bleed=240))
    app.fit()
    liquify(app, plan['edge'], plan['size'], strength=plan['strength'], spacing=plan['spacing'])
    glide(app, trace(plan['path'], seconds=plan['seconds'], force=plan['force'], thin=0.1, follow=0.4))
