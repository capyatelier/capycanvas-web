from marks import linear, passes, srgb, sway, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-crystal-blender'
CHIP = 'Crystal Blender'
SHOWS = 'Long, flowing ribbons of teal, magenta, violet and gold paint on a dark ground, swept with long diagonal passes that break their curves into crystal facets.'
PLAN = {'line': 'OpaqueGouache', 'width': 120, 'size': 200, 'speed': 1500, 'pressure': 0.8, 'slant': -0.45, 'cell': 0.55, 'reach': 0.2,
        'ribbons': [['#16a3a0', [(320, 520), (560, 330), (830, 430), (1090, 300), (1360, 400), (1610, 270)]],
                    ['#c2367f', [(350, 360), (610, 500), (880, 380), (1150, 540), (1410, 420), (1630, 470)]],
                    ['#5a3aa8', [(430, 250), (720, 300), (990, 230), (1260, 280), (1500, 215)]],
                    ['#f0b84a', [(460, 640), (760, 560), (1030, 620), (1320, 520), (1570, 590)]]],
        'paper': 'hot_press', 'tint': '#15161f', 'relief': 30}


def tilted(points, slant):
    return [(x + slant * (y - 440), y) for x, y in points]


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for k, (colour, points) in enumerate(plan['ribbons']):
        s.add(plan['line'], plan['width'] * (1.1 - 0.08 * k), linear(colour), sway(points, 22, 40 + k), 1100, textured(0.85, 0.35, 40 + k, 160), 0.15, exit=0.5)
    s.roll()
    columns = [(270, 600, x) for x in (640, 735, 825, 920, 1010, 1105, 1190, 1285)]
    path = [(x, y) for y, x in passes(columns, 3, wave=20, reach=1.0)]
    s.add('CrystalBlender', plan['size'], [0, 0, 0], tilted(path, plan['slant']), plan['speed'], textured(plan['pressure'], 0.2, 7, 220), **{'blender.scale': plan['cell'], 'blender.reach': plan['reach']})
    return s
