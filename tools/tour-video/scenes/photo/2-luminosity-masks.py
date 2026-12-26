from art import ASSETS
from kits.photo import adjust, bar, eased, edit, flat, slide, still, take, tones

TAB = 'photo'
CLIP = 'photo-luminosity-masks'
CHIP = 'Luminosity masks'
SHOWS = 'A hill at sunset turns into its own black and white mask, bright sky in and dark land out. Then the sky warms up and the land stays as it was.'
PLAN = {'low': -1.95, 'high': 6.0, 'softness': 2.0, 'warmth': 70, 'mask_on': [0.15, 1.35], 'mask_off': [2.15, 1.35], 'warm': [3.3, 2.3]}

WINDOW = {'side': 330}


def film(app, plan):
    app.open(ASSETS / 'photo/ridge.jpg')
    app.show()
    app.fit()
    photo = app.layers()[0]['id']
    pick = lambda: (app.layer('select', id=photo, mask=False), tones(app, plan['low'], plan['high'], plan['softness']))
    pick()
    warmth = adjust(app, 'white_balance')
    app.layer('select', id=photo, mask=False)
    app.invoke('deselect')
    black = flat(app, 0.0)
    app.layer('visibility', id=black, value=False)
    pick()
    app.layer('select', id=black, mask=False)
    white = flat(app, 1.0)
    app.layer('visibility', id=black, value=True)
    app.invoke('deselect')
    app.fit()
    mask = still(app, 'mask', settle_s=6)
    for layer in (white, black):
        app.layer('visibility', id=layer, value=False)
    start, seconds = plan['warm']
    slide(app, warmth, 'temperature', [(0, 0), (seconds, plan['warmth'])])
    photo_take = take(app, 'photo', hold=True)

    def picture(t, k):
        on, off = eased(t, *plan['mask_on']) * 1920, eased(t, *plan['mask_off']) * 1920
        image = photo_take.picture(max(0, k - round(start * 30))).copy()
        if on > off:
            image[:, round(off):round(on)] = mask.picture(0)[:, round(off):round(on)]
        for x in (on, off):
            bar(image, x)
        return image

    edit(app, start + seconds, picture)
