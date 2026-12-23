# bake.py grid.bin art.png outprefix : warps the flat print over the simulated foil and bakes its relief
import numpy as np, sys
from PIL import Image, ImageFilter
grid,art,out=sys.argv[1:4]
f=open(grid,'rb'); nx,ny=np.fromfile(f,'i4',2); P=np.fromfile(f,'f4').reshape(ny,nx,3).astype(float)
def bil(a,x,y): # a[h,w,...], x,y in index space
    h,w=a.shape[:2]; x=np.clip(x,0,w-1.001); y=np.clip(y,0,h-1.001); i=x.astype(int); j=y.astype(int); fx=(x-i); fy=(y-j)
    if a.ndim==3: fx=fx[...,None]; fy=fy[...,None]
    return (a[j,i]*(1-fx)+a[j,i+1]*fx)*(1-fy)+(a[j+1,i]*(1-fx)+a[j+1,i+1]*fx)*fy
def uvmap(W,H):
    X,Y=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H*1.56); u=X.copy(); v=Y.copy()
    for k in range(14):
        p=bil(P[...,:2],u*(nx-1),v/1.56*(ny-1)); u+= .8*(X-p[...,0]); v+=.8*(Y-p[...,1])
    return X,Y,u,v
rng=np.random.default_rng(5)
def smoothnoise(W,H,s,seed):
    r=np.random.default_rng(seed); im=Image.fromarray((r.random((max(2,int(H/s)),max(2,int(W/s))))*255).astype('u1')).resize((W,H),Image.BICUBIC); return np.asarray(im,float)/255-.5
def tri(x): x=x-np.floor(x); return np.abs(x*2-1)
def edges(X,Y,Pu,Pv):
    # zigzag cut at both ends
    d=.0105*tri(X*46); top=.018+d; bot=1.542-d
    return top,bot
# ---- print
W,H=900,1404
X,Y,u,v=uvmap(W,H); A=np.asarray(Image.open(art).convert('RGB'),float); h,w=A.shape[:2]
col=bil(A,u*(w-1),v/1.56*(h-1))
top,bot=edges(X,Y,u,v); px=1/W
al=np.clip((Y-top)/px/1.2+.5,0,1)*np.clip((bot-Y)/px/1.2+.5,0,1)
# silhouette of the sides from the grid itself
rows=np.clip((v[:,0]*0+ (np.arange(H)+.5)/H*(ny-1)),0,ny-1).astype(int)
L=np.interp((np.arange(H)+.5)/H*1.56,P[:,0,1],P[:,0,0]); R=np.interp((np.arange(H)+.5)/H*1.56,P[:,-1,1],P[:,-1,0])
al*=np.clip((X-L[:,None])/px+.0,0,1)*np.clip((R[:,None]-X)/px+.0,0,1)
Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype('u1')).save(out+'print.webp',quality=80,method=6,alpha_quality=90)
# ---- relief
W2,H2=640,998
X,Y,u,v=uvmap(W2,H2)
du=np.gradient(P,axis=1); dv=np.gradient(P,axis=0); n=np.cross(du,dv); n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12
# n.z may point away in folds
n[n[...,2]<.08]=n[n[...,2]<.08]*np.array([1,1,0])+np.array([0,0,.12]); n/=np.linalg.norm(n,axis=2,keepdims=True)
N=bil(n,u*(nx-1),v/1.56*(ny-1)); sx=N[...,0]/N[...,2]; sy=N[...,1]/N[...,2]
sx=np.clip(sx,-2.2,2.2); sy=np.clip(sy,-2.2,2.2)
# heat-sealed ends: fine vertical ribs
crT=np.clip((.074-Y)/.004,0,1); crB=np.clip((Y-1.486)/.004,0,1); cr=np.maximum(crT,crB)
rib=np.sin(X*2*np.pi*92)*(1+.5*smoothnoise(W2,H2,26,3)); sx=sx*(1-.75*cr)+cr*.42*rib; sy=sy*(1-.6*cr)
sy+= .45*np.exp(-((Y-.078)/.0045)**2)-.45*np.exp(-((Y-1.482)/.0045)**2) # the ridge where the seal ends
# micro crinkle so the metal is never dead flat
for s,a,sd in ((34,.075,1),(17,.05,2),(9,.035,7)):
    m=smoothnoise(W2+1,H2+1,s,sd); sx+=a*(m[1:,1:]-m[1:,:-1])*s*.5; sy+=a*(m[1:,1:]-m[:-1,1:])*s*.5
enc=lambda s:np.clip(np.arctan(s)/1.25*.5+.5,0,1)*255
Image.fromarray(np.hstack([enc(sx),enc(sy)]).astype('u1')).save(out+'relief.webp',quality=88,method=6)
import os; print(os.path.getsize(out+'print.webp'),os.path.getsize(out+'relief.webp'))
