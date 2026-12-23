import sys; sys.path.insert(0,'.')
from tk import *; from geo import *; from preview import quick
import time
q=np.load('s2a.npz'); z1=q['z']; x0,y0,w,h=int(sys.argv[1]),int(sys.argv[2]),520,420
s=.5; nx,ny=int(w/s),int(h/s)
z=resample(z1,(x0+60),(y0+60),s,nx,ny); sea=resample(q['sd'],x0+60,y0+60,s,nx,ny)<0
hi=smooth(150,1100,z); n=fbm(nx,ny,x0,y0,s,1/9.,5,seed=5,gain=.6)*(3+16*hi)
z=(z+np.where(sea,0,n)).astype(F)
fixed=np.zeros_like(sea,np.uint8); fixed[sea]=1; soft=np.clip(.8+.7*fbm(nx,ny,x0,y0,s,1/20.,4,seed=9),.2,1.6).astype(F)
outs=[quick(z,12.5,sea,'../view/d0.jpg')]
for k,(n_,cap,ero,dep,rad,life) in enumerate([(.45,5,.35,.2,2,45),(1.1,7,.45,.15,2,60),(1.1,10,.5,.1,3,80)]):
    t=time.time(); zz=droplets(z,soft,fixed,n_*nx*ny,life=life,inertia=.12,cap=cap,ero=ero,dep=dep,evap=.015,radius=rad,zscale=12.5,seed=3+k); print(k,time.time()-t,np.abs(zz-z).mean(),np.abs(zz-z).max()); outs.append(quick(zz,12.5,sea,f'../view/d{k+1}.jpg'))
W2=Image.new('RGB',(nx*2+8,ny*2+8))
for k,o in enumerate(outs): W2.paste(o,((k%2)*(nx+8),(k//2)*(ny+8)))
W2.save('../view/dt.jpg',quality=90)
