import sys,glob
import numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
def score(f):
    im=Image.open(f).convert('L').filter(ImageFilter.GaussianBlur(2)); c=(793.6,360)
    a=np.asarray(im,float); y,x=np.mgrid[:720,:1280]; m=((x-c[0])**2+(y-c[1])**2<322**2)&((x-c[0])**2+(y-c[1])**2>60**2)&(y>50)
    out=[]
    for k in range(1,7):
        r=im.rotate(360/7*k,Image.BICUBIC,center=c); w=Image.new('L',im.size,255).rotate(360/7*k,center=c)
        n=m&(np.asarray(w)>250); X=c[0]+(x-c[0]); 
        t=np.deg2rad(360/7*k); yy=c[1]+(y-c[1])*np.cos(t)+(x-c[0])*np.sin(t); n&=(yy>50)&(yy<720)
        out.append((np.abs(a-np.asarray(r,float))[n]>70).mean()*100)
    return f[-9:-4],round(max(out),2)
if __name__=="__main__":
  for d in ['clips-before','clips']:
      fs=sorted(glob.glob(f'repro/{d}/1-kaleidoscope/*.jpg'))
      with ProcessPoolExecutor(12) as p: s=list(p.map(score,fs))
      print(d,len(s),'worst',sorted(s,key=lambda v:-v[1])[:10],'median',np.median([v[1] for v in s]))
