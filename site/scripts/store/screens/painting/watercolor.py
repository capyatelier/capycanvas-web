import argparse
import json
import math
import random
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from lift import lift_from_paper

HERE = Path(__file__).parent
STROKES = json.loads((HERE / 'strokes.json').read_text())
PALETTE = dict(
    aqua='#39bfc9', teal='#0f7f92', blue='#2f62d0', ultra='#1d2f9a', ink='#171a55', violet='#7c4cc4',
    plum='#4a1f78', rose='#e23a7c', magenta='#b8216f', coral='#fa7860', peach='#ffb37a', sun='#f9c24b')
CLEAR_WATER_CENTRE = (960, 420)
SOAKED = dict(water=1.0)


def linear(hex_colour):
    channels = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels]


def catmull(points, per=24):
    p = np.array([points[0], *points, points[-1]], float)
    curve = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, per, endpoint=False):
            curve.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(curve + [p[-1]])


class Sheet:
    def __init__(self, width, height, seed=7, reload_s=2.2):
        self.size, self.rng, self.strokes, self.time, self.reload_s, self.loaded = (width, height), random.Random(seed), [], 0.0, reload_s, None

    def put(self, preset, diameter, colour, samples, **settings):
        overrides = {'watercolor_tip': 'Round', **{{'water': 'water_load', 'amount': 'wet_mix.amount_of_paint'}.get(k, k): v for k, v in settings.items()}}
        loaded = (preset, round(diameter), colour, overrides.get('water_load'), overrides.get('wet_mix.amount_of_paint'))
        if self.loaded and loaded != self.loaded:
            self.time += self.reload_s * sum(a != b for a, b in zip(loaded, self.loaded)) / 2
        self.loaded = loaded
        begin = samples[0][0]
        samples = [[round(t - begin, 4), round(x, 2), round(y, 2), round(p, 3), altitude, azimuth] for t, x, y, p, altitude, azimuth in samples]
        self.strokes.append({'start_s': round(self.time, 4), 'brush': {'preset': preset, 'diameter_px': round(diameter, 1), 'overrides': overrides}, 'color_linear': linear(PALETTE[colour]), 'samples': samples})
        self.time += samples[-1][0] + .12

    def path(self, preset, diameter, colour, points, speed=1400, pressure=(.75, .95), **settings):
        curve = catmull(points)
        length = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(curve, axis=0).T))])
        u = np.linspace(0, 1, max(8, int(length[-1] / speed * 120)))
        eased = u - .08 * np.sin(2 * math.pi * u) / math.pi
        x, y = (np.interp(eased * length[-1], length, curve[:, axis]) for axis in (0, 1))
        phase, (low, high) = self.rng.random() * 6, pressure
        self.put(preset, diameter, colour, [[v * length[-1] / speed, a, b, low + (high - low) * (.5 + .5 * math.sin(phase + 7 * v)), 60, 250] for v, a, b in zip(u, x, y)], **settings)

    def dab(self, preset, diameter, colour, x, y, slide=.25, **settings):
        angle = self.rng.random() * 6.28
        self.put(preset, diameter, colour, [[.012 * i, x + slide * diameter * i / 8 * math.cos(angle), y + slide * diameter * i / 8 * math.sin(angle), .9 if i < 7 else .6, 62, 240] for i in range(9)], **settings)

    def splat(self, colour, x, y, reach, diameter, aim, **settings):
        for scale, count, distance, slide in [(1, 1, 0.0, .5), (.55, 2, .55, .9), (.28, 4, .9, .5), (.15, 7, 1.15, .3)]:
            size = diameter * scale
            for _ in range(count):
                angle = self.rng.gauss(aim, .75 if distance else 6)
                away = reach * distance * self.rng.uniform(.6, 1.15)
                samples = [[.012 * i, x + (away + slide * size * i / 8) * math.cos(angle), y + (away + slide * size * i / 8) * math.sin(angle), .95 - .07 * i, 62, 240] for i in range(9)]
                self.put('WetWatercolor', size, colour, samples, **settings)

    def motif(self, name, centre, to, scale, turn, colour_of, flip=False, gain=1.0, taper=0.0):
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        for i, stroke in enumerate(STROKES[name]):
            brush, colour = stroke['brush'], colour_of(i, stroke)
            if colour is None:
                continue
            settings, clear, samples = brush['overrides'], brush['preset'] == 'ClearWater', []
            for t, x, y, p, altitude, azimuth in stroke['samples']:
                dx, dy = (x - centre[0]) * scale * (-1 if flip else 1), (y - centre[1]) * scale
                samples.append([t, to[0] + dx * c - dy * s, to[1] + dx * s + dy * c, p, altitude, azimuth])
            if taper and not clear:
                for sample in samples:
                    u = sample[0] / samples[-1][0]
                    sample[3] *= min(1, .06 + u / taper, .06 + (1 - u) / taper) ** .8
            amount = settings.get('wet_mix.amount_of_paint', min(1, .75 * settings.get('paint_strength', .6)))
            extra = {**({'capacity': settings['capacity']} if 'capacity' in settings else {}), **({} if clear else {'amount': round(min(1, amount * gain), 3)})}
            self.put(brush['preset'], brush['diameter_px'] * scale, colour, samples[::2] + [samples[-1]], water=round(settings.get('water_load', 1), 2), **extra)

    def scene(self, drying_s=3):
        width, height = self.size
        end = self.time + drying_s
        return {'canvas': {'width_px': width, 'height_px': height, 'paper': 'cold_press', 'paper_color_srgb': [.968, .955, .925], 'paper_relief': 60, 'paper_seed': 7},
                'frames_per_second': 60, 'until_s': end, 'snapshots_s': [round(end, 2)], 'strokes': self.strokes}


def blue_drop(light, mid, dark, ink, clear):
    def colour_of(_, stroke):
        red, green, blue = stroke['color_linear']
        if stroke['brush']['preset'] == 'ClearWater':
            return clear
        return ink if blue < .2 else dark if green < .1 else light if green > .2 else mid
    return colour_of


def large_drop(*colours):
    return lambda i, _: dict(zip((0, 2, 4), colours)).get(i)


def small_drop(*colours):
    return lambda i, _: dict(zip((1, 3, 5), colours)).get(i)


def always(colour):
    return lambda *_: colour


BLUES = blue_drop('aqua', 'blue', 'ultra', 'ink', 'aqua')


def spread_down(first, last, top, bottom):
    return lambda y: round(top + (y - first) * (bottom - top) / (last - first))


def tablet(height):
    down = spread_down(0, 1600, 0, height)
    along = lambda points: [(x, down(y)) for x, y in points]
    moved = lambda points: [(x, y + round(down(sum(y for _, y in points) / len(points)) - sum(y for _, y in points) / len(points))) for x, y in points]
    s = Sheet(2560, height)
    s.path('Mop', 560, 'peach', along([(330, 620), (560, 330), (960, 250), (1420, 330)]), 2200, amount=.15, **SOAKED)
    s.path('Mop', 560, 'rose', along([(300, 1120), (760, 1000), (1260, 1130), (1660, 1330)]), 2200, amount=.10, **SOAKED)
    s.path('Mop', 520, 'aqua', along([(2330, 330), (2200, 720), (2260, 1080), (1960, 1350)]), 2200, amount=.14, **SOAKED)
    s.path('Mop', 420, 'aqua', along([(1760, 330), (1820, 620), (1800, 900)]), 1800, amount=.10, **SOAKED)
    s.motif('blue-drop', (385, 520), (1800, down(640)), 1.28, 16, BLUES, gain=1.25)
    s.motif('drops', (1290, 520), (1090, down(690)), .82, 34, large_drop('coral', 'rose', 'plum'), gain=1.35)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (1180, down(1270)), 1.2, 4, always('violet'), taper=.16)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (1290, down(270)), .85, 200, always('magenta'), taper=.16)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (2110, down(1280)), .85, -30, always('teal'), flip=True, taper=.16)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (460, down(900)), .85, -62, always('coral'), taper=.16)
    s.motif('drops', (620, 440), (2300, down(560)), 1.05, 10, small_drop('aqua', 'blue', 'ink'), gain=1.4)
    s.path('Charger', 66, 'ink', moved([(1330, 1230), (1430, 1290), (1540, 1240), (1520, 1150), (1430, 1170)]), 900, (.35, .95), amount=.95, **SOAKED)
    s.path('Charger', 54, 'plum', moved([(1010, 300), (1110, 240), (1220, 300), (1330, 230), (1400, 290)]), 900, (.35, .95), amount=.95, **SOAKED)
    s.path('Charger', 46, 'ultra', moved([(1990, 1200), (2090, 1270), (2220, 1200), (2290, 1270)]), 900, (.35, .95), amount=.95, **SOAKED)
    s.path('Charger', 60, 'magenta', moved([(380, 640), (470, 560), (560, 630), (500, 720), (420, 690)]), 900, (.4, .95), amount=.95, **SOAKED)
    for x, y, diameter in [(1600, 1110, 120), (1780, 420, 80), (900, 1150, 110), (2190, 900, 100), (640, 440, 110), (1180, 900, 70)]:
        s.dab('ClearWater', diameter, 'aqua', x, down(y), **SOAKED)
    s.splat('magenta', 300, down(400), 210, 92, -1.2, amount=.85, **SOAKED)
    s.splat('sun', 700, down(560), 200, 84, 2.4, amount=.9, **SOAKED)
    s.splat('ultra', 1560, down(1430), 210, 88, .5, amount=.85, **SOAKED)
    s.splat('teal', 2180, down(230), 200, 76, -.4, amount=.85, **SOAKED)
    s.splat('violet', 1480, down(800), 170, 70, -2.0, amount=.85, **SOAKED)
    return s.scene()


def phone(height):
    down = spread_down(102, 1985, 100, height + 60)
    along = lambda points: [(x, down(y)) for x, y in points]
    moved = lambda points: [(x, y + round(down(sum(y for _, y in points) / len(points)) - sum(y for _, y in points) / len(points))) for x, y in points]
    s = Sheet(1082, height)
    s.path('Mop', 470, 'peach', along([(250, 420), (520, 300), (860, 380)]), 1800, amount=.15, **SOAKED)
    s.path('Mop', 470, 'aqua', along([(880, 640), (760, 980), (840, 1260)]), 1800, amount=.14, **SOAKED)
    s.path('Mop', 470, 'rose', along([(230, 1180), (330, 1540), (720, 1760)]), 1800, amount=.11, **SOAKED)
    s.motif('blue-drop', (385, 520), (640, down(1010)), 1.0, 14, BLUES, gain=1.25)
    s.motif('drops', (1290, 520), (290, down(900)), .6, 24, large_drop('coral', 'rose', 'plum'), gain=1.35)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (500, down(1610)), .86, -14, always('violet'), taper=.16)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (600, down(430)), .74, 196, always('magenta'), taper=.16)
    s.motif('clear-water', CLEAR_WATER_CENTRE, (860, down(1480)), .5, -60, always('teal'), flip=True, taper=.16)
    s.path('Charger', 54, 'ink', moved([(560, 1570), (640, 1620), (730, 1580), (715, 1500), (640, 1515)]), 800, (.35, .95), amount=.95, **SOAKED)
    s.path('Charger', 44, 'plum', moved([(380, 470), (470, 410), (560, 470), (650, 400), (710, 450)]), 800, (.35, .95), amount=.95, **SOAKED)
    s.path('Charger', 50, 'coral', moved([(170, 1330), (250, 1260), (330, 1320), (280, 1400), (210, 1370)]), 800, (.4, .95), amount=.95, **SOAKED)
    for x, y, diameter in [(560, 700, 80), (330, 1480, 90), (820, 1180, 80)]:
        s.dab('ClearWater', diameter, 'aqua', x, down(y), **SOAKED)
    s.splat('magenta', 180, down(620), 150, 70, -1.2, amount=.85, **SOAKED)
    s.splat('ultra', 860, down(1820), 150, 70, .5, amount=.85, **SOAKED)
    s.splat('teal', 940, down(420), 130, 56, 1.2, amount=.85, **SOAKED)
    s.splat('sun', 170, down(1130), 130, 56, 1.4, amount=.9, **SOAKED)
    return s.scene()


SHEETS = {
    'tablet': (lambda: tablet(1600), (np.s_[:12, :40],)),
    'ipad': (lambda: tablet(1920), (np.s_[:12, :40],)),
    'pixel': (lambda: phone(2414), (np.s_[-12:, :40],)),
    'iphone': (lambda: phone(2351), (np.s_[-12:, :40],)),
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('gpu_bench', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--device', choices=SHEETS, action='append')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for device in args.device or SHEETS:
        build, bare_corner = SHEETS[device]
        with tempfile.TemporaryDirectory() as work:
            scene = Path(work) / 'scene.json'
            scene.write_text(json.dumps(build()))
            subprocess.run([args.gpu_bench.resolve(), '--replay', scene, work], check=True)
            painting = max(Path(work).glob('*_t*.png'))
            target = args.output / f'watercolor-{device}.webp'
            lift_from_paper(painting, bare_corner).save(target, quality=95, alpha_quality=100, method=6)
            print(target)


if __name__ == '__main__':
    main()
