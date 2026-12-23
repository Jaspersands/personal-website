import numpy as np; from tk import *
def ramp(t,stops):
    t=np.asarray(t); xs=[s[0] for s in stops]; return np.stack([np.interp(t,xs,[s[1][k]/255 for s in stops]) for k in range(3)],-1).astype(F)
HYP=[(0,(176,201,150)),(150,(190,208,156)),(500,(214,216,170)),(1000,(226,212,172)),(1600,(214,204,186)),(2100,(226,222,214)),(2700,(250,250,250))]
def quick(z,dx,sea,fn,A=None,athr=900,ex=1.2,scale=None):
    s0=shade(z,dx,ex=ex); s1=shade(gauss(z,5),dx,ex=ex*1.3); s=.6*s0+.4*s1; fl=np.sin(np.radians(45))
    t=(s-fl); lit=np.clip(t/.29,0,1); dk=np.clip(-t/.71,0,1); hz=smooth(0,1500,z)
    c=ramp(z,HYP); sh=np.array([.36,.40,.55],F); c=c*(1-(dk*(.62+.38*hz))[...,None]*(1-sh)*1.05); c=c+(1-c)*(lit*(.35+.4*hz))[...,None]*np.array([1,.96,.80],F)
    c[sea]=[.60,.79,.88]
    if A is not None: c[(A>athr)&~sea]=[.27,.52,.72]
    im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8))
    if scale: im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    im.save(fn,quality=88); return im
