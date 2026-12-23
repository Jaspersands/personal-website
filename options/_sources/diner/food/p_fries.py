from press import *
P=Press('fries',400)
for n,r in (('fry',.20),('fryd',.30)): P.tone(n,dict(y=1,r=r),shade=dict(y=1,r=r+.18),s1=.50,deep=dict(y=1,r=r+.30,kd=.30),s2=.27,hi=dict(y=.42,r=.02),h=.62)
P.tone('end',dict(y=.62,r=.08),shade=dict(y=.9,r=.26),s1=.46)
P.tone('tray',dict(),shade=dict(t=.16),s1=.42,deep=dict(t=.30,kd=.18),s2=.20)
P.tone('check',dict(r=1,y=.75),shade=dict(r=1,y=.9,k=.10),s1=.42,deep=dict(r=1,y=1,k=.35),s2=.20)
o=P.d['oid'].astype(np.int32); names=[str(n) for n in P.d['names']]; L=np.zeros_like(o)
for i,n in enumerate(names,1):
    if n[0] in 'FE' and n[1:].isdigit(): k=10+int(n[1:])
    else: k={'tray':1,'check':1,'inside':2,'rim':3,'floor':2}[n]
    L[o==i]=k
# one stray speck of fry pokes through the front of the tray: cover it
tr=P.m('tray','check'); lab,n=ndi.label(P.m('fry','fryd','end'))
P.contour(w=1.25,thick=1.8,oid=L)
P.svg('out_fries.svg',shadow=.62,shr=(.44,.52,.50,.34))
