import sys
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py'); sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from press import trace, shift
W,H=3500,1560
def glyph(ch,font,size,x,y,shear=0):
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); d.text((x,y),ch,font=ImageFont.truetype(font+'.ttf',int(size)),fill=255,anchor='ls'); return np.asarray(im)>127
def bez(P,n=80):
    P=np.array(P,float); t=np.linspace(0,1,n)[:,None]; return (1-t)**3*P[0]+3*(1-t)**2*t*P[1]+3*(1-t)*t*t*P[2]+t**3*P[3]
def stroke(pts,wid):
    """flat-brush stroke with varying width"""
    pts=np.asarray(pts,float); wid=np.asarray(wid,float); T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    N=np.stack([-T[:,1],T[:,0]],1); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
    a=pts+N*wid[:,None]/2; b=pts-N*wid[:,None]/2; d.polygon([tuple(p) for p in a]+[tuple(p) for p in b[::-1]],fill=255)
    for p,w in zip(pts,wid): d.ellipse([p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2],fill=255)
    return np.asarray(im)>127
S=720; B=700; F=lambda s:ImageFont.truetype('molle.ttf',int(s))
x=215; M=np.zeros((H,W),bool)
word=[('J',1.20,0,26),('a',1,-46,0),('s',1,-4,0),('p',1,-4,0),('e',1,-6,0),('r',1,-6,0)]
pos={}
for ch,sc,dx,dy in word:
    x+=dx; pos[ch]=x; M|=glyph(ch,'molle',S*sc,x,B+dy); x+=F(S*sc).getlength(ch)
xa=x-118; M|=glyph('’','molle',S*1.0,xa,B-16); 
xs=x-26; M|=glyph('s','molle',S*1.02,xs,B); xe=xs+F(S*1.02).getlength('s')
M=ndi.gaussian_filter(M.astype(np.float32),5)>.40      # a touch bolder, corners like paint
yy,xx_=np.mgrid[0:H,0:W]; M&=~((xx_>xe-52)&(yy<B+40)&(xx_>xs+260))
print('end of s',xe,'letters x',np.where(M.any(0))[0][[0,-1]],'y',np.where(M.any(1))[0][[0,-1]])
# tail: leaves the last s, turns under the word and runs back to the J
P=np.concatenate([bez([(xe-100,B-50),(xe-30,B-150),(xe+112,B-196),(xe+130,B-46)],60),
                  bez([(xe+130,B-46),(xe+142,B+120),(xe-20,B+246),(xe-330,B+264)],80)[1:],
                  bez([(xe-330,B+264),(xe-760,B+289),(xe-1300,B+276),(xe-1700,B+292)],110)[1:],
                  bez([(xe-1700,B+292),(xe-1830,B+297),(xe-1925,B+312),(xe-2010,B+352)],50)[1:]])
L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); L/=L[-1]
wd=np.interp(L,[0,.04,.10,.17,.25,.32,.84,.91,.96,1.0],[34,40,58,100,150,176,172,140,78,6])
T=stroke(P,wd)
# lettering knocked out of the tail
im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); f=ImageFont.truetype('league.ttf',150); s='QUANTUM COMPUTERS & KETCHUP'; tr=9
tw=sum(f.getlength(c)+tr for c in s)-tr; cx=xe-930; xx=cx-tw/2
for c in s: d.text((xx,B+277+54),c,font=f,fill=255,anchor='ls'); xx+=f.getlength(c)+tr
K=np.asarray(im)>127
print('tail text',tw)
def rot(m,a): return np.asarray(Image.fromarray((m*255).astype(np.uint8)).rotate(a,resample=Image.BICUBIC,center=(W/2,H/2)))>127
A=6.0; M,T,K=[rot(m,A) for m in (M,T,K)]
# where the p and the J cross the tail leave a hairline of background, like a sign painter would
near=ndi.distance_transform_edt(~M)<16
T=T&~near|(T&M)
# the join with the s must stay solid
ys,xs2=np.mgrid[0:H,0:W]; join=(xs2>xe-120)
T0=rot(stroke(P,wd),A); T|=T0&join
full=(M|T)&~K
solid=M|T0
g=15; Lg=50
sw=np.zeros_like(solid)
for i in range(0,Lg+1,3): sw|=shift(solid,int(g*.75+i),int(g*.75+i))
sh=sw&~(ndi.distance_transform_edt(~solid)<g)
ys_,xs_=np.where(solid|sh); bx=(xs_.min(),ys_.min(),xs_.max(),ys_.max()); print('box',bx)
sc=1000/(bx[2]-bx[0]); pad=8
def path(m,sm=1.8,turd=60): return trace(m,sc,bx[0]-pad/sc,bx[1]-pad/sc,smooth=sm,tol=.9,alpha=1.15,turd=turd,prec=1)
vw,vh=1000+2*pad,(bx[3]-bx[1])*sc+2*pad
letters=path(full); shade=path(sh,2.0)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw:.0f} {vh:.0f}"><path class="shade" fill="#35150d" d="{shade}"/><path class="face" fill="#fff" d="{letters}"/></svg>'
open('logo.svg','w').write(svg); print(len(svg)//1024,'KB',f'{vw:.0f}x{vh:.0f}')
open('l.html','w').write(f'<body style="margin:0;background:#CE1A20"><div style="width:1000px;padding:30px">{svg}</div><div style="width:340px;padding:20px;display:inline-block">{svg}</div><div style="width:340px;padding:20px;display:inline-block;background:#3DB8B1">{svg}</div></body>')
