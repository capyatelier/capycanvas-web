from art import picture
from kits.comic import tone
from kits.liquify import floated, glide, liquify, shape, tick_box
from pens import trace

TAB = 'liquify'
CLIP = 'liquify-several-layers'
CHIP = 'Several layers at once'
SHOWS = 'Tick the disc and the ring beside the bar, and one push bends all three. The stripes aren’t ticked, so they stay straight.'
WINDOW = {'theme': 'dark'}
PLAN = {'push': 12, 'size': 860, 'spacing': 0.005, 'centre': [656, 420], 'ring': [412, 58], 'disc': 208, 'bar': 60, 'stripe': [150, 35], 'paper': '#f6f2ea', 'relief': 55, 'grain': 2.0, 'bleed': 140,
        'panels': [['layers', [1180, 36], [450, 610]]],
        'path': [[590, 420], [730, 432], [860, 414], [930, 424]], 'seconds': 3.1, 'force': 0.9}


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
        app.layer('rename', id=layer, name=name)
    app.layer('delete', id=blank)
    app.layer('select', id=app.named('Bar'), mask=False)
    liquify(app, plan['push'], plan['size'], spacing=plan['spacing'])
    floated(app, *plan['panels'])
    app.touch([(0.0, tick_box(app, 'Disc')), (0.1, tick_box(app, 'Disc'))], glide_s=0.3)
    app.touch([(0.0, tick_box(app, 'Ring')), (0.1, tick_box(app, 'Ring'))], glide_s=0.35, start=tick_box(app, 'Disc'))
    glide(app, trace(plan['path'], seconds=plan['seconds'], force=plan['force'], thin=0.05, follow=0.2))
