import json, random, sys
from pathlib import Path
import numpy as np
from math import pi, sin, radians, ceil
from cmath import rect

U=random.uniform
P,F,S,D,B='Pencil','PointyPencil','GrainPencil','Woodless','BlendingStump'
layouts={
'tablet':(2560,1600,100,[(1010,820,360,24),(1790,560,215,0),(2060,1060,130,0),(1560,1210,92,0),(520,420,84,0),(2230,420,62,0)]),
'phone':(1082,2164,70,[(500,1030,265,16),(800,520,130,0),(300,480,70,0),(820,1560,92,0),(330,1700,120,0)])}

def mark(path,tool,force,care=False,load=None):
    global clock,last,lean,alt,previous
    s=np.r_[0,np.cumsum(abs(np.diff(path)))]
    length=s[-1]/cm
    if length<.07:return
    gap=abs(path[0]-last)/cm
    clock+=U(.055,.14)+gap/U(22,38)
    if gap>3:clock+=U(.18,.52)
    if previous!=tool:clock+=1.65 if {previous,tool}=={S,D} else U(1.2,2.3)
    previous=tool
    start=clock
    peak=U(5,10) if care else U(6,10) if tool==B else U(14,25)
    n=ceil(240*(U(.093,.155)+1.84*length/peak))
    t=np.arange(n+1)/240
    v=t/t[-1]
    v=v+U(-.10,.10)*np.sin(pi*v)
    u=.11*v+.89*v**3*(10-15*v+6*v*v)
    if tool==B:
        u=.6*v+.4*u
        q=np.interp(u,np.linspace(0,1,len(path)),path)
        force=force*np.interp(u,np.linspace(0,1,len(path)),load)
    else:
        q=np.interp(u*s[-1],s,path)
    phase=U(0,6.28)
    q+=cm*(.0032*np.sin(54*t+phase)+.0028j*np.cos(68*t+phase)+rect(U(.003,.012),phase)*np.sin(12*t))
    target=230+10*(q.real/W-.5)-6*(q.imag/H-.5)+3*np.sin((clock+t)*.17)
    az=lean+(target-lean)*(1-np.exp(-t/.32))+1.6*np.sin(6*t+phase)*np.sin(pi*v)
    goal={S:47,D:45,P:49,F:59,B:48}[tool]+U(-3,3)
    a=goal+(alt-goal)*np.exp(-t/.19)+1.7*np.sin(8*t+phase)*np.sin(pi*v)
    fade=lambda x:np.sin(np.clip(x,0,1)*pi/2)**2
    if tool==S:force=.251+.50*force
    if tool==D:force*=.37
    f=force*U(.89,1.11)*(.94+.095*np.sin(12*t+phase)+U(-.17,.17)*(v-.5))
    f*=fade(t/U(.032,.065))*fade((t[-1]-t)/U(.048,.086))
    samples=np.column_stack((t.round(6),q.real.round(2),q.imag.round(2),np.clip(f,.002,.99).round(4),a.round(2),az.round(2))).tolist()
    strokes.append(dict(start_s=round(start,5),brush=dict(preset=tool,diameter_px={S:37,D:20,P:12,F:7,B:17}[tool]*k),color_linear=[.02416,.02416,.02732],samples=samples))
    clock+=float(t[-1])
    lean,alt,last=az[-1],a[-1],q[-1]

class Bead:
    def __init__(self,x,y,r,turn):
        self.o=complex(x,y)
        self.r=r
        self.rot=rect(1,radians(turn))
        self.tip=.95 if turn else 0
        self.bias=U(-5,5)

    def width(self,v):
        h=np.clip((.5-v)/2.22,0,1)
        return 1-self.tip*.93*h*h*(3-2*h)

    def edge(self,a):
        t=np.deg2rad(a)
        v=np.sin(t)
        v*=1+.75*self.tip*(v<0)
        return self.r*self.rot*(self.width(v)*np.cos(t)+1j*v)

    def rim(self,a,b,tool,p,depth=0,sketch=False):
        path=self.edge(np.linspace(a,b,400))*(1-depth)
        dist=np.r_[0,np.cumsum(abs(np.diff(path)))]
        start=0
        while start<dist[-1]-.08*cm:
            reach=U(3.7,6.7) if sketch else U(.48,1.76)
            stop=min(dist[-1],start+cm*reach)
            u=np.linspace(0,1,96)
            q=np.interp(start+u*(stop-start),dist,path)
            error=min(self.r*.075,9*k) if sketch else 2.6*k
            q+=error*q/abs(q)*(U(-.84,.84)+U(.48,1.23)*np.sin(pi*u+U(-2,2)))
            mark(self.o+q,tool,p*U(.78,1.08),True)
            if stop==dist[-1]:break
            start=stop+cm*(U(-.32,-.11) if sketch else U(-.09,.16))

    def sketch(self):
        off=U(-19,19)
        for a,b in [(152,283),(130,-14),(317,258)]:
            self.rim(a+off+U(-5,5),b+off+U(-5,5),F,U(.055,.105),sketch=True)
    def shadow(self,angle,fraction):
        edge=self.edge(np.linspace(-135,245,900))
        unit=np.exp(1j*np.deg2rad(angle))
        inner=np.interp(angle,np.rad2deg(np.angle(edge)),abs(edge),period=360)
        d=(.34+.42j)*unit.conjugate()
        outer=self.r*(d.real+np.sqrt(1.15**2-d.imag**2))
        return self.o+unit*(inner+fraction*np.maximum(0,outer-inner))

    def shade(self,near):
        n=max(2,round(self.r*.68/(k*14)))
        rows=np.linspace(.11,.51,n//2+1) if near else np.linspace(.13,.83,n)
        for a,b in [(-26,30),(30,78),(78,132)]:
            for f in rows:
                if f>.6 and random.random()<.18:continue
                angle=a+U(-6,4)
                while angle<b:
                    reach=U(.28,.74) if f>.56 else U(.62,1.48)
                    end=min(b+U(-3,8),angle+reach*cm/self.r*45)
                    if end<=angle+2:break
                    t=np.linspace(0,1,46)
                    tilt=U(-.08,.08)*(t-.5)+U(-.05,.05)*np.sin(t*pi)
                    if f>.56:
                        tilt+=U(-.25,.25)*(t-.5)+U(-.09,.09)
                    q=self.shadow(angle+t*(end-angle),f+tilt+U(-.035,.04))+k*7*np.exp(1j*np.deg2rad(angle+t*(end-angle)))
                    q+=rect(k*U(2,6),U(0,2*pi))*np.sin(pi*t+U(-2,2))
                    force=(.63 if near else .56-.44*f)*(.78 if a==30 and f<.34 else 1)
                    mark(q,S,force)
                    if end>=b-3:break
                    angle=end+(U(.035,.15) if f>.56 else -U(.06,.18))*cm/self.r*45

    def hatch(self,zone,angle,gap,tool,p):
        r=self.r
        axis=rect(1,radians(angle+self.bias+U(-5,5)))
        shadow=zone.startswith('cast')
        center=self.o+((.34+.42j)*r if shadow else 0)
        span=1.14 if shadow else 1+self.tip*.77
        step=gap*k/r
        across=np.arange(-span,span,1.8/r)
        offset=-span
        groups=[]
        while offset<span:
            group=[]
            stride=U(.8,1.18)
            for _ in range(random.randint(5,10)):
                stride=np.clip(stride+U(-.13,.13),.65,1.34)
                offset+=step*stride*(U(.44,1.56) if tool==P else U(.65,1.35))
                line=axis*(across+1j*offset)
                z=line+(center-self.o)/r
                local=z/self.rot
                v=local.imag
                radial=np.hypot(local.real/self.width(v),v/(1+.75*self.tip*(v<0)))
                light=-.6*z.real-.8*z.imag
                glint=(z+.38+.4j)*(.8-.6j)
                shine=np.minimum(np.hypot(glint.real,1.9*glint.imag)-.20,abs(z+.12+.62j)-.055)
                if shadow:
                    limit={'cast2':1.06,'cast3':.91,'cast4':.86}[zone]
                    keep=(radial>1+min(.1,10*k/r))&(abs(line)<limit+U(-.08,.06))
                    keep &= abs(z-.62-.78j)>U(.11,.22)
                else:
                    keep=(radial<1)&(shine>.014)
                    glow=z-.42-.53j
                    keep &= np.hypot(glow.real,glow.imag*1.12)>U(.26,.49)
                    if zone=="wash":keep &= (radial<1-U(.035,.11))|(light>-.35)
                    if zone=='half':keep &= light>U(-.43,.02)
                    if zone=='turn':keep &= (light>U(-.04,.31))&(radial>U(.25,.5))
                    if zone=='cap':keep &= (light>U(.21,.47))&(radial>U(.49,.7))
                    if zone=='core':keep &= (light>U(.38,.62))&(radial>U(.66,.86))
                for i,j in np.flatnonzero(np.diff(np.r_[False,keep,False])).reshape(-1,2):
                    x=i
                    while x<j-5:
                        reach=U(.42,1.37) if tool==P else U(.32,.81) if zone=='cast2' else U(.65,1.61)
                        y=min(j-1,x+int(cm*reach/1.8))
                        def aim(m):
                            highlight=not shadow and shine[m]*r<8*k
                            edge=abs(radial[m]-1)*r<(18 if shadow else 6)*k
                            slip=U(-.066,.006) if highlight or (edge and shadow) else U(-.09,.052) if edge else U(-.17,.115)
                            return slip*cm,highlight
                        left,h1=aim(x)
                        right,h2=aim(y)
                        start=self.o+r*z[x]-axis*left
                        finish=self.o+r*z[y]+axis*right
                        if ((finish-start)/axis).real>.11*cm:
                            group.append((start,finish,h1 or h2))
                        if y==j-1:break
                        x=y-int(cm*U(.085,min(.29,.46*reach))/1.8)
            if group:groups.append(group)
        if random.random()<.5:groups.reverse()
        for group in groups:
            while group:
                anchor=min(group,key=lambda pair:min(abs(pair[0]-last),abs(pair[1]-last)))
                batch=[q for q in group if abs(q[0]+q[1]-anchor[0]-anchor[1])<cm*1.54]
                group=[q for q in group if q not in batch]
                slope=U(-.072,.072)
                for start,finish,care in batch:
                    slope=np.clip(slope+U(-.048,.048),-.12,.12)
                    length=abs(finish-start)
                    t=np.linspace(0,1,45)
                    bend=U(.021,.066)*np.sin(pi*t)
                    bend+=(slope+U(-.054,.054))*(t-.5)
                    bend+=U(-.042,.036)*np.exp(-((t-U(.88,1.06))/.098)**2)
                    q=start+(finish-start)*t+1j*axis*length*bend*(.46 if care else 1)
                    if tool==P:
                        pivot=U(.28,.72)
                        twist=U(-.34,.32) if random.random()<.78 else U(-.73,.58)
                        base=q.copy()
                        turn=1j*axis*length*twist*(t-pivot)*(.28 if care else 1)
                        for weight in (1,.55,.22,0):
                            proposed=base+turn*weight
                            local=(proposed-self.o)/self.rot/r
                            v=local.imag
                            distance=r*(np.hypot(local.real/self.width(v),v/(1+.75*self.tip*(v<0)))-1)
                            if (distance.min()>5*k if shadow else distance.max()<2*k):
                                q=proposed
                                break
                        else:
                            q=base
                        middle=q[len(q)//2]-self.o
                        move=max(0,6*k-distance.min()) if shadow else -max(0,distance.max()-k)
                        q+=middle/abs(middle)*move
                    if abs(q[-1]-last)<abs(q[0]-last):q=q[::-1]
                    mark(q,tool,p,care)

    def blend(self):
        for start,end,depth in [(-12,116,.66),(5,108,.37),(155,205,-.16),(220,277,-.13)]:
            if self.r<110 and depth==.37:continue
            a=start+U(-5,5)
            outer=depth>.6
            while a<end-5:
                b=min(end,a+U(.81,1.55)*cm/self.r*48)
                width=min(.16*cm,.084*self.r)
                turns=random.randint(4,7)
                points=[complex(.16,U(-.3,.3))]
                for i in range(turns):
                    sweep=U(.27,.56) if i%2==0 else -U(.39,.69)
                    along=.28+.4*i/turns+sweep
                    across=U(-.38,.38) if outer else U(-1,1)
                    points.append(complex(along,across))
                pts=np.array([points[0],*points,points[-1]])
                chunks=[]
                for j in range(turns):
                    x,y,z,w=pts[j:j+4]
                    u=np.linspace(0,1,round(38+40*abs((z-y).real)),endpoint=False)
                    chunks.append(y+.5*u*((z-x)+u*((2*x-5*y+4*z-w)+u*(3*(y-z)+w-x))))
                motion=np.concatenate(chunks)
                angle=a+(b-a)*motion.real
                if depth>0:
                    base=self.shadow(angle,depth)
                    normal=np.exp(1j*np.deg2rad(angle))
                else:
                    base=self.o+self.edge(angle)*(1+depth)
                    normal=(base-self.o)/abs(base-self.o)
                q=base+normal*width*motion.imag
                load=.74-.24*motion.imag*(1 if depth>0 else -1)
                mark(q,B,U(.13,.195) if outer else U(.26,.41),load=load)
                if b==end:break
                a=b-U(.03,.13)*(b-a)

def draw(name):
    global W,H,cm,k,clock,last,lean,alt,previous,strokes
    W,H,cm,layout=layouts[name]
    random.seed(cm+13)
    k=1 if cm==100 else .8
    clock,last,lean,alt,previous,strokes=0,0j,230,58,None,[]
    beads=[Bead(*spec) for spec in layout]
    times=[]
    def pause():
        global clock
        clock+=U(.5,1.4)
        times.append(round(clock,3))
    for d in beads:
        d.sketch()
    pause()
    for d in beads:
        clock+=U(.2,.8)
        d.shade(False)
        d.hatch('cast2',-53,14,S,.39)
    pause()
    for d in beads:
        d.hatch('wash',-32,13,S,.19)
        d.hatch('half',-54,12,S,.32)
        d.hatch('turn',-23,11,S,.5)
        d.hatch('cast3',-27,10,S,.66)
        d.hatch('cap',-37,9,S,.76)
        d.rim(138,319-d.bias,S,.58,.033)
        d.rim(171,282,S,.72,.12)
    pause()
    for d in reversed(beads):d.blend()
    pause()
    for d in beads:
        d.shade(True)
        d.hatch('half',-22,14,S,.28)
        d.hatch('turn',-46,12,S,.48)
        d.hatch('core',-45,8,D,.92)
        d.hatch('cast3',-62,11,D,.61)
        d.hatch('cast4',26,10,P,.68)
        d.hatch('cap',21,10,P,.71)
        d.hatch('core',-69,8,P,.81)
        d.rim(153,288-d.bias,P,.86,.021)
        d.rim(187,265,P,.88,.078)
        d.rim(201,254,P,.85,.044)
    pause()
    scene=dict(canvas=dict(width_px=W,height_px=H,paper='hot_press',paper_color_srgb=[.968,.955,.925],paper_relief=60,paper_seed=7),frames_per_second=60,until_s=times[-1],snapshots_s=[round(times[-1]*i/16,3) for i in range(1,17)],strokes=strokes)
    scene["snapshots_s"][0]=times[0]
    scene["snapshots_s"][1:9]=[round(t,3) for t in np.linspace(times[0],times[2],9)[1:]]
    scene["snapshots_s"][9:]=[round(t,3) for t in np.linspace(times[3],times[4],7)]
    print(name,len(strokes),times,flush=True)
    Path(name+'.json').write_text(json.dumps(scene,separators=(',',':')))

for name in sys.argv[1:] or layouts:draw(name)
