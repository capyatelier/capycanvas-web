import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
a=np.asarray(Image.open('art/Watercolor.png').convert('RGBA')).astype(float)/255
b=np.asarray(Image.open('art4/Watercolor.png').convert('RGBA')).astype(float)/255
top=np.zeros_like(b); top[:1440]=a
y,x=np.mgrid[0:1920,0:2560]
m=1-np.clip((y-1240)/150,0,1); m=m*m*(3-2*m)
gap=gaussian_filter(np.clip((b[...,3]-top[...,3])*8,0,1)*(x<640)*(y>850),14)
m=(m*(1-np.clip(gap*1.3,0,1)))[...,None]
pa,pb=[np.dstack([v[...,:3]*v[...,3:],v[...,3:]]) for v in (top,b)]
o=pa*m+pb*(1-m); al=o[...,3:]; o[...,:3]=np.where(al>1e-4,o[...,:3]/np.maximum(al,1e-4),0)
Image.fromarray((np.clip(o,0,1)*255+.5).astype('uint8')).save('art4/Watercolor Paper.png')
