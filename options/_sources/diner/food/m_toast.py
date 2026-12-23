from sdf import *; from stage import Stage
H=.035
o=catmull([(-1.62,-1.72),(-.6,-1.80),(.6,-1.80),(1.62,-1.72),(1.72,-.7),(1.70,.35),(1.98,.80),(2.02,1.25),(1.72,1.68),(1.0,1.92),(0,2.0),(-1.0,1.92),(-1.72,1.68),(-2.02,1.25),(-1.98,.80),(-1.70,.35),(-1.72,-.7)],8,True)
S=Stage('toast',size=1200,elev=50,azim=0,span=9.2,target=(.1,0,1.0))
addplate(S,4.1,.42,bands=((.86,.945),))
rng=np.random.default_rng(3)
def slice_(k,t,rx=0,ry=0,rz=0,bite=None):
    g=Grid((-2.4,-2.2,-.2),(2.4,2.4,.7),H); X,Y,Z=g.X,g.Y,g.Z
    d2=poly2d(X[:,:,0],Y[:,:,0],o)[...,None]+0*Z
    n=fbm(X,Y,Z*0+k*3.1,1.2,3,k+5)
    if bite is not None:
        for bx,by,br in bite: d2=np.maximum(d2,-(length(X-bx,Y-by)-br))
    d=extrude(d2+.03*n,Z-.05*n,0,.44,.13)-.012*fbm(X,Y,Z+k,5,2,k)
    v,f=g.mesh(d); c=v[f].mean(1); 
    i=np.clip(((c[:,0]-g.lo[0])/H).round().astype(int),0,g.n[0]-1); j=np.clip(((c[:,1]-g.lo[1])/H).round().astype(int),0,g.n[1]-1)
    dd=d2[i,j,0]; m=fbm(c[:,0],c[:,1],c[:,2]*0+k*7.7,.95,3,k+90)
    top=c[:,2]>.36
    kind=np.where(top&(dd<-.36+.55*m),1,np.where(top&(dd<-.20),2,0))
    w=move(v,t,rx=rx,ry=ry,rz=rz)
    for q,nm in ((0,'crust'),(1,'burnt'),(2,'toast')):
        if (kind==q).any(): S.addnp(f'{nm}{k}',w,f[kind==q],nm,gloss=.5)
z=.30
for k,(dx,dy,rz,rx,ry) in enumerate([(-.25,.15,8,0,0),(.10,-.05,-9,1,1),(-.18,.10,15,-1,1),(.12,.12,-4,1.5,-1),(-.10,-.02,21,0,2)]):
    slice_(k,(dx,dy,z),rx=rx,ry=ry,rz=rz); z+=.47
slice_(7,(1.75,-2.25,.62),rx=-14,ry=-25,rz=-28,bite=[(1.75,1.75,.62),(1.12,2.18,.55),(2.15,1.12,.5)])
S.light(energy=1900,loc=(-7.5,5.5,12),size=3.4,fill=.40)
S.passes(ground=0)
