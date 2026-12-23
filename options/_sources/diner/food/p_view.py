from press import *
from PIL import Image, ImageDraw, ImageFont
P=Press('view',640); H,W=P.id.shape
sm=lambda n,**k:P.tone(n,**k)
# far to near
P.tone('snow',dict(),shade=dict(t=.24),s1=.80,deep=dict(t=.44,r=.10),s2=.56)
P.tone('rock',dict(t=.50,y=.10),shade=dict(t=.72,y=.18,k=.10),s1=.72,hi=None)
P.tone('pine',dict(t=.88,y=.62,k=.08),shade=dict(t=1,y=.80,k=.42),s1=.44,hi=dict(t=.62,y=.72),h=1.7)
P.tone('grass',dict(t=.26,y=.72),shade=dict(t=.52,y=.82),s1=.66)
P.tone('road',dict(k=.24),shade=dict(k=.40),s1=.60)
P.tone('edge',dict()); P.tone('line',dict(y=1,r=.12))
P.tone('lot',dict(k=.09,y=.06),shade=dict(k=.09,y=.06,kd=.46),s1=.56); P.plates['kd'][:, :int(W*.47)][P.m('lot')[:, :int(W*.47)]]=0
# things on the lot
P.tone('pole',dict(k=.16),shade=dict(k=.44),s1=.44,hi=dict(),h=.9)
P.tone('sign',dict(r=1,y=.75),shade=dict(r=1,y=.9,k=.28),s1=.50)
P.tone('signin',dict(y=.92))
P.tone('tire',dict(k=.93),hi=dict(k=.62),h=.5); P.tone('rim',dict(k=.10),shade=dict(k=.36),s1=.45); P.tone('spoke',dict(k=.55)); P.tone('steel',dict(k=.14),shade=dict(k=.5),s1=.55)
P.tone('dark',dict(k=.90),hi=dict(k=.55),h=.6); P.tone('tape',dict(k=.86),hi=dict(k=.5),h=.5)
P.tone('frame',dict(r=1,y=.72),shade=dict(r=1,y=.9,k=.32),s1=.46,hi=dict(r=.25),h=1.0)
P.tone('bag',dict(y=.95,r=.06),shade=dict(y=1,r=.34),s1=.72,hi=dict(y=.35),h=1.1); P.tone('bagtop',dict(t=.92,y=.05),shade=dict(t=1,k=.36),s1=.48)
P.tone('mat',dict(r=.42,y=.70),shade=dict(r=.66,y=.95),s1=.55,hi=dict(y=.3),h=1.2)
P.tone('dry',dict(t=.92),shade=dict(t=1,k=.30),s1=.52,hi=dict(t=.35),h=.8)
P.tone('ketchup',dict(r=1,y=.80),shade=dict(r=1,y=.95,k=.30),s1=.55,hi=dict(),h=1.0); P.tone('ketcap',dict()); P.tone('water',dict(t=.34),shade=dict(t=.62),s1=.55,hi=dict(),h=.8)
# lettering on the sign, cut by hand into the red plate
k=P.m('signin'); ys,xs=np.where(k); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
f=ImageFont.truetype('../logo/league.ttf',360); T=Image.new('L',(900,420),0); d=ImageDraw.Draw(T); x=40
for c in 'EAT': d.text((x,380),c,font=f,fill=255,anchor='ls'); x+=f.getlength(c)+26
a=np.asarray(T).astype(np.float32)/255; Y,X=np.where(a>.5); a=a[Y.min():Y.max()+1,X.min():X.max()+1]
bw,bh=(x1-x0)*.66,(y1-y0)*.74; cx,cy=(x0+x1)/2,(y0+y1)/2; YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
u=(XX-(cx-bw/2))/bw*a.shape[1]; v=(YY-(cy-bh/2))/bh*a.shape[0]; t=(ndi.map_coordinates(a,[v,u],order=1,mode='constant')>.5)&k
P.paint(t,r=1,y=.92)
# ink lines: heavy on the bicycle, light on the scenery
o=P.d['oid'].astype(np.int32); names=[str(n) for n in P.d['names']]; near=np.zeros_like(o); far=np.zeros_like(o); mats=P.mats
import re
for i,n in enumerate(names,1):
    m=o==i
    if n in('grass','lot','road','line') or n.startswith(('bay','edge')): continue
    if n.startswith('spoke'): continue
    if n in('treesfar','treesnear','rock','snow'): far[m]={'treesfar':1,'treesnear':2,'rock':3,'snow':4}[n]; continue
    near[m]=i
P.contour(w=.8,thick=.9,oid=near)
P.contour(w=.45,thick=.2,oid=far)
P.on[:]=P.id>0
P.svg('out_view.svg',shadow=None,dots=3.4,pad=0)
