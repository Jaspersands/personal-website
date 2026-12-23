"""Thin numpy wrapper over libterrain.so, plus drawing helpers."""
import ctypes as C, numpy as np, os
from PIL import Image, ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('OMP_NUM_THREADS','3')
L=C.CDLL(os.path.join(HERE,'libterrain.so'))
F=np.float32
def p(a):
    if a is None: return None
    assert a.flags['C_CONTIGUOUS']; return a.ctypes.data_as(C.c_void_p)
f=C.c_float; i=C.c_int; u=C.c_uint32
def fbm(nx,ny,x0,y0,step,freq,oct=6,lac=2.0,gain=.5,seed=1,kind=0):
    o=np.empty((ny,nx),F); L.fbm(p(o),i(nx),i(ny),f(x0),f(y0),f(step),f(freq),i(oct),f(lac),f(gain),u(seed),i(kind)); return o
def gauss(a,s):
    a=np.ascontiguousarray(a,F).copy(); L.gauss(p(a),i(a.shape[1]),i(a.shape[0]),f(s)); return a
def flood(z,base,eps=1e-3):
    o=np.empty_like(z); L.flood(p(z),p(base),i(z.shape[1]),i(z.shape[0]),f(eps),p(o)); return o
def drainage(zf,base,jitter=0,seed=1,rain=None):
    n=zf.shape; r=np.empty(n,np.int32); o=np.empty(n,np.int32); a=np.empty(n,F)
    L.drainage(p(zf),p(base),i(n[1]),i(n[0]),f(jitter),u(seed),p(r),p(o),p(a),p(rain)); return r,o,a
def spl(z,U,K,D,base,dx,dt,m=.45,steps=10,jitter=1.0,seed=1):
    z=np.ascontiguousarray(z,F).copy(); a=np.empty_like(z)
    L.spl(p(z),p(U),p(K),p(D),p(base),i(z.shape[1]),i(z.shape[0]),f(dx),f(dt),f(m),i(steps),f(jitter),u(seed),p(a),None); return z,a
def spl2(z,U,K,D,crit,base,dx,dt,m=.45,Ac=1e5,steps=10,jitter=1.0,seed=1):
    z=np.ascontiguousarray(z,F).copy(); a=np.empty_like(z)
    L.spl2(p(z),p(U),p(K),p(D),p(crit),p(base),i(z.shape[1]),i(z.shape[0]),f(dx),f(dt),f(m),f(Ac),i(steps),f(jitter),u(seed),p(a)); return z,a
def nearest(mask):
    m=np.ascontiguousarray(mask.astype(np.uint8)); o=np.empty(m.shape,np.int32); L.nearest(p(m),p(o),i(m.shape[1]),i(m.shape[0])); return o
def thermal(z,talus,base,dx,it=10,rate=.8):
    z=z.copy(); L.thermal(p(z),p(talus),p(base),i(z.shape[1]),i(z.shape[0]),f(dx),i(it),f(rate)); return z
def droplets(z,soft,fixed,n,life=60,inertia=.08,cap=4,ero=.3,dep=.3,evap=.02,radius=3,zscale=10.,seed=1,density=None):
    z=z.copy(); L.droplets(p(z),p(soft),p(fixed),i(z.shape[1]),i(z.shape[0]),C.c_long(int(n)),i(life),f(inertia),f(cap),f(ero),f(dep),f(evap),i(radius),f(zscale),u(seed),p(density)); return z
def ice(bed,bal,dx,years,h0=None,gamma=6e-7,maxdt=2.):
    h=np.zeros_like(bed) if h0 is None else h0.copy(); L.ice(p(bed),p(h),p(bal),i(bed.shape[1]),i(bed.shape[0]),f(dx),f(years),f(gamma),f(maxdt)); return h
def lic(vx,vy,nz,Ln,step=1.):
    o=np.empty_like(nz); L.lic(p(vx),p(vy),p(nz),p(o),i(nz.shape[1]),i(nz.shape[0]),i(Ln),f(step)); return o
def skyview(z,dx,naz=12,R=40):
    o=np.empty_like(z); L.skyview(p(z),p(o),i(z.shape[1]),i(z.shape[0]),f(dx),i(naz),i(R)); return o
def paths(z,cost,dx,src,gmax=.12,gk=6.):
    n=z.shape; d=np.empty(n,F); pr=np.empty(n,np.int32); L.paths(p(z),p(cost),i(n[1]),i(n[0]),f(dx),i(src),f(gmax),f(gk),p(d),p(pr)); return d,pr
def sample(z,x,y):
    x=np.ascontiguousarray(x,F); y=np.ascontiguousarray(y,F); o=np.empty_like(x); L.sample(p(z),i(z.shape[1]),i(z.shape[0]),p(x),p(y),p(o),C.c_long(x.size)); return o
def resample(z,x0,y0,s,mx,my):
    z=np.ascontiguousarray(z,F); o=np.empty((my,mx),F); L.resample(p(z),i(z.shape[1]),i(z.shape[0]),f(x0),f(y0),f(s),p(o),i(mx),i(my)); return o
def edt(mask):
    m=np.ascontiguousarray(mask.astype(np.uint8)); o=np.empty(m.shape,F); L.edt(p(m),p(o),i(m.shape[1]),i(m.shape[0])); return o
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grad(z,dx):
    gy,gx=np.gradient(z,dx); return gx.astype(F),gy.astype(F)
def shade(z,dx,az=315,alt=45,ex=1.):
    gx,gy=grad(z*ex,dx); a=np.radians(az); e=np.radians(alt)
    lx,ly,lz=np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)   # y down
    n=1/np.sqrt(gx*gx+gy*gy+1); return ((-gx*lx-gy*ly+lz)*n).astype(F)
def poly_mask(pts,nx,ny,x0,y0,step,ss=1):
    im=Image.new('L',(nx,ny),0); ImageDraw.Draw(im).polygon([((x-x0)/step,(y-y0)/step) for x,y in pts],fill=255); return np.asarray(im)>127
def line_mask(pts,nx,ny,x0,y0,step,w=1):
    im=Image.new('L',(nx,ny),0); ImageDraw.Draw(im).line([((x-x0)/step,(y-y0)/step) for x,y in pts],fill=255,width=int(max(1,w)),joint='curve'); return np.asarray(im)>127
def spline(pts,n=16,closed=False):
    P=np.array(pts,float); N=len(P); out=[]
    rng=range(N if closed else N-1)
    for k in rng:
        g=lambda j:(P[j%N] if closed else P[min(max(j,0),N-1)])
        a,b,c,d=g(k-1),g(k),g(k+1),g(k+2)
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out)
def save(a,fn,lo=None,hi=None):
    a=np.asarray(a,float); lo=a.min() if lo is None else lo; hi=a.max() if hi is None else hi
    Image.fromarray((np.clip((a-lo)/(hi-lo),0,1)*255).astype(np.uint8)).save(fn)
def crowns(dens,cell=5.,rmin=2.,rmax=3.4,seed=1):
    d=np.ascontiguousarray(dens,F); o=np.empty_like(d); t=np.empty_like(d); L.crowns(p(d),p(o),p(t),i(d.shape[1]),i(d.shape[0]),f(cell),f(rmin),f(rmax),u(seed)); return o,t
def iceflux(b,rcv,ord_,km2,kw):
    q=np.empty_like(b); L.iceflux(p(b),p(rcv),p(ord_),C.c_long(b.size),p(q),f(km2),f(kw)); return q
def despeckle(m,minA):
    m=np.ascontiguousarray(m.astype(np.uint8)).copy(); L.despeckle(p(m),i(m.shape[1]),i(m.shape[0]),i(int(minA))); return m>0
