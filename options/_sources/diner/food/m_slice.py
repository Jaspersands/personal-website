from sdf import *; from stage import Stage
import time,sys
t0=time.time()
H=.028
g=Grid((-1.0,-3.2,-1.0),(7.2,3.2,1.7),H); X,Y,Z=g.X,g.Y,g.Z   # local: X along the slice, tip at 0
A=np.radians(20.5); R=5.55
r=length(X,Y); th=np.arctan2(Y,X)
n1=fbm(X,Y,Z*0,1.1,3,3); n2=fbm(X,Y,Z*0,.55,2,9)
# wedge distance in plan, tip slightly rounded
wedge=np.maximum(np.abs(Y)*np.cos(A)-X*np.sin(A), r-R)
def plan(off): 
    a=np.abs(Y)*np.cos(A)-(X-off*2.2)*np.sin(A); return smax(a,r-R,.25)
bend=-.10*np.clip(1.6-X,0,2)**2
Zb=Z-bend
base=extrude(plan(.12)+.06,Zb,.0,.26,.09)
# crust: fat irregular roll
cr=.60+.10*np.sin(th*17+1)+.07*np.sin(th*31)+.05*n1
crust=length(r-(R+.18)-.05*np.sin(th*11),(Z-.50)*1.08)-cr
crust=smax(crust,(np.abs(th)-A*1.035)*r,.22)
crust=crust-.05*fbm(X,Y,Z,2.6,2,5)
crust=smin(crust,smax(base,r-R+.0,.1),.12)
base=smax(base,r-(R-.25),.05)
# cheese, melted: lumpy sheet, wavy edge, drips
wob=.10*n1+.05*np.sin(X*3.1+Y)
top=.50+.10*n1+.07*n2+.05*np.exp(-((r-R+.55)/.3)**2)
cheese=extrude(plan(-.02)-.05+wob,Zb,.16,.46,.13)
cheese=smax(cheese,Zb-top,.10)
cheese=smax(cheese,r-R+.10,.15)
def edge(u,side,out=.05): # point on slice edge at distance u from the tip
    return np.array([u*np.cos(A),side*u*np.sin(A)+side*out])
drips=[(.55,-1,.42,.13),(1.28,-1,1.02,.17),(1.74,-1,.55,.13),(2.62,-1,.50,.20),(3.25,-1,1.28,.19),(3.72,-1,.72,.13),(4.62,-1,.62,.17),(1.3,1,.4,.13),(3.0,1,.4,.13)]
for u,s,l,w in drips:
    p=edge(u,s,.04); q=edge(u,s,.12)
    zz=-.10*max(1.6-p[0],0)**2
    c=capsule(X,Y,Z,(p[0],p[1]*.9,.34+zz),(q[0],q[1],.22-l+zz),w*1.05,w*.78)
    b=sphere(X,Y,Z,(q[0],q[1]+s*.01,.22-l+zz),w*1.02)
    c=smin(c,b,.12); cheese=smin(cheese,c,.22)
# pepperoni cups
pep=[(1.72,.03,.50,.3),(2.92,-.55,.57,1.2),(3.12,.66,.55,2.1),(4.28,-.02,.60,.9),(4.55,-1.18,.52,.2),(4.52,1.18,.55,1.7)]
def hz(x,y):
    i=int(round((x-g.lo[0])/H)); j=int(round((y-g.lo[1])/H)); col=cheese[i,j,:]; k=np.where(col<0)[0]; return g.ax[2][k[-1]] if len(k) else .4
S=Stage('slice',size=1300,elev=56,azim=0,span=9.4,target=(.55,-.55,.35))
PH=np.radians(37)
def place(v):
    x,y=v[:,0]-3.35,v[:,1]; o=v.copy(); o[:,0]=x*np.cos(PH)-y*np.sin(PH); o[:,1]=x*np.sin(PH)+y*np.cos(PH); o[:,2]=v[:,2]+1.0; return o
def put(d,name,mat,**k):
    v,f=g.mesh(d); S.addnp(name,place(v),f,mat,**k)
allp=None
for i,(px,py,pr,ph) in enumerate(pep):
    z0=hz(px,py)-.02
    x,y=X-px,Y-py; tilt=.10*np.cos(ph)*x+.10*np.sin(ph)*y
    rho=length(x,y)/(1+.05*np.sin(3*np.arctan2(y,x)+ph)+.03*np.sin(5*np.arctan2(y,x)-ph)); z=Z-z0-tilt
    prof=[(0,.0),(pr*.62,.012),(pr*.86,.055),(pr*.98,.135),(pr*1.03,.205)]
    d=None
    for a,b in zip(prof[:-1],prof[1:]):
        ex,ez=b[0]-a[0],b[1]-a[1]; t=np.clip(((rho-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez),0,1)
        q=length(rho-a[0]-t*ex,z-a[1]-t*ez)-.036; d=q if d is None else np.minimum(d,q)
    lim=.150+.05*np.sin(np.arctan2(y,x)+ph*2)+.018*np.sin(np.arctan2(y,x)*5+ph)
    put(np.maximum(d,z-lim),f'pep{i}','pep',gloss=.3); put(np.maximum(d,lim-z),f'char{i}','char',gloss=.35)
    oil=np.maximum(rho-pr*(.60+.07*np.sin(np.arctan2(y,x)*2+ph)),np.abs(z-.045)-.02); put(oil,f'oil{i}','oil',gloss=.06)
    cheese=smax(cheese,-(np.maximum(rho-pr*.9,-(z-.0))),.05)   # sit into the cheese
    cheese=smax(cheese,-(np.maximum(rho-pr*.98,-(z-.06))),.05)
put(base,'base','dough'); put(crust,'crust','crust',gloss=.5)
v,f=g.mesh(cheese); c=v[f].mean(1)
nz=fbm(c[:,0],c[:,1],c[:,2],1.15,3,21)+.35*fbm(c[:,0],c[:,1],c[:,2],4.0,2,5)
tan=(nz>.23)&(c[:,2]>.25)
S.addnp('cheese',place(v),f[~tan],'cheese',gloss=.18); S.addnp('tan',place(v),f[tan],'tan',gloss=.22)
S.light(energy=1500,loc=(-7,6,11),size=3.2,fill=.42)
print('model',time.time()-t0)
r=S.passes(ground=0,samples=40); print({k:v.shape for k,v in r.items()},time.time()-t0)
