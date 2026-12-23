"""The panorama above the paper: the same ground as the map, seen from over the campground, lit from the south-west.
python3 pano.py out.png scale [name=value ...]"""
import sys,ctypes as C,subprocess,time,json; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *
D=__file__.rsplit('/',1)[0]; subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC','-o',D+'/libpano.so',D+'/pano.c','-lm'])
L=C.CDLL(D+'/libpano.so'); t0=time.time(); out=sys.argv[1]; sc=float(sys.argv[2]); SS=2 if sc>=1 else 1
o=dict(cx=1420.,cy=900.,ch=2900.,tx=890.,ty=310.,fov=50.,hor=.16,ex=1.25,haze=1500.,rough=.6,cut=0.); o.update({k:float(v) for k,v in (a.split('=') for a in sys.argv[3:])})
q=np.load(D+'/s3.npz'); z=(q['z']+q['h'].astype(F)).astype(F); b=np.load(D+'/s2b.npz'); sea=b['sea']; z[sea]=0; cut=lambda a:np.ascontiguousarray(a[40:3040,40:4840])
ice=cut(q['h'].astype(F)); wat=cut(sea|b['water']); z=cut(z)/25.; fd=cut(np.load(D+'/fd.npy').astype(F))
col=np.ascontiguousarray(np.asarray(Image.open(D+'/../view/lit.png').convert('RGB')).astype(F).transpose(2,0,1))
zm=z*25.; IL=np.clip((.55*(shade(gauss(zm,5),12.5,205,45,1.25)-.707)+.45*(shade(gauss(zm,22),12.5,205,45,2.0)-.707))*1.55+.56,0,1).astype(F); patchy=fbm(4800,3000,0,0,.5,1/70.,4,seed=77)
W=int(2000*sc)*SS; Hh=int(860*sc)*SS; f=W/2/np.tan(np.radians(o['fov']/2)); yaw=float(np.arctan2(o['tx']-o['cx'],o['ty']-o['cy'])); hor=o['hor']*Hh
fp=lambda a:a.ctypes.data_as(C.c_void_p); fl=C.c_float; cam=[fl(o['cx']),fl(o['cy']),fl(o['ch']/25.),fl(yaw),fl(f),fl(hor),fl(o['ex'])]
B=[np.full((Hh,W),v,F) for v in (0,0,0,1e9)]
L.view(fp(np.ascontiguousarray(z.astype(F))),4800,3000,fl(.5),*cam,W,Hh,fl(60),fl(5200),fl(.0011 if sc>=1 else .002),*[fp(a) for a in B]); X,Y,G,T=B; g=T<1e8; print('view',round(time.time()-t0,1))
def samp(a): r=np.zeros((Hh,W),F); L.sample(fp(np.ascontiguousarray(a.astype(F))),4800,3000,fl(.5),W*Hh,fp(X),fp(Y),fp(T),fp(r)); return r
im=np.stack([samp(col[k]) for k in range(3)],-1); det=np.zeros((Hh,W),F); L.detail(W*Hh,fp(X),fp(Y),fp(G),fp(T),fl(f),fp(det))
sl=np.hypot(*grad(gauss(zm,3),12.5)); rock=samp(gauss((smooth(.35,.05,fd)*(ice<6)*(~wat)*np.maximum(smooth(.42,.8,sl),smooth(1250,1600,zm))).astype(F),2.)); icy=samp(gauss((ice>=6).astype(F),1.2)); wood=samp(fd)
lum=im.mean(-1,keepdims=True); im*=(1+(det*rock*o['rough'])[...,None]); im*=(1+(det*icy*.10)[...,None])
il=samp(IL)[...,None]; wf=np.clip(wood*1.6,0,1)[...,None]*.8; im=im*(1-wf)+(np.array((66,94,84),F)*(1-il)+np.array((142,160,98),F)*il)*wf        # forest floor
yy=(np.arange(Hh,dtype=F)/hor)[:,None]; FOG=np.array((226,233,232),F)
hz=1-np.exp(-np.maximum(T-300,0)/o['haze']); im=im*(1-hz[...,None])+FOG*hz[...,None]
# sky
t=np.clip(yy,0,1)**1.35*np.ones((1,W),F); S_=np.array((112,166,206),F)*(1-t[...,None])+FOG*t[...,None]
k=1/(sc*SS); n1=fbm(W,Hh,0,0,k,1/380.,6,seed=int(o.get('cs',5))); st=np.linspace(0,1,Hh)[:,None]*0
n=fbm(W,Hh,0,0,k,1/300.,6,seed=int(o.get('cs',5)),gain=.55); vv=np.clip(yy,0,1.2); cl=smooth(-.05,.38,n*1.25-.05-1.1*np.abs(vv-.55)); sh_=fbm(W,Hh,0,-26,k,1/300.,6,seed=int(o.get('cs',5)),gain=.55); sd_=np.clip(.5+(n-sh_)*1.6,0,1)[...,None]
CL=np.array((205,216,226),F)*(1-sd_)+np.array((255,254,249),F)*sd_; S_=S_*(1-.92*cl[...,None])+CL*(.92*cl[...,None])
im=np.where(g[...,None],im,S_).astype(F)
# the lake: a dim, broken reflection of the far shore
wa=samp(wat.astype(F))>.5; wa&=g
rp=fbm(W,Hh,0,0,1.,1/60.,3,seed=31); ry=(np.arange(Hh)[:,None]*np.ones((1,W))).astype(int); top=np.where(wa.any(0),wa.argmax(0),Hh)[None,:]; bl_=np.stack([gauss(im[...,k],3*sc*SS) for k in range(3)],-1)
dn=np.clip(ry-top,0,None); jx=(np.arange(W)[None,:]+(fbm(W,Hh*6,0,0,1.,1/90.,2,seed=8)[::6][:Hh]*7*sc*SS).astype(int)).clip(0,W-1); rr=np.clip(top-(dn*1.7).astype(int),0,Hh-1); ref=bl_[rr,np.broadcast_to(jx,(Hh,W))]
streak=fbm(W,Hh*14,0,0,1.,1/(130.*sc*SS),4,seed=15)[::14][:Hh]; al=.42*np.exp(-dn/(110.*sc*SS))*smooth(0,3,dn)+.05; im=np.where(wa[...,None],im*(1-al[...,None])+ref*np.array((.86,.98,1.04),F)*al[...,None]+streak[...,None]*13,im).astype(F)
# conifers
rng=np.random.default_rng(4); P=[]
for sp,d0,d1 in ((1.15,40,620),(1.6,620,1000),(2.5,1000,1700)):
    gx,gy=np.meshgrid(np.arange(0,2400,sp),np.arange(0,1500,sp)); gx=gx.ravel()+rng.uniform(-.5,.5,gx.size)*sp; gy=gy.ravel()+rng.uniform(-.5,.5,gy.size)*sp
    ax,ay=gx-o['cx'],gy-o['cy']; tt=ax*np.sin(yaw)+ay*np.cos(yaw); sd=np.abs(ax*np.cos(yaw)-ay*np.sin(yaw)); m=(tt>d0)&(tt<=d1)&(sd<tt*W/2/f+8); gx,gy,tt=gx[m],gy[m],tt[m]
    i=np.clip((gy*2).astype(int),0,2999); j=np.clip((gx*2).astype(int),0,4799); m=(rng.random(gx.size)<np.clip(fd[i,j]*1.5,0,.97))&~wat[i,j]; gx,gy,tt,i,j=gx[m],gy[m],tt[m],i[m],j[m]
    P.append(np.stack([gx,gy,z[i,j],rng.uniform(.75,1.35,gx.size)*sp**.5*1.25*np.interp(z[i,j]*25,[0,900,1500],[1,1,.55]),np.clip(IL[i,j]+.22*patchy[i,j]+rng.normal(0,.09,gx.size),0,1),tt],0))
P=np.concatenate(P,1); P=P[:,np.argsort(-P[5])].astype(F); cnt=C.c_int(0); im=np.ascontiguousarray(im)
L.trees(P.shape[1],*[fp(np.ascontiguousarray(P[k])) for k in range(5)],*cam,W,Hh,fl(o['haze']),fp(FOG),fp(T),fp(im),C.byref(cnt)); print('trees',P.shape[1],cnt.value,round(time.time()-t0,1))
I=Image.fromarray(np.clip(im,0,255).astype(np.uint8))
if SS>1: I=I.resize((W//SS,Hh//SS),Image.LANCZOS)
I.save(out,quality=93); np.save(D+'/pano_t.npy',T[::SS,::SS])
def where(x,y,h):
    ax,ay=x-o['cx'],y-o['cy']; t=ax*np.sin(yaw)+ay*np.cos(yaw); s_=-(ax*np.cos(yaw)-ay*np.sin(yaw)); px=W/2+f*s_/t; py=hor+f*(o['ch']/25-h/25*o['ex'])/t; i,j=int(np.clip(py,0,Hh-1)),int(np.clip(px,0,W-1)); return round(float(100*px/W),2),round(float(100*py/Hh),2),bool(t>0 and T[min(i+3,Hh-1),j]>t*.99-2)
TR=json.load(open(D+'/trails.json'))
def route(k,stop=None):
    pts=np.asarray(TR[k]['pts'],float); r=[]; prev=False
    for (x,y),(x2,y2) in zip(pts[:-1],pts[1:]):
        n=max(1,int(np.hypot(x2-x,y2-y)/1.2))
        for a in range(n):
            u=x+(x2-x)*a/n; v=y+(y2-y)*a/n; h=float(z[int(np.clip(v*2,0,2999)),int(np.clip(u*2,0,4799))])*25; px,py,ok=where(u,v,h); r.append((px,py,ok))
    return r
json.dump({k:route(k) for k in ('mount-nilpotent','adiabatic')},open(D+'/pano_trail.json','w'))
print('yaw',round(float(np.degrees(yaw)),1),'summit',where(890.5,309.5,2612),'lake',where(1240,590,78),'columbia',where(1095,722,80),'junction',where(1262,752,150))
