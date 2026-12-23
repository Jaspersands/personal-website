import sys,time; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *
from geo import *
OUT=__file__.rsplit('/',1)[0]; MU=M_PER_U
t0=time.time(); log=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
q=np.load(OUT+'/s2a.npz'); M1=60
S=.5; M=20; NX=int((W+2*M)/S); NY=int((HH+2*M)/S); X0=Y0=-M; dx=S*MU
def up(a): return resample(a,X0+M1,Y0+M1,S,NX,NY)
def ij(x,y): return (np.asarray(x)-X0)/S,(np.asarray(y)-Y0)/S
def N(freq,oct,seed,gain=.5,kind=0): return fbm(NX,NY,X0,Y0,S,freq,oct,seed=seed,gain=gain,kind=kind)
class Win:   # local window so stamps stay cheap
    def __init__(s,x,y,r):
        s.a=max(0,int((x-r-X0)/S)); s.b=min(NX,int((x+r-X0)/S)); s.c=max(0,int((y-r-Y0)/S)); s.d=min(NY,int((y+r-Y0)/S)); s.sl=(slice(s.c,s.d),slice(s.a,s.b))
        s.y,s.x=np.mgrid[s.c:s.d,s.a:s.b].astype(F); s.x=s.x*S+X0; s.y=s.y*S+Y0
    def n(s,freq,oct,seed): return fbm(s.b-s.a,s.d-s.c,s.a*S+X0,s.c*S+Y0,S,freq,oct,seed=seed)
def polydist(w,pts):
    P=np.asarray(pts,float); d=np.full(w.x.shape,1e9,F); v=np.zeros(w.x.shape,F)
    for k in range(len(P)-1):
        a,b=P[k],P[k+1]; ab=b[:2]-a[:2]; t=np.clip(((w.x-a[0])*ab[0]+(w.y-a[1])*ab[1])/max((ab**2).sum(),1e-9),0,1); dd=np.hypot(w.x-a[0]-t*ab[0],w.y-a[1]-t*ab[1]); m=dd<d; d[m]=dd[m]
        if P.shape[1]>2: v[m]=(a[2]+(b[2]-a[2])*t)[m]
    return d,v
def polysd(w,pts):   # signed distance to closed polygon, negative inside
    P=np.asarray(pts,float); d,_=polydist(w,np.vstack([P,P[:1]])); ins=np.zeros(w.x.shape,bool)
    for k in range(len(P)):
        a,b=P[k],P[(k+1)%len(P)]; c=((a[1]>w.y)!=(b[1]>w.y)); 
        with np.errstate(divide='ignore',invalid='ignore'): ins^=c&(w.x<(b[0]-a[0])*(w.y-a[1])/(b[1]-a[1]+1e-12)+a[0])
    return np.where(ins,-d,d)
z=up(q['z']); sd=up(q['sd']); plat=np.clip(up(q['plat']),0,1); flat=np.clip(up(q['flat']),0,1)
sd+=N(1/6.,4,201)*2.2; sea=sd<0; z=np.where(sea,0,np.maximum(z,1.5)).astype(F)
hi=smooth(150,1100,z)
z+=np.where(sea,0,N(1/9.,5,202,gain=.6)*(1.6+15*hi)*(1-.7*plat)*(1-flat)); z=np.maximum(z,np.where(sea,0,1.2)).astype(F); log('up')
water=np.zeros((NY,NX),bool); lakes={}
def put_lake(name,w,sdl,level,shore=.9,blend=14.):
    """flat water where sdl<0, banks eased toward the level around it"""
    zz=z[w.sl]; d=np.clip(sdl,0,None); bank=level+shore+d*1.35*(1+d/22.); k=smooth(blend,0,d); zz=np.where(sdl<0,level,np.where(zz<bank,zz+(bank-zz)*smooth(blend*1.6,0,d),zz+(np.minimum(zz,bank+d*d*.55)-zz)*k)); z[w.sl]=zz; water[w.sl]|=sdl<0; lakes[name]=level
# Lake Placid
w=Win(1258,580,200); c=spline(LAKE_PLACID,10); d,hw=polydist(w,c); sdl=d-hw*(1+.40*w.n(1/34.,2,211))-w.n(1/13.,3,212)*5*smooth(4,16,hw)
cz=[z[int((y-Y0)/S),int((x-X0)/S)] for x,y,_ in c]; lvl=float(np.percentile(cz,18)); put_lake('Lake Placid',w,sdl,lvl); log('placid',lvl)
# Duck Pond
w=Win(*DUCK_AT,95); dk=spline([(x*DUCK_SCALE+DUCK_AT[0],y*DUCK_SCALE+DUCK_AT[1]) for x,y in DUCK],10,closed=True); sdl=polysd(w,dk[::2]); lvl=float(np.percentile(z[w.sl][sdl<0],25)); put_lake('Duck Pond',w,sdl,lvl,blend=10); log('duck',lvl)
# the two dots
for k,(x,y,r) in enumerate(DOTS):
    w=Win(x,y,48); sdl=np.hypot(w.x-x,w.y-y)-r; lvl=float(np.median(z[w.sl][sdl<4])); put_lake('Dot %d'%(k+1),w,sdl,lvl-2,blend=9)
log('dots')
# Cheesecake Dome: smooth, pale, steep shoulders, a faint crust ring
x,y,r,h=DOME; w=Win(x,y,70); d=np.maximum(0,np.hypot((w.x-x)*1.0,(w.y-y)*1.06)+w.n(1/26.,3,221)*3); b0=float(np.median(z[w.sl][d<r*1.2])); prof=np.clip(1-(d/r)**4.2,0,1)**.62
crust=5*np.exp(-((d-r*.80)/1.7)**2); zs=gauss(z[w.sl],26)*.62+b0*.38; dome=zs+h*prof+crust+6*w.n(1/8.,3,222)*prof; z[w.sl]=np.where(d<r,dome,z[w.sl]+(np.minimum(z[w.sl],zs+18)-z[w.sl])*smooth(r+15,r,d)); domez=float(z[w.sl].max()); log('dome',b0,domez)
# Rings Rock: two rings hanging from two straps that leave the top of the sheet
for x,y,r in RINGS:
    w=Win(x,y-60,150); d=np.hypot(w.x-x,w.y-y); b0=gauss(z[w.sl],10); ring=np.exp(-((d-r*.78)/3.6)**2)*92*(1+.18*w.n(1/7.,3,231)); strap=np.exp(-((w.x-x-1.2*w.n(1/18.,2,232))/1.7)**2)*30*smooth(y-r+2,y-r-6,w.y)
    k=smooth(r+20,r+2,d); zz=z[w.sl]; zz=zz+(b0-zz)*k; z[w.sl]=(zz+np.maximum(ring,strap)).astype(F)
log('rings')
# The Arcade: parallel fins of red rock
x,y=ARCHES; w=Win(x,y,70); an=np.radians(28); u=(w.x-x)*np.cos(an)+(w.y-y)*np.sin(an); v=-(w.x-x)*np.sin(an)+(w.y-y)*np.cos(an); fins=np.zeros_like(u)
nz=w.n(1/16.,3,240)*2.1
for k in range(6):
    c=(k-2.5)*9.4; l=(37,30,41,34,38,26)[k]; o=(3,-6,2,8,-4,5)[k]; e=np.abs(v-c-nz-1.2*np.sin(u/11.+k)); f=smooth(2.5,1.5,e)*smooth(l,l-3,np.abs(u-o)); gap=1-.92*np.exp(-((u-o-(9,-11,14,-6,-15,7)[k])/2.6)**4); fins=np.maximum(fins,f*(104+16*np.sin(k*3.1))*gap)
z[w.sl]+=fins*(1+.12*w.n(1/5.,3,249)); FINS=np.zeros((NY,NX),F); FINS[w.sl]=fins; log('arcade')
# Croissant Island, freshly rolled
c_=CROISSANT; w=Win(c_['c'][0],c_['c'][1],90); ax,ay=w.x-c_['c'][0],w.y-c_['c'][1]; r=np.hypot(ax,ay); an=(np.degrees(np.arctan2(ay,ax))-c_['open']+540)%360-180; s_=np.abs(an)/180.; wl=c_['w']*np.sqrt(np.clip((s_-.17)/.83,0,1))+1e-3
lob=np.abs(np.cos(np.pi*4.5*(1-s_)+.18*(r-c_['R'])/c_['w']))**.55; prof=np.sqrt(np.clip(1-((r-c_['R'])/(wl*1.02))**2,0,1)); cz_=150*prof*(.34+.66*lob)*(.45+.55*smooth(.2,.8,s_)); m=(~sea[w.sl])&(r<80); z[w.sl]=np.where(m,np.maximum(cz_,1.5),z[w.sl])
# dunes: JaspersCoolDirt
x,y,rx,ry=DUNES; w=Win(x,y,90); e=np.hypot((w.x-x)/rx,(w.y-y)/ry); ph=(w.x*.62+w.y*.78)/7.2+w.n(1/30.,3,251)*2.3; saw=(ph-np.floor(ph)); du=np.where(saw<.72,saw/.72,(1-saw)/.28); z[w.sl]+=du*13*smooth(1.05,.55,e)*(1+.5*w.n(1/16.,2,252)); 
# 24 sinkholes: the proof debts
rng=np.random.default_rng(24); x,y,rx,ry=SINKHOLES; pts=[]
while len(pts)<24:
    a=rng.uniform(0,2*np.pi); r=np.sqrt(rng.uniform(0,1)); c=(x+rx*r*np.cos(a),y+ry*r*np.sin(a),rng.uniform(2.7,5.2))
    if all(np.hypot(c[0]-o[0],c[1]-o[1])>c[2]+o[2]+4.5 for o in pts): pts.append(c)
for (x,y,r) in pts:
    w=Win(x,y,14); d=np.hypot(w.x-x,w.y-y)/r; z[w.sl]-=(6+r*4.4)*np.clip(1-d**2.6,0,1)**.8-1.6*np.exp(-((d-1.12)/.18)**2)
SINK=pts; log('sinkholes',len(pts))
# the plain
w=Win(2010,630,360); fl=flat[w.sl]; tl=118+(w.y-610)*-.012+w.n(1/70.,3,261)*2.2+w.n(1/9.,2,262)*.35; z[w.sl]=z[w.sl]*(1-fl)+tl*fl
fr=spline(FLATS_RIVER,10); d,_=polydist(w,fr); z[w.sl]=np.where(water[w.sl],z[w.sl],z[w.sl]-4.5*np.exp(-(d/2.4)**2)*smooth(0,.3,fl)); log('flats')
# droplets: coarse gullies, then fine ones
soft=(np.clip(.75+.8*N(1/22.,4,271),.15,1.7)*(1-.62*plat)*(1-.98*flat)*(.38+.62*smooth(220,850,z+plat*600))).astype(F)
fixed=(sea|water); w=Win(DOME[0],DOME[1],70); soft[w.sl]*=smooth(DOME[2]*.95,DOME[2]*1.25,np.hypot(w.x-DOME[0],w.y-DOME[1])); w=Win(180,60,150)
fx=fixed.astype(np.uint8); fx[:6]=1; fx[-6:]=1; fx[:,:6]=1; fx[:,-6:]=1
dens=np.clip(.10+.9*smooth(60,520,z),0,1).astype(F); keep=np.zeros((NY,NX),F); w=Win(432,1356,90); keep[w.sl]=(np.hypot(w.x-432,w.y-1356)<80)*1.
for x,y,r in RINGS: w=Win(x,y-60,150); keep[w.sl]=np.maximum(keep[w.sl],smooth(r+9,r+1,np.hypot(w.x-x,w.y-y))); keep[w.sl]=np.maximum(keep[w.sl],smooth(6,2,np.abs(w.x-x))*(w.y<y))
w=Win(*ARCHES,70); keep[w.sl]=np.maximum(keep[w.sl],smooth(48,38,np.hypot(w.x-ARCHES[0],w.y-ARCHES[1]))); w=Win(SINKHOLES[0],SINKHOLES[1],100); keep[w.sl]=np.maximum(keep[w.sl],smooth(1.4,1.0,np.hypot((w.x-SINKHOLES[0])/SINKHOLES[2],(w.y-SINKHOLES[1])/SINKHOLES[3])+.5*w.n(1/24.,3,291)))
w=Win(DUNES[0],DUNES[1],90); keep[w.sl]=np.maximum(keep[w.sl],smooth(1.2,.9,np.hypot((w.x-DUNES[0])/DUNES[2],(w.y-DUNES[1])/DUNES[3])))
zk=z.copy(); soft*=(1-keep)
z=droplets(z,soft,fx,.10*NX*NY,life=70,inertia=.18,cap=5,ero=.30,dep=.18,evap=.012,radius=4,zscale=dx,seed=11,density=dens); log('drops coarse',np.abs(z-zk).max())
z=droplets(z,soft,fx,.42*NX*NY,life=45,inertia=.10,cap=5,ero=.33,dep=.2,evap=.02,radius=2,zscale=dx,seed=12,density=dens); log('drops fine',np.abs(z-zk).max())
z=z*(1-keep)+zk*keep; z[water]=zk[water]; z[sea]=0
# the Stress Fracture: a clean break with the south side dropped a little
w=Win(1308,552,170); fp=[]; r2=np.random.default_rng(5)
for k in range(len(FRACTURE)-1):
    a,b=np.array(FRACTURE[k],float),np.array(FRACTURE[k+1],float); n=np.array([-(b-a)[1],(b-a)[0]])/np.hypot(*(b-a))
    for t in np.linspace(0,1,5,endpoint=False): fp.append(a+(b-a)*t+n*r2.uniform(-1.7,1.7))
fp.append(np.array(FRACTURE[-1],float)); d,_=polydist(w,fp); s_=(w.y-552)*.42-(w.x-1308)*.9; tap=smooth(160,118,np.hypot(w.x-1308,w.y-552)); z[w.sl]=np.where(water[w.sl],z[w.sl],z[w.sl]+tap*(np.where(s_>0,-7,7)*np.exp(-d/9)-34*np.exp(-(d/1.35)**2))).astype(F); FP=np.array(fp)
# talus: nothing stands steeper than rock can
crit=(1.15+.5*N(1/30.,3,281)).astype(F)+.6*(keep>.3)+plat*.9; z=thermal(z,crit.astype(F),fx,dx,6,.8); log('talus')
# calibrate: the summit is 2,612 and the pass is 143
j,i_=np.unravel_index(np.argmax(np.where((np.mgrid[0:NY,0:NX][1]*S+X0<1300),z,0)),z.shape); top=float(z[j,i_]); f_=(2612-900)/(top-900); z=np.where(z>900,900+(z-900)*f_,z).astype(F); SUM=(i_*S+X0,j*S+Y0); log('summit',SUM,top,'->',z[j,i_])
print('others max',np.where((np.mgrid[0:NY,0:NX][1]*S+X0>1500),z,0).max())
np.savez(OUT+'/s2b.npz',z=z,sd=sd.astype(F),sea=sea,water=water,plat=plat,flat=flat,keep=keep,fins=FINS,summit=SUM,sink=np.array(SINK),fract=FP,domez=domez); import json; json.dump(lakes,open(OUT+'/lakes.json','w')); log('saved')
from preview import quick
quick(z,dx,sea|water,OUT+'/../view/s2b.jpg')
