from art import ASSETS
from kits.effects import add_moving_filter, load, run_clock, turn
from pens import trace

TAB = 'effects'
CLIP = 'effects-moving-water'
CHIP = 'Moving water'
SHOWS = 'Rings spread over a lake under one dark tree. The reflection breaks up and the tree stands still.'
PLAN = {'height': [[0, 0], [1.1, 22], [6.2, 22]], 'wavelength': 80, 'speed': 1.0, 'centre': [47.7, 57.4], 'acrylic': 105, 'brush': 240, 'shore': 628, 'seconds': 6.3}


def film(app, plan):
    app.open(ASSETS / 'effects/misty-island.jpg')
    app.show()
    app.fit()
    layer = add_moving_filter(app, 'ripple', distance=0, wavelength=plan['wavelength'], speed=plan['speed'], center_x=plan['centre'][0], center_y=plan['centre'][1])
    app.layer('add_mask', id=layer, replace=False)
    app.invoke('invert_layer_mask')
    app.act('select_brush', id=plan['acrylic'])
    load(app, '#ffffff', plan['brush'])
    for k in range(4):
        y = plan['shore'] + plan['brush'] / 2 + k * 100
        app.pen(trace([[-10, y], [960, y + 4], [1930, y]][::(-1) ** k], seconds=0.5, force=0.9, thin=0.02))
    app.run()
    app.layer('select', id=layer, mask=False)
    app.fit()
    turn(app, layer, 'distance', plan['height'])
    run_clock(app, layer, plan['seconds'])
    app.wait(plan['seconds'])
    app.film(hold=True)
