import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
import json, os
import takes as K
from paris import *
if len(sys.argv) > 2:
    import fingers; fingers.BIN = sys.argv[2]
def told(a, when):
    s = a.state(); flat = lambda d, p='': [(p + k, v) for k, v in d.items() if any(w in k.lower() for w in ('undo', 'notice', 'error', 'revision', 'busy'))] + [x for k, v in d.items() if isinstance(v, dict) for x in flat(v, p + k + '.')]
    labels = [n['label'] for n in a.controls() if any(w in (n['label'] or '').lower() for w in ('memory', 'undo', 'could', "couldn't", 'failed'))]
    print(json.dumps({'when': when, 'state': dict(flat(s)), 'labels': labels[:12], 'view': a.seen_at()}, default=str)[:1500], flush=True)
def work(a):
    START, STOP = at(700, 520, .62), at(1215, 1120, .62)
    K.warm(a, START, STOP); a.wait(.05); a.film(True); a.size(1000); a.film(True)
    a.paint(RIVER[0], RIVER[2], RIVER[3]); a.film()
    a.go(at(740, 540, .19), .8); a.film(); told(a, 'after the first pinch'); a.go(START, .8); a.wait(.15); a.film(True); a.settle(); told(a, 'after the second pinch'); a.last = True; a.film()
os.environ.pop('CAPY_GPU_ALLOW_DISPLAY', None); os.sched_setaffinity(0, range(24, 32)); K.take(sys.argv[1], 'art/city-three.jpg', work, 170)
