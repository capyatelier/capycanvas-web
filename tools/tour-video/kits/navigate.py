import math

from film import HEIGHT, WIDTH, TITLES, smooth
from kits.bars import typed
from kits.photo import middle

ENTER = 0xff0d
SPREAD, NARROWEST, PANNING = 820, 120, 420


def placed(app, panel, left, top, size):
    app.act('move_panel', panel=panel, target={'kind': 'float', 'position': app.on(left + size[0] / 2, top)}, viewport=app.window)


def centred(app):
    camera = app.state()['camera']
    return tuple((frame / 2 + app.crop[axis] - camera['translation'][axis]) / camera['zoom'] for axis, frame in enumerate((WIDTH, HEIGHT))) + (camera['zoom'],)


class Hand:
    def __init__(self, app):
        self.app, self.view = app, centred(app)
        self.panels = [node['rect'] for node in app.controls() if node['role'] == 'Group' and node['label'] in TITLES.values()]

    def settle(self):
        self.app.run()
        self.app.dots.clear()
        self.view = centred(self.app)

    def on_stage(self, points):
        x, y, zoom = self.view
        return [((px - x) * zoom + WIDTH / 2, (py - y) * zoom + HEIGHT / 2) for px, py in points]

    def free(self, x, y):
        column, line = self.app.on(x, y)
        covered = any(left - 8 < column < left + width + 8 and top - 8 < line < top + height + 8 for left, top, width, height in self.panels)
        return not covered and 10 < x < WIDTH - 10 and 10 < y < HEIGHT - 10

    def lands(self, stop, turn):
        _, x, y, apart = stop
        across, down = apart / 2 * math.cos(math.radians(turn)), apart / 2 * math.sin(math.radians(turn))
        return self.free(x - across, y - down) and self.free(x + across, y + down)

    def go(self, view, seconds, under=None, rest=0.05):
        here, there = self.view, view
        ratio = there[2] / here[2]
        held = under or (there if ratio >= 1 else here)
        apart = max(NARROWEST, SPREAD / max(ratio, 1) if ratio != 1 else PANNING)
        stops = []
        for step in range(13):
            u = smooth(step / 12)
            zoom = here[2] ** (1 - u) * there[2] ** u
            share = u if abs(ratio - 1) < 1e-6 else (1 / zoom - 1 / here[2]) / (1 / there[2] - 1 / here[2])
            x, y = (here[axis] + (there[axis] - here[axis]) * share for axis in (0, 1))
            stops.append((seconds * step / 12, (held[0] - x) * zoom + WIDTH / 2, (held[1] - y) * zoom + HEIGHT / 2, apart * zoom / here[2]))
        turn = next((turn for turn in (-38, 38, -25, 25, -60, 60, 0, 90) if self.lands(stops[0], turn)), None)
        if turn is None:
            raise ValueError(f'two fingers have no room to start the move to {view}')
        self.app.fingers(stops, turn)
        self.app.wait(rest)
        self.view = view


def entered(app, field, value, step=0.09):
    app.tap(middle(app.find(f'Edit {field}')), glide_s=0.25)
    app.wait(0.16)
    typed(app, str(value), step)
    app.wait(0.08)
    app.cue(app.t, key={'keysym': ENTER, 'text': '\r', 'modifiers': []})
    app.wait(0.12)
