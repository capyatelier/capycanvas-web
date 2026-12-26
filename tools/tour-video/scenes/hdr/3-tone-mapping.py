from kits.hdr import scene_light
from kits.photo import panels, press

TAB = 'hdr'
CLIP = 'hdr-tone-mapping'
CHIP = 'Tone mapping'
SHOWS = 'One dial over a street at night. Up and down sets the contrast of the whole picture, and left and right brings out texture in the cobbles while the lamps keep their glow.'
BALL = (130, 152.5)
PLAN = {'at': (256, 24), 'size': (780, 720),
        'path': [(0, (0, 0)), (0.12, (0, 0)), (1.2, (8, 100)), (1.45, (8, 100)), (2.75, (4, -96)), (3.0, (4, -96)), (3.85, (88, -30)), (4.1, (88, -30)), (5.4, (-78, -16))]}
WINDOW = {'scale': 3, 'theme': 'dark', 'side': 200, 'above': 60}


def film(app, plan):
    app.open(scene_light('hdr/street.avif'))
    app.show()
    app.fit()
    panels(app, ('proof', plan['at'], plan['size']))
    press(app, 'SDR')
    left, top, _, _ = app.find('Proof', 'Group')
    x, y = left + BALL[0], top + BALL[1]
    app.touch([(t, [x + dx / app.scale, y + dy / app.scale]) for t, (dx, dy) in plan['path']], glide_s=0.2)
