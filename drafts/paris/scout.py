import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from paris import *
def work(a):
    a.wait(.2); a.film(True)
    a.go(at(985, 640, .24), 1.0); a.go(at(985, 625, 1.0), 1.0); a.wait(.3); a.film(True); a.settle(); print('towers', [round(v, 3) for v in a.where], [round(v, 3) for v in at(985, 625, 1.0)], flush=True)
    a.go(at(1010, 720, .3), .8); a.go(at(1070, 832, 1.0), .8); a.film(True)
    a.go(at(1000, 640, .22), .8); a.go(FULL, .9); a.film(True); a.size(10000); a.wait(.2); a.film()
take('scout', 'art/paris-map.jpg', work, 60)
