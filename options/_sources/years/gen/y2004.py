# 2004: header photo (mountains only, no people), hairline tile, 80 x 15 badges
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import os, numpy as np
K='/tmp/claude-0/s/409494755769/scratchpad/kit/photos/'; O='/home/user/personal-website/options/years/img/04/'
os.makedirs(O,exist_ok=True)
im=Image.open(K+'bike-icefields.jpg').convert('RGB'); w,h=im.size
# the peaks, left out of frame: the road and the rider
c=im.crop((int(.13*w),int(.035*h),int(1.0*w),int(.40*h))); W,H=1140,300
s=max(W/c.width,H/c.height); c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS); c=c.crop((c.width-W,int((c.height-H)*.35),c.width,int((c.height-H)*.35)+H))
g=np.asarray(c.convert('L')).astype(float)/255; g=(g-g.min())/(g.max()-g.min())
# printed in one blue ink on the header's own gradient, fading out to the left where the title sits
top=np.array([36,84,130.]); bot=np.array([122,168,210.])
yy=np.linspace(0,1,H)[:,None,None]; xx=np.linspace(0,1,W)[None,:]
base=top*(1-yy)+bot*yy; base=np.broadcast_to(base,(H,W,3)).copy()
dark=np.array([20,56,94.]); light=np.array([233,243,252.])
ink=dark*(1-g[...,None])+light*g[...,None]
a=np.clip((xx-.30)/.42,0,1); a=(a*a*(3-2*a))*.78
out=base*(1-a[...,None])+ink*a[...,None]
Image.fromarray(np.clip(out,0,255).astype('uint8')).save(O+'header.jpg',quality=80,optimize=True,progressive=True)
# diagonal hairlines, 6 px
t=Image.new('RGB',(6,6),(213,222,232)); p=t.load()
for i in range(6): p[i,5-i]=(202,213,225)
t.save(O+'lines.png',optimize=True)
# 5 px capitals for the badges
F={'A':'010 101 111 101 101','B':'110 101 110 101 110','C':'011 100 100 100 011','D':'110 101 101 101 110','E':'111 100 110 100 111','F':'111 100 110 100 100','G':'011 100 101 101 011','H':'101 101 111 101 101','I':'1 1 1 1 1','J':'001 001 001 101 010','K':'101 101 110 101 101','L':'100 100 100 100 111','M':'10001 11011 10101 10001 10001','N':'1001 1101 1011 1001 1001','O':'010 101 101 101 010','P':'110 101 110 100 100','Q':'0110 1001 1001 1011 0111','R':'110 101 110 101 101','S':'011 100 010 001 110','T':'111 010 010 010 010','U':'101 101 101 101 111','V':'101 101 101 101 010','W':'10001 10001 10101 11011 10001','X':'101 101 010 101 101','Y':'101 101 010 010 010','Z':'111 001 010 100 111','0':'111 101 101 101 111','1':'01 11 01 01 01','2':'110 001 010 100 111','3':'110 001 010 001 110','4':'101 101 111 001 001','5':'111 100 110 001 110','6':'011 100 111 101 111','7':'111 001 010 010 010','8':'111 101 111 101 111','9':'111 101 111 001 110','.':'0 0 0 0 1',' ':'00 00 00 00 00','!':'1 1 1 0 1','/':'001 001 010 100 100','%':'101 001 010 100 101'}
def width(t): return sum(len(F[c].split()[0])+1 for c in t)-1
def put(px,t,x,y,col):
    for c in t:
        rows=F[c].split()
        for j,r in enumerate(rows):
            for i,b in enumerate(r):
                if b=='1': px[x+i,y+j]=col
        x+=len(rows[0])+1
def badge(name,a,b,left,ca,cb,ta=(255,255,255),tb=(255,255,255),edge=(102,102,102)):
    im=Image.new('RGB',(80,15),edge); d=ImageDraw.Draw(im); d.rectangle([1,1,78,13],fill=(255,255,255)); d.rectangle([2,2,left,12],fill=ca); d.rectangle([left+2,2,77,12],fill=cb)
    px=im.load(); put(px,a,2+(left-1-width(a))//2,5,ta); put(px,b,left+2+(76-left-width(b))//2,5,tb); im.save(O+name,optimize=True); return im
B=[badge('b1.png','BLOG','SINCE LUNCH',24,(255,102,0),(137,142,121)),badge('b2.png','XML','PROBABLY',21,(255,102,0),(51,102,153)),badge('b3.png','CSS','MOSTLY',21,(0,102,153),(153,153,153)),badge('b4.png','KETCHUP','FREE',40,(187,17,17),(119,136,85)),badge('b5.png','QUBITS','25',36,(51,51,102),(102,153,204)),badge('b6.png','960 IDEAS' if 0 else '966 IDEAS','0 HITS',44,(85,85,85),(170,68,68))]
sh=Image.new('RGB',(1140,560),(213,222,232)); sh.paste(Image.open(O+'header.jpg'),(0,0))
for i,b in enumerate(B): sh.paste(b.resize((320,60),Image.NEAREST),(20+(i%3)*360,330+(i//3)*90))
sh.save('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/years/shots/y2004-art.png'); print({f:os.path.getsize(O+f) for f in os.listdir(O)})
