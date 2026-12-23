"""glaciers: route snow down the drainage; ice lives wherever the running total stays positive"""
import sys,time; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *; from geo import *
OUT=__file__.rsplit('/',1)[0]; t0=time.time(); q=np.load(OUT+'/s2b.npz'); z=q['z']; NY,NX=z.shape; S=.5; M=20; X0=Y0=-M
k=2; b=np.ascontiguousarray(gauss(z,1.3)[::k,::k]); ny,nx=b.shape; dx=S*k*M_PER_U
yy,xx=np.mgrid[0:ny,0:nx].astype(F); wx=xx*S*k+X0; wy=yy*S*k+Y0
bs=gauss(b,5); base=(b<=0).astype(np.uint8); base[0]=base[-1]=1; base[:,0]=base[:,-1]=1
zf=flood(gauss(b,1.5),base); rcv,ord_,A=drainage(zf,base)
gx,gy=grad(gauss(b,9),dx); shade_=np.clip(-gy*.7-gx*.55,-.6,.6)
ela=1610-250*shade_-170*fbm(nx,ny,0,0,1,1/90.,3,seed=7)
sl=np.hypot(*grad(gauss(b,2),dx))
acc=np.clip((bs-ela)/340,-1.5,1.); acc=np.where(acc>0,acc*np.clip(1.6-sl*.8,.1,1),acc*1.5); acc=np.where((wx>1650)&(acc>0),acc*1.25,acc)
Q=iceflux(np.ascontiguousarray(acc.astype(F)),rcv,ord_,dx*dx/1e6,8.5)*(dx*dx)/1e6      # km2-equivalents of snow
# carve troughs where ice runs, then fill them
up_=smooth(-160,120,bs-ela); Qp=np.maximum(Q,1e-6); th=(Q>.10)|((Q>.035)&(up_>.6)); idx=nearest(th); iy,ix=np.divmod(idx,nx); d=np.hypot(ix-xx,iy-yy)*S*k
wv=np.clip((3.2+5.6*up_)*(1+.0*Q)+4.6*Qp**.42,3,15); wn=gauss(np.take(wv,idx),4)*(1+.35*fbm(nx,ny,0,0,1,1/26.,3,seed=17)); zr=gauss(np.take(gauss(b,1.),idx),3.5)
fl=zr+58*(d/wn)**3.6; k_=np.clip(.5+.5*(fl-b)/44.,0,1); sm=fl*(1-k_)+b*k_-44.*k_*(1-k_); m=smooth(3.2,2.0,d/wn); b2=b+(np.minimum(gauss(np.minimum(sm,b),.8),b)-b)*m
T=(52+34*up_)*np.clip(Qp*3,0,1)**.35; Tn=gauss(np.take(np.where(th,T,0),idx),3.)
surf=zr+Tn+(9*(1-(d/wn)**2)*(1-gauss(up_,6)))+gauss(up_,6)*16*(d/wn)**2; h=np.where(d<wn*2.1,np.clip(surf-b2,0,None),0); h=gauss(h.astype(F),1.0)
m=gauss((h>12).astype(F),1.6)>.5; m=despeckle(m,900); h=np.where(m,np.maximum(h,12),0).astype(F)
db=resample((b2-b).astype(F),0,0,1/k,NX,NY); db[(q['sea']|q['water'])]=0; z=(z+np.minimum(db,0)).astype(F)
j,i_=np.unravel_index(np.argmax(np.where(np.mgrid[0:NY,0:NX][1]*S+X0<1300,z,0)),z.shape); print('summit after ice',z[j,i_],i_*S+X0,j*S+Y0); mx=z[j,i_]; z=np.where((z>1700)&(np.mgrid[0:NY,0:NX][1]*S+X0<1600),1700+(z-1700)*(912/(mx-1700)),z).astype(F); print('now',z[j,i_])
# Shor's Pass: a wind gap between hills Eleven and Thirteen whose high point is 143 m
PP=spline([(1236,1012),(1282,1026),(1330,1044),(1372,1074),(1394,1112),(1402,1160),(1400,1210),(1392,1262),(1394,1322)],20); PL=np.r_[0,np.cumsum(np.hypot(*np.diff(PP,axis=0).T))]; k0=int(np.hypot(PP[:,0]-1395,PP[:,1]-1118).argmin())
g0=np.clip(PL/PL[k0],0,1); g1=np.clip((PL-PL[k0])/(PL[-1]-PL[k0]),0,1); PZ=np.where(np.arange(len(PP))<=k0,52+91*(1-(1-g0)**2),143-131*(g1**1.25)); PZ[k0]=143.
x0,y0,x1,y1=1200,970,1450,1345; a0,a1,b0,b1=int((x0-X0)/S),int((x1-X0)/S),int((y0-Y0)/S),int((y1-Y0)/S); wy,wx=np.mgrid[b0:b1,a0:a1].astype(F); wx=wx*S+X0; wy=wy*S+Y0
nn=fbm(wx.shape[1],wx.shape[0],wx[0,0],wy[0,0],S,1/30.,4,seed=431); n2_=fbm(wx.shape[1],wx.shape[0],wx[0,0],wy[0,0],S,1/7.,4,seed=432)
bd=np.full(wx.shape,1e9,F); bz=np.zeros(wx.shape,F)
for t in range(0,len(PP),1):
    d_=np.hypot(wx-PP[t,0],wy-PP[t,1]); m_=d_<bd; bd[m_]=d_[m_]; bz[m_]=PZ[t]
bz=gauss(bz,5); dd=np.clip(bd-2.2,0,None)/(11.5*(1+.55*nn)); tg=bz+46*dd**1.9*(1+.5*n2_)+9*n2_*np.clip(dd,0,1); w_=z[b0:b1,a0:a1]; kk=np.clip(.5+.5*(tg-w_)/60.,0,1); sm_=np.minimum(tg*(1-kk)+w_*kk-60.*kk*(1-kk),w_); near_=smooth(52,30,bd); land_=~(q['sea'][b0:b1,a0:a1]|q['water'][b0:b1,a0:a1]); z[b0:b1,a0:a1]=np.where(land_,w_+(np.maximum(sm_,2.)-w_)*near_,w_).astype(F); print('pass',z[int((1118-Y0)/S),int((1395-X0)/S)])
# the inner gorge of Compression Canyon: the flats river cut down through the plateau to the sea
GP=spline(GORGE,14); GL=np.r_[0,np.cumsum(np.hypot(*np.diff(GP,axis=0).T))]; GZ=112-109*(GL/GL[-1])**.8
x0,y0,x1,y1=1640,835,2120,1500; a0,a1,b0,b1=int((x0-X0)/S),int((x1-X0)/S),int((y0-Y0)/S),int((y1-Y0)/S); wy,wx=np.mgrid[b0:b1,a0:a1].astype(F); wx=wx*S+X0; wy=wy*S+Y0
nn=fbm(wx.shape[1],wx.shape[0],wx[0,0],wy[0,0],S,1/20.,4,seed=441); n2_=fbm(wx.shape[1],wx.shape[0],wx[0,0],wy[0,0],S,1/6.,4,seed=442)
bd=np.full(wx.shape,1e9,F); bz=np.zeros(wx.shape,F)
for t in range(len(GP)):
    d_=np.hypot(wx-GP[t,0],wy-GP[t,1]); m_=d_<bd; bd[m_]=d_[m_]; bz[m_]=GZ[t]
bz=gauss(bz,3); wd=4.4*(1+.7*nn)*(.75+.5*smooth(900,1400,wy)); dd=np.clip(bd-1.3,0,None)/np.maximum(wd,1.6); raw=70*dd**1.35*(1+.35*n2_); st=46.; fr=raw/st; ter=(np.floor(fr)+smooth(.5,.95,fr-np.floor(fr)))*st; tg=bz+.35*raw+.65*ter; w_=z[b0:b1,a0:a1]; land_=~(q['sea'][b0:b1,a0:a1]|q['water'][b0:b1,a0:a1]); kk=np.clip(.5+.5*(tg-w_)/22.,0,1); sm_=np.minimum(tg*(1-kk)+w_*kk-22.*kk*(1-kk),w_); near_=smooth(34,24,bd); z[b0:b1,a0:a1]=np.where(land_,w_+(np.maximum(sm_,1.5)-w_)*near_,w_).astype(F); print('gorge',z[int((1000-Y0)/S),int((2055-X0)/S)])
H=np.clip(resample(gauss(h,.9),0,0,1/k,NX,NY),0,None); H[(q['sea']|q['water'])]=0
print('ice max',h.max(),'cover %',(H>8).mean()*100,round(time.time()-t0,1))
np.savez(OUT+'/s3.npz',h=H.astype(np.float16),z=z,summit=np.array([i_*S+X0,j*S+Y0]))
surf=z+H; g=H>8; fz=np.where(g,gauss(surf,3.),z).astype(F)
from preview import quick
im=quick(fz,S*M_PER_U,q['sea']|q['water'],OUT+'/../view/s3.jpg')
a=np.asarray(im).astype(float); sh=shade(gauss(surf,3),S*M_PER_U,ex=1.3); t=np.clip((sh-.45)/.5,0,1)[...,None]; icec=np.array([168,196,222])*(1-t)+np.array([252,254,255])*t; a=np.where((H>8)[...,None],icec,a); Image.fromarray(a.astype(np.uint8)).save(OUT+'/../view/s3.jpg',quality=88)
