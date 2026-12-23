from sdf import *; from stage import Stage
S=Stage('cheesecake',size=1300,elev=40,azim=0,span=9.6,target=(0,0,.9)); H=.036
addplate(S,4.0,.42,bands=((.80,.83),(.86,.945)))
R=4.9; A=np.radians(19); h=1.72
g=Grid((-.4,-2.2,-.1),(5.4,2.2,2.4),H); X,Y,Z=g.X,g.Y,g.Z
r=length(X,Y); n=fbm(X,Y,Z*0,.9,3,5); n2=fbm(X,Y,Z,3.0,2,6)
plan=smax(np.abs(Y)*np.cos(A)-(X-.10)*np.sin(A),r-R,.08)
topz=h+.10*smooth(R-1.1,R-.15,r)-.05*smooth(1.2,0,r)+.03*n
cake=extrude(plan,Z,.36,3,.03); cake=smax(cake,Z-topz,.13); cake=np.maximum(cake,r-(R-.30))
crumb=extrude(plan-.03-.02*n2,Z,0,.40+.02*n,.05); back=np.maximum(np.maximum(extrude(plan-.03-.02*n2,Z,0,3,.05),-(r-(R-.32))),Z-(topz-.10+.05*n2))
crust=np.minimum(crumb,back)-.012*fbm(X,Y,Z,6,2,7)
RZ=-148
def P(v): 
    v=v-np.array([2.75,0,0]); return move(v,(.15,-.1,.18),rz=RZ)
v,f=g.mesh(cake); c=v[f].mean(1); rr=np.hypot(c[:,0],c[:,1]); up=c[:,2]>np.interp(rr,[0,5],[h-.16,h-.10])
m=fbm(c[:,0],c[:,1],c[:,2]*0,1.05,3,12)+.30*fbm(c[:,0],c[:,1],c[:,2]*0,3.6,2,15); br=smooth(2.6,4.6,rr)*.46
k=np.where(up,np.where(m+br>.50,3,np.where(m+br>.16,2,1)),0)
for q,nm in ((0,'cake'),(1,'top'),(2,'gold'),(3,'brown')):
    if (k==q).any(): S.addnp('ck'+nm,P(v),f[k==q],nm,gloss=.25)
v,f=g.mesh(crust); S.addnp('crust',P(v),f,'crust',gloss=.6)
# a fork, resting on the rim
gf=Grid((-3.3,-.6,-.4),(3.2,.6,.6),.026); x,y,z=gf.X,gf.Y,gf.Z
bend=.16*smooth(-.6,-1.7,x)-.10*smooth(-1.7,-3.0,x)*0-.05*np.cos(x*1.2)
zz=z-bend-.10*smooth(-2.0,-3.0,x)
def slab(d2,th): return np.maximum(d2,np.abs(zz)-th)
w=np.interp(x[:,0,0],[-1.9,-1.35,-.9,-.3,1.6,2.9],[.36,.33,.13,.085,.13,.20])[:,None,None]
handle=np.maximum(np.maximum(np.abs(y)-w,-(x+1.9)),x-3.0); d=handle
for i in range(4):
    yc=-.285+.19*i; d=np.minimum(d,np.maximum(np.maximum(np.abs(y-yc*np.interp(x,[-3.0,-1.9],[.93,1]))-np.interp(x,[-3.05,-2.9,-1.9],[.02,.05,.062]),x+1.8),-(x+3.05)))
d=smax(d,np.abs(zz)-.04,.03); v,f=gf.mesh(d); S.addnp('fork',move(v,(2.35,-2.05,.72),rz=62,ry=5),f,'steel',gloss=.12)
S.light(energy=1900,loc=(-7.5,2.5,12),size=3.2,fill=.42)
S.passes(ground=0)
