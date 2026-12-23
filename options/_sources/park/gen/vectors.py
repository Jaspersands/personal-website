import sys,time,json; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *; from geo import *
OUT=__file__.rsplit('/',1)[0]; t0=time.time(); log=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
S=.5; M=20; MU=M_PER_U
q=np.load(OUT+'/s2b.npz'); q3=np.load(OUT+'/s3.npz'); z=q3['z']; H=q3['h'].astype(F); sea=q['sea']; water=q['water']; sd=q['sd']; flat=q['flat']; SUM=q3['summit']
NY,NX=z.shape
def at(a,x,y): return sample(np.ascontiguousarray(a,F),(np.atleast_1d(np.asarray(x,F))+M)/S,(np.atleast_1d(np.asarray(y,F))+M)/S)
# ---------- helpers
def march(a,lev):
    """marching squares -> list of polylines in grid coordinates"""
    a=a-lev; a=np.where(a==0,1e-4,a); ny,nx=a.shape; pos=a>0; cas=(pos[:-1,:-1]*1+pos[:-1,1:]*2+pos[1:,1:]*4+pos[1:,:-1]*8); ys,xs=np.nonzero((cas>0)&(cas<15)); seg={}
    def hx(y,x): return (0,y,x)     # edge between (x,y)-(x+1,y)
    def vx(y,x): return (1,y,x)     # edge between (x,y)-(x,y+1)
    T={1:[('l','t')],2:[('t','r')],3:[('l','r')],4:[('r','b')],5:[('l','t'),('r','b')],6:[('t','b')],7:[('l','b')],8:[('b','l')],9:[('b','t')],10:[('t','r'),('b','l')],11:[('b','r')],12:[('r','l')],13:[('r','t')],14:[('t','l')]}
    adj={}
    for y,x in zip(ys.tolist(),xs.tolist()):
        e={'t':(0,y,x),'b':(0,y+1,x),'l':(1,y,x),'r':(1,y,x+1)}
        for p_,q_ in T[int(cas[y,x])]: adj.setdefault(e[p_],[]).append(e[q_]); adj.setdefault(e[q_],[]).append(e[p_])
    def pt(e):
        k,y,x=e
        if k==0: u=a[y,x]/(a[y,x]-a[y,x+1]); return (x+u,y)
        u=a[y,x]/(a[y,x]-a[y+1,x]); return (x,y+u)
    out=[]; seen=set(); starts=[e for e in adj if len(adj[e])==1]+list(adj)
    for s in starts:
        if s in seen: continue
        line=[s]; seen.add(s); cur=s
        while True:
            nx_=[e for e in adj[cur] if e not in seen]
            if not nx_: break
            cur=nx_[0]; seen.add(cur); line.append(cur)
        closed=len(line)>3 and line[0] in adj[line[-1]]
        P=np.array([pt(e) for e in line]); 
        if closed: P=np.vstack([P,P[:1]])
        out.append(P)
    return out
def rdp(P,eps):
    P=np.asarray(P,float); n=len(P)
    if n<3: return P
    keep=np.zeros(n,bool); keep[0]=keep[-1]=True; st=[(0,n-1)]
    if np.hypot(*(P[0]-P[-1]))<1e-6: m=n//2; keep[m]=True; st=[(0,m),(m,n-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        A,B=P[a],P[b]; d=B-A; L_=np.hypot(*d); Q=P[a+1:b]-A
        e=np.abs(d[0]*Q[:,1]-d[1]*Q[:,0])/L_ if L_>1e-9 else np.hypot(Q[:,0],Q[:,1]); k=int(e.argmax())
        if e[k]>eps: k+=a+1; keep[k]=True; st+=[(a,k),(k,b)]
    return P[keep]
def smoothline(P,s,closed=False,step=None):
    P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; 
    if d[-1]<1e-6: return P
    st=step or 1.; t=np.linspace(0,d[-1],max(3,int(d[-1]/st))); Q=np.stack([np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])],1); r=int(3*s/st)+1; k=np.exp(-.5*(np.arange(-r,r+1)*st/s)**2); k/=k.sum()
    if closed: R=np.vstack([Q[-r-1:-1],Q,Q[1:r+1]])
    else: R=np.vstack([2*Q[0]-Q[min(r,len(Q)-1):0:-1] if len(Q)>r else np.repeat(Q[:1],r,0),Q,2*Q[-1]-Q[-2:-r-2:-1] if len(Q)>r+1 else np.repeat(Q[-1:],r,0)])
    if len(R)!=len(Q)+2*r: R=np.vstack([np.repeat(Q[:1],r,0),Q,np.repeat(Q[-1:],r,0)])
    return np.stack([np.convolve(R[:,c],k,'valid') for c in (0,1)],1)
import re as _re; LEAD=_re.compile(r'(?<![\d.])0\.')
def dstr(P,prec=1,close=False):
    f_=10**prec; I=np.round(np.asarray(P)*f_).astype(int); o=[f'M{I[0,0]/f_:g} {I[0,1]/f_:g}l']; a=[]
    for d in np.diff(I,axis=0):
        if d[0]==0 and d[1]==0: continue
        a.append(LEAD.sub('.',f'{d[0]/f_:g} {d[1]/f_:g}'))
    s=' '.join(a).replace(' -','-'); return o[0]+s+('z' if close else '')
inside=lambda P,m=6:((P[:,0]>-m)&(P[:,0]<W+m)&(P[:,1]>-m)&(P[:,1]<HH+m))
V={}
# ---------- shorelines (1-unit grid)
a=gauss(sd,1.0)[::2,::2]; L_=[p_*1.-M for p_ in march(a,0)]; V['sea']=' '.join(dstr(rdp(P,.22),1) for P in L_ if len(P)>8 and inside(P).any())
wf=gauss(water.astype(F),1.1)[::1,::1]; wl=[p_*S-M for p_ in march(wf,.5)]; V['lakes']=' '.join(dstr(rdp(P,.16),1,True) for P in wl if len(P)>20); log('shore',len(V['sea']),len(V['lakes']))
# ---------- rivers (1-unit grid)
k=2; b=np.ascontiguousarray(gauss(z,.9)[::k,::k]); ny,nx=b.shape; base=np.ascontiguousarray((sea[::k,::k])).astype(np.uint8); base[0]=base[-1]=1; base[:,0]=base[:,-1]=1
wz=np.ascontiguousarray(water[::k,::k]); ice_=np.ascontiguousarray(H[::k,::k]>8); zf=flood(b,base); rcv,ord_,A=drainage(zf,base); km2=A*(S*k*MU)**2/1e6
fl=np.ascontiguousarray(flat[::k,::k])>.25; plat=np.ascontiguousarray(q['plat'][::k,::k])>.5; thr=np.where(plat,7.5,3.6); ch=(km2>thr)&(base==0)&(~(fl))
rf=rcv.ravel(); cf=ch.ravel(); up_=np.zeros(b.size,bool); src=np.nonzero(cf)[0]; up_[rf[src]]=True; heads=[h for h in src if not up_[h]]; km=km2.ravel(); heads.sort(key=lambda h:-km[h]); 
# longest first: walk every head to the sea, stop on visited
def walk(h):
    P=[h]; 
    while True:
        n=rf[P[-1]]
        if n==P[-1]: break
        P.append(n)
        if not cf[n]: break
    return P
W_=[walk(h) for h in heads]; W_.sort(key=len,reverse=True); seen=np.zeros(b.size,bool); riv=[]
for P in W_:
    o=[]
    for c in P:
        o.append(c)
        if seen[c]: break
        seen[c]=True
    if len(o)>16: riv.append(np.array(o))
R=[]; 
def emit(xy,km_):
    if len(xy)>14: R.append((xy,km_))
for o in riv:
    y,x=np.divmod(o,nx); bad=wz[y,x]|ice_[y,x]; xy=np.stack([x-M,y-M],1).astype(float); km_=km[o]; s=0
    for t in range(len(o)+1):
        if t==len(o) or bad[t]:
            if t-s>14: emit(xy[max(0,s-1):t+1],km_[max(0,s-1):t+1])
            s=t+1
main=np.vstack([spline(FLATS_RIVER,10),spline(GORGE,10)[1:]]); from_main=lambda P:np.array([np.hypot(main[:,0]-x,main[:,1]-y).min() for x,y in P[::3]]); R=[r for r in R if (from_main(r[0])<6).mean()<.5]; R=[(r[0],r[1]) for r in R]
R.insert(0,(main,np.linspace(150,520,len(main)))); log('rivers',len(R))
segs=[]
for xy,km_ in R:
    P=smoothline(xy,3.4,step=1.5); w=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(km_)),km_)
    n=max(1,len(P)//70)
    for part in np.array_split(np.arange(len(P)),n):
        a_,b_=part[0],min(part[-1]+1,len(P)-1); q_=rdp(P[a_:b_+1],.22)
        if inside(q_).any(): segs.append((float(np.clip(.42*w[(a_+b_)//2]**.33,.5,3.4)),q_))
cl={}
for w,P in segs: cl.setdefault(round(w*2.5)/2.5,[]).append(P)
V['rivers']=[[k_,' '.join(dstr(P) for P in v)] for k_,v in sorted(cl.items())]; log('river bytes',sum(len(x[1]) for x in V['rivers']))
json.dump([[ [round(float(x),1),round(float(y),1)] for x,y in rdp(smoothline(xy,3.4,step=1.5),.4)] for xy,_ in R],open(OUT+'/riverlines.json','w'))
# ---------- contours every 200 m (2-unit grid), kept coarse
g=np.ascontiguousarray(gauss(np.where(water,z,z)+H*1.,3.2)[::4,::4]); V['contours']={}
for lev in range(200,2600,200):
    Ls=[p_*2.-M for p_ in march(g,float(lev))]; V['contours'][lev]=' '.join(dstr(rdp(P,.55),0 if False else 1) for P in Ls if len(P)>22 and inside(P).any())
log('contour bytes',sum(len(v) for v in V['contours'].values()))
json.dump(V,open(OUT+'/vec.json','w')); 
# ---------- elevation grid, 8 units
gz=np.ascontiguousarray(gauss(z+0*H,3.0)); xs=np.arange(0,W+1,8.); ys=np.arange(0,HH+1,8.); E=np.stack([at(gz,xs,np.full(len(xs),y)) for y in ys]); E=np.where(np.stack([at(sd,xs,np.full(len(xs),y)) for y in ys])<0,0,np.clip(E,0,None)); np.save(OUT+'/elev8.npy',E.astype(F)); log('elev',E.shape,E.max())
