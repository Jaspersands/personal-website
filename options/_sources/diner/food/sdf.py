"""Little signed-distance toolkit on numpy grids, meshed with marching cubes."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
import numpy as np
from skimage.measure import marching_cubes

F=np.float32
class Grid:
    def __init__(s,lo,hi,h):
        s.lo=np.array(lo,F); s.h=h
        n=[int(np.ceil((b-a)/h))+1 for a,b in zip(lo,hi)]
        ax=[lo[i]+h*np.arange(n[i],dtype=F) for i in range(3)]
        s.X,s.Y,s.Z=np.meshgrid(*ax,indexing='ij',copy=False)
        s.X=s.X.astype(F); s.Y=s.Y.astype(F); s.Z=s.Z.astype(F)
        s.n=n; s.ax=ax
    def mesh(s,d):
        if d.min()>0 or d.max()<0: raise SystemExit('empty field')
        v,f,_,_=marching_cubes(d,0.0,spacing=(s.h,)*3)
        return v+s.lo, f[:,::-1]

def length(*a): return np.sqrt(sum(x*x for x in a))
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def sphere(X,Y,Z,c,r): return length(X-c[0],Y-c[1],Z-c[2])-r
def ellipsoid(X,Y,Z,c,r):
    x,y,z=(X-c[0]),(Y-c[1]),(Z-c[2])
    k0=length(x/r[0],y/r[1],z/r[2]); k1=length(x/r[0]**2,y/r[1]**2,z/r[2]**2)+1e-9
    return k0*(k0-1)/k1
def capsule(X,Y,Z,a,b,ra,rb=None):
    rb=ra if rb is None else rb
    a=np.array(a,F); b=np.array(b,F); ab=b-a
    t=np.clip(((X-a[0])*ab[0]+(Y-a[1])*ab[1]+(Z-a[2])*ab[2])/float(ab@ab),0,1)
    return length(X-a[0]-t*ab[0],Y-a[1]-t*ab[1],Z-a[2]-t*ab[2])-(ra+(rb-ra)*t)
def polyline(X,Y,Z,pts,rad):
    d=None
    for i in range(len(pts)-1):
        c=capsule(X,Y,Z,pts[i],pts[i+1],rad[i],rad[i+1]); d=c if d is None else np.minimum(d,c)
    return d
def roundbox(X,Y,Z,c,b,r):
    q=[np.abs(P-c[i])-(b[i]-r) for i,P in enumerate((X,Y,Z))]
    return length(*[np.maximum(v,0) for v in q])+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def torus(X,Y,Z,c,R,r): return length(length(X-c[0],Y-c[1])-R,Z-c[2])-r

def poly2d(x,y,P):
    """signed distance to closed polygon, x,y 2D arrays, P (n,2); negative inside"""
    P=np.asarray(P,F); n=len(P); d=np.full(x.shape,1e9,F); s=np.ones(x.shape,F)
    for i in range(n):
        a=P[i]; b=P[i-1]
        ex,ey=b[0]-a[0],b[1]-a[1]; wx,wy=x-a[0],y-a[1]
        t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0,1)
        bx,by=wx-ex*t,wy-ey*t; d=np.minimum(d,bx*bx+by*by)
        c1=y>=a[1]; c2=y<b[1]; c3=ex*wy>ey*wx
        flip=(c1&c2&c3)|(~c1&~c2&~c3); s=np.where(flip,-s,s)
    return s*np.sqrt(d)
def extrude(d2,Z,z0,z1,r):
    """rounded extrusion of a 2D distance (broadcast to 3D) between z0..z1"""
    m=(z0+z1)/2; h=(z1-z0)/2
    a=d2+r; b=np.abs(Z-m)-h+r
    return np.minimum(np.maximum(a,b),0)+length(np.maximum(a,0),np.maximum(b,0))-r

# value-gradient noise
def _hash(ix,iy,iz,seed):
    h=(ix.astype(np.int64)*374761393+iy.astype(np.int64)*668265263+iz.astype(np.int64)*2147483647+seed*1274126177)&0xffffffff
    h=((h^(h>>13))*1274126177)&0xffffffff
    h=h^(h>>16)
    return (h&0xffff).astype(F)/65535.0
def noise(X,Y,Z,scale=1.0,seed=1):
    x,y,z=X*scale,Y*scale,Z*scale
    ix,iy,iz=np.floor(x),np.floor(y),np.floor(z)
    fx,fy,fz=x-ix,y-iy,z-iz
    ux,uy,uz=fx*fx*(3-2*fx),fy*fy*(3-2*fy),fz*fz*(3-2*fz)
    ix,iy,iz=ix.astype(np.int32),iy.astype(np.int32),iz.astype(np.int32)
    def c(a,b,d): return _hash(ix+a,iy+b,iz+d,seed)
    x00=c(0,0,0)*(1-ux)+c(1,0,0)*ux; x10=c(0,1,0)*(1-ux)+c(1,1,0)*ux
    x01=c(0,0,1)*(1-ux)+c(1,0,1)*ux; x11=c(0,1,1)*(1-ux)+c(1,1,1)*ux
    return ((x00*(1-uy)+x10*uy)*(1-uz)+(x01*(1-uy)+x11*uy)*uz)*2-1
def fbm(X,Y,Z,scale=1.0,oct=3,seed=1):
    v=0;a=.5
    for i in range(oct):
        v=v+a*noise(X,Y,Z,scale*2**i,seed+i*17); a*=.5
    return v
def rot2(x,y,a):
    c,s=np.cos(a),np.sin(a); return x*c+y*s,-x*s+y*c
def catmull(P,n=12,closed=False):
    P=np.asarray(P,float); N=len(P); out=[]
    rng=range(N) if closed else range(N-1)
    for i in rng:
        p0=P[(i-1)%N] if closed or i>0 else 2*P[0]-P[1]
        p1=P[i%N]; p2=P[(i+1)%N]
        p3=P[(i+2)%N] if closed or i+2<N else 2*P[-1]-P[-2]
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out)

def lathe(prof,n=160,cap=False):
    """spin a (radius,z) polyline round z; returns verts, quads"""
    P=np.asarray(prof,float); m=len(P); a=np.linspace(0,2*np.pi,n,endpoint=False)
    v=np.stack([np.outer(P[:,0],np.cos(a)),np.outer(P[:,0],np.sin(a)),np.repeat(P[:,1:2],n,1)],-1).reshape(-1,3)
    i=np.arange(m-1)[:,None]*n; j=np.arange(n)[None]; k=(j+1)%n
    f=np.stack([i+j,i+k,i+n+k,i+n+j],-1).reshape(-1,4); return v,f
def gridfaces(nu,nv,wrapv=False):
    i,j=np.meshgrid(np.arange(nu-1),np.arange(nv if wrapv else nv-1),indexing='ij'); j2=(j+1)%nv
    return np.stack([i*nv+j,(i+1)*nv+j,(i+1)*nv+j2,i*nv+j2],-1).reshape(-1,4)
def rotm(x=0,y=0,z=0):
    x,y,z=np.radians([x,y,z]); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def move(v,t=(0,0,0),rx=0,ry=0,rz=0,s=1): return (np.asarray(v)*s)@rotm(rx,ry,rz).T+np.array(t)
def plate(R=3.6,h=.42,band=None):
    """profile pieces for a thick white diner plate: (name, profile)"""
    P=catmull([(0,.10),(R*.55,.10),(R*.66,.14),(R*.74,.26),(R*.86,h*.86),(R*.97,h),(R,h-.03),(R*.985,h-.10),(R*.8,.16),(R*.62,.0),(0,.0)],14)
    return P
def addplate(S,R=3.6,h=.42,t=(0,0,0),sx=1,bands=((.80,.835),(.86,.945)),rz=0):
    P=plate(R,h); v,f=lathe(P,240); c=v[f].mean(1); r=np.hypot(c[:,0],c[:,1])/R
    up=np.zeros(len(f),bool); m=len(P); top=np.argmax(P[:,1]); up[:(top)*240]=True
    b=np.zeros(len(f),bool)
    for a,z in bands: b|=(r>a)&(r<z)
    b&=up; w=v.copy(); w[:,0]*=sx; w=move(w,t,rz=rz)
    S.addnp('plate',w,f[~b],'plate',gloss=.12); S.addnp('band',w,f[b],'band',gloss=.12)
