import json, subprocess, tempfile, shutil, copy, sys
from pathlib import Path
import numpy as np
sys.path.insert(0,'/home/USER/code/capycanvas-web/site/scripts/store/screens/painting')
from lift import lift_from_paper
s=json.load(open('wc/full.json')); tags=json.load(open('wc/tags.json')); drop=set('06,08,12,13,15,20,22,23,24'.split(','))
s['canvas']['height_px']=1920
keep=[k for k,t in zip(s['strokes'],tags) if t[:2] not in drop]
new=[]; t=0
def wash(src,dx,dy,squash,amount):
    global t
    k=copy.deepcopy(src); y=[p[2] for p in k['samples']]; m=sum(y)/len(y)
    for p in k['samples']: p[1]+=dx; p[2]=(p[2]-m)*squash+m+dy
    k['start_s']=t; k['brush']['overrides']['wet_mix.amount_of_paint']=amount; new.append(k); t+=k['samples'][-1][0]+.5
wash(keep[1],-40,440,.35,.055); wash(keep[2],-420,790,.12,.06); wash(keep[0],600,1290,-.3,.05)
t+=6
for k in keep: k['start_s']+=t
keep=new+keep; t=max(k['start_s']+k['samples'][-1][0] for k in keep)
s['strokes']=keep; s['until_s']=t+8
with tempfile.TemporaryDirectory(dir='wc4') as d:
    (Path(d)/'scene.json').write_text(json.dumps(s))
    subprocess.run(['/mnt/localssd/store-native/app-notices-target/release/gpu-bench','--replay',Path(d)/'scene.json',d],check=True,stdout=subprocess.DEVNULL)
    p=max(Path(d).glob('*_t*.png')); shutil.copy(p,'wc4/base-paper.png'); lift_from_paper(p,(np.s_[:12,:40],)).save('art4/Watercolor.png')
