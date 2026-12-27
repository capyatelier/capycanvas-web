import sys, json, subprocess, tempfile
from pathlib import Path
import numpy as np
sys.path.insert(0,'/home/USER/code/capycanvas-web/site/scripts/store/screens/painting')
import watercolor as w
from lift import lift_from_paper
OUT=Path('/mnt/localssd/hero-redo/wc4')
tags=[]
class Tagged(w.Sheet):
    def __init__(self,*a,**k): super().__init__(*a,**k); self.tag=None; self.n=0
    def put(self,*a,**k): super().put(*a,**k); tags.append(self.tag)
    def _run(self,name,label,f,a,k):
        self.n+=1; self.tag=f'{self.n:02d} {name} {label}'; f(*a,**k); self.tag=None
    def path(self,*a,**k): self._run('path',f'{a[0]} {a[2]}',super().path,a,k)
    def dab(self,*a,**k): self._run('dab',f'{a[3]},{a[4]}',super().dab,a,k)
    def splat(self,*a,**k): self._run('splat',a[0],super().splat,a,k)
    def motif(self,*a,**k): self._run('motif',f'{a[0]} {a[2]}',super().motif,a,k)
w.Sheet=Tagged
scene=w.tablet(1920)
order=list(dict.fromkeys(tags))
(OUT/'full.json').write_text(json.dumps(scene)); (OUT/'tags.json').write_text(json.dumps(tags))
print('\n'.join(f'{t}: {tags.count(t)}' for t in order))
if len(sys.argv)>1:
    drop=set(sys.argv[2].split(',')) if len(sys.argv)>2 else set()
    keep=dict(scene); keep['strokes']=[s for s,t in zip(scene['strokes'],tags) if t[:2] not in drop]
    with tempfile.TemporaryDirectory(dir=OUT) as d:
        (Path(d)/'scene.json').write_text(json.dumps(keep))
        subprocess.run(['/mnt/localssd/store-native/app-notices-target/release/gpu-bench','--replay',Path(d)/'scene.json',d],check=True,stdout=subprocess.DEVNULL)
        p=max(Path(d).glob('*_t*.png')); import shutil; shutil.copy(p,OUT/f'{sys.argv[1]}-paper.png')
        lift_from_paper(p,(np.s_[:12,:40],)).save(OUT/f'{sys.argv[1]}.png')
