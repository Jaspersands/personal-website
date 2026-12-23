import sys,time; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np, tk
from tk import *
from geo import *
S=2.; NX=int((W+2*PAD)/S); NY=int((HH+2*PAD)/S); X0=Y0=-PAD
yy,xx=np.mgrid[0:NY,0:NX].astype(F); xx=xx*S+X0; yy=yy*S+Y0
def line_field(pts,step=6):
    """distance to a polyline and the interpolated third column"""
    P=np.array(pts,float); Q=spline(P,24); c=8; cx=np.arange(X0,W+PAD+c,c); cy=np.arange(Y0,HH+PAD+c,c)
    gx,gy=np.meshgrid(cx,cy); d=np.full(gx.shape,1e9); v=np.zeros(gx.shape)
    for k in range(len(Q)-1):
        a,b=Q[k],Q[k+1]; ab=b[:2]-a[:2]; L2=max((ab**2).sum(),1e-6); t=np.clip(((gx-a[0])*ab[0]+(gy-a[1])*ab[1])/L2,0,1)
        dd=np.hypot(gx-a[0]-t*ab[0],gy-a[1]-t*ab[1]); m=dd<d; d[m]=dd[m]
        if P.shape[1]>2: v[m]=(a[2]+(b[2]-a[2])*t)[m]
    return resample(d.astype(F),0,0,S/c,NX,NY),resample(v.astype(F),0,0,S/c,NX,NY)
t0=time.time()
wx=fbm(NX,NY,X0,Y0,S,1/210.,5,seed=11)*46; wy=fbm(NX,NY,X0,Y0,S,1/210.,5,seed=12)*46   # domain warp
def warp(a,k=1.): 
    ix=np.clip((xx+wx*k-X0)/S,0,NX-1); iy=np.clip((yy+wy*k-Y0)/S,0,NY-1); return sample(a,ix.ravel(),iy.ravel()).reshape(NY,NX)
# --- sea
coast=spline(COAST,6); poly=[tuple(q) for q in coast]+[(1800,1900),(-400,1900),(-400,905)]
sea=poly_mask(poly,NX,NY,X0,Y0,S)
cw=fbm(NX,NY,X0,Y0,S,1/46.,4,seed=5)   # crinkle the coast, but keep the beach smooth
sd=edt(sea)-edt(~sea); beach=smooth(70,20,np.abs(xx-700)-150)*smooth(60,10,np.abs(yy-1225)); harb=smooth(230,150,np.hypot(xx-950,yy-1110))
sd=sd*S+cw*(13+7*smooth(1050,1200,xx)-11*np.clip(beach+harb*.75,0,1))
sea=sd<0
# --- uplift
U=np.zeros((NY,NX),F)
for pts,w in RIDGES:
    d,v=line_field(pts); d=warp(d); q=v*np.exp(-(d/w)**2*.9)+v*.34*np.exp(-(d/(w*2.1))**2); U=np.maximum(U,q)+.18*np.minimum(U,q)
for x,y,a,r in HILLS:
    d=np.hypot(xx+wx*.5-x,yy+wy*.5-y); q=a*np.exp(-(d/r)**2); U=np.maximum(U,q)+.3*np.minimum(U,q)
hills=fbm(NX,NY,X0,Y0,S,1/170.,5,seed=21); U+=.035+.05*np.clip(hills+.15,0,1)*1.3
pl=poly_mask(PLATEAU,NX,NY,X0,Y0,S); pd_=(edt(~pl)-edt(pl))*S+fbm(NX,NY,X0,Y0,S,1/90.,5,seed=31)*60; plat=smooth(-10,26,pd_); U=U*(1-plat)+plat*(.30+.05*fbm(NX,NY,X0,Y0,S,1/260.,3,seed=32)+.10*smooth(1700,2400,xx))
for pts,w in VALLEYS:
    d,_=line_field(pts); d=warp(d,.45 if w>40 else .25); U*=1-.965*np.exp(-(d/w)**2)
fr=np.radians(FLATS['rot']); fx,fy=xx-FLATS['c'][0],yy-FLATS['c'][1]; ex=(fx*np.cos(fr)+fy*np.sin(fr))/FLATS['rx']; ey=(-fx*np.sin(fr)+fy*np.cos(fr))/FLATS['ry']; flat=smooth(1.25,.86,np.sqrt(ex*ex+ey*ey)+wx*.004); U*=1-.99*flat
U*=smooth(0,90,sd)*.85+.15; U[sea]=0
base=sea.copy(); base[0]=base[-1]=True; base[:,0]=base[:,-1]=True; base=base.astype(np.uint8)
print('uplift',time.time()-t0,U.max())
# --- erosion
MU=M_PER_U; dx=S*MU
rock=fbm(NX,NY,X0,Y0,S,1/60.,5,seed=41); K=(1.0+.55*rock+.30*fbm(NX,NY,X0,Y0,S,1/14.,3,seed=42)).astype(F); K*=1-.80*plat
z=(U*520+fbm(NX,NY,X0,Y0,S,1/40.,6,seed=51)*60+30).astype(F); z[base>0]=0
for pts,w in VALLEYS[:4]:
    d,_=line_field(pts); z-=60*np.exp(-(warp(d,.45)/w)**2)
z=np.maximum(z,2); z[base>0]=0
Up=(U*(1-plat)*1.02+plat*U*.42).astype(F); m=.45; KK=K*.0074
crit=(.78+.34*fbm(NX,NY,X0,Y0,S,1/50.,4,seed=61)+.25*np.clip(U,0,1)).astype(F); crit=np.clip(crit,.42,1.35)
D=(np.full((NY,NX),26.,F)*(1-.75*plat)+60*smooth(.25,.03,U)).astype(F)
for n,dt,j,Ac in [(50,90,1.3,2.5e5),(40,60,1.2,1.6e5),(30,30,1.0,9e4),(12,12,.7,6e4)]:
    z,A=spl2(z,Up,KK,D,crit,base,dx,dt,m,Ac,n,j,seed=n*7+3); print(n,dt,'max',z.max(),round(time.time()-t0,1))
np.savez(__file__.rsplit('/',1)[0]+'/s1.npz',z=z,A=A,sea=sea,sd=sd.astype(F),plat=plat,flat=flat,U=U,base=base)
pc=lambda x,y,r=6:z[int((y-Y0)/S)-r:int((y-Y0)/S)+r,int((x-X0)/S)-r:int((x-X0)/S)+r]
print('nilpotent',pc(900,330,40).max(),'pass min',pc(1400,1130,8).min(),'flats',pc(2010,610).mean(),'plateau',pc(2250,1100,30).max(),'eleven',pc(1318,1168,20).max(),'ne',pc(2180,120,40).max())
from preview import quick
quick(z,dx,sea,__file__.rsplit('/',2)[0]+'/view/s1.jpg',A,athr=1200)
