from art import ASSETS
from kits.bars import chosen, named
from kits.photo import panels, tones
from pens import trace

TAB = 'photo'
CLIP = 'photo-dodge-and-burn'
CHIP = 'Dodge and burn'
SHOWS = 'Burn is tapped in the Layers panel and soft dark strokes go into the gaps between the petals. Then Dodge, and light ones along their edges, and a flat, pale flower gets its depth back.'
AIRBRUSH = 5
GAPS = [[(850, 500), (960, 452), (1070, 520), (1100, 640), (1010, 735), (890, 725), (830, 630), (880, 545), (980, 550), (1010, 640)], [(790, 585), (640, 548), (500, 566), (380, 604), (210, 606)], [(545, 440), (440, 385), (340, 322), (285, 230), (240, 120)], [(800, 350), (752, 262), (672, 160), (560, 90), (430, 50)],
        [(882, 340), (872, 230), (858, 120), (850, 10)], [(1060, 430), (1128, 330), (1158, 210), (1150, 90), (1180, 10)], [(1170, 512), (1290, 488), (1420, 448), (1560, 420), (1690, 480)],
        [(1170, 690), (1300, 728), (1450, 706), (1580, 640), (1700, 590)], [(1120, 760), (1230, 852), (1330, 926), (1460, 960), (1640, 1010)], [(1010, 806), (1030, 900), (1052, 990), (1090, 1070)],
        [(800, 800), (770, 900), (742, 990), (716, 1070)], [(735, 790), (640, 850), (500, 856), (390, 880), (240, 930)]]
EDGES = [[(420, 640), (424, 740), (500, 810), (620, 818)], [(545, 275), (650, 268), (740, 335), (786, 430), (790, 520)], [(1010, 88), (1084, 160), (1104, 270), (1060, 380)],
         [(1240, 470), (1330, 640), (1450, 676), (1560, 610), (1618, 500)], [(1240, 790), (1390, 868), (1540, 890), (1680, 862)], [(806, 1050), (800, 930), (850, 820), (900, 780)],
         [(960, 800), (985, 900), (995, 1000), (990, 1070)], [(40, 930), (200, 916), (330, 880), (400, 846)]]
WINDOW = {'scale': 1.7, 'side': 200, 'loop_s': 7.5}
PLAN = {'at': (1250, 24), 'size': (424, 400), 'dim': -0.84, 'bright': -0.8, 'softness': 0.36, 'feather': 2, 'flow': 0.7, 'dark_px': 330, 'light_px': 260, 'dark_s': 0.2, 'light_s': 0.2, 'gap': 0.03, 'between': 0.2, 'dark': 0.9, 'light': 0.8, 'opening': 0.05}


def ink(grey):
    return {'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [grey, grey, grey, 1.0]}}


def shading_layer(app, photo, low, high, plan):
    app.layer('select', id=photo, mask=False)
    tones(app, low, high, plan['softness'], plan['feather'])
    app.invoke('new_dodge_burn_layer')
    layer = next(row['id'] for row in app.layers() if row['selected'])
    app.layer('mask_selection', id=layer, hide=False)
    app.invoke('deselect')
    app.layer('select', id=layer, mask=False)
    return layer


def film(app, plan):
    app.open(ASSETS / 'photo/dahlia.jpg')
    app.show()
    app.fit()
    photo = app.layers()[0]['id']
    light = shading_layer(app, photo, plan['bright'], 6.0, plan)
    dark = shading_layer(app, photo, -12.0, plan['dim'], plan)
    app.act('select_brush', id=AIRBRUSH)
    app.act('set_brush_size', value=plan['dark_px'])
    app.show(('tool_settings', (1200, 60), (640, 960)))
    app.press('set_tool_setting', id='flow', value=plan['flow'])
    named(app, *(row['label'] if row['id'] not in (dark, light) else 'Burn' if row['id'] == dark else 'Dodge' for row in app.layers()))
    panels(app, ('layers', plan['at'], plan['size']))
    app.fit()
    app.color([0, 0, 0])
    app.wait(plan['opening'])
    for paths, kind in ((GAPS, 'dark'), (EDGES, 'light')):
        for k, path in enumerate(paths):
            slow = 2 if kind == 'dark' and k == 0 else 1
            app.pen(trace(path, seconds=plan[f'{kind}_s'] * slow, force=plan[kind], thin=0.3, land=0.03, lift=0.06), gap=plan['gap'], hover_s=0.05)
        if kind == 'dark':
            chosen(app, 'Dodge', glide_s=0.3)
            app.later('color', action=ink(1.0))
            app.later('set_brush_size', value=plan['light_px'])
            app.wait(plan['between'])
