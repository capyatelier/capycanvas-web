import json
import subprocess
import sys
import tempfile
from functools import cache
from pathlib import Path

import numpy as np
from PIL import Image

STORE_DROPS = Path(__file__).resolve().parents[3] / 'site/scripts/store/screens/painting/graphite.py'
DROPS = [(1010, 820, 360), (1790, 560, 215), (2060, 1060, 130), (1560, 1210, 92), (520, 420, 84), (2230, 420, 62)]
STAGES = {'outline': 0, 'lay_in': 1, 'build': 2, 'smudge': 3, 'darks': 4}


@cache
def store_drops():
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run([sys.executable, str(STORE_DROPS), 'tablet'], cwd=folder, check=True, stdout=subprocess.DEVNULL)
        scene = json.loads((Path(folder) / 'tablet.json').read_text())
    ends = [scene['snapshots_s'][i] for i in (0, 2, 8, 9)]
    marks = []
    for stroke in scene['strokes']:
        samples = np.array(stroke['samples'])
        middle = samples[:, 1:3].mean(axis=0)
        reach = [float(np.hypot(*(middle - (x, y)))) / r for x, y, r in DROPS]
        marks.append({'drop': int(np.argmin(reach)), 'stage': int(np.searchsorted(ends, stroke['start_s'])), 'reach': min(reach),
                      'at': middle, 'tool': stroke['brush']['preset'], 'size': stroke['brush']['diameter_px'], 'colour': stroke['color_linear'], 'samples': samples})
    return marks


def lay_marks(s, marks, zoom, onto, seconds=0.03, points=14, force=1.0, **settings):
    for mark in marks:
        a = mark['samples'][np.unique(np.linspace(0, len(mark['samples']) - 1, points).astype(int))].copy()
        a[:, 0] = np.linspace(0, seconds, len(a))
        a[:, 1:3] = (a[:, 1:3] - onto[0]) * zoom + onto[1]
        a[:, 3] *= force
        s.strokes.append({'start_s': round(s.t, 4), 'brush': {'preset': mark['tool'], 'diameter_px': mark['size'] * zoom, 'overrides': settings},
                          'color_linear': mark['colour'], 'samples': a.round(4).tolist()})
        s.t += seconds + 0.005


def drop_edge(angles, at, radius, turn=24.0, tip=0.95):
    t = np.deg2rad(np.asarray(angles, dtype=float))
    v = np.sin(t)
    v = v * (1 + 0.75 * tip * (v < 0))
    h = np.clip((0.5 - v) / 2.22, 0, 1)
    edge = radius * np.exp(1j * np.radians(turn)) * ((1 - tip * 0.93 * h * h * (3 - 2 * h)) * np.cos(t) + 1j * v)
    return complex(*at) + edge


def contour_sweeps(place, depths, seed, first=0, points=26, uneven=0.05):
    r = np.random.default_rng(seed)
    path = []
    for k, depth in enumerate(depths):
        start, end = r.uniform(0, uneven), 1 - r.uniform(0, uneven)
        u = np.linspace(start, end, points)
        lane = depth + r.uniform(-0.04, 0.04) * np.sin(np.pi * u + r.uniform(0, 1.5))
        path += [place(a, d) for a, d in zip(u if (k + first) % 2 == 0 else u[::-1], lane)]
    return np.array([[p.real, p.imag] for p in path])


def side_by_side(app, sheets, edges):
    import make
    tool = make.programs()
    shots = [make.frames(make.replay(sheet.json(), tool))[1:] for sheet in sheets]
    app.frames.mkdir(parents=True, exist_ok=True)
    for n, files in enumerate(zip(*shots)):
        page = Image.open(files[0]).convert('RGB')
        for file, left, right in zip(files[1:], edges, [*edges[1:], page.width]):
            page.paste(Image.open(file).convert('RGB').crop((left, 0, right, page.height)), (left, 0))
        page.save(app.frames / f'{n:05}.png', compress_level=1)
    app.shown = len(shots[0])
    app.log += [sheet.json() for sheet in sheets]
    ends_s = sheets[0].painting_ends() - sheets[0].rolls_s
    app.finish = lambda: ends_s
