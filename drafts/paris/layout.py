import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from paris import *
scale = float(sys.argv[1]); a = Hands(scale=scale, loop_s=60); a.open(ROOT / 'art/paris-quarter.jpg'); a.act('select_brush', id=1); a.fit(1920 / 8923); a.act('set_zoom', zoom=1920 / 8923)
tool, nav = (float(v) for v in sys.argv[2].split(',')), (float(v) for v in sys.argv[3].split(','))
tool, nav = list(tool), list(nav)
def box(label): r = a.find(label, 'Group'); p = a.seen(r[0], r[1]); return [round(p[0]), round(p[1]), round(r[2] * scale), round(r[3] * scale)]
a.show(('tool_settings', (40, 30), tool), ('navigator', (900, 30), nav)); print(scale, 'first', box('Tool'), box('Navigator'))
for panel, label, right in (('tool_settings', 'Tool', False), ('navigator', 'Navigator', True)):
    want = [1920 - 30 - box(label)[2] if right else 30, 30]; ask = list(want)
    for _ in range(4):
        a.act('move_panel', panel=panel, target={'kind': 'float', 'position': a.on(*ask)}, viewport=a.window); got = box(label)
        print(label, 'want', want, 'asked', [round(v) for v in ask], 'got', got, 'crop', a.crop)
        ask = [ask[i] + want[i] - got[i] for i in (0, 1)]
out = ROOT / f'ui/l{scale}'; shutil.rmtree(out, ignore_errors=True); a.frames = out; a.wait(.2); a.film(True); a.close()
