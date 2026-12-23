from sdf import *; from stage import Stage
import bpy, math
from mathutils import Vector
S=Stage('view',size=1240,elev=5,azim=0,span=4.05,target=(-.16,0,1.00),lens=45,aspect=1.12)
rng=np.random.default_rng(4)
def sweep(P,r,n=14,closed=False,cap=True):
    P=np.asarray(P,float); m=len(P); r=np.broadcast_to(np.asarray(r,float),(m,)); T=np.gradient(P,axis=0)
    if closed: T=np.roll(P,-1,0)-np.roll(P,1,0)
    T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12; u=np.cross(T[0],[0,0,1.0]); 
    if np.linalg.norm(u)<1e-3: u=np.cross(T[0],[0,1.0,0])
    u/=np.linalg.norm(u); U=[]
    for i in range(m):
        u=u-T[i]*(u@T[i]); u/=np.linalg.norm(u); U.append(u.copy())
    U=np.array(U); W=np.cross(T,U); a=np.linspace(0,2*np.pi,n,endpoint=False)
    V=P[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*U[:,None]+np.sin(a)[None,:,None]*W[:,None]); v=V.reshape(-1,3)
    f=gridfaces(m,n,True)
    if closed: i=np.arange(n); j=(i+1)%n; f=np.concatenate([f,np.stack([(m-1)*n+i,i,j,(m-1)*n+j],-1)])
    elif cap:
        a0=len(v); v=np.concatenate([v,[P[0]],[P[-1]]]); i=np.arange(n); j=(i+1)%n; f=np.concatenate([f,np.stack([np.full(n,a0),j,i,i],-1),np.stack([np.full(n,a0+1),(m-1)*n+i,(m-1)*n+j,(m-1)*n+j],-1)])
    return v,f
# ───── the bike, facing right ─────
lean=math.radians(7); BX,BY=.18,0.0
def place(v): 
    v=np.asarray(v,float).copy(); y,z=v[:,1].copy(),v[:,2].copy(); v[:,1]=y*math.cos(lean)+z*math.sin(lean); v[:,2]=-y*math.sin(lean)+z*math.cos(lean)
    a=math.radians(-13); x,y=v[:,0]-.53,v[:,1].copy(); v[:,0]=x*math.cos(a)-y*math.sin(a)+BX+.53; v[:,1]=x*math.sin(a)+y*math.cos(a)+BY; return v
def put(nm,vf,mat,gloss=.18,smooth=True): v,f=vf; S.addnp(nm,place(v),f,mat,gloss=gloss,smooth=smooth)
def tube(nm,P,r,mat,n=14,curve=False,**k): put(nm,sweep(catmull(P,10) if curve else P,r,n),mat,**k)
def circle(c,R,n=90): a=np.linspace(0,2*np.pi,n,endpoint=False); return np.stack([c[0]+R*np.cos(a),np.full(n,c[1]),c[2]+R*np.sin(a)],-1)
R=.35; RH=(0,0,R); FH=(1.07,0,R); BB=(.44,0,.275); ST=(.285,0,.79); HT=(.845,0,.875); HB=(.895,0,.715)
for nm,c,ph in (('r',RH,.1),('f',FH,.3)):
    put('tire'+nm,sweep(circle(c,.332),.0215,16,True),'tire'); put('rim'+nm,sweep(circle(c,.300),.0125,10,True),'rim')
    for i in range(16):
        a=ph+i*np.pi/8; s=.018*(1 if i%2 else -1); tube(f'spoke{nm}{i}',[(c[0]+.02*np.cos(a+.9),s,c[2]+.02*np.sin(a+.9)),(c[0]+.297*np.cos(a),0,c[2]+.297*np.sin(a))],.0042,'spoke',8)
    tube('hub'+nm,[(c[0],-.05,c[2]),(c[0],.05,c[2])],.020,'steel')
def mid(a,b,t): return tuple(np.array(a)+(np.array(b)-np.array(a))*t)
tube('top',[ST,HT],.0165,'frame'); tube('down',[BB,HB],.019,'frame'); tube('seat',[BB,ST],.0165,'frame'); tube('head',[(.832,0,.915),(.903,0,.69)],.022,'frame')
for s in(-1,1):
    tube(f'cs{s}',[(BB[0]-.03,s*.03,BB[2]),(0,s*.055,R)],.010,'frame'); tube(f'ss{s}',[(ST[0],s*.018,ST[2]-.02),(0,s*.055,R)],.009,'frame')
    tube(f'fork{s}',[(.905,s*.028,.69),(.955,s*.052,.54),(1.01,s*.055,.43),FH[:1]+(s*.055,)+FH[2:]],.012,'frame',curve=True)
tube('post',[ST,(.255,0,.925)],.0125,'steel')
# saddle
g=Grid((.02,-.11,.86),(.48,.11,1.06),.006); X,Y,Z=g.X,g.Y,g.Z; t=np.clip((X-.08)/.32,0,1); hw=.070*(1-smooth(.05,.75,t))+.016; top=.985+.018*(1-t)**3+.006*np.sin(t*6)
d=np.maximum(np.maximum(np.abs(Y)-hw-.012,Z-top),(top-.055-.022*(1-t))-Z); d=np.maximum(d,np.maximum(.075-X,X-.395)); d=smax(d,(np.abs(Y)-hw)*.8+(Z-top)*.8+.004,.02); put('saddle',g.mesh(d.astype(np.float32)),'dark',gloss=.25)
# stem, drop bars, tape, levers
tube('stem',[(.832,0,.915),(.835,0,.945),(.925,0,.965)],.013,'steel')
for s in(-1,1):
    tube(f'bar{s}',[(.925,0,.965),(.925,s*.10,.965),(.930,s*.185,.968),(.965,s*.212,.965),(1.03,s*.215,.945),(1.052,s*.217,.895),(1.025,s*.219,.845),(.965,s*.22,.828),(.905,s*.22,.832)],.0155,'tape',curve=True)
    tube(f'hood{s}',[(1.02,s*.214,.955),(1.065,s*.214,.985),(1.085,s*.214,1.005)],(.019,.018,.012),'dark',curve=False)
    tube(f'lever{s}',[(1.07,s*.214,.985),(1.095,s*.215,.935),(1.082,s*.216,.875)],.0065,'steel',curve=True)
# cranks, chainring, chain
def disc(c,R,y0,y1,n=60): P=[(0,y0),(R,y0),(R,y1),(0,y1)]; v,f=lathe(P,n); w=np.stack([v[:,0]+c[0],v[:,2]+c[1],v[:,1]+c[2]],-1); return w,f[:,::-1]
put('ring',disc(BB,.088,-.062,-.054),'steel',smooth=False); put('ringin',disc(BB,.062,-.064,-.052),'dark',smooth=False); put('cog',disc(RH,.045,-.058,-.05),'steel',smooth=False)
tube('chain1',[(BB[0],-.058,BB[2]+.088),(0,-.055,R+.045)],.0065,'dark',8); tube('chain2',[(BB[0],-.058,BB[2]-.088),(.03,-.055,R-.10),(0,-.055,R-.045)],.0065,'dark',8)
a=math.radians(-38); ca,sa=math.cos(a),math.sin(a); tube('crankR',[(BB[0],-.075,BB[2]),(BB[0]+.17*ca,-.085,BB[2]+.17*sa)],.012,'steel'); tube('crankL',[(BB[0],.075,BB[2]),(BB[0]-.17*ca,.085,BB[2]-.17*sa)],.012,'steel')
def rbox(nm,c,b,r,mat,h=.007,rz=0,ry=0,taper=0,**k):
    q=max(b)+.03; g=Grid((-b[0]-.03,-b[1]-.03,-b[2]-.03),(b[0]+.03,b[1]+.03,b[2]+.03),h); X=g.X/(1+taper*g.Z/b[2]); d=roundbox(X,g.Y,g.Z,(0,0,0),b,r); v,f=g.mesh(d.astype(np.float32)); put(nm,(move(v,c,ry=ry,rz=rz),f),mat,**k)
rbox('pedR',(BB[0]+.17*ca,-.125,BB[2]+.17*sa),(.042,.045,.011),.008,'dark',.004); rbox('pedL',(BB[0]-.17*ca,.125,BB[2]-.17*sa),(.042,.045,.011),.008,'dark',.004)
# racks and bags
for s in(-1,1):
    tube(f'rk{s}',[(.24,s*.05,.765),(-.24,s*.05,.765)],.0065,'steel',8); tube(f'rs{s}',[(-.05,s*.055,.76),(0,s*.06,R)],.0065,'steel',8); tube(f'rt{s}',[(-.21,s*.055,.76),(0,s*.06,R)],.0065,'steel',8)
    rbox(f'bag{s}',(-.045,s*.145,.535),(.155,.066,.185),.045,'bag',taper=-.10); rbox(f'lid{s}',(-.045,s*.145,.735),(.150,.050,.040),.034,'bagtop'); 
    for k,x in enumerate((-.11,.02)): rbox(f'strap{s}{k}',(x-.0,s*.145,.62),(.013,.0705,.150),.010,'dark',.005)
    rbox(f'fbag{s}',(1.075,s*.128,.395),(.118,.056,.145),.040,'bag',taper=-.10); rbox(f'flid{s}',(1.075,s*.128,.552),(.113,.043,.034),.030,'bagtop'); rbox(f'fstrap{s}',(1.075,s*.128,.45),(.012,.060,.125),.010,'dark',.005)
    tube(f'fr{s}',[(1.07,s*.06,.56),(FH[0],s*.06,R)],.0065,'steel',8)
# a rolled mat across the rack, and a dry bag on it
def roll(nm,c,R0,L,mat,ang=0):
    n=120; a=np.linspace(0,2*np.pi,n,endpoint=False); P=[(0,-L),(R0*.86,-L),(R0,-L+.02),(R0*1.0,0),(R0,L-.02),(R0*.86,L),(0,L)]; v,f=lathe(P,n); w=np.stack([v[:,0],v[:,2],v[:,1]],-1); w=move(w,c,rz=ang); put(nm,(w,f[:,::-1]),mat)
roll('mat',(-.10,0,.865),.092,.285,'mat',6); 
for k,y in enumerate((-.16,.16)): roll(f'ms{k}',(-.10-(.10*y*0),y,.865),.0955,.013,'dark',6)
g=Grid((-.20,-.20,.90),(.28,.20,1.16),.007); X,Y,Z=g.X,g.Y,g.Z; d=ellipsoid(X,Y,Z,(.035,0,1.015),(.185,.125,.085)); d=np.maximum(d,.925-Z)+.004*fbm(X,Y,Z,14,2,3); put('dry',g.mesh(d.astype(np.float32)),'dry')
# two bottles: one is water
def bottle(nm,a,b,r,mat,cap):
    a,b=np.array(a),np.array(b); P=[a,a+(b-a)*.08,a+(b-a)*.70,a+(b-a)*.80]; tube(nm,P,(r*.86,r,r,r*.60),mat,24); tube(nm+'c',[a+(b-a)*.80,a+(b-a)*.90,a+(b-a)*1.02],(r*.62,r*.56,r*.16),cap,20)
dn=np.array(HB)-np.array(BB); dn/=np.linalg.norm(dn); up=np.array([-dn[2],0,dn[0]]); p=np.array(BB)+dn*.17+up*.060; bottle('ket',p,p+dn*.235,.037,'ketchup','ketcap')
sn=np.array(ST)-np.array(BB); sn/=np.linalg.norm(sn); fw=np.array([sn[2],0,-sn[0]]); p=np.array(BB)+sn*.13+fw*.058; bottle('wat',p,p+sn*.225,.036,'water','dark')
# ───── the post it leans on, with a sign ─────
px,py=.30,.155
v,f=sweep([(px,py,0),(px,py,2.02)],.026,18); S.addnp('pole',v,f,'pole',gloss=.2)
def board(nm,c,b,r,mat,h=.006):
    g=Grid((-b[0]-.02,-b[1]-.02,-b[2]-.02),(b[0]+.02,b[1]+.02,b[2]+.02),h); v,f=g.mesh(roundbox(g.X,g.Y,g.Z,(0,0,0),b,r).astype(np.float32)); S.addnp(nm,move(v,c),f,mat,gloss=.2)
board('sign',(px,py-.045,1.86),(.36,.018,.17),.017,'sign'); board('signin',(px,py-.066,1.86),(.335,.004,.145),.004,'signin',.004)
# ───── ground, road, trees, mountains ─────
def ribbon(C,w,z,nm,mat,o=0):
    C=catmull(C,24); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.stack([-T[:,1],T[:,0]],-1); A=C+N*(o+w/2); B=C+N*(o-w/2); v=np.concatenate([np.c_[A,np.full(len(A),z)],np.c_[B,np.full(len(B),z)]]); n=len(C); i=np.arange(n-1); S.addnp(nm,v,np.stack([i,i+1,i+1+n,i+n],-1)[:,::-1],mat,smooth=False)
B=400; S.addnp('grass',[(-B,3.0,-.012),(B,3.0,-.012),(B,B,-.012),(-B,B,-.012)],[(0,1,2,3)],'grass',smooth=False)
for i,x in enumerate((-3.1,-1.15,1.85,3.9)): ribbon([(x,-4.6),(x,-1),(x,2.55)],.085,.004,f'bay{i}','edge')
S.addnp('lot',[(-B,-B,0),(B,-B,0),(B,3.2,0),(-B,3.2,0)],[(0,1,2,3)],'lot',smooth=False)
road=[(-60,7.4),(-14,7.6),(-5,8.6),(-.8,12),(.2,18),(-1.4,27),(-1.2,40),(1.5,60)]
ribbon(road,4.6,.004,'road','road'); ribbon(road,.16,.010,'line','line',.0); ribbon(road,.12,.010,'edge1','edge',2.05); ribbon(road,.12,.010,'edge2','edge',-2.05)
# conifers
def tree(x,y,h,nm,mat):
    vs=[];fs=[];o=0;n=11
    for k in range(6):
        z0=h*(.08+.145*k); z1=z0+h*.30; r=h*.20*(1-k/6.6); a=np.linspace(0,2*np.pi,n,endpoint=False)+rng.uniform(0,6); rr=r*(1+.24*(np.arange(n)%2)*1.0-.10)*rng.uniform(.88,1.12,n)
        v=np.concatenate([np.stack([x+rr*np.cos(a),y+rr*np.sin(a),np.full(n,z0)-.03*h*(np.arange(n)%2)],-1),[[x+rng.normal(0,.01*h),y,min(z1,h)]]]); vs.append(v); fs+= [(o+i,o+(i+1)%n,o+n) for i in range(n)]; o+=n+1
    S.addnp(nm,np.concatenate(vs),np.array(fs),mat,smooth=False,gloss=.6)
def inroad(x,y): 
    C=catmull(road,24); return np.min(np.hypot(C[:,0]-x,C[:,1]-y))<3.6
T=[]
for i in range(260):
    y=rng.uniform(24,62); x=rng.uniform(-.62,.62)*y*1.05
    if inroad(x,y): continue
    T.append((x,y,rng.uniform(1.5,2.7)*(1+.004*y)))
for x,y,h in [(5.6,17,2.3),(6.6,19,2.9),(4.9,20.5,2.1),(-7.2,17,2.8),(-8.4,18.5,2.3),(-6.4,20,2.2),(7.9,16.5,2.5),(8.8,18,3.0),(-9.6,16.2,2.7)]: T.append((x,y,h))
T.sort(key=lambda t:-t[1])
near=[t for t in T if t[1]<23]; far=[t for t in T if t[1]>=23]
VV=[];FF=[];o=0
def grab(ts,nm,mat):
    k=len(S.objs)
    for i,(x,y,h) in enumerate(ts): tree(x,y,h,f'{nm}{i}',mat)
    obs=S.objs[k:]; del S.objs[k:]; vs=[];fs=[];o=0
    for ob in obs:
        me=ob.data; v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); f=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',f); vs.append(v.reshape(-1,3)); fs.append(f.reshape(-1,3)+o); o+=len(me.vertices); bpy.data.objects.remove(ob)
    S.addnp(nm,np.concatenate(vs),np.concatenate(fs),mat,smooth=False,gloss=.6)
grab(far,'treesfar','pine'); grab(near,'treesnear','pine')
# mountains: ridged noise over a few big shapes
nx,ny=560,240; xs=np.linspace(-78,78,nx); ys=np.linspace(66,150,ny); X,Y=np.meshgrid(xs,ys,indexing='ij'); X=X.astype(np.float32); Y=Y.astype(np.float32); O=np.zeros_like(X)
def ridged(x,y,s,o,seed):
    v=0;a=.5;w=1
    for i in range(o):
        n=1-np.abs(noise(x,y,O+3.3,s*2**i,seed+i*7)); n=n*n*w; v=v+a*n; w=np.clip(n*1.6,0,1); a*=.5
    return v
base=0
for cx,cy,rx,ry,h in [(-36,104,26,24,15.5),(-15,118,20,24,19.0),(9,100,19,22,13.0),(31,114,22,24,16.0),(55,108,22,22,14),(-62,110,24,22,13)]:
    q=np.hypot((X-cx)/rx,(Y-cy)/ry); base=np.maximum(base,h*np.clip(1-q,0,1)**.9)
Zm=base*(.34+1.02*ridged(X,Y,.055,5,11))+1.8*ridged(X,Y,.05,4,5)*np.clip((Y-66)/12,0,1)-.6
v=np.stack([X,Y,Zm],-1).reshape(-1,3); f=gridfaces(nx,ny); c=v[f].mean(1); n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,3]]-v[f[:,0]]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; sl=np.abs(n[:,2])
snow=(c[:,2]>6.6+2.2*fbm(c[:,0],c[:,1],c[:,2]*0,.12,3,9)-2.6*(sl-.62))
S.addnp('rock',v,f[~snow],'rock',gloss=.6); S.addnp('snow',v,f[snow],'snow',gloss=.6)
# one sun, upper left and in front, so everything is lit the same way
l=bpy.data.lights.new('sun','SUN'); l.energy=3.6; l.angle=.03; o=bpy.data.objects.new('sun',l); S.sc.collection.objects.link(o); o.rotation_euler=(-Vector((-.98,-.34,.62))).to_track_quat('-Z','Y').to_euler()
S.light(energy=0.0,loc=(-7,-5,9),size=2,fill=.38)
S.passes(ground=None,samples=28)
