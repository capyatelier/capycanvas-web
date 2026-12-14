from marks import CREAM, lay_lines, lens, scrub, stepped, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-natural-blender'
CHIP = 'Natural Blender'
SHOWS = 'A patch of slate blue lines fading down to light grey, worked in loose circles into one soft gradient, with the lines left showing at one end.'
PLAN = {'line': 'Filbert', 'width': 40, 'gap': 21, 'size': 250, 'speed': 1500, 'pressure': 0.8,
        'stops': [[0.0296, 0.0482, 0.1384], [0.0976, 0.1384, 0.2874], [0.305, 0.3515, 0.5029], [0.6105, 0.6308, 0.6724], [0.8388, 0.8308, 0.7913]]}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    rows = lens(400, 1520, 215, 650, plan['gap'], lean=-120, seed=5, ragged=45)
    lay_lines(s, plan['line'], plan['width'], rows, stepped(plan['stops'], len(rows), seed=3), seed=8, slope=-0.06)
    s.roll()
    s.add('NaturalBlender', plan['size'], [0, 0, 0], scrub((540, 330), (1130, 290), 100, 0.75, 4.6, 4, bow=25), plan['speed'], textured(plan['pressure'], 0.3, 2, 90), 0.15)
    s.add('NaturalBlender', plan['size'], [0, 0, 0], scrub((1170, 500), (560, 550), 105, 0.7, 4.4, 9, bow=-20), plan['speed'], textured(plan['pressure'], 0.3, 6, 90))
    return s
