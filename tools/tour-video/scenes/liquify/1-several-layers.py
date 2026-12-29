import math

from art import picture
from kits.comic import tone
from kits.liquify import floated, glide, liquify, rest, shape, tick_box
from pens import trace

TAB = 'liquify'
CLIP = 'liquify-several-layers'
CHIP = 'Several layers at once'
SHOWS = 'Tick the disc and the ring beside the bar, and Liquify bends all three together: four quick pulls outward, then one twirl spins them into a pinwheel. The stripes aren’t ticked, so they stay straight.'
WINDOW = {'theme': 'dark'}
PLAN = {'centre': [656, 420], 'ring': [412, 58], 'disc': 208, 'bar': 60, 'stripe': [150, 35], 'paper': '#f6f2ea', 'relief': 55, 'grain': 2.0, 'bleed': 140,
        'panels': [['layers', [1180, 36], [450, 610]]],
        'force': 0.9, 'push': 12, 'pull_size': 400, 'spacing': 0.005,
        'pulls': [[-52, 150, 385, 0.42], [38, 160, 430, 0.46], [128, 140, 410, 0.44], [214, 150, 400, 0.48]],
        'twirl': 13, 'twirl_size': 1080, 'strength': 0.024, 'rate': 60, 'twirl_s': 2.15}


def outward(centre, degrees, start, end, lean=6):
    turns = zip((start, (start + end) / 2, end), (-lean, lean * 0.7, 0))
    return [[centre[0] + r * math.cos(math.radians(degrees + bend)), centre[1] + r * math.sin(math.radians(degrees + bend))] for r, bend in turns]


def film(app, plan):
    (x, y), bleed, (pitch, half) = plan['centre'], plan['bleed'], plan['stripe']
    app.canvas(1920 + 2 * bleed, 1080 + 2 * bleed)
    app.fit()
    tone(app, plan['paper'], relief=plan['relief'], scale=plan['grain'])
    blank = next(layer['id'] for layer in app.layers() if layer['editing'])
    parts = [('Stripes', dict(kind='bar', colour='#9cc3d5', centre=[[k * pitch - 72, 540] for k in range(-1, 15)], half=[half, 1000])),
             ('Ring', dict(kind='disc', colour='#17151d', centre=[x, y], half=[plan['ring'][0]] * 2, border=plan['ring'][1])),
             ('Disc', dict(kind='disc', colour='#e2432f', centre=[x, y], half=[plan['disc']] * 2)),
             ('Bar', dict(kind='bar', colour='#f6b21b', centre=[x, 540], half=[plan['bar'], 1000]))]
    for name, look in parts:
        app.place(picture(shape, bleed=bleed, **look))
        app.invoke('apply_transform')
        layer = next(row['id'] for row in app.layers() if row['editing'])
        app.invoke('rasterize_layer')
        app.layer('rename', id=layer, name=app.words.called(name))
    app.layer('delete', id=blank)
    app.layer('select', id=app.named('Bar'), mask=False)
    liquify(app, plan['twirl'], plan['twirl_size'], strength=plan['strength'], timed_emission=plan['rate'])
    liquify(app, plan['push'], plan['pull_size'], spacing=plan['spacing'])
    floated(app, *plan['panels'])
    app.touch([(0.0, tick_box(app, 'Disc')), (0.1, tick_box(app, 'Disc'))], glide_s=0.3)
    app.touch([(0.0, tick_box(app, 'Ring')), (0.1, tick_box(app, 'Ring'))], glide_s=0.35, start=tick_box(app, 'Disc'))
    for degrees, start, end, seconds in plan['pulls']:
        glide(app, trace(outward((x, y), degrees, start, end), seconds=seconds, force=plan['force'], thin=0.05, follow=0.2), gap=0.14)
    app.later('select_brush', id=plan['twirl'])
    app.later('set_brush_size', value=plan['twirl_size'])
    app.wait(0.16)
    rest(app, (x, y), plan['twirl_s'], press=plan['force'])
