from sdf import *; from stage import Stage
H=.036
S=Stage('duck',size=1200,elev=30,azim=0,span=8.4,target=(0,0,1.35))
g=Grid((-3.0,-1.9,-.2),(2.9,1.9,4.2),H); X,Y,Z=g.X,g.Y,g.Z
body=ellipsoid(X,Y,Z,(.15,0,1.02),(1.78,1.28,1.02))
chest=sphere(X,Y,Z,(-.85,0,1.12),1.02)
tail=capsule(X,Y,Z,(1.25,0,1.30),(2.28,0,2.16),.52,.10)
b=smin(smin(body,chest,.5),tail,.55)
neck=capsule(X,Y,Z,(-1.02,0,1.7),(-1.12,0,2.65),.62,.60)
b=smin(b,neck,.42)
head=ellipsoid(X,Y,Z,(-1.20,0,2.98),(.92,.82,.84))
b=smin(b,head,.12)
b=smax(b,-(Z-.12),.12)
tuft=capsule(X,Y,Z,(-1.0,0,3.75),(-.72,0,4.0),.16,.05); b=smin(b,tuft,.16)
def wing(s):
    xx,zz=rot2(X-.45,Z-1.42,np.radians(14)); w=ellipsoid(xx,Y-s*1.12,zz,(0,0,0),(1.12,.30,.60))
    tip=ellipsoid(xx,Y-s*1.12,zz,(.95,0,.18),(.62,.20,.30)); w=smin(w,tip,.25)
    for k in (0,1): 
        gr=capsule(xx,Y-s*1.12,zz,(.25+.35*k,s*.28,-.30+.2*k),(1.35+.05*k,s*.22,-.02+.24*k),.05); w=smax(w,-gr,.05)
    return w
w=np.minimum(wing(-1),wing(1))
RZ=24
def put(d,nm,mat,**k):
    v,f=g.mesh(d); S.addnp(nm,move(v,(.1,0,.18),rz=RZ),f,mat,**k)
put(b,'body','duck',gloss=.16); put(w,'wing','duck',gloss=.16)
xb,zb=rot2(X+2.02,Z-2.78,np.radians(-10))
top=ellipsoid(xb,Y,zb-.05-.16*np.clip(-xb,0,1)**2,(0,0,0),(.66,.52,.15)); bot=ellipsoid(xb,Y,zb+.16,(.06,0,0),(.50,.42,.10))
put(top,'bill','bill',gloss=.2); put(bot,'bill2','bill',gloss=.2)
for s in (-1,1):
    put(sphere(X,Y,Z,(-1.58,s*.60,3.16),.155),f'eye{s}','eye',gloss=.05)
addplate(S,3.5,.40,bands=((.80,.83),(.86,.945)))
# parsley and orange: garnish only
def orange(cx,cy,rz,k):
    v,f=lathe([(0,.13),(.60,.13),(.60,0),(0,0)],90); a=np.arctan2(v[:,1],v[:,0]); 
    gg=Grid((-.8,-.8,-.05),(.8,.8,.25),.018); r=length(gg.X,gg.Y); d=np.maximum(np.maximum(r-.68,-gg.Y-.02),np.abs(gg.Z-.09)-.08)
    vv,ff=gg.mesh(d); c=vv[ff].mean(1); rr=np.hypot(c[:,0],c[:,1]); an=np.degrees(np.arctan2(c[:,1],c[:,0])); 
    seg=np.minimum(np.mod(an,36),36-np.mod(an,36))*np.pi/180*rr
    kind=np.where((rr<.55)&(seg>.028)&(c[:,2]>.12),1,np.where((rr<.60)&(c[:,2]>.12),2,0)); w=move(vv,(cx,cy,.26),rz=rz,rx=16)
    for q,nm in ((0,'peel'),(1,'orange'),(2,'pith')): S.addnp(f'{nm}{k}',w,ff[kind==q],nm,gloss=.15)
orange(-1.55,-2.05,18,0); orange(-.75,-2.42,-8,1)
rng=np.random.default_rng(8)
gp=Grid((-.9,-.6,-.1),(.9,.6,.8),.03); d=None
for i in range(26):
    a=rng.uniform(0,6.28); r=rng.uniform(0,.55); q=sphere(gp.X,gp.Y,gp.Z,(r*np.cos(a)*1.1,r*np.sin(a)*.6,.16+.36*(1-r/.6)*rng.uniform(.6,1)),rng.uniform(.10,.17)); d=q if d is None else np.minimum(d,q)
d=d-.04*noise(gp.X,gp.Y,gp.Z,9,3); v,f=gp.mesh(d); S.addnp('parsley',move(v,(1.25,-2.35,.22),rz=12),f,'green',gloss=.5)
S.light(energy=1700,loc=(-7,1.5,11),size=3.2,fill=.42)
S.passes(ground=0)
