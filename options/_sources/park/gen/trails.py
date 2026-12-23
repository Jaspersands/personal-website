"""Lay the loop road, the maintained trails and 966 closed ones over the real terrain."""
import sys,time,json; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *; from geo import *
from importlib import import_module
OUT=__file__.rsplit('/',1)[0]; t0=time.time(); log=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
MU=M_PER_U; S=1.; M=20
q=np.load(OUT+'/s2b.npz'); q3=np.load(OUT+'/s3.npz')
z=np.ascontiguousarray(gauss(q3['z'],1.6)[::2,::2]); H=np.ascontiguousarray(q3['h'][::2,::2]).astype(F); sea=np.ascontiguousarray(q['sea'][::2,::2]); water=np.ascontiguousarray(q['water'][::2,::2]); sd=np.ascontiguousarray(q['sd'][::2,::2]); fract=np.ascontiguousarray(q['fract'][::2,::2])
SUM=q3['summit']; NY,NX=z.shape; yy,xx=np.mgrid[0:NY,0:NX].astype(F); X=xx-M; Y=yy-M
wet=sea|water; near_w=edt(wet)
# Shor's Pass is 143 m where the road goes over it
def col(xy): return int(round(xy[0]+M)),int(round(xy[1]+M))
def route(pts,gmax=.10,gk=8.,ice=8.,extra=None,wob=.35,seed=5,sm=2.6,shore=0):
    cost=1+wob*(fbm(NX,NY,0,0,1,1/22.,3,seed=seed)+.5); cost=cost+ice*(H>6)+3.*smooth(3.5,1.,near_w); 
    if extra is not None: cost=cost+extra
    edge=(X<9)|(Y<9)|(X>W-9)|(Y>HH-9); cost=np.where(wet|edge,1e9,cost).astype(F); out=[]
    for a,b in zip(pts[:-1],pts[1:]):
        xa,ya=col(a); xb,yb=col(b); d,pr=paths(z,cost,S*MU,ya*NX+xa,gmax,gk); c=yb*NX+xb; P=[c]
        if not np.isfinite(d.ravel()[c]) or d.ravel()[c]>1e8: print('NO ROUTE',a,b,d.ravel()[c]); out+= [a,b]; continue
        pr=pr.ravel()
        while pr[P[-1]]>=0 and pr[P[-1]]!=P[-1] and len(P)<20000: P.append(int(pr[P[-1]]))
        P=P[::-1]; j,i_=np.divmod(np.array(P),NX); seg=np.stack([i_-M,j-M],1).astype(float); out+=list(seg if not len(out) else seg[1:])
    return smoothline(np.array(out,float),sm,step=1.)
exec(open(OUT+'/vectors.py').read().split('# ---------- helpers')[1].split('inside=lambda')[0].split('def march')[0])
src=open(OUT+'/vectors.py').read(); a_=src.index('def rdp'); b_=src.index('inside=lambda'); exec(src[a_:b_])
def zat(P,s=1): return sample(z,(P[:,0]+M).astype(F),(P[:,1]+M).astype(F))
T={}
def add(id,P,grade,fix=None,eps=.18):
    P=np.asarray(P,float); L_=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; n=72; t=np.linspace(0,L_[-1],n*4); xy=np.stack([np.interp(t,L_,P[:,0]),np.interp(t,L_,P[:,1])],1); e=zat(xy)
    if fix: e=fix(e,xy)
    e=np.convolve(np.pad(e,3,'edge'),np.ones(7)/7,'valid'); up=float(np.clip(np.diff(e),0,None).sum()); i_=np.linspace(0,len(e)-1,n).astype(int)
    if e.max()>2580: e[-1]=2612; 
    R=rdp(P,eps); T[id]=dict(d=dstr(R,1),km=round(float(L_[-1])*MU/1000,1),up=int(round(up)),lo=int(round(e.min())),hi=int(round(e.max())),prof=[int(round(v)) for v in e[i_]],pts=[[round(float(a),1),round(float(b),1)] for a,b in xy[i_]],grade=grade)
    print(f"{id:22s} {T[id]['km']:7.1f} km  up {T[id]['up']:5d}  {T[id]['lo']}..{T[id]['hi']}  bytes {len(T[id]['d'])}")
sx,sy=float(SUM[0]),float(SUM[1]); print('summit',sx,sy,z.max())
def pass143(e,xy):
    d=np.hypot(xy[:,0]-1395,xy[:,1]-1118); k=int(d.argmin()); return e+(143-e[k])*np.exp(-(d/38)**2)
# ------------------------------------------------------------------ the loop road, 6,200 miles
WAY=[(962,958),(905,985),(800,1050),(742,1200),(600,1190),(520,1100),(420,985),(330,905),(150,890),(128,700),(70,560),(60,420),(110,260),(165,175),(262,262),(300,400),(420,300),(560,150),(650,170),(712,96),(800,96),(1092,40),(1200,20),(1560,45),(1650,150),(1712,200),(1800,120),(1880,120),(1930,300),(2030,440),(2190,470),(2330,520),(2385,640),(2300,770),(2200,840),(2150,950),(2052,1010),(1930,1040),(1800,1010),(1700,1030),(1590,1050),(1520,1080),(1400,1122),(1330,1046),(1240,1014),(1120,1010),(1040,992),(962,958)]
road=route(WAY,gmax=.07,gk=16.,ice=60.,wob=.25,sm=5.0,seed=3); RL=np.r_[0,np.cumsum(np.hypot(*np.diff(road,axis=0).T))]; add('long-way-loop',road,'black',pass143,eps=.3)
def onroad(fr): return [round(float(np.interp(fr*RL[-1],RL,road[:,c])),1) for c in (0,1)]
legs=[1500,3200,1000,500]; cum=np.cumsum([0]+legs)/6200; T['long-way-loop']['ticks']=[onroad(c) for c in cum[:-1]]; T['long-way-loop']['mid']=[onroad((a+b)/2) for a,b in zip(cum[:-1],cum[1:])]; print('ticks',T['long-way-loop']['ticks'],T['long-way-loop']['mid']); log('road')
json.dump([[round(a,1),round(b,1)] for a,b in rdp(road,.5)],open(OUT+'/road.json','w'))
# ------------------------------------------------------------------ maintained trails
nr=lambda x,y:tuple(road[int(np.hypot(road[:,0]-x,road[:,1]-y).argmin())])
TR=(1096,706)     # Columbia trailhead
add('mount-nilpotent',route([TR,(1010,560),(972,470),(sx,sy)],gmax=.20,gk=5.,ice=26.,sm=2.0),'double')
add('q-search-junction',route([TR,(1262,742)],gmax=.12),'blue')
add('faint',route([(1262,742),(1160,560),(1040,505),(975,480)],gmax=.2,gk=5.,ice=20.,seed=8),'faint')
add('surface-code-flats',route([nr(2190,470),(2090,560),(2016,632)],gmax=.1,wob=.2),'green')
add('shors-pass',route([(1395,1316),(1400,1200),(1395,1118),(1330,1044),(1238,1008),(1196,1000)],gmax=.12,gk=10.,sm=2.4,seed=9),'blue',pass143)
add('quantum-dot-overlook',route([nr(905,985),(850,900),(742,905)],gmax=.13),'blue')
dk=np.array([(x*DUCK_SCALE*1.13+DUCK_AT[0],y*DUCK_SCALE*1.15+DUCK_AT[1]) for x,y in DUCK]); dl=spline(list(dk),10,True); dl=np.vstack([dl,dl[:1]]); spur=route([nr(1180,1000),(1186,968)],gmax=.12); k=int(np.hypot(dl[:,0]-spur[-1,0],dl[:,1]-spur[-1,1]).argmin()); loop=np.vstack([dl[k:],dl[1:k+1]]); add('duck-pond',np.vstack([spur,smoothline(loop,2.)]),'green')
gp=spline(GORGE,14); gp=gp[120:-60]; tn=np.gradient(gp,axis=0); tn/=np.hypot(tn[:,0],tn[:,1])[:,None]+1e-9; gp=smoothline(gp+np.stack([tn[:,1],-tn[:,0]],1)*2.6,2.); add('compression-canyon',np.vstack([route([nr(1930,1040),(1990,1040),tuple(gp[0])],gmax=.2,gk=4.,sm=2.),gp]),'black')
add('the-arcade',route([nr(2200,840),(2210,888),(2262,905),(2276,948),(2230,972),(2188,948),nr(2150,950)],gmax=.14,wob=.2),'green')
add('rings-rock',route([nr(165,175),(164,146)],wob=.1),'green')
add('oceanside-beach',spline([(566,1206),(640,1217),(700,1224),(760,1231),(820,1226),(866,1214)],12),'black')
add('lake-placid',route([TR,(1160,676),(1240,640),(1300,606),(1316,592)],gmax=.10,sm=2.2),'black')
add('lake-placid-closed',route([(1322,590),(1392,528),(1436,470),(1386,470),(1292,512),(1178,586),(1098,664),TR],gmax=.12,sm=2.2),'closed')
add('ketchup-springs',route([nr(330,905),(326,916)],wob=.1),'green')
add('old-faithful-order',route([nr(400,960),(404,960)],wob=.1),'green')
add('picky-point',route([nr(330,905),(230,960),(188,1080),(165,1232)],gmax=.12),'closed')
add('cheesecake-dome',route([nr(420,985),(470,900),(516,868)],gmax=.16),'black')
add('hyperbolic-basin',route([nr(2030,440),(2150,330),(2160,200)],gmax=.18,gk=5.,ice=14.),'black')
add('croissant',spline([(392,1330),(388,1372),(410,1398),(440,1402),(470,1384),(478,1352)],10),'green')
# a shortcut that is longer than the thing it is short for
add('adiabatic',route([(972,470),(900,470),(842,480),(820,420),(812,382),(860,360),(sx,sy)],gmax=.22,gk=4.,ice=.0,sm=2.,seed=12),'black')
# 33 switchbacks
A,B=np.array([1492.,398.]),np.array([1428.,196.]); d=(B-A)/np.hypot(*(B-A)); nrm=np.array([-d[1],d[0]]); n=33; sw=[A-d*14]
for k in range(n+1):
    u=(k+.5)/(n+1); am=(19-9*u)*(1+.18*np.sin(k*2.3)); c=A+(B-A)*u+nrm*6*np.sin(u*5); sw.append(c+nrm*am*(1 if k%2 else -1))
sw.append(B+d*10); add('childs',smoothline(np.array(sw),1.0,step=.4),'black',eps=.08); print('hairpins',n); log('trails')
json.dump(T,open(OUT+'/trails.json','w'))
# ------------------------------------------------------------------ 966 that go nowhere
J=(1262,742); jx,jy=col(J); wob=fbm(NX,NY,0,0,1,1/16.,3,seed=77); cost=1+1.3*(wob+.45).clip(0)+5.*(H>6)+4*smooth(3.5,1.,near_w); cost=np.where(wet,1e9,cost).astype(F)
D,pr=paths(z,cost,S*MU,jy*NX+jx,.20,3.); pr=pr.ravel(); Dr=D.ravel()
rng=np.random.default_rng(966); N=966; ends=[]; bx,by=np.empty(N),np.empty(N); 
inside_=(X>14)&(X<W-14)&(Y>14)&(Y<HH-14)&(~wet)&(near_w>4)&(D<1e8)&(H<6); cand=np.nonzero(inside_.ravel())[0]
r_of=lambda d:9.+.026*np.minimum(d,2200)
for scale in (1.3,1.2,1.1,1.02,.95,.88,.82,.76,.7,.64,.58):
    pick=rng.choice(cand,60000)
    for c in pick:
        if len(ends)==N: break
        j,i_=divmod(int(c),NX); d=Dr[c]; 
        if d<16: continue
        m=len(ends); r=r_of(d)*scale
        if m and ((bx[:m]-i_)**2+(by[:m]-j)**2).min()<r*r: continue
        bx[m],by[m]=i_,j; ends.append(int(c))
    print('scale',scale,len(ends))
    if len(ends)==N: break
assert len(ends)==N
ends.sort(key=lambda c:-Dr[c]); seen=set([jy*NX+jx]); br=[]
for c in ends:
    P=[c]
    while P[-1] not in seen:
        n_=int(pr[P[-1]]); 
        if n_<0: break
        P.append(n_)
    seen.update(P); br.append(P[::-1])
# smooth each cell toward the junction, so branches still meet their trunks exactly
cells=sorted(seen,key=lambda c:Dr[c]); pos={}; 
for c in cells: pos[c]=np.array([c%NX-M,c//NX-M],float)
for _ in range(2):
    new={}
    for c in cells:
        p_=int(pr[c]); new[c]=pos[c] if p_<0 or p_ not in new else .30*pos[c]+.70*new[p_]
    pos=new
cl=[]; tot=0
for P in br:
    q_=rdp(np.array([pos[c] for c in P]),.42); 
    if len(q_)<2: q_=np.array([pos[P[0]],pos[P[-1]]+.5])
    cl.append((float(Dr[P[0]]),float(Dr[P[-1]]),q_)); tot+=len(q_)
cl.sort(key=lambda b:b[0]); print('points',tot,'max dist',max(b[1] for b in cl)); 
# compact text: start distance, then half-unit integers, deltas, in base 36-ish
def enc(v):   # signed -> printable pair-free varint, base 45 with sign folded
    v=v*2 if v>=0 else -v*2-1; A_='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz()*+-.:;<=>?@[]^_{|}~!#$%/'; b=44; s=''
    while v>=b: s+=A_[b+v%b]; v//=b
    return s+A_[v]
o=[]
for d0,d1,P in cl:
    I=np.round(P*2).astype(int); s=enc(int(d0))+enc(int(max(1,d1-d0)))+enc(len(I))+enc(int(I[0,0]))+enc(int(I[0,1])); 
    for d in np.diff(I,axis=0): s+=enc(int(d[0]))+enc(int(d[1]))
    o.append(s)
s=''.join(o); open(OUT+'/closed.txt','w').write(s); print('closed bytes',len(s)); log('closed')
np.save(OUT+'/closed.npy',np.array([(b[0],b[1],np.asarray(b[2]).tolist()) for b in cl],dtype=object),allow_pickle=True)
