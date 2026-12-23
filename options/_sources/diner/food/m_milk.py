from sdf import *; from stage import Stage
S=Stage('milk',size=1300,elev=24,azim=0,span=7.4,target=(.15,0,2.55))
def tube(nm,prof,mat,n=200,**k):
    v,f=lathe(prof,n); S.addnp(nm,v,f,mat,**k); return v,f
wall=lambda z:np.interp(z,[0,.35,1.0,3.0,4.9],[1.02,.98,1.06,1.28,1.52])
zs=np.linspace(.34,4.12,60); body=[(0,.34)]+[(wall(z)-.05,z) for z in zs]
v,f=lathe(body,220); c=v[f].mean(1); S.addnp('milk',v,f,'milk',gloss=.08)
zt=4.12; g=Grid((-1.6,-1.6,3.8),(1.6,1.6,4.7),.03); r=length(g.X,g.Y)
foam=np.maximum(r-(wall(4.12)-.06),np.abs(g.Z-4.10)-.10); rng=np.random.default_rng(5)
for i in range(42):
    a=rng.uniform(0,6.28); q=(wall(4.12)-.2)*np.sqrt(rng.uniform(0,1)); b=sphere(g.X,g.Y,g.Z,(q*np.cos(a),q*np.sin(a),4.17),rng.uniform(.08,.20)); foam=smin(foam,b,.05)
v,f=g.mesh(foam); S.addnp('foam',v,f,'foam',gloss=.2)
base=catmull([(0,.02),(.92,.02),(1.06,.06),(1.04,.20),(.98,.35),(.0,.36)],10); tube('base',base,'glass',gloss=.05)
zs=np.linspace(4.12,4.90,24); P=[(wall(z),z) for z in zs]+[(wall(4.9)-.03,4.95),(wall(4.9)-.09,4.93)]+[(wall(z)-.08,z) for z in zs[::-1]]; tube('rim',P,'glass',gloss=.05)
# straw with a stripe
a,b=np.array([.10,.55,1.2]),np.array([1.05,-.62,6.55]); L=np.linalg.norm(b-a); d=(b-a)/L; s1=np.cross(d,[0,0,1]); s1/=np.linalg.norm(s1); s2=np.cross(d,s1)
nu,nv=400,40; u=np.linspace(0,1,nu); p=np.linspace(0,2*np.pi,nv,endpoint=False)
V=a+u[:,None,None]*(b-a)+.135*(np.cos(p)[None,:,None]*s1+np.sin(p)[None,:,None]*s2); v=V.reshape(-1,3); f=gridfaces(nu,nv,True)
uu=u[f[:,0]//nv]; pp=p[f[:,0]%nv]; st=np.mod(uu*L*1.35+pp/(2*np.pi),1)<.48; keep=v[f].mean(1)[:,2]>4.0
S.addnp('straw',v,f[st&keep],'stripe',gloss=.2); S.addnp('straw2',v,f[~st&keep],'straw',gloss=.2)
S.light(energy=1500,loc=(-7,-1.5,10),size=2.6,fill=.42)
S.passes(ground=0)
