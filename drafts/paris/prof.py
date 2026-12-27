import sys, time, threading, subprocess, os, re, collections, json
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
import film as F
from pens import trace
where, size, limit = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, loop_s=60)
def child(p):
    for q in subprocess.run(['pgrep', '-P', str(p)], capture_output=True, text=True).stdout.split():
        if open(f'/proc/{q}/comm').read().startswith('capy-film'): return int(q)
        if (r := child(q)): return r
pid = app.app.pid if open(f'/proc/{app.app.pid}/comm').read().startswith('capy-film') else child(app.app.pid)
tid = next(int(t) for t in os.listdir(f'/proc/{pid}/task') if open(f'/proc/{pid}/task/{t}/comm').read().startswith('ctk-ste'))
app.open('/mnt/localssd/speed/art/paris-map.jpg'); app.act('select_brush', id=1); app.show(); app.fit(); w, h = app.state()['canvas']; app.act('set_zoom', zoom=1920 / w)
if where == 'new': app.layer('new', group=False, clipped=False)
app.color((.85, .45, .32)); app.wait(.2); app.run(True); app.act('set_brush_size', value=size)
app.pen(trace([(-100, 500), (500, 260), (1050, 420), (1250, 820), (1700, 560), (2000, 200)], seconds=2.4, force=1), gap=.3)
stacks, stop = [], threading.Event(); start = time.time(); ticks = lambda: sum(map(int, open(f'/proc/{pid}/task/{tid}/stat').read().rsplit(')', 1)[1].split()[11:13])) / os.sysconf('SC_CLK_TCK')
def sample():
    while not stop.is_set():
        r = subprocess.run(['eu-stack', '-1', '-n', '60', '-p', str(tid)], capture_output=True, text=True).stdout
        names = [re.sub(r'^#\d+\s+0x\w+\s*', '', l) for l in r.splitlines() if l.startswith('#')]
        stacks.append((round(time.time() - start, 2), names)); time.sleep(.05)
smi = subprocess.Popen(['nvidia-smi', '--query-gpu=utilization.gpu,utilization.memory,memory.used,power.draw', '--format=csv,noheader,nounits', '-lms', '200'], stdout=subprocess.PIPE, text=True)
t = threading.Thread(target=sample); t.start(); c0 = ticks()
done = {}
def play():
    try: app.run(); done['s'] = time.time() - start
    except Exception as e: done['error'] = str(e)[-120:]
p = threading.Thread(target=play, daemon=True); p.start(); p.join(limit)
used = ticks() - c0; took = time.time() - start; stop.set(); t.join(); smi.terminate(); gpu = [l.strip() for l in smi.stdout.read().splitlines()]
json.dump(dict(stacks=stacks, gpu=gpu, done=done, cpu=used, took=took), open(f'/mnt/localssd/speed/prof/{where}-{size}.json', 'w'))
print(where, size, 'result', done, 'main thread busy', round(used, 1), 'of', round(took, 1), 's', len(stacks), 'samples; gpu util%,mem%,MB,W', gpu[::max(1, len(gpu) // 14)])
app.app.kill(); subprocess.run(['kill', str(pid)])
