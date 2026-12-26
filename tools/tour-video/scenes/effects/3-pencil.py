from art import ASSETS
from kits.effects import add_filter
from kits.photo import edit, still
from film import key_values

TAB = 'effects'
CLIP = 'effects-pencil'
CHIP = 'Pencil'
SHOWS = 'A marble head, part photo and part pencil drawing. The line between them slides across it and back, and stops down the middle.'
PLAN = {'sigma': 12, 'contrast': 88, 'line': [[0, 1690], [0.1, 1690], [1.9, 330], [2.4, 330], [4.0, 1500], [4.35, 1500], [5.7, 960]]}


def film(app, plan):
    app.open(ASSETS / 'effects/marble-head.jpg')
    app.show()
    app.fit()
    photo = still(app, 'photo').picture(0)
    add_filter(app, 'pencil', sigma=plan['sigma'], contrast=plan['contrast'])
    pencil = still(app, 'pencil').picture(0)
    line = key_values(plan['line'])

    def picture(t, _):
        image, x = photo.copy(), round(line(t))
        image[:, x:] = pencil[:, x:]
        return image

    edit(app, plan['line'][-1][0], picture)
