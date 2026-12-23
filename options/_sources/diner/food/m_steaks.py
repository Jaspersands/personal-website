from sdf import *; from stage import Stage
S=Stage('steaks',size=1300,elev=52,azim=0,span=12.4,target=(0,-.1,.3))
addplate(S,4.35,.46,sx=1.36,bands=((.885,.95),))
H=.036
shapes=[[(-1.5,-.55),(-1.05,-1.05),(-.2,-1.18),(.65,-1.05),(1.35,-.75),(1.62,-.1),(1.35,.55),(.7,.92),(-.05,.86),(-.7,1.02),(-1.3,.75),(-1.62,.1)],
        [(-1.45,-.7),(-.7,-1.12),(.25,-1.08),(1.05,-1.1),(1.55,-.55),(1.5,.2),(.95,.62),(.35,1.05),(-.45,1.1),(-1.1,.8),(-1.55,.25),(-1.62,-.25)],
        [(-1.35,-.85),(-.55,-1.15),(.4,-1.1),(1.2,-.85),(1.65,-.2),(1.4,.45),(.75,.70),(.25,1.08),(-.5,1.12),(-1.2,.72),(-1.42,.05),(-1.62,-.4)]]
def steak(k,t,rz,sc=1.0):
    o=catmull(np.array(shapes[k])*sc,8,True)
    g=Grid((-2.2,-1.7,-.15),(2.2,1.7,1.0),H); X,Y,Z=g.X,g.Y,g.Z
    d2=poly2d(X[:,:,0],Y[:,:,0],o)[...,None]+0*Z; n=fbm(X,Y,Z*0+k*5,1.3,3,k+3); n2=fbm(X,Y,Z,4,2,k+8)
    d=extrude(d2+.03*n,Z-.04*n,0,.66,.20)-.018*n2
    a=np.radians(38); q=np.mod(X*np.cos(a)+Y*np.sin(a)+.02*n,.60)-.30
    groove=np.maximum(np.abs(q)-.055,.60-Z); d=smax(d,-groove,.04)
    v,f=g.mesh(d); c=v[f].mean(1); q=np.mod(c[:,0]*np.cos(a)+c[:,1]*np.sin(a),.60)-.30
    i=np.clip(((c[:,0]-g.lo[0])/H).round().astype(int),0,g.n[0]-1); j=np.clip(((c[:,1]-g.lo[1])/H).round().astype(int),0,g.n[1]-1); dd=d2[i,j,0]
    ang=np.degrees(np.arctan2(c[:,1],c[:,0])); m=fbm(c[:,0],c[:,1],c[:,2]*0+k,2.0,2,k+60)
    fat=(dd>-.27+.10*m)&(((ang>25)&(ang<172)))
    top=c[:,2]>.50; mark=top&(np.abs(q)<.085+.02*m)&(dd<-.10)
    side=(c[:,2]<.40)
    kind=np.where(mark&~fat,1,np.where(fat,2,np.where(side,3,0)))
    vein=(np.abs(fbm(c[:,0],c[:,1],c[:,2]*0+k*2.2,1.1,2,k+71)-.05)<.022)&top&(kind==0); kind[vein]=2
    w=move(v,t,rz=rz)
    for q_,nm in enumerate(('sear','mark','fat','side')):
        if (kind==q_).any(): S.addnp(f'{nm}{k}',w,f[kind==q_],nm,gloss=.28)
steak(0,(-2.35,.95,.20),14); steak(1,(2.30,1.02,.20),-22); steak(2,(.05,-1.65,.20),4,1.04)
S.light(energy=2700,loc=(-9,7,14),size=3.8,fill=.40)
S.passes(ground=0)
