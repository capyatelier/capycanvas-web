import json, math, os, shutil, sys
os.environ.update(TOUR_VIDEO_BIN='/mnt/localssd/tabs/bin', TOUR_VIDEO_WORK='/mnt/localssd/speed/work', CAPY_APP='/mnt/localssd/store-native/app-brushes', CAPY_GPU_ALLOW_DISPLAY='1')
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video')
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import make
from kits.painting import arc, pull, sheet, swelling
from marks import CREAM, hairpins, linear, noise, passes, srgb
from motion import LEAD_S, Scene, catmull
from pens import paced, trace

OUT = Path('/mnt/localssd/speed/frames')
WET = {'water_load': 1.0, 'capacity': 1.8, 'wet_mix.dilution': 0.0, 'wet_mix.density': 1.0}


def swell(level, amount, seed, scale):
    field = noise(seed, scale)
    return lambda u, x, y: level * (1 + amount * max(-1.0, min(1.0, field(x, y) / 1.5)))


SOAKED = {**WET, 'capacity': 3.0, 'wet_mix.amount_of_paint': 1.0}


def wash(middle, wide, tall, seed, brush, pace):
    s = Scene(**CREAM, loop_s=8.0)
    r = np.random.default_rng(seed)
    left, right, top, foot = middle - wide / 2, middle + wide / 2, 500 - tall / 2, 500 + tall / 2
    n = max(3, round(tall / (brush * .5)))
    rows = [(left + wide * (.26 - .3 * k / n + r.uniform(0, .07)), right - wide * (.3 * abs(k / (n - 1) - .35) + r.uniform(0, .07)), y) for k, y in enumerate(np.linspace(top, foot, n))]
    s.add('Mop', brush, [0.07, 0.33, 0.40], passes(rows, seed, wave=34, reach=1.0), 2500 * pace, swell(.62, .35, seed, 160), 0.1, exit=.5, water_load=1.0)
    way = lambda pts: [(left + u * wide, top + v * tall) for u, v in pts]
    for colour, size, pts, speed in (([0.012, 0.022, 0.16], .5, [(.24, .02), (.5, -.03), (.8, .06), (.9, .3), (.78, .5)], 700), ([0.30, 0.02, 0.16], .42, [(.05, .66), (.2, .92), (.44, 1.0), (.62, .9)], 560), ([0.012, 0.022, 0.16], .3, [(.3, .5), (.44, .62), (.6, .56)], 420)):
        s.add('Charger', brush * size, colour, [tuple(q) for q in np.array(__import__('motion').catmull(way(pts)))], speed * pace, swell(.82, .25, seed + len(pts), 110), 0.18, exit=.5, **SOAKED)
    return s


def pair(ways, sizes, speed):
    s = Scene(**CREAM, loop_s=7.0)
    for k, (way, colour) in enumerate(zip(ways, ([0.02, 0.10, 0.52], [0.78, 0.08, 0.16], [0.03, 0.46, 0.40]))):
        s.add('WatercolorWash', sizes[k], colour, [tuple(q) for q in catmull(way)], speed * (1, 1.08, 1.2)[k], swell(.78, .22, 5 + k, 190), 0.14, exit=.7, **WET)
    return s


def desk():
    first = [(150, 760), (420, 420), (760, 330), (1010, 560), (1250, 760), (1540, 640), (1790, 260)]
    return pair([first, [(x + 30, y + 150) for x, y in first][::-1], [(x - 20, y - 130) for x, y in first]], (215, 190, 130), 1500)


def phone():
    first = [(880, 90), (1010, 230), (1085, 400), (960, 570), (840, 730), (900, 880), (1040, 990)]
    return pair([first, [(x + 88, y + 8) for x, y in first][::-1], [(x - 84, y - 6) for x, y in first]], (140, 124, 84), 850)


def ribbon():
    s = sheet('hot_press', '#f4ead7', 45, seed=5, loop_s=8.0)
    for colour, dy, width, seconds, flip in (('#1f4e5f', -165, 190, 1.5, 0), ('#e0a13c', 5, 170, 1.35, 1), ('#c8553d', 165, 190, 1.45, 0)):
        way = [(-140, 660 + dy), (330, 700 + dy), (760, 470 + dy), (1180, 420 + dy), (1560, 560 + dy), (2080, 380 + dy)]
        pull(s, 'SoftLayeredGouache', width, colour, way[::-1] if flip else way, seconds, 0.16, swelling(.95, .1, width + dy, 260), settings={'wet_mix.pull': .5}, thin=.12, force=.98)
    return s


GROWTH = [(11, '#1b2340', 140, .55), (24, '#1b2340', 200, .55), (48, '#2f6f73', 285, .6), (92, '#d9a441', 400, .75), (220, '#d0674a', 585, .95), (560, '#1f3a5f', 950, 1.35)]


def growth():
    s = sheet('hot_press', '#f6eedd', 40, seed=8, loop_s=8.5)
    for k, (size, colour, y, seconds) in enumerate(GROWTH):
        way = [(-size * .6 - 60, y + 60), (420, y - 38), (960, y + 26), (1500, y + 62), (1980 + size * .6, y - 40)]
        pull(s, 'SoftLayeredGouache' if size > 30 else 'Fude', size, colour, way, seconds, .2, swelling(.95, .08, k, 300), settings={'wet_mix.pull': .15} if size > 30 else None, thin=.1, force=1.0)
    return s


def charcoal():
    s = sheet('cold_press', '#f3c9a8', 100, seed=6, loop_s=1.0)
    r = np.random.default_rng(2)
    for k in range(9):
        middle = 60 + 122 * k
        s.lay('DeepCharcoal', 40, linear('#1d1a1c'), trace(hairpins(-60, 1980, lambda x, m=middle, k=k: m + 26 * math.sin(x / 310 + k), (190, 300), (34, 78), 10 + k)[0], seconds=4.5, force=.8, thin=.1, smooth=False), 0.05)
    s.roll()
    return s


def flourish():
    s = sheet('hot_press', '#f8f1e2', 40, seed=4, loop_s=7.0)
    s.lay('SoftLayeredGouache', 330, linear('#d8432b'), trace([(1000 + 60 * math.cos(a), 500 + 60 * math.sin(a)) for a in np.linspace(0, 6.6, 12)], seconds=1.0, force=1), 0.1)
    s.roll()
    way = [(250, 330), (560, 300), (980, 250), (1420, 260), (1640, 380), (1500, 500), (1100, 500), (640, 520), (330, 640), (420, 790), (820, 800), (1220, 700), (1380, 480), (1180, 330), (930, 460), (980, 680), (1300, 780), (1720, 690)]
    s.lay('Fude', 104, linear('#17161a'), trace(way, seconds=3.9, thin=.8, force=1.0, follow=.7, land=.02, lift=.12), 0.1)
    return s


NAMES = set()


def shoot(name):
    s = globals()[name]()
    data = s.json()
    try:
        out = make.replay(data, TOOL)
    except Exception as e:
        return f'{name}: {getattr(e, "stderr", e)}'[-600:]
    files = make.frames(out)[1:] if s.rolls_s else make.frames(out)
    dest = OUT / name
    shutil.rmtree(dest, ignore_errors=True); dest.mkdir(parents=True)
    for k, f in enumerate(files): shutil.copy(f, dest / f'{k:04}.png')
    (dest / 'pen.json').write_text(json.dumps([[st['start_s'] - s.rolls_s, [[p[0], p[1], p[2], p[3]] for p in st['samples']], st['brush']['diameter_px']] for st in s.strokes if st['start_s'] >= s.rolls_s - .01]))
    return f'{name}: {len(files)} frames, painting ends {s.painting_ends() - s.rolls_s:.2f} s of {s.loop_s}'


if __name__ == '__main__':
    TOOL = make.programs()
    with ThreadPoolExecutor(4) as pool:
        for line in pool.map(shoot, sys.argv[1:]): print(line, flush=True)
