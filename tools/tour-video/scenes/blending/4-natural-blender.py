from marks import lay_lines, lens, linear, scrub, srgb, stepped, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-natural-blender'
CHIP = 'Natural Blender'
SHOWS = 'Chalk lines stepping from deep indigo through lavender to pale peach, like a dusk sky, worked in loose circles into one soft gradient, with the lines left showing at the right end.'
PLAN = {'line': 'Chalk', 'width': 34, 'gap': 22, 'size': 240, 'speed': 1400, 'pressure': 0.8,
        'stops': ['#2b2d5c', '#5a4d8a', '#9a7bb0', '#d8a2b0', '#f2c9a6'], 'paper': 'drawing_paper', 'tint': '#f1eee7', 'relief': 80}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    rows = lens(380, 1540, 225, 640, plan['gap'], lean=-120, seed=5, ragged=60)
    lay_lines(s, plan['line'], plan['width'], rows, stepped([linear(c) for c in plan['stops']], len(rows), seed=3), seed=8, slope=-0.06)
    s.roll()
    s.add('NaturalBlender', plan['size'], [0, 0, 0], scrub((500, 330), (1080, 300), 100, 0.75, 4.2, 4, bow=25), plan['speed'], textured(plan['pressure'], 0.3, 2, 90), 0.15)
    s.add('NaturalBlender', plan['size'], [0, 0, 0], scrub((1100, 500), (520, 540), 105, 0.7, 4.0, 9, bow=-20), plan['speed'], textured(plan['pressure'], 0.3, 6, 90))
    return s
