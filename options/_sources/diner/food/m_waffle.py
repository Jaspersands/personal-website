from sdf import *; from stage import Stage
H=.03; P=.56; NX,NY=11,13; ax,ay=NX*P/2+.26,NY*P/2+.26
g=Grid((-ax-.7,-ay-.7,-.05),(ax+.7,ay+.7,1.9),H); X,Y,Z=g.X,g.Y,g.Z
n1=fbm(X,Y,Z*0,.7,2,4); Xw=X+.03*n1; Yw=Y+.03*fbm(X,Y,Z*0,.7,2,14); Zw=Z-.04*n1
def rr(x,y,bx,by,r):
    qx,qy=np.abs(x)-bx+r,np.abs(y)-by+r; return np.minimum(np.maximum(qx,qy),0)+length(np.maximum(qx,0),np.maximum(qy,0))-r
edge=rr(Xw,Yw,ax+.03*n1,ay,.42)
body=extrude(edge,Zw,0,1.0,.17)
fx=(Xw+NX*P/2)/P; fy=(Yw+NY*P/2)/P
u=(np.mod(fx,1)-.5)*P; w=(np.mod(fy,1)-.5)*P
inr=(fx>0)&(fx<NX)&(fy>0)&(fy<NY)
half=.175+.055*(Zw-.42)/.6
q=rr(u,w,half,half,.05); q=np.where(inr,q,9.)
hole=np.maximum(q,.44-Zw)
waf=smax(body,-hole,.05)
S=Stage('waffle',size=1300,elev=56,azim=0,span=10.8,target=(0,0,.4)); RZ=-32
def put(d,name,mat,**k):
    v,f=g.mesh(d); S.addnp(name,move(v,rz=RZ),f,mat,**k)
v,f=g.mesh(waf); c=v[f].mean(1); fl=(c[:,2]<.60)&(np.abs(c[:,0])<NX*P/2)&(np.abs(c[:,1])<NY*P/2)&(c[:,2]>.3)
S.addnp('waf',move(v,rz=RZ),f[~fl],'waffle',gloss=.45); S.addnp('floor',move(v,rz=RZ),f[fl],'pocket',gloss=.45)
# syrup: pockets fill first, then it runs over the ridges and off the near edge
bx,by=.45,-.9
nb=fbm(X,Y,Z*0,1.0,3,40)
core=length((X-bx)*.95,(Y-by)*.8)-1.35+.55*nb
stream=np.maximum(np.abs(X-(bx+.25+.18*np.sin(Y*1.9)))-(.36+.14*nb),np.maximum(Y-by,-(Y+ay+.18)))
core=smin(core,stream,.4)
wide=core-.42+.25*nb
fill=np.maximum(np.maximum(wide,q-.0),np.maximum(Zw-.86,.42-Zw)); 
over=extrude(core,Zw,.9,1.10,.09)
syr=np.minimum(np.where(inr,fill,9.),over)
for x0,l,w0 in ((bx+.18,.72,.20),(bx+.62,.34,.13)):
    x1=x0; d=capsule(X,Y,Z,(x1,-ay-.02,.98),(x1+.03,-ay-.10,.98-l),w0,w0*.85); syr=smin(syr,d,.16)
v,f=g.mesh(syr); S.addnp('syrup',move(v,rz=RZ),f,'syrup',gloss=.07)
gb=Grid((-1.2,-1.2,-.2),(1.2,1.2,.8),.02); x,y=rot2(gb.X,gb.Y,.0)
bt=roundbox(gb.X,gb.Y,gb.Z,(0,0,.18),(.52,.52,.17),.08)+.012*fbm(gb.X,gb.Y,gb.Z,2,2,3)
melt=ellipsoid(gb.X,gb.Y,gb.Z,(.05,-.08,-.0),(.82,.74,.07))
v,f=gb.mesh(smin(bt,melt,.10)); S.addnp('butter',move(move(v,rz=14),(bx-.1,by+.62,1.12),rz=0)@rotm(z=RZ).T,f,'butter',gloss=.2)
S.light(energy=2300,loc=(-8.5,7,13),size=3.6,fill=.40)
S.passes(ground=0)
