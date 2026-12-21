import json
import random
import sys
from pathlib import Path
from math import ceil, pi
import numpy as np

U=random.uniform
gold,blue,teal='F1951C','302F7A','00878D'
paper='F9F5EB'

def rgb(h):
    return [channel/255 for channel in bytes.fromhex(h)]

def linear(h):
    return [round(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4,7) for x in rgb(h)]

def curve(knots):
    p=np.array([complex(*pair) for pair in knots])
    p=np.r_[2*p[0]-p[1],p,2*p[-1]-p[-2]]
    u=np.arange(200)/200
    path=[]
    for a,b,c,d in zip(p,p[1:],p[2:],p[3:]):
        path.extend(b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a))))
    path=np.array(path+[p[-2]])
    return np.r_[0,np.cumsum(abs(np.diff(path)))],path

class Hand:
    def __init__(self,w,h,cm):
        self.w,self.h,self.cm=w,h,cm
        self.last=None
        self.time=.6
        self.az,self.alt=229,47
        self.strokes=[]

    def dab(self,path,force):
        path=path+max(0,7-path.real.min())-max(0,path.real.max()-self.w+7)
        s=np.r_[0,np.cumsum(abs(np.diff(path)))]
        length=s[-1]/self.cm
        if self.last is not None:
            gap=abs(path[0]-self.last)/self.cm
            self.time+=U(.09,.21)+gap/U(21,34)+(U(.18,.43) if gap>2.6 else 0)
        n=ceil(240*(U(.105,.175)+1.86*length/U(10,19)))
        t=np.arange(n+1)/240
        v=t/t[-1]
        v+=U(-.09,.09)*np.sin(pi*v)
        u=.1*v+.9*v**3*(10-15*v+6*v*v)
        q=np.interp(u*s[-1],s,path)
        phase=U(0,2*pi)
        q+=self.cm*(.0034*np.sin(54*t+phase)+.003j*np.cos(68*t+phase)+.009*np.exp(1j*(12*t+phase)))
        target=230+11*(q.real/self.w-.5)-5*(q.imag/self.h-.5)+3*np.sin((self.time+t)*.31)
        az=self.az+(target-self.az)*(1-np.exp(-t/.35))+1.9*np.sin(8*t+phase)*np.sin(pi*v)
        goal=U(37,45)+6*(1-force)
        alt=goal+(self.alt-goal)*np.exp(-t/.17)+2*np.sin(9*t+phase)*np.sin(pi*v)
        ramp=lambda x:np.sin(np.clip(x,0,1)*pi/2)**2
        f=force*(1.02-U(.48,.85)*u**1.8+.068*np.sin(13*t+phase))*ramp(t/U(.038,.077))*ramp((t[-1]-t)/U(.062,.115))
        samples=np.column_stack((t.round(6),q.real.round(2),q.imag.round(2),np.clip(f,.002,.99).round(4),alt.round(2),az.round(2))).tolist()
        self.strokes.append(dict(start_s=round(self.time,5),brush=dict(preset='BristleDab',diameter_px=self.size),color_linear=linear(self.color),samples=samples))
        self.last,self.alt,self.az=q[-1],alt[-1],az[-1]
        self.time+=t[-1]

    def load(self,color,size):
        if self.strokes:
            if color!=self.color:self.time+=U(2.9,4.5)
            elif size!=self.size:self.time+=U(1.1,2.1)
            else:self.time+=U(.2,.7)
        self.color,self.size=color,size

    def band(self,color,knots,widths,light):
        d,p=curve(knots)
        u=np.linspace(0,1,80)
        def stroke(x,end,a,b,force):
            pos=x+(end-x)*u
            q=np.interp(pos,d,p)
            normal=1j*np.gradient(q)
            normal/=abs(normal)
            r=np.interp(pos,d[::200],widths)
            offset=(a+(b-a)*u)*r+self.cm*U(-.18,.18)*np.sin(pi*u)
            self.dab(q+normal*offset,force)
        def run(start,stop,side,weight,reach,advance):
            x=start
            while stop-x>.28*self.cm:
                end=min(stop,x+self.cm*U(*reach))
                if stop-end<.42*self.cm:end=stop
                a=side+U(-.16,.16)
                b=a+U(-.39,.39)
                stroke(x,end,a,b,weight*U(.86,1.05))
                if end>=stop:break
                x+=U(*advance)*(end-x)
        wide,mid,fine=self.sizes
        self.load(color,mid)
        run(0,d[-1],0,.88,(1.9,3.45),(.58,.86))
        self.load(color,wide)
        for i,r in enumerate(widths):
            if r<.58*self.cm:continue
            center=d[i*200]
            for j in range(2 if r<1.22*self.cm else 4):
                x=max(0,center-self.cm*U(.45,2.12))
                end=min(d[-1],x+self.cm*U(1.5,3.55))
                if end-x<.52*self.cm:continue
                a=U(-.39,.39)
                stroke(x,end,a,a+U(-.45,.45),min(.97,r/(1.39*self.cm))*U(.9,1.1))
        self.load(color,mid)
        for sign in [-1,1]:
            for i,r in enumerate(widths[:-1]):
                if max(r,widths[i+1])<self.cm*.71:continue
                start=d[i*200]+U(-.39,.27)*self.cm
                stop=d[(i+1)*200]-U(-.26,.46)*self.cm
                run(max(0,start),min(d[-1],stop),sign*U(.34,.78),U(.62,.97),(1.55,3.58),(.47,.86))
        if color==gold:
            run(.06*d[-1],.5*d[-1],-.05,.96,(1.62,3.4),(.45,.71))
        self.load(light,mid)
        for i,r in enumerate(widths):
            if r<1.04*self.cm:continue
            x=max(0,d[i*200]-self.cm*U(.38,1.38))
            end=min(x+U(1.4,2.92)*self.cm,d[-1])
            if end-x>.6*self.cm:stroke(x,end,-.44,U(-.32,.12),U(.58,.84))
        self.load(light,fine)
        for i,r in enumerate(widths[:-1]):
            if U(0,1)<.19:continue
            x=d[i*200]+U(.06,.34)*(d[(i+1)*200]-d[i*200])
            edge=U(-.91,-.34)
            for j in range(random.randint(1,3)):
                end=min(d[-1],x+U(.96,3.35)*self.cm)
                if end-x>.54*self.cm:stroke(x,end,edge,edge+U(-.31,.13),U(.48,.94))
                x+=U(.09,.85)*self.cm
                edge+=U(.14,.34)

    def accent(self,knots):
        d,p=curve(knots)
        self.load(gold,self.sizes[-1])
        for lo,hi in [(0,1),(.07,.34),(.48,.71),(.75,.94)]:
            x=lo*d[-1]
            while x<hi*d[-1]-.33*self.cm:
                end=min(hi*d[-1],x+U(1.26,3.15)*self.cm)
                t=np.linspace(0,1,64)
                q=np.interp(x+t*(end-x),d,p)
                q+=1j*self.cm*((.22 if lo else 0)+U(-.12,.12)+U(-.14,.14)*np.sin(pi*t))
                self.dab(q,U(.53,.93))
                x=end+self.cm*U(-.47,.02)

    def save(self,name):
        stops=np.r_[[s['start_s']+s['samples'][-1][0] for s in self.strokes]]
        frames=stops[np.round(np.linspace(len(stops)/16,len(stops),16)).astype(int)-1]+.05
        sheet=dict(width_px=self.w,height_px=self.h,paper='canvas',paper_color_srgb=rgb(paper),paper_relief=85)
        scene=dict(canvas=sheet,frames_per_second=60,until_s=round(self.time+1,3),snapshots_s=frames.round(3).tolist(),strokes=self.strokes)
        Path(name+'.json').write_text(json.dumps(scene,separators=(',',':')))
        print(name,len(stops),scene['until_s'])

def tablet():
    random.seed(815)
    h=Hand(2560,1600,100)
    h.sizes=310,128,56
    h.accent([(7,319),(345,196),(686,268),(1272,370),(1830,192),(2260,237),(2552,195)])
    h.band(blue,[(8,825),(285,606),(481,466),(732,460),(1140,614),(1490,835),(1870,976),(2185,697),(2400,591),(2551,577)],[42,101,136,78,47,92,126,143,115,54],'6262AE')
    h.band(teal,[(257,1110),(402,959),(577,721),(759,395),(1039,178),(1380,155),(1745,275),(2044,319),(2292,366),(2549,287)],[46,113,95,76,44,25,83,147,104,42],'26BCB4')
    h.band(gold,[(112,485),(289,658),(490,843),(722,979),(1080,993),(1431,764),(1760,562),(1964,596),(2237,839),(2550,976)],[46,91,97,146,90,44,78,105,133,39],'FFC257')
    h.save('tablet')

def phone():
    random.seed(553)
    h=Hand(1082,2345,70)
    h.sizes=246,108,42
    h.accent([(8,525),(297,405),(667,444),(1070,348)])
    h.band(blue,[(9,871),(192,757),(360,669),(574,682),(765,716),(928,658),(1071,579)],[39,74,104,54,91,66,22],'6262AE')
    h.band(teal,[(136,1098),(271,995),(422,876),(628,664),(822,474),(1071,301)],[26,75,92,66,105,23],'26BCB4')
    h.band(gold,[(64,696),(186,770),(354,861),(588,948),(796,970),(945,917),(1071,836)],[30,78,54,112,92,48,23],'FFC257')
    h.save('phone')

if __name__=='__main__':
    for name in sys.argv[1:] or ['tablet','phone']:
        dict(tablet=tablet,phone=phone)[name]()
