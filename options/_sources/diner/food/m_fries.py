import sys
from sdf import *; from stage import Stage
import bpy
S=Stage('fries',size=1200,elev=27,azim=-22,span=7.6,target=(.0,0,1.35))
rng=np.random.default_rng(21)
# paper boat: four flared walls, a little wobble in the rim
def boat():
    nu,nv=360,40; a=np.linspace(0,2*np.pi,nu,endpoint=False)
    def ring(hx,hy,p): c,s=np.cos(a),np.sin(a); r=(np.abs(c/hx)**p+np.abs(s/hy)**p)**(-1/p); return r*c,r*s
    x0,y0=ring(1.70,1.00,9); x1,y1=ring(2.45,1.62,9); V=[]; t=np.linspace(0,1,nv)
    for k in t:
        bow=.10*np.sin(np.pi*k); X=x0+(x1-x0)*(k+bow*.3); Y=y0+(y1-y0)*(k+bow*.3); Z=1.62*k+.05*np.sin(a*4+1)*k*k; V.append(np.stack([X,Y,Z+.04],-1))
    V=np.array(V); out=V.reshape(-1,3); inn=(V*np.array([.968,.955,1])+np.array([0,0,.015])).reshape(-1,3)
    f=gridfaces(nv,nu,True); per=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x1),np.diff(y1)))]); u=per[f[:,0]%nu]; w=(f[:,0]//nu)/nv*1.80
    chk=((np.floor(u/.45).astype(int)+np.floor(w/.45).astype(int))%2)==0
    S.addnp('tray',out,f[~chk],'tray',gloss=.4); S.addnp('check',out,f[chk],'check',gloss=.4); S.addnp('inside',inn,f[:,::-1],'tray',gloss=.4)
    e=np.arange(nu)+(nv-1)*nu; e2=np.roll(e,-1); n=len(out); S.addnp('rim',np.concatenate([out,inn]),np.stack([e,e2,e2+n,e+n],-1),'tray')
    b=[(0,0,.05)]+[(x,y,.05) for x,y in zip(x0,y0)]; S.addnp('floor',b,[(0,i+1,(i+1)%nu+1) for i in range(nu)],'tray')
boat()
def fry(L,w,h,bend):
    n=26; t=np.linspace(-1,1,n); m=20; q=np.linspace(0,2*np.pi,m,endpoint=False); p=5.0
    c,s=np.cos(q),np.sin(q); r=(np.abs(c)**p+np.abs(s)**p)**(-1/p); cy,cz=r*c*w/2,r*s*h/2
    V=[]
    for k in t:
        e=1-.10*max(0,abs(k)-.93)/.07; V.append(np.stack([np.full(m,k*L/2),cy*e+0,cz*e+bend*(k*k-.33)],-1))
    v=np.array(V).reshape(-1,3); f=gridfaces(n,m,True); a=len(v); v=np.concatenate([v,[[-L/2-.01,0,bend*.67]],[[L/2+.01,0,bend*.67]]])
    ends=[(a,(i+1)%m,i) for i in range(m)]+[(a+1,(n-1)*m+i,(n-1)*m+(i+1)%m) for i in range(m)]; return v,f,np.array(ends)
# let them fall into the tray (rigid bodies), then read where they ended up
sc=S.sc; bpy.ops.rigidbody.world_add(); sc.rigidbody_world.point_cache.frame_end=320; sc.gravity=(0,0,-9.8)
def box(name,c,b,rot=(0,0,0),kind='PASSIVE'):
    x,y,z=b; v=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.location=c; o.rotation_euler=rot
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.rigidbody.object_add(type=kind); o.select_set(False); o.rigid_body.collision_shape='BOX'; o.rigid_body.friction=.75; o.rigid_body.restitution=.02; o.rigid_body.collision_margin=.004; return o
import math
al=math.atan2(.75,1.62); be=math.atan2(.62,1.62)
def lean(k): return k/1.62
walls=[box('w0',(0,0,-.1),(3,3,.15))]
for nm,sx,sy in (('w1',1,0),('w2',-1,0),('w3',0,1),('w4',0,-1)):
    zc=1.25; hx=1.70+.75*zc/1.62; hy=1.00+.62*zc/1.62; t=.30
    if sx: walls.append(box(nm,(sx*(hx+t*math.cos(al)-.02),0,zc-t*math.sin(al)+.04),(t,2.6,1.75),(0,sx*al,0)))
    else: walls.append(box(nm,(0,sy*(hy+t*math.cos(be)-.02),zc-t*math.sin(be)+.04),(3.2,t,1.75),(-sy*be,0,0)))
N=64; F=[]
for i in range(N):
    L=rng.uniform(1.5,3.0); w=rng.uniform(.29,.36); h=rng.uniform(.27,.33); o=box(f'fr{i}',(rng.uniform(-.55,.55),rng.uniform(-.30,.30),1.6+i*.30),(L/2,w/2,h/2),(rng.uniform(-.4,.4),rng.uniform(-.5,.5),rng.normal(.1,.9)),'ACTIVE'); o.rigid_body.linear_damping=.35; o.rigid_body.angular_damping=.5; F.append((o,L,w,h,rng.uniform(-.09,.09)))
for fr in range(1,321): sc.frame_set(fr)
deps=bpy.context.evaluated_depsgraph_get(); k=0
for o,L,w,h,b in F:
    M=np.array(o.evaluated_get(deps).matrix_world)
    if M[2,3]<.02 or abs(M[0,3])>2.6 or abs(M[1,3])>1.9: continue
    v,f,e=fry(L*.985,w*.97,h*.97,b); W=v@M[:3,:3].T+M[:3,3]; tone='fry' if k%5 else 'fryd'; S.addnp(f'F{k}',W,f,tone,gloss=.22); S.addnp(f'E{k}',W,e,'end',gloss=.4); k+=1
print('fries kept',k,flush=True)
bpy.ops.rigidbody.world_remove()
for o in walls+[q[0] for q in F]: bpy.data.objects.remove(o)
S.light(energy=1500,loc=(-7.5,-2.5,10.5),size=2.6,fill=.40)
if len(sys.argv)>1:
    S.sc.render.resolution_percentage=40; S.size=480
    import numpy as np
S.passes(ground=0)
