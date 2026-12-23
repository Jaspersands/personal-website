# colours the 7-line synthetic map (seed 170) as pinstriped cloth, and bakes chipboard + noise tiles
import subprocess, numpy as np
from PIL import Image, ImageFilter
K='/tmp/claude-0/s/409494755769/scratchpad/kit/'; O='/home/user/personal-website/options/cards/img/'
js=f"const G=require('{K}csm/csm-gen.js');const m=G.generate(G.makeRng(170),'clean');require('fs').writeFileSync('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/cards/gen/map170.bin',Buffer.from(m.img.buffer));console.log(JSON.stringify(m.label))"
lab=subprocess.check_output(['node','-e',js],text=True); print(lab[:300])
m=np.fromfile(K+'tmp/cards/gen/map170.bin','f4').reshape(128,128)
print(m.min(),m.max(),np.percentile(m,[5,50,95]))
W,H=656,936
im=Image.fromarray(np.clip(m*255,0,255).astype('u1')).resize((W,H),Image.BICUBIC); v=np.asarray(im,float)/255
t=np.clip((v-.30)/(.80-.30),0,1)[...,None]
paper=np.array([250,250,252.]); shade=np.array([214,219,236.]); ink=np.array([27,47,174.])
base=paper*(1-np.clip((v-.12)/.28,0,1)[...,None]*.8)+shade*np.clip((v-.12)/.28,0,1)[...,None]*.8
c=base*(1-t)+ink*t
# knit: tiny vertical ribs, and soft folds of cloth with light from top left
yy,xx=np.mgrid[0:H,0:W]
rib=1-.045*((xx%4)<1.5)-.03*(((yy+ (xx//4%2)*2)%4)<1.5)
f=.045*np.sin(xx/92+yy/260+.8)+.035*np.sin(xx/47-yy/190+2)+.03*np.sin((xx+yy)/150)
c=np.clip(c*(rib*(1+f))[...,None],0,255)
Image.fromarray(c.astype('u1')).save(O+'jersey.webp',quality=80,method=6)
# chipboard: grey with darker and lighter fibres
rng=np.random.default_rng(4); n=256
g=np.full((n,n,3),(211,209,203.))
g+=rng.normal(0,2.2,(n,n,1))
lay=np.zeros((n,n))
for k in range(900):
    x,y=rng.uniform(0,n,2); a=rng.uniform(0,np.pi); L=rng.uniform(2,9); s=rng.choice([-1,1],p=[.62,.38])*rng.uniform(5,20)
    for t in np.linspace(0,L,int(L*2)): lay[int(y+np.sin(a)*t)%n,int(x+np.cos(a)*t)%n]+=s*.6
g+=lay[...,None]*np.array([1,1,1.05]); Image.fromarray(np.clip(g,0,255).astype('u1')).save(O+'chipboard.webp',quality=72,method=6)
