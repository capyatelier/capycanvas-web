import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from paris import *
a = City('art/paris-quarter.jpg', scale=float(sys.argv[1]), shrink=4); out = ROOT / f'ui/l{sys.argv[1]}'; shutil.rmtree(out, ignore_errors=True); a.frames = out
a.wait(.1); a.film(True); a.size(10000); a.go(at(985, 628, .24), .8); a.film(True); a.dot_all(out)
print(a.window, a.crop, [n['rect'] for n in a.controls() if n['role'] == 'Group'], len(list(out.iterdir()))); a.close()
