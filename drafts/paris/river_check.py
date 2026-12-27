import importlib.util, json, os, sys, shutil
os.environ.pop('CAPY_GPU_ALLOW_DISPLAY', None); os.sched_setaffinity(0, range(24, 32)); sys.dont_write_bytecode = True
KIT = '/mnt/localssd/site-speed/tools/tour-video'; sys.path.insert(0, KIT)
from pathlib import Path
from film import Film, shots, stamp_dots, FPS
from kits.navigate import Hand
from kits.vector import finger_edits
from pens import trace
spec = importlib.util.spec_from_file_location('paris', f'{KIT}/scenes/speed/1-paris.py'); P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
name, live, gap = sys.argv[1], sys.argv[2] == 'live', float(sys.argv[3]); fingers = 'fingers' in sys.argv
RIVER = [(832, 64), (838, 180), (852, 300), (864, 400), (806, 474), (826, 536), (860, 578), (888, 624), (912, 670), (936, 716), (972, 772), (1020, 818), (1060, 848), (1104, 884), (1186, 962), (1262, 1040), (1312, 1118), (1392, 1230)]
app = Film(os.environ.get('FILM_BIN', '/mnt/localssd/speed/bin/capy-film'), '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', live=live, **P.WINDOW)
app.frames = Path('/mnt/localssd/speed/takes') / name; shutil.rmtree(app.frames, ignore_errors=True)
layers = P.ready(app, P.PLAN)
if fingers: finger_edits(app)
hand = Hand(app); hand.go(P.CITY, .5); hand.settle()
app.act('set_brush_size', value=1000); app.color((.60, .80, .92)); before = hand.view
app.wait(.3)
app.pen(trace(hand.on_stage([(x * P.UNIT, y * P.UNIT) for x, y in RIVER]), seconds=1.6, pressure=lambda *_: 1.0), gap=gap, hover_s=.16)
lifted = app.t - gap
hand.go(P.at(990, 660, .235), .95); one = app.t
hand.go(P.NOTRE_DAME, 1.0); app.wait(.5); app.film()
print(json.dumps({'take': name, 'live': live, 'gap_s': gap, 'pen_up_s': round(lifted, 2), 'first_pinch_ends_s': round(one, 2), 'zoom_before': before[2], 'zoom_after': P.centred(app)[2], 'wanted': 1.0, 'checks': len(app.checks), 'fingers': fingers, 'can_undo': None}))
app.close(); files = shots(app.frames); stamp_dots(files, app.dots, app.seen)
