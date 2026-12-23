from sdf import *; from stage import Stage
S=Stage('bell',size=1100,elev=27,azim=0,span=6.4,target=(0,0,1.15))
def tube(nm,prof,mat,n=220,**k):
    v,f=lathe(prof,n); S.addnp(nm,v,f,mat,**k)
# black flared foot
foot=catmull([(0,.02),(1.70,.02),(1.98,.05),(2.04,.16),(1.96,.27),(1.62,.40),(1.34,.55),(1.22,.66),(0,.67)],12); tube('foot',foot,'foot',gloss=.18)
# chrome dome with a rolled lip
t=np.linspace(0,np.pi/2,60); dome=[(1.62*np.cos(a)**.86,.92+1.28*np.sin(a)) for a in t]
lip=[(0,.80),(1.52,.80),(1.66,.79),(1.74,.83),(1.76,.89),(1.72,.93),(1.64,.93)]; tube('dome',[tuple(p) for p in catmull(lip,8)]+dome,'chrome',gloss=.05)
tube('collar',catmull([(0,2.18),(.30,2.18),(.33,2.23),(.30,2.29),(.17,2.33),(0,2.34)],8),'chrome2',gloss=.05)
tube('pin',[(0,2.28),(.095,2.28),(.095,2.72),(0,2.72)],'chrome2',gloss=.05)
tube('button',catmull([(0,2.68),(.24,2.68),(.33,2.72),(.34,2.78),(.27,2.86),(.13,2.90),(0,2.91)],10),'button',gloss=.12)
S.light(energy=1500,loc=(-7,-2,10),size=2.6,fill=.42)
S.passes(ground=0,samples=30,normals=True)
