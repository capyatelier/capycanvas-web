import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from paris import *
TOWERS, DOME, QUAY = at(985, 628, 1.0), at(1768, 1092, .95), at(1086, 905, .85)
def warm(a, *places):
    home = a.where
    for p in places:
        mid = tuple(p[i] + (home[i] - p[i]) * .06 if i < 2 else math.sqrt(home[2] * p[2]) for i in range(3)); a.go(mid, .3); a.go(p, .3); a.run(True); a.settle(); a.go(mid, .3); a.go(home, .3); a.run(True); a.settle()
    a.dots.clear(); a.second.clear(); print('warm', flush=True)
def explore(a):
    warm(a, TOWERS, QUAY, DOME); a.wait(.3)
    a.go(at(990, 660, .235), .95); a.go(TOWERS, 1.0); a.wait(.45)
    a.go(at(1035, 770, .15), .75); a.go(QUAY, .8); a.wait(.35)
    a.go(at(1400, 960, .1), .75); a.go(at(1700, 1040, .3), .6); a.go(DOME, .7); a.wait(.35)
    a.go(at(1640, 1000, .2), .75); a.go(FULL, .85); a.film(True); a.size(10000); a.film(True)
    a.paint(*[WASHES['rose'][i] for i in (0, 2, 3)]); a.last = True; a.film()
def opening(a):
    a.wait(.25); a.film(True); a.size(10000); a.film(True); a.paint(*[WASHES['rose'][i] for i in (0, 2, 3)]); a.last = True; a.film()
def one(name):
    def work(a): a.act('set_brush_size', value=10000); a.run(True); a.wait(.03); a.film(True); a.paint(*[WASHES[name][i] for i in (0, 2, 3)]); a.last = True; a.film()
    return work
def land(a):
    warm(a, DOME); a.act('set_brush_size', value=10000); a.run(True); a.wait(.1); a.go(at(1700, 1040, .235), .9); a.go(DOME, 1.0); a.wait(1.0); a.film(True)
def powers(a):
    warm(a, SKIFF); a.go((SKIFF[0], SKIFF[1] + 300, .28), .3); a.go(SKIFF, .3); a.run(True); a.settle(); a.act('set_brush_size', value=60); a.run(True)
    a.wait(.35); a.film(True); a.paint(BOAT[0], BOAT[2], BOAT[3]); a.film()
    a.go(YARD, .6); a.film(True); a.size(400); a.film(True); a.paint(GARDEN[0], GARDEN[2], GARDEN[3]); a.film()
    a.go(ISLE, .85); a.film(True); a.size(2600); a.film(True); a.paint(ISLAND[0], ISLAND[2], ISLAND[3]); a.film()
    a.go(FULL, .8); a.film(True); a.size(10000); a.film(True); a.paint(*[WASHES['rose'][i] for i in (0, 2, 3)]); a.last = True; a.film()
def back(a):
    warm(a, SKIFF); a.act('set_brush_size', value=10000); a.run(True); a.wait(.2); a.go((SKIFF[0] + 60, SKIFF[1] + 500, .29), 1.0); a.go(SKIFF, 1.1); a.wait(1.2); a.film(True)
    a.go((SKIFF[0] + 380, SKIFF[1] + 420, .95), 1.4); a.wait(.6); a.film(True)
def river(a):
    a.wait(.05); a.film(True); a.size(1000); a.film(True); a.paint(RIVER[0], RIVER[2], RIVER[3]); a.last = True; a.film()
def fly(a):
    START, STOP = at(700, 520, .62), at(1215, 1120, .62)
    warm(a, START, STOP); a.act('set_brush_size', value=1000); a.run(True); a.wait(.2); a.go(at(740, 540, .19), .8); a.go(START, .8); a.wait(.15); a.film(True); a.where = a.seen_at(); print('dive ends', a.where, START, flush=True)
    x, y, w, h = a.find('Navigator overview', 'Canvas'); s = min(w / 35690, h / 28030); put = lambda p: [x + w / 2 + (p[0] * Q - 17845) * s, y + h / 2 + (p[1] * Q - 14015) * s]
    route = [(700, 520), (840, 560), (985, 625), (1040, 760), (1086, 905), (1215, 1120)]; far = [0]
    for p, q in zip(route, route[1:]): far.append(far[-1] + math.dist(p, q))
    a.touch([(0, put(route[0]))] + [(.2 + 4.2 * f / far[-1], put(p)) for f, p in zip(far[1:], route[1:])]); a.wait(.2); a.film(True); a.where = a.seen_at(); print('fly ends', a.where, STOP, flush=True)
    a.go((a.where[0], a.where[1], 1.15), .8); a.wait(.7); a.go((a.where[0], a.where[1] - 2500, .24), .8); a.go(FULL, .8); a.wait(.7); a.film(True)
BASTILLE = at(572, 412, .9)
def seine(name): return [SEINE[name][i] for i in (0, 2, 3)]
def tour(a):
    warm(a, BASTILLE, QUAY, DOME); a.go(at(990, 660, .235), .3); a.go(TOWERS, .3); a.run(True); a.settle(); a.wait(.5); a.film(True)
    a.go(at(745, 490, .15), .75); a.go(BASTILLE, .8); a.wait(.4)
    a.go(at(760, 560, .1), .75); a.go(at(1040, 850, .25), .6, anchor=at(1000, 800, 1)); a.go(QUAY, .7); a.wait(.35)
    a.go(at(1400, 960, .1), .75); a.go(at(1700, 1040, .3), .6); a.go(DOME, .7); a.wait(.35)
    a.go(at(1640, 1000, .2), .75); a.go(FULL, .85); a.film(True); print('out', a.seen_at(), FULL, flush=True); a.size(10000); a.film(True)
    a.paint(*seine('rose')); a.last = True; a.film()
def second(name):
    def work(a): a.act('set_brush_size', value=10000); a.run(True); a.wait(.03); a.film(True); a.paint(*seine(name)); a.last = True; a.film()
    return work
def home(a):
    warm(a, TOWERS); a.act('set_brush_size', value=10000); a.run(True); a.wait(.1); a.go(at(990, 660, .235), .95); a.go(TOWERS, 1.0); a.wait(1.2); a.film(True); print('home', a.seen_at(), TOWERS, flush=True)
TAKES = {'n1': ('city', tour, 90), 'n2': ('seine-rose', second('green'), 30), 'n3': ('seine-two', second('ochre'), 30), 'n4': ('seine-three', home, 60),
         '1a': ('city', explore, 75), '3a': ('city', opening, 30), 'green': ('city-rose', one('green'), 30), 'ochre': ('city-two', one('ochre'), 30), '1e': ('city-three', land, 60),
         '2a': ('city', powers, 75), '2b': ('city-near-rose', one('green'), 30), '2c': ('city-near-two', back, 60), 'river': ('city-three', river, 30), '3d': ('city-river', fly, 80)}
if __name__ == '__main__':
    import os; os.environ.pop('CAPY_GPU_ALLOW_DISPLAY', None); os.sched_setaffinity(0, range(24, 32)); name = sys.argv[1]; picture, work, limit = TAKES[name]; take(name, f'art/{picture}.jpg', work, limit * 4)
