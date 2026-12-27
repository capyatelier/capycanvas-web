import re,sys
from PIL import Image
import numpy as np
from concurrent.futures import ThreadPoolExecutor as P
for c in ['flower','jelly','mess','capy','curves','rocket','water','hare']:
    L=open(f'clips/h-{c}/list.txt').read(); fs=re.findall(r"file '(.*?)'\nduration ([\d.]+)",L)
    t=0; T=[]
    for f,d in fs: T.append((f,t)); t+=float(d)
    S=T[::4]
    def m(x):
        a=np.asarray(Image.open(f'clips/h-{c}/{x[0]}').convert('L').crop((1780,1300,1915,1436))).astype(int); return a
    with P(8) as p: A=list(p.map(m,S))
    med=np.median(np.stack(A[::3]),0); v=[(np.abs(a-med)>25).sum() for a in A]
    bad=[round(x[1],2) for x,n in zip(S,v) if n>30]
    print(c,'n',len(bad),bad[:3],bad[-3:])
