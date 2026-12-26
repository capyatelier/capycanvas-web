from art import ASSETS
from kits.photo import bar, eased, edit, flat, press, take
from pens import trace

TAB = 'photo'
CLIP = 'photo-frequency-separation'
CHIP = 'Frequency separation'
SHOWS = 'A marble face splits into its color layer, its texture layer and the result. Soft strokes over the color take the stains away, and every chisel mark stays.'
AIRBRUSH, COLOR_BLEND = 5, 6
COLOURS = {'tint': (0.90, 0.87, 0.82), 'stone': (0.87, 0.845, 0.805), 'shade': (0.80, 0.775, 0.735)}
STROKES = [('tint', 300, 0.62, [(330, 20), (190, 170), (330, 230), (170, 350), (300, 430), (210, 540)]),
           ('tint', 300, 0.55, [(330, 90), (640, 120), (960, 90), (1280, 130), (1500, 70)]),
           ('tint', 300, 0.62, [(1540, 60), (1650, 220), (1490, 260), (1640, 400), (1520, 470), (1560, 620)]),
           ('stone', 190, 0.6, [(1390, 520), (1210, 600), (1360, 680), (1180, 740), (1350, 810), (1190, 900), (1340, 960)]),
           ('stone', 150, 0.6, [(890, 580), (930, 680), (850, 720), (980, 780), (820, 810), (1000, 850), (900, 890)]),
           ('shade', 190, 0.55, [(430, 590), (500, 700), (440, 780), (540, 860), (490, 960), (590, 1040)])]
PLAN = {'radius': 11.0, 'flow': 0.2, 'edges': [600, 1120], 'split': [0.05, 1.05], 'start': 0.95, 'gap': 0.14}


def separate(app, plan, dialog):
    app.open(ASSETS / 'photo/marble.jpg')
    app.show()
    app.fit()
    app.invoke('frequency_separation')
    app.act('frequency_separation', id=dialog, action={'op': 'radius', 'radius': plan['radius']})
    press(app, 'Apply', 'Button')
    low, high = app.named('Low'), app.named('High')
    app.layer('select', id=low, mask=False)
    grey = flat(app, 0.5)
    app.layer('visibility', id=grey, value=False)
    app.layer('select', id=low, mask=False)
    app.layer('new', group=False, clipped=False)
    tint = next(row['id'] for row in app.layers() if row['selected'])
    app.layer('blend', id=tint, value=COLOR_BLEND)
    app.act('select_brush', id=AIRBRUSH)
    app.show(('tool_settings', (1200, 60), (640, 960)))
    app.press('set_tool_setting', id='flow', value=plan['flow'])
    app.show()
    app.fit()
    return {'tint': tint, 'stone': low, 'shade': low, 'high': high, 'grey': grey}


def clean(app, plan, layers):
    for target, width, seconds, path in STROKES:
        app.later('layer', action={'op': 'select', 'id': layers[target], 'mask': False})
        app.later('set_brush_size', value=width)
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*COLOURS[target], 1.0]}})
        app.wait(0.04)
        app.pen(trace(path, seconds=seconds, force=1, thin=0.2, land=0.04, lift=0.06), gap=plan['gap'] - 0.04, hover_s=0.06)
    app.wait(0.2)


def film(app, plan):
    views = {}
    for dialog, view in enumerate(('result', 'colour', 'texture'), 1):
        layers = separate(app, plan, dialog)
        if view == 'colour':
            app.layer('visibility', id=layers['high'], value=False)
        if view == 'texture':
            app.layer('visibility', id=layers['grey'], value=True)
        clean(app, plan, layers)
        ends = app.t
        views[view] = take(app, view)

    def picture(t, k):
        at, open_by = max(0, k - round(plan['start'] * 30)), eased(t, *plan['split'])
        first, second = (round(edge * open_by) for edge in plan['edges'])
        image = views['result'].picture(at).copy()
        image[:, :first] = views['colour'].picture(at)[:, :first]
        image[:, first:second] = views['texture'].picture(at)[:, first:second]
        for x in (first, second):
            bar(image, x)
        return image

    edit(app, plan['start'] + ends, picture)
