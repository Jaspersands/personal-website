from sdf import *; from stage import Stage
S=Stage('bagel',size=1200,elev=46,azim=0,span=8.4,target=(.1,.1,.8)); H=.034
R,rr_=1.42,.84
g=Grid((-2.6,-2.6,-1.0),(2.6,2.6,1.2),H); X,Y,Z=g.X,g.Y,g.Z
n=fbm(X,Y,Z,.8,2,3); n2=fbm(X,Y,Z,3.2,2,9)
rho=length(X,Y)
t=length(rho-R,Z/.90)*1.0-(rr_+.05*n+.012*n2)
bot=smax(t,Z-0.0,.05)
# spread
top=extrude(np.abs(rho-R)-.70+.10*fbm(X,Y,Z*0,1.4,2,40)+.03*np.sin(7*np.arctan2(Y,X)),Z,.0,.20+.05*np.sin(5*np.arctan2(Y,X)+3*rho)+.05*fbm(X,Y,Z*0,2.2,2,44),.085)
drip=capsule(X,Y,Z,(-.55,-2.05,.05),(-.60,-2.30,-.42),.17,.14); top=smin(top,drip,.18)
drip=capsule(X,Y,Z,(.62,-2.02,.05),(.68,-2.24,-.20),.13,.12); top=smin(top,drip,.16)
def put(d,nm,mat,t_,rx=0,ry=0,rz=0,sel=None,**k):
    v,f=g.mesh(d); w=move(v,t_,rx=rx,ry=ry,rz=rz)
    if sel is None: S.addnp(nm,w,f,mat,**k)
    else:
        c=v[f].mean(1); s=sel(c)
        S.addnp(nm,w,f[~s],mat,**k); S.addnp(nm+'c',w,f[s],'crumb',gloss=.6)
put(bot,'bot','crust',(-.55,-.72,.78),rz=20,sel=lambda c:c[:,2]>-.035,gloss=.22); put(top,'spread','spread',(-.55,-.72,.78),rz=20,gloss=.07)
up=smax(t,-Z,.05)
put(up,'up','crust',(1.05,1.30,1.32),rx=30,ry=16,rz=10,sel=lambda c:c[:,2]<.035,gloss=.20)
S.light(energy=1700,loc=(-7,5.5,11),size=3.2,fill=.40)
S.passes(ground=0)
