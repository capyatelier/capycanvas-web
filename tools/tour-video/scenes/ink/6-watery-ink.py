import numpy as np

from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-watery-ink'
CHIP = 'Watery Ink'
SHOWS = 'The darkest of four gray ink bands goes down in two passes, and then black goes in while they are wet and creeps outward.'
PLAN = {'brush': 'InkWash', 'size': 170, 'scale': 0.93, 'middle': [985, 560], 'to': [960, 510],
        'bands': [['#8f95a3', 0.62, [[230, 290], [480, 300], [790, 290], [1060, 190], [1380, 250], [1700, 235]]], ['#667086', 0.56, [[290, 430], [600, 440], [930, 370], [1260, 450], [1600, 480]]],
                  ['#3c4458', 0.72, [[350, 560], [680, 550], [960, 640], [1300, 680], [1650, 640]]], ['#1a1f30', 0.95, [[410, 760], [740, 800], [1080, 920], [1390, 830], [1700, 780]]]],
        'laid': 3, 'speeds': [900, 1900], 'back': 50,
        'blacks': [[128, [[560, 590], [740, 580], [900, 612], [1050, 640]], [[0, 260], [0.3, 520], [1, 800]]], [96, [[1500, 486], [1370, 470], [1240, 450], [1110, 418]], [[0, 260], [0.3, 520], [1, 800]]]],
        'black': '#24272f', 'wet': {'water_load': 1.0, 'amount_of_paint': 0.34, 'hardness': 0.0, 'attack': 0.4}, 'paints': [0.22, 0.32],
        'paper': 'washi', 'tint': '#f3ecdf', 'relief': 70}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    place = lambda points: (np.array(points) - plan['middle']) * plan['scale'] + plan['to']
    size = plan['size'] * plan['scale']
    for k, (colour, force, points) in enumerate(plan['bands']):
        if k == plan['laid']:
            s.roll()
        out, live = place(points), int(k >= plan['laid'])
        speed = plan['speeds'][live]
        for j, path in enumerate((out, out[::-1] + (0, plan['back']))):
            pace = [[0, 500], [0.12, speed], [0.8, speed * 1.1], [1, 800]]
            s.lay(plan['brush'], size, linear(colour), paced(path, pace, textured(force, 0.2, 5 * k + j, 220), like=(142, 160)[j], seed=5 * k + j), 0.06, amount_of_paint=plan['paints'][live])
    for k, (width, points, pace) in enumerate(plan['blacks']):
        s.lay(plan['brush'], width * plan['scale'], linear(plan['black']), paced(place(points), pace, lambda u, x, y: np.interp(u, [0, 0.75, 1], [0.95, 0.7, 0.05]), seed=7 + k, lift=0.0), 0.12, **plan['wet'])
    return s
