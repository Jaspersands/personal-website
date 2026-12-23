import sys,time; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *
from geo import *
import geo
OUT=__file__.rsplit('/',1)[0]
t0=time.time(); log=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
q=np.load(OUT+'/s1.npz'); S1=2.; MU=M_PER_U
rng=np.random.default_rng(7)
M=60; S=1.; NX=int((W+2*M)/S); NY=int((HH+2*M)/S); X0=Y0=-M
yy,xx=np.mgrid[0:NY,0:NX].astype(F); xx=xx*S+X0; yy=yy*S+Y0
# warp the coarse terrain so nothing keeps a straight 45 degree edge
wa=smooth(10,60,sample(q['sd'],((xx+PAD)/S1).ravel(),((yy+PAD)/S1).ravel()).reshape(NY,NX))
wx=(fbm(NX,NY,X0,Y0,S,1/70.,4,seed=71)*20+fbm(NX,NY,X0,Y0,S,1/24.,3,seed=73)*6)*wa; wy=(fbm(NX,NY,X0,Y0,S,1/70.,4,seed=72)*20+fbm(NX,NY,X0,Y0,S,1/24.,3,seed=74)*6)*wa
def coarse(a): return sample(np.ascontiguousarray(a,F),((xx+wx+PAD)/S1).ravel(),((yy+wy+PAD)/S1).ravel()).reshape(NY,NX)
def plain(a): return sample(np.ascontiguousarray(a,F),((xx+PAD)/S1).ravel(),((yy+PAD)/S1).ravel()).reshape(NY,NX)
z=coarse(q['z'])*.70; sd=plain(q['sd'])
plat=np.clip(coarse(q['plat']),0,1); flat=np.clip(plain(q['flat']),0,1); U=coarse(q['U'])
sd+=fbm(NX,NY,X0,Y0,S,1/16.,4,seed=81)*5*(1-.8*smooth(70,20,np.abs(xx-700)-150)*smooth(60,10,np.abs(yy-1225)))
# croissant island: a crescent with the lobes a croissant ought to have
c=CROISSANT; ax,ay=xx-c['c'][0],yy-c['c'][1]; r=np.hypot(ax,ay); an=(np.degrees(np.arctan2(ay,ax))-c['open']+540)%360-180   # 0 at the opening
s=np.abs(an)/180.; body=np.clip((s-.20)/.80,0,1); wloc=c['w']*np.sqrt(body)*(1+.13*np.cos(np.abs(an)/180*np.pi*9)); cd=np.abs(r-c['R'])-wloc
cro=smooth(2,-15,cd)*(s>.17)*(.72+.28*np.cos(np.abs(an)/180*np.pi*9+np.pi)*.5+.14)
sd=np.maximum(sd,-cd+fbm(NX,NY,X0,Y0,S,1/9.,3,seed=83)*2.2)
sea=sd<0
z=z*(1-plat*.30)+np.clip(sd,0,1e9)*.155                            # inland valley floors rise gently
z=np.where(cd<2,np.maximum(cro*c['h'],2),z).astype(F)
z=np.where(sea,0,np.maximum(z,1.5)).astype(F)
base=sea.copy(); base[0]=base[-1]=True; base[:,0]=base[:,-1]=True; base=base.astype(np.uint8)
hi=smooth(250,1100,z)
z+=np.where(sea,0,(fbm(NX,NY,X0,Y0,S,1/30.,6,seed=91,gain=.55)*(16+120*hi)*(1-.8*plat)*(1-flat)+fbm(NX,NY,X0,Y0,S,1/90.,4,seed=92)*34*(1-flat)*smooth(0,60,sd))*smooth(0,24,sd)); z=np.maximum(z,np.where(sea,0,1.)).astype(F)
log('coarse up',z.max())
# terraces: beds of hard rock in the plateau
def terrace(z,step,off,sharp):
    t=(z+off)/step; k=np.floor(t); fr=t-k; return (k+smooth(.5-sharp,.5+sharp,fr)*.86+fr*.14)*step-off
rock=fbm(NX,NY,X0,Y0,S,1/36.,5,seed=101)
K=(np.clip(1+.8*rock,.25,2)*.0060*(1-.62*plat)).astype(F); crit=np.clip(.92+.5*rock+.35*hi,.5,1.7).astype(F); D=(9+36*(1-hi)*(1-plat)).astype(F)
Uz=(U*.10*(1-plat)).astype(F)
z,A=spl2(z,Uz,K,D,crit,base,S*MU,50,.45,4.5e4,16,.9,seed=301); log('spl 25m a',z.max())
z,A=spl2(z,Uz*.5,K,D*.6,crit,base,S*MU,30,.45,2.0e4,12,.7,seed=401); log('spl 25m b',z.max())
# widen the bigger valley floors (ice did this): smooth, irregular, only where a real river runs
km2=A*(S*MU)**2/1e6; riv=(km2>7)&(z>25)&~sea
idx=nearest(riv); iy,ix=np.divmod(idx,NX); d=np.hypot(ix-(xx-X0)/S,iy-(yy-Y0)/S)*S
wv=np.clip(1.5*np.take(km2,idx)**.42,2,15)*(1+.75*fbm(NX,NY,X0,Y0,S,1/40.,3,seed=121)); wv=gauss(wv,6); zr=gauss(np.take(z,idx),4)
floor=gauss(zr+1+30*np.clip(d/wv-.5,0,30)**1.55*(wv/8),2.5); kq=38.
h_=np.clip(.5+.5*(floor-z)/kq,0,1); sm=floor*(1-h_)+z*h_-kq*h_*(1-h_)
z=np.where(sea|(plat>.5),z,z+(np.minimum(sm,z)-z)*smooth(40,120,z+sd*.4)).astype(F); log('valleys',z.max())
hp=plat*smooth(120,240,z); zt=terrace(z+fbm(NX,NY,X0,Y0,S,1/120.,3,seed=111)*30,118,20,.13); z=(z*(1-hp)+zt*hp).astype(F)
np.savez(OUT+'/s2a.npz',z=z,sd=sd,sea=sea,plat=plat,flat=flat,A=A,U=U)
from preview import quick
quick(z,S*MU,sea,OUT+'/../view/s2a.jpg',A,athr=9000)
log('done')
