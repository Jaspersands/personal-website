import sys
from press import *
from scipy import ndimage as ndi
CRUST=dict(base=dict(y=.9,r=.36),shade=dict(y=1,r=.50,kd=.22),s1=.50,deep=dict(y=1,r=.62,kd=.42),s2=.31,hi=dict(y=.55,r=.12),h=.55)
def T(P,n,r): P.tone(n,r['base'],**{k:v for k,v in r.items() if k!='base'})
def dishes(P):
    P.tone('plate',dict(),shade=dict(t=.20),s1=.47,deep=dict(t=.34,kd=.16),s2=.30)
    P.tone('band',dict(t=1),shade=dict(t=1,k=.18),s1=.40,hi=dict(t=.35),h=1.3)
def steaks():
    P=Press('steaks',560); dishes(P)
    P.tone('sear',dict(y=1,r=.72,k=.40),shade=dict(y=1,r=.75,k=.62),s1=.45,hi=dict(y=.9,r=.5,k=.12),h=.42)
    P.tone('mark',dict(y=1,r=.8,k=.88),hi=dict(y=1,r=.6,k=.55),h=.7)
    P.tone('fat',dict(y=.42,r=.08),shade=dict(y=.85,r=.26),s1=.48,hi=dict(y=.12),h=.9)
    P.tone('side',dict(y=1,r=.88,k=.30),shade=dict(y=1,r=.95,k=.55),s1=.42)
    P.contour(w=1.2,thick=1.6,merge=[('plate','band')]+[],skip=('mark','fat','side','sear'))
    # one line round each whole steak
    from scipy import ndimage as ndi
    m=P.m('sear','mark','fat','side'); m=ndi.binary_closing(m,iterations=3); lab,n=ndi.label(m); keep=P.d['oid']; P.d['oid']=lab.astype(np.uint8); ids=P.id; P.contour(w=1.4,thick=2.0); P.d['oid']=keep
    P.svg('out_steaks.svg',shadow=.55,shr=(.48,.5,.50,.5))
def bacon():
    P=Press('bacon',420)
    P.tone('meat',dict(y=1,r=.92,k=.12),shade=dict(y=1,r=1,k=.42),s1=.44,hi=dict(y=.55,r=.42),h=1.0)
    P.tone('fat',dict(y=.38,r=.12),shade=dict(y=.8,r=.36),s1=.46,hi=dict(y=.05),h=1.0)
    P.tone('crisp',dict(y=1,r=.9,k=.55),shade=dict(y=1,r=1,k=.75),s1=.42,hi=dict(y=.9,r=.6,k=.2),h=1.0)
    P.contour(w=1.3,thick=2.2,oid=P.group(lambda n:n.rstrip('.0123456789')*0+n[-1]))
    P.svg('out_bacon.svg',shadow=.55)
def toast():
    P=Press('toast',400); dishes(P)
    P.tone('crust',dict(y=1,r=.55,k=.24),shade=dict(y=1,r=.66,k=.50),s1=.47,deep=dict(y=1,r=.7,k=.72),s2=.30,hi=dict(y=.85,r=.38),h=.62)
    P.tone('toast',dict(y=1,r=.46,k=.10),shade=dict(y=1,r=.6,k=.34),s1=.42)
    P.tone('burnt',dict(y=.5,r=.45,k=.93))
    # char: a brown ring, then black, with crumb holes and a few lighter scorched patches
    b=P.m('burnt'); D=ndi.distance_transform_edt(b); rng=np.random.default_rng(7); px=P.px
    n1=gauss(rng.standard_normal(b.shape),7*px); n1/=n1.std(); n2=gauss(rng.standard_normal(b.shape),1.5*px); n2/=n2.std()
    ring=b&(D<(9+5*n1)*px); P.paint(ring,y=1,r=.62,k=.62)
    pat=b&(D>14*px)&(n1>1.05); P.paint(pat,y=.8,r=.55,k=.74)
    hole=b&(n2>1.75)&(D>5*px); P.paint(hole,y=.9,r=.55,k=.50)
    t=P.m('toast'); P.paint(t&(n2>1.7),y=1,r=.62,k=.42)
    o=P.d['oid']; g=np.zeros_like(o); 
    for lab,ids in enumerate(((3,4,5),(6,7,8),(9,10,11),(12,13,14),(15,16,17),(18,19,20)),1): g[np.isin(o,ids)]=lab
    P.contour(w=1.2,thick=1.8,oid=g); g2=np.isin(o,(1,2)).astype(o.dtype); P.contour(w=1.2,thick=1.8,oid=g2)
    P.svg('out_toast.svg',shadow=.55,shr=(.46,.5,.505,.485))
def duck():
    P=Press('duck',400); dishes(P)
    P.tone('duck',dict(y=1),shade=dict(y=1,r=.26),s1=.46,deep=dict(y=1,r=.46,kd=.14),s2=.28,hi=dict(y=.2),h=1.1)
    P.tone('bill',dict(y=1,r=.72),shade=dict(y=1,r=.95),s1=.44,hi=dict(y=.7,r=.2),h=1.0)
    P.tone('eye',dict(k=1),hi=dict(k=0),h=.9)
    P.tone('green',dict(y=1,t=.85),shade=dict(y=1,t=1,k=.4),s1=.42,hi=dict(y=.9,t=.35),h=.35)
    P.tone('orange',dict(y=1,r=.48),shade=dict(y=1,r=.62),s1=.4); P.tone('peel',dict(y=1,r=.62),shade=dict(y=1,r=.8),s1=.4); P.tone('pith',dict(y=.3))
    P.contour(w=1.3,thick=2.0,merge=[('plate','band'),('orange','peel','pith')])
    P.svg('out_duck.svg',shadow=.55)
def cheesecake():
    P=Press('cheesecake',440); dishes(P)
    P.tone('cake',dict(y=.40),shade=dict(y=.62,r=.12),s1=.46,deep=dict(y=.8,r=.24),s2=.30,hi=dict(y=.12),h=1.0)
    P.tone('top',dict(y=.75,r=.12),shade=dict(y=.9,r=.3),s1=.45,hi=dict(y=.3),h=1.0)
    P.tone('gold',dict(y=1,r=.38),shade=dict(y=1,r=.5),s1=.45,hi=dict(y=.7,r=.15),h=1.0)
    P.tone('brown',dict(y=1,r=.60,k=.22),shade=dict(y=1,r=.7,k=.4),s1=.45,hi=dict(y=.9,r=.35),h=1.0)
    P.tone('crust',dict(y=1,r=.60,k=.34),shade=dict(y=1,r=.66,k=.56),s1=.46,hi=dict(y=.9,r=.45,k=.1),h=.4)
    P.tone('steel',dict(t=.16),shade=dict(t=.35,k=.22),s1=.46,hi=dict(),h=.6)
    P.contour(w=1.3,thick=1.8,merge=[('plate','band'),('cake','top','gold','brown')])
    P.svg('out_cheesecake.svg',shadow=.55)
def bananas():
    P=Press('bananas',360)
    P.tone('banana',dict(y=1),shade=dict(y=1,r=.22),s1=.48,deep=dict(y=1,r=.40,kd=.2),s2=.30,hi=dict(y=.25),h=1.0)
    P.tone('stem',dict(y=1,t=.42),shade=dict(y=1,t=.6,k=.2),s1=.45)
    P.tone('tip',dict(y=.8,r=.5,k=.82))
    P.contour(w=1.3,thick=1.9,merge=[],skip=())
    P.svg('out_bananas.svg',shadow=.55)
def milk():
    P=Press('milk',190)
    P.tone('milk',dict(y=.85,r=.55,k=.34),shade=dict(y=.95,r=.66,k=.55),s1=.42,hi=dict(y=.2,r=.12),h=1.1)
    P.tone('foam',dict(y=.6,r=.34,k=.12),shade=dict(y=.8,r=.5,k=.28),s1=.44,hi=dict(y=.2,r=.1),h=.9)
    P.tone('glass',dict(t=.14),shade=dict(t=.34),s1=.42,hi=dict(),h=.8)
    P.tone('stripe',dict(r=1,y=.3),shade=dict(r=1,y=.4,k=.25),s1=.42); P.tone('straw',dict(),shade=dict(t=.3),s1=.42)
    P.contour(w=1.3,thick=1.9,merge=[('straw','stripe'),('milk','foam')])
    P.svg('out_milk.svg',shadow=.55,shr=(.40,.55,.50,.6))
def bagel():
    P=Press('bagel',360)
    T(P,'crust',dict(base=dict(y=1,r=.46,k=.08),shade=dict(y=1,r=.60,k=.26),s1=.48,deep=dict(y=1,r=.7,k=.45),s2=.30,hi=dict(y=.7,r=.2),h=.95))
    P.tone('crumb',dict(y=.36,r=.06),shade=dict(y=.7,r=.24),s1=.46)
    P.tone('spread',dict(y=.9,r=.7,k=.72),shade=dict(y=1,r=.8,k=.9),s1=.42,hi=dict(y=.3,r=.18),h=1.0)
    P.contour(w=1.3,thick=1.9)
    P.svg('out_bagel.svg',shadow=.55)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
