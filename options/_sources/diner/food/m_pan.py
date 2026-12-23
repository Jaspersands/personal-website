from sdf import *; from stage import Stage
# pan pizza with a d=5 surface code on it: 25 pepperoni (data qubits), 16 square checks, 8 half-round ones
H=.034; C=1.5; D=5; hw=C*2+1.32
g=Grid((-hw-.3,-hw-.3,-.1),(hw+.3,hw+.3,1.75),H); X,Y,Z=g.X,g.Y,g.Z
def rr(x,y,b,r): 
    qx,qy=np.abs(x)-b+r,np.abs(y)-b+r; return np.minimum(np.maximum(qx,qy),0)+length(np.maximum(qx,0),np.maximum(qy,0))-r
n1=fbm(X,Y,Z*0,.9,3,4); n2=fbm(X,Y,Z*0,2.4,2,8)
wall=rr(X,Y,hw-.05+.05*n1,1.0)
body=extrude(wall,Z,0,1.0+.05*n1,.22)
rim=length(rr(X,Y,hw-.42,.8),(Z-1.02)*.95)-(.36+.07*n1+.03*n2)
crust=smin(body,rim,.2)
topz=1.02+.045*n1+.02*n2
S=Stage('pan',size=1300,elev=60,azim=0,span=12.6,target=(0,0,.5))
RZ=24
def put(d,name,mat,**k):
    v,f=g.mesh(d); S.addnp(name,move(v,rz=RZ),f,mat,**k)
inner=rr(X,Y,hw-.62,.75)
cheese=extrude(inner+.02*n2,Z,.6,1.0,.05); cheese=smax(cheese,Z-topz,.05)
pts=[(-2*C+C*i,-2*C+C*j) for j in range(D) for i in range(D)]
# faces by check type
v,f=g.mesh(cheese); c=v[f].mean(1); w1=.07*fbm(c[:,0],c[:,1],c[:,2]*0,1.6,2,31); w2=.07*fbm(c[:,0],c[:,1],c[:,2]*0,1.6,2,57)
x,y=c[:,0]+w1,c[:,1]+w2; i=np.floor((x+2*C)/C).astype(int); j=np.floor((y+2*C)/C).astype(int)
ins=(np.abs(x)<2*C)&(np.abs(y)<2*C)
u=((x+2*C)/C)%1-.5; w=((y+2*C)/C)%1-.5; core=np.maximum(np.abs(u),np.abs(w))<.47
kind=np.full(len(c),0)
kind[ins&core&((i+j)%2==0)]=1; kind[ins&core&((i+j)%2==1)]=2
for k in range(4):   # boundary half discs
    cx=-2*C+C*(k+.5)
    if k%2==1: kind[(y>2*C)&(length(x-cx,(y-2*C))<C*.44)]=1
    if k%2==0: kind[(y<-2*C)&(length(x-cx,(y+2*C))<C*.44)]=1
    if k%2==0: kind[(x>2*C)&(length(y-cx,(x-2*C))<C*.44)]=2
    if k%2==1: kind[(x<-2*C)&(length(y-cx,(x+2*C))<C*.44)]=2
for k,m in ((0,'cheese'),(1,'sauce'),(2,'mozz')): S.addnp('top'+m,move(v,rz=RZ),f[kind==k],m,gloss=.2)
put(smax(crust,-extrude(inner+.0,Z,.95,2.2,.05),.05),'crust','crust',gloss=.45)
rng=np.random.default_rng(4)
odd=12+1+5  # the burnt one
for q,(px,py) in enumerate(pts):
    pr=.50+rng.uniform(-.02,.03); ph=rng.uniform(0,6.28); jx,jy=rng.uniform(-.04,.04,2)
    gx=Grid((px-.75,py-.75,.8),(px+.75,py+.75,1.5),.024); x,y=gx.X-px-jx,gx.Y-py-jy; a=np.arctan2(y,x)
    rho=length(x,y)/(1+.035*np.sin(3*a+ph)+.02*np.sin(5*a-ph)); z=gx.Z-1.03-.05*(np.cos(ph)*x+np.sin(ph)*y)
    prof=[(0,.02),(pr*.6,.03),(pr*.86,.065),(pr*1.0,.15)]; d=None
    for p0,p1 in zip(prof[:-1],prof[1:]):
        ex,ez=p1[0]-p0[0],p1[1]-p0[1]; t=np.clip(((rho-p0[0])*ex+(z-p0[1])*ez)/(ex*ex+ez*ez),0,1)
        e=length(rho-p0[0]-t*ex,z-p0[1]-t*ez)-.036; d=e if d is None else np.minimum(d,e)
    lim=.125+.05*np.sin(a+ph)
    b=q==odd
    for dd,nm in ((np.maximum(d,z-lim),'pep'),(np.maximum(d,lim-z),'char')):
        if dd.min()<0:
            vv,ff=gx.mesh(dd); S.addnp(f'{nm}{q}',move(vv,rz=RZ),ff,'burnt' if b else nm,gloss=.3)
    oil=np.maximum(rho-pr*(.52+.06*np.sin(2*a+ph)),np.abs(z-.06)-.02); vv,ff=gx.mesh(oil); S.addnp(f'oil{q}',move(vv,rz=RZ),ff,'burnt2' if b else 'oil',gloss=.06)
S.light(energy=2600,loc=(-9,7.5,14),size=4,fill=.42)
S.passes(ground=0)
