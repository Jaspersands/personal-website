from press import *
P=Press('bell',210)
n=P.d['n'].astype(np.float32); L=np.sqrt((n**2).sum(-1))+1e-6; n=n/L[...,None]
# what a chrome dome sees: pale sky, a hard dark horizon, the warm counter underneath
ry=-2*n[...,1]*n[...,2]; rx=-2*n[...,0]*n[...,2]; ry=gauss(ry,1.2*P.px); rx=gauss(rx,1.2*P.px); w=.05*np.sin(rx*7)+.03*np.sin(rx*17+1)
for m in ('chrome','chrome2'):
    k=P.m(m)
    if not k.any(): continue
    for p in P.plates: P.plates[p][k]=0
    h=ry+w
    P.paint(k&(h>.62),t=.42); P.paint(k&(h<=.62)&(h>.40),t=.24); P.paint(k&(h<=.40)&(h>.16),t=.10)
    P.paint(k&(h<=.10)&(h>-.13),k=.86); P.paint(k&(h<=.16)&(h>.10),t=.55,k=.30)
    P.paint(k&(h<=-.13)&(h>-.34),y=.55,r=.22,k=.10); P.paint(k&(h<=-.34)&(h>-.62),y=.24,r=.06); P.paint(k&(h<=-.62),k=.5)
    g=masked_blur(P.gloss,k,.8*P.px); P.paint(k&(g>1.6),k=0,t=0,y=0,r=0)
    e=masked_blur(P.clay,k,1.2*P.px); P.paint(k&(e<.30)&(h>.1),t=.5,kd=.5)
P.tone('foot',dict(k=.93),hi=dict(k=.55),h=.35)
P.tone('button',dict(r=1,y=.75),shade=dict(r=1,y=.9,k=.32),s1=.45,hi=dict(),h=.9)
P.contour(w=1.3,thick=1.9)
P.svg('out_bell.svg',shadow=.55,shr=(.46,.55,.50,.6))
