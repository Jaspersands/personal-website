# plastic.webp: only the shine of a clear sheet. creases.webp: only the light and shade of a flattened wrapper.
import numpy as np
from PIL import Image
O='/home/user/personal-website/options/cards/img/'
def grid(g):
    f=open('gen/'+g,'rb'); nx,ny=np.fromfile(f,'i4',2); P=np.fromfile(f,'f4').reshape(ny,nx,3).astype(float)
    n=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)); n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12; return n
def up(a,W,H):
    return np.asarray(Image.fromarray(a.astype('f4')).resize((W,H),Image.BICUBIC),float)
n=grid('g13.bin')[40:460,22:298]; W,H=560,784
sx=up(np.clip(n[...,0]/np.maximum(n[...,2],.2),-1.5,1.5),W,H); sy=up(np.clip(n[...,1]/np.maximum(n[...,2],.2),-1.5,1.5),W,H)
X,Y=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H))
# strip lights reflected in a nearly flat sheet
u=2*sx*.55+X*.50+.30*Y; v=2*sy*.55+Y*.42
g=lambda t,w:np.exp(-(t/w)**2)
a=.62*g(u+.34,.050)+.34*g(u+.20,.022)+.40*g(u-.46,.034)+.10*g(v+.2,.25)
a+=.20*np.clip(-(sx+sy)*1.6,0,1)
al=np.clip(a,0,.85)*255*.80
Image.fromarray(np.dstack([np.full((H,W),255)]*3+[al]).astype('u1')).save(O+'plastic.webp',quality=60,alpha_quality=62,method=6)
n=grid('g2.bin')[34:466,12:308]; W,H=640,934
sx=up(np.clip(n[...,0]/np.maximum(n[...,2],.2),-1.2,1.2),W,H); sy=up(np.clip(n[...,1]/np.maximum(n[...,2],.2),-1.2,1.2),W,H)
s=-(sx*.7+sy*.75)
# folded in four, then opened out again
for c,ax in ((.5,'x'),(.335,'y'),(.668,'y')):
    T=(np.linspace(0,1,W)[None,:] if ax=='x' else np.linspace(0,1,H)[:,None])-c
    s=s+ .55*np.exp(-((T+.003)/.0035)**2)-.55*np.exp(-((T-.003)/.0035)**2)
lum=np.where(s>0,255,20); al=np.clip(np.abs(s)*.62,0,.62)*255
Image.fromarray(np.dstack([lum,lum,np.where(s>0,255,60),al]).astype('u1')).save(O+'creases.webp',quality=55,alpha_quality=60,method=6)
