import math

from kits.comic import PAPER, Desk, drawn, srgb
from pens import spline, trace

TAB = 'comic'
CLIP = 'comic-alpha-lock'
CHIP = 'Alpha lock'
SHOWS = 'One black line, tied in a loose knot. With the layer locked, four broad scrubs of color cross it and only the ink takes the color.'
KNOT = [[1530, 96], [1482, 180], [1400, 311], [1250, 530], [1160, 640], [1075, 724], [960, 808], [860, 866], [750, 902], [650, 908], [540, 885], [440, 840], [383, 806],
        [290, 700], [215, 570], [180, 440], [180, 340], [215, 250], [280, 185], [345, 164], [420, 162], [520, 177], [640, 228], [755, 294], [825, 348], [940, 440], [1070, 553],
        [1160, 640], [1246, 720], [1370, 835], [1525, 962], [1610, 1000], [1655, 985], [1671, 905], [1655, 780], [1590, 610], [1500, 450], [1425, 330], [1300, 222], [1180, 166],
        [1080, 153], [960, 178], [850, 235], [755, 294], [655, 402], [545, 545], [445, 690], [390, 810], [366, 893], [382, 895], [425, 835], [495, 752], [600, 610], [722, 456],
        [825, 348], [950, 222], [1080, 145], [1190, 105], [1280, 100], [1400, 125], [1500, 190], [1600, 310], [1680, 480], [1720, 690], [1705, 830], [1671, 905], [1600, 960],
        [1525, 970], [1400, 932], [1260, 862], [1175, 805], [1075, 730], [940, 627], [730, 463], [655, 402], [520, 300], [400, 226], [300, 196], [240, 210], [229, 270], [245, 360],
        [295, 480], [380, 625], [450, 715], [495, 765], [600, 850], [680, 903], [760, 940], [870, 962], [980, 950], [1080, 900], [1175, 805], [1246, 720], [1330, 570], [1440, 350],
        [1500, 195], [1530, 96]]
PLAN = {'ink': '#13171c', 'pen': 50, 'brush': 400, 'press': 0.95, 'strength': 0.22, 'seconds': 1.12, 'gap': 0.13,
        'bands': [['#f04c5e', 235], ['#f39c1a', 570], ['#14ab96', 865], ['#5552d4', 1130]], 'reach': 95}


def scrub(x, reach):
    return [[x - reach, 60], [x - 0.3 * reach, 560], [x - reach, 1030], [x + 0.1 * reach, 620], [x + 0.35 * reach, 70], [x + 0.5 * reach, 540], [x + reach, 1030]]


def film(app, plan):
    desk = Desk(app, paper=PAPER)
    knot = next(layer['id'] for layer in app.layers() if layer['editing'])
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=plan['pen'])
    app.color(srgb(plan['ink']))
    desk.lay(drawn(spline(KNOT, 12).tolist(), lambda t: 0.33 + 0.21 * math.sin(2 * math.pi * 7 * t + 0.6), speed=2600))
    desk.ready()
    app.layer('alpha_lock', id=knot, value=True)
    app.act('select_brush', id=5)
    app.act('set_brush_size', value=plan['brush'])
    app.show(('tool_settings', (1200, 60), (600, 960)))
    app.press('set_tool_setting', id='flow', value=plan['strength'])
    app.show()
    app.fit()
    for code, x in plan['bands']:
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*srgb(code), 1.0]}})
        app.pen(trace(scrub(x, plan['reach']), seconds=plan['seconds'], force=plan['press'], thin=0.1, follow=0.35), gap=plan['gap'])
