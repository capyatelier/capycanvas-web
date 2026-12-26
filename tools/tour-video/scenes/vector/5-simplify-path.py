import numpy as np

from film import HEADER
from kits.comic import Dice, curve, drawn, tap
from kits.vector import finger_edits, pen, vector_desk

TAB = 'vector'
CLIP = 'vector-simplify-path'
CHIP = 'Simplify path'
SHOWS = 'A shaky line is crowded with anchor points. A finger drags the slider and the line smooths out, then Apply leaves only three points.'
PLAN = {'label': 'Tolerance', 'start': 2, 'end': 24, 'drag': [[0, 0], [0.3, 0.12], [1.3, 0.42], [1.6, 0.44], [2.8, 0.97], [3.1, 1.03], [3.5, 1.0]], 'pause_s': 0.35,
        'line': [[262, 925], [390, 630], [560, 350], [780, 180], [1030, 150], [1270, 290], [1450, 560], [1640, 890]],
        'shake': [28, 8, 8], 'size': 96, 'code': '#c8452f'}
WINDOW = {'scale': 2.4, 'below': 14 - HEADER}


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
    vector_desk(app).ready()
    pen(app, plan['size'], plan['code'])
    path = shaky(curve(plan['line'], 40), *plan['shake']).tolist()
    app.pen(drawn(path, lambda t: 0.75, 1500))
    app.run()
    app.invoke('edit_points')
    tap(app, path[len(path) // 2])
    finger_edits(app)
    app.invoke('simplify_paths')
    app.run()
    numeric = app.state()['layer_tools']['simplify_paths']['numeric']
    x, y, w, h = app.find(plan['label'], 'Slider')
    share = lambda value: (value - numeric['min']) / (numeric['max'] - numeric['min'])
    first, last = share(plan['start']), share(plan['end'])
    apply = app.find('Apply', 'Button')
    app.dots.clear()
    app.touch([(t, [x + w * (first + (last - first) * u), y + h / 2]) for t, u in plan['drag']], glide_s=0.2)
    app.wait(plan['pause_s'])
    app.tap([apply[0] + apply[2] / 2, apply[1] + apply[3] / 2])
    app.wait(0.2)
