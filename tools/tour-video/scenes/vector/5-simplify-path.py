import numpy as np

from kits.bars import bars, dragged
from kits.comic import Dice, curve, drawn, tap
from kits.photo import middle
from kits.vector import finger_edits, pen, vector_desk

TAB = 'vector'
CLIP = 'vector-simplify-path'
CHIP = 'Simplify path'
SHOWS = 'A shaky line is crowded with anchor points. The Simplify slider is dragged up on the bar, the count falls from 37 points to two, and the wobbles melt into one clean curve.'
PLAN = {'drag': [[0, 0], [0.35, 8], [1.1, 32], [1.6, 39], [2.9, 66], [3.3, 71], [4.2, 97], [4.5, 100]], 'pause_s': 0.3,
        'line': [[262, 960], [390, 700], [560, 445], [780, 290], [1030, 262], [1270, 392], [1450, 635], [1640, 935]],
        'shake': [28, 8, 8], 'size': 96, 'code': '#c8452f'}
WINDOW = {'scale': 2.4, 'side': 200}


def tremor(n, step, seed):
    dice = Dice(seed)
    kicks = [dice() * 2 - 1 for _ in range(int(np.ceil(n / step)) + 3)]
    j, u = np.divmod(np.arange(n) / step, 1)
    j, u = j.astype(int), u * u * (3 - 2 * u)
    return np.take(kicks, j) * (1 - u) + np.take(kicks, j + 1) * u


def shaky(path, amount, step, seed):
    n = len(path)
    fine, side, slow = tremor(n, step, seed), tremor(n, step * 0.8, seed + 9), tremor(n, step * 2.7, seed + 5)
    return np.array(path) + amount * np.stack([fine + 0.7 * slow, side - 0.6 * slow], axis=1)


def film(app, plan):
    bars(app)
    vector_desk(app).ready()
    pen(app, plan['size'], plan['code'])
    path = shaky(curve(plan['line'], 40), *plan['shake']).tolist()
    app.pen(drawn(path, lambda t: 0.75, 1500))
    app.run()
    app.invoke('edit_points')
    tap(app, path[len(path) // 2])
    finger_edits(app)
    app.invoke('simplify_paths')
    app.press('set_tool_setting', id='simplify_amount', value=0)
    app.dots.clear()
    dragged(app, 'Simplify', (0, 100), plan['drag'], glide_s=0.2)
    app.wait(plan['pause_s'])
    app.tap(middle(app.find('Apply', 'Button')))
    app.wait(0.2)
