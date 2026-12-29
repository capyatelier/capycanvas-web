import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from speak import speak
from stage import SCALE, Stage, curve

HERE, OUT, FILMING = Path(__file__).resolve().parent, Path(sys.argv[1]), sys.argv[2] == 'film'
APP, RUN = Path(os.environ['CAPY_APP']), Path(os.environ['TAKE_RUN'])
PACKS = 'Broken Color.brushset', 'Print Shop.sutg', 'Torn Sumi.abr'
SETS, BRUSHES = [(60, 189), (60, 217), (60, 245)], [(120, 328), (120, 385), (120, 441)]
SWATCHES = {'Honey': (31, 589), 'Rose': (69, 589), 'Sea foam': (108, 589), 'Brick': (146, 589), 'Cream': (184, 589)}
HANDLE, HELD = (225, 108), (55, 108)
CORNER, CARD, DROP, SHUT = (742, 322), (475, 204), (1096, 410), (892, 108)
SIDEBAR, BESIDE_FILES = (100, 430), (18, 152)
FILES_RIGHT, ASIDE, EMPTY_HEADER = 915, (900, 560), (900, 24)
LIST_LOW, LIST_HIGH, FIREFLY, CLOSE = (566, 590), (566, 372), (860, 360), (1028, 90)


def start(words, **more):
    log = open(RUN / f'{Path(words[0]).stem}.log', 'w')
    return subprocess.Popen(words, stdout=log, stderr=subprocess.STDOUT, env={**os.environ, **more})


def folder(words):
    brushes = Path(os.environ['HOME']) / words.called('My favorite brushes')
    brushes.mkdir()
    for pack in PACKS:
        shutil.copy(HERE / 'packs' / pack, brushes)
    return brushes


def app(storage):
    shaders = OUT / 'shaders'
    if shaders.exists():
        shutil.copytree(shaders, storage / 'cache/shaders')
    start([sys.executable, APP / 'apps/layer-linux-gpu/bench/tablet-proxy.py'])
    while not (Path(os.environ['XDG_RUNTIME_DIR']) / 'layer-bench-tablet').exists():
        time.sleep(.05)
    start([APP / 'target/release/layer-linux-gpu', '--window-size=1280x720'], WAYLAND_DISPLAY='layer-bench-tablet', CAPY_STORAGE_DIR=str(storage))


def bring_in(stage, storage, far):
    stage.wait(.45)
    stage.come(CORNER, .3)
    stage.button(True)
    stage.see(CORNER, True)
    stage.wait(.06)
    stage.along(curve(CORNER, far, .05), .8, stage.move, True)
    stage.button(False)
    stage.mark('selected')
    stage.rest(far, False, .3)
    stage.along(curve(far, CARD, -.06), .42, stage.move, False)
    stage.rest(CARD, False, .06)
    stage.button(True)
    stage.rest(CARD, True, .16)
    stage.mark('dragging')
    stage.along(curve(CARD, DROP, -.10), 1.25, stage.move, True)
    stage.rest(DROP, True, .55)
    stage.button(False)
    stage.mark('dropped')
    stage.rest(DROP, False, .05)
    stage.move(*CORNER)
    stage.rest(DROP, False, .07)
    stage.along(curve(DROP, SHUT, .08), .36, lambda x, y: x < FILES_RIGHT and stage.move(x, y), False)
    stage.button(True)
    stage.rest(SHUT, True, .09)
    stage.button(False)
    stage.move(*ASIDE)
    stage.rest(SHUT, False, .07)
    stage.gone()
    stage.mark('folder closed')
    if not any((storage / 'data/papers/brush-assets').glob('*.png')):
        print('failed: the drop brought in no brushes', flush=True)
        os._exit(1)


def look_through(stage):
    stage.wait(1.2)
    stage.swipe(LIST_LOW, LIST_HIGH, .36)
    stage.wait(1.1)
    stage.tap(FIREFLY, .35)
    stage.tap(CLOSE, .35)


def paint(stage, strokes):
    stage.mark('painting')
    shown, brush, color = 0, 2, None
    for wanted, name, samples in strokes:
        if wanted // 3 != shown:
            shown, brush = wanted // 3, wanted // 3 * 3
            stage.tap(SETS[shown], .16, .17)
        if wanted != brush:
            brush = wanted
            stage.tap(BRUSHES[brush % 3], .12, .17)
        if name != color:
            color = name
            stage.tap(SWATCHES[color], .10, .17)
        stage.paint(samples)
        stage.mark('stroke')
        stage.wait(.05)


def main():
    strokes, storage = json.loads((OUT / 'strokes.json').read_text()), RUN / 'storage'
    shutil.copytree(HERE / 'workspace', storage)
    brushes, stage = folder(speak(storage, APP)), Stage()
    app(storage)
    stage.wait(4)
    stage.tap(EMPTY_HEADER)
    start(['nautilus', '--new-window', brushes])
    stage.wait(4)
    for x in HANDLE[0] - 3, HANDLE[0]:
        stage.move(x, HANDLE[1])
        stage.wait(.2)
    stage.watching = True
    stage.button(True)
    stage.wait(.3)
    stage.along(curve(HANDLE, HELD), 1, stage.move, True)
    stage.wait(.3)
    stage.button(False)
    stage.move(CORNER[0], CORNER[1] - 12)
    stage.wait(1.2)
    stage.watching, far = False, (stage.edge(*SIDEBAR) + BESIDE_FILES[0], BESIDE_FILES[1])
    stage.film, stage.frames, stage.dots, stage.marks = open(OUT / 'frames.rgb' if FILMING else os.devnull, 'wb', buffering=0), [], [], []
    stage.move(*CORNER)
    stage.wait(.15)
    begun = time.monotonic()
    bring_in(stage, storage, far)
    look_through(stage)
    paint(stage, strokes)
    stage.wait(2.4 if FILMING else 4)
    ended, film, stage.film = time.monotonic(), stage.film, None
    stage.wait(.2)
    film.close()
    shutil.rmtree(OUT / 'shaders', ignore_errors=True)
    shutil.copytree(storage / 'cache/shaders', OUT / 'shaders')
    marks = [(round(at - begun, 2), name) for at, name in stage.marks]
    (OUT / 'notes.json').write_text(json.dumps({'scale': SCALE, 'start': begun, 'end': ended, 'frames': stage.frames, 'dots': stage.dots, 'marks': marks}))
    print('recorded', round(ended - begun, 2), 's,', len(stage.frames), 'frames,', marks, flush=True)
    os._exit(0)


main()
