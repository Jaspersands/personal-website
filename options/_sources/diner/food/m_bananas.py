from sdf import *; from stage import Stage
S=Stage('bananas',size=1200,elev=48,azim=0,span=7.6,target=(0,0,.6))
def banana(k,a0,R=3.0,arc=92,rad=.50,tilt=0,t=(0,0,0),rz=0,ph=0):
    nu,nv=150,60; u=np.linspace(0,1,nu); th=np.radians(-arc/2+arc*u)
    cx=R*np.sin(th); cz=-R*np.cos(th)+R      # smile curve in xz
    C=np.stack([cx,0*cx,cz],-1); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    B=np.array([0,1,0.]); N=np.cross(T,B)
    # radius: neck, body, blunt tip
    r=rad*np.interp(u,[0,.03,.10,.16,.24,.40,.60,.80,.92,.965,1.0],[.30,.27,.30,.52,.80,.98,1.0,.86,.52,.28,.20])
    r=np.convolve(np.pad(r,5,'edge'),np.ones(11)/11,'valid')
    p=np.linspace(0,2*np.pi,nv,endpoint=False); prof=1+.055*np.cos(5*p+ph)+.012*np.cos(10*p)
    V=C[:,None]+r[:,None,None]*prof[None,:,None]*(np.cos(p)[None,:,None]*N[:,None]+np.sin(p)[None,:,None]*B[None,None])
    v=V.reshape(-1,3); f=gridfaces(nu,nv,True); 
    v=np.concatenate([v,C[:1],C[-1:]]); i=np.arange(nv); j=(i+1)%nv; e0=np.stack([np.full(nv,nu*nv),j,i,i],-1); e1=np.stack([np.full(nv,nu*nv+1),(nu-1)*nv+i,(nu-1)*nv+j,(nu-1)*nv+j],-1)
    uu=u[(f[:,0]//nv)]; 
    v=move(v,rx=tilt); v=move(v,t,rz=rz)
    nn=noise(v[f][:,:,0].mean(1),v[f][:,:,1].mean(1),v[f][:,:,2].mean(1),5.0,k+3)
    mat=np.where(uu<.028+.01*nn,'tip',np.where(uu<.13+.05*nn,'stem',np.where(uu>.965+.01*nn,'tip',np.where(uu>.92+.03*nn,'stem','banana'))))
    for m in ('banana','stem','tip'):
        s=mat==m
        if s.any(): S.addnp(f'{m}{k}',v,f[s],m,gloss=.22)
    S.addnp(f'cap{k}',v,np.concatenate([e0,e1])[:,:3],'tip',gloss=.4)
# four from one hand, stem at the left
def rotabout(k,yaw,tilt,arc,R,rad,dz=0,ph=0):
    # move so the neck sits at the origin, then fan by yaw
    nu=2; a=np.radians(-arc/2); neck=np.array([R*np.sin(a),0,-R*np.cos(a)+R]); 
    n2=neck@rotm(x=tilt).T; n3=n2@rotm(z=yaw).T
    banana(k,0,R=R,arc=arc,rad=rad,tilt=tilt,t=(-2.25-n3[0],.55-n3[1],1.55-n3[2]+dz),rz=yaw,ph=ph)
rotabout(0,-34,34,96,2.75,.50,0,.3); rotabout(1,-15,20,98,2.85,.52,.10,1.1); rotabout(2,5,8,96,2.9,.52,.18,2.0); rotabout(3,25,-6,92,2.8,.49,.16,.7)
g=Grid((-3.4,-.4,.7),(-1.5,1.5,2.7),.03); d=capsule(g.X,g.Y,g.Z,(-2.30,.55,1.55),(-2.92,.72,1.98),.24,.17); d=smin(d,capsule(g.X,g.Y,g.Z,(-2.92,.72,1.98),(-3.02,.74,2.10),.19,.21),.1)
v,f=g.mesh(d); c=v[f].mean(1); s=c[:,0]<-2.93; S.addnp('hand',v,f[~s],'stem',gloss=.4); S.addnp('cut',v,f[s],'tip',gloss=.5)
S.light(energy=1500,loc=(-7,5.5,11),size=3.0,fill=.42)
S.passes(ground=0)
