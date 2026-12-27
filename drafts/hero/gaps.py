import sys
from PIL import Image
import numpy as np
n=sys.argv[1]; L=open(f'clips/{n}/list.txt').read().split('\n'); t=0; o=[]
for a,b in zip(L[1::2],L[2::2]):
    if a.startswith('file') and b.startswith('duration'): o.append((t,a[6:-1],float(b.split()[1]))); t+=float(b.split()[1])
print('frames',len(o),'secs %.1f'%t,'gaps>120ms',[(round(s,2),round(d,2)) for s,f,d in o if d>.12])
if len(sys.argv)>2:
    x0,y0,x1,y1=map(int,sys.argv[2:6]); print([ (round(s,2),int(np.asarray(Image.open(f'clips/{n}/{f}').convert('L').crop((x0,y0,x1,y1))).mean())) for s,f,d in o][::3])
