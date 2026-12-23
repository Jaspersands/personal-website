"""colouring-book versions: only the outlines, in placemat blue"""
import sys, re
from press import *
def cut(P,labels,w=1.6,thick=.5): P.contour(w=w,thick=thick,oid=labels)
def out(P,name,color='#1c2a57',pad=8,u=2):
    x0,y0,x1,y1=P.bx; sc=P.scale*u; ox,oy=x0-pad*u/sc,y0-pad*u/sc; vw,vh=(x1-x0)*sc+2*pad*u,(y1-y0)*sc+2*pad*u
    d=trace(P.lines,sc,ox,oy,smooth=.5*P.px,turd=int(26*P.px),thr=.40)
    body=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw:.0f} {vh:.0f}" width="{vw/u:.0f}" height="{vh/u:.0f}"><path fill="{color}" d="{d}"/></svg>'
    p='/home/user/personal-website/options/diner/food/line-'+name+'.svg'; open(p,'w').write(body); print(name,len(body)//1024,'KB',f'{vw/u:.0f}x{vh/u:.0f}')
def lab(P,rules):
    """rules: list of (mats, by_object) -> label image"""
    L=np.zeros(P.id.shape,np.int32); k=1; o=P.d['oid'].astype(np.int32)
    for mats,by in rules:
        m=P.m(*mats)
        if by: L=np.where(m,o+1000*k,L)
        else: L=np.where(m,1000*k,L)
        k+=1
    return L
W=230
P=Press('pan',W); print(P.mats); cut(P,lab(P,[(('crust',),0),(('pep','char','oil','burnt','burnt2'),1),(('cheese','mozz','sauce'),0)])); 
# the peppers are several objects each: one label per blob
m=P.m('pep','char','oil','burnt','burnt2'); l,n=ndi.label(ndi.binary_opening(m,iterations=2)); L=np.zeros_like(l); L[P.m('crust')]=900; L[P.m('cheese','mozz','sauce')]=901; L=np.where(l>0,l,L); P.lines[:]=0; cut(P,L,1.5); out(P,'pan')

def smoothmask(m,s): return gauss(m,s)>.5
P=Press('waffle',W); print(P.mats); base=P.m(*[m for m in P.mats if m not in ('butter','syrup')]); 
wells=P.m('pocket') if 'pocket' in P.mats else None
L=np.where(P.m('syrup'),2000,np.where(P.m('butter'),3000,np.where(base,1000,0)))
if wells is not None: l,n=ndi.label(ndi.binary_opening(wells,iterations=1)); L=np.where(l>0,l,L)
cut(P,L,1.3,.3); out(P,'waffle')
P=Press('toast',W); o=P.d['oid']; g=np.zeros(o.shape,np.int32); g[np.isin(o,(1,2))]=50
for lab_,ids in enumerate(((3,4,5),(6,7,8),(9,10,11),(12,13,14),(15,16,17),(18,19,20)),1): g[np.isin(o,ids)]=lab_
b=P.m('burnt'); n1=gauss(np.random.default_rng(7).standard_normal(b.shape),9*P.px); n1/=n1.std(); D=ndi.distance_transform_edt(b); g[b&(D>(7+3*n1)*P.px)]+=20; g2=g.copy(); cut(P,g2,1.5,.6); bd=P.m('band'); cut(P,np.where(bd,1,np.where(P.m('plate'),2,0)),1.1,0); out(P,'toast')
P=Press('duck',W); o=P.d['oid'].astype(np.int32); names=[str(n) for n in P.d['names']]; L=np.zeros_like(o)
for i,n in enumerate(names,1):
    k={'bill':2,'bill2':2,'body':1,'wing':3,'eye-1':4,'eye1':4,'plate':5,'band':6,'parsley':7}.get(n)
    if k is None: k=20+int(n[-1])*3+{'p':0,'o':1}[n[0]]
    L[o==i]=k
cut(P,L,1.5,.6); P.lines|=P.m('eye'); out(P,'duck')
P=Press('bacon',W); o=P.d['oid'].astype(np.int32); names=[str(n) for n in P.d['names']]; L=np.zeros_like(o)
for i,n in enumerate(names,1): L[o==i]=int(n[-1])*10+1+(1 if 'fat' in n else 0)
for v in np.unique(L[L>0]): m=smoothmask(L==v,2.2*P.px); L[m]=v
cut(P,L,1.4,.4); out(P,'bacon')
