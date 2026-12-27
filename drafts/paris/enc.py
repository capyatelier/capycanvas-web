import sys; sys.path.insert(0,'/mnt/localssd/site-speed/tools/tour-video'); sys.dont_write_bytecode=True
import make, glob, os
f=sorted(glob.glob('/mnt/localssd/tour-video/live-warm/frames/*.png')); make.cut(f,23.0,'/mnt/localssd/speed/shots/810.webm',(1440,810)); print(os.path.getsize('/mnt/localssd/speed/shots/810.webm')/1e6,'MB')
