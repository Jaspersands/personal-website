# 2010: materials. All made from noise here, all tile without a seam (noise shaped in frequency space is periodic by itself).
import numpy as np, os
from PIL import Image
O='/home/user/personal-website/options/years/img/10/'; os.makedirs(O,exist_ok=True)
R=np.random.default_rng(2010)
def shaped(h,w,sx,sy):                       # noise whose features are about sx by sy pixels
    f=np.fft.rfft2(R.standard_normal((h,w))); ky=np.fft.fftfreq(h)[:,None]; kx=np.fft.rfftfreq(w)[None,:]
    n=np.fft.irfft2(f*np.exp(-2*(np.pi**2)*((kx*sx)**2+(ky*sy)**2)),(h,w)); return (n-n.mean())/n.std()
def rgb(v,stops):                            # v in 0..1 through a colour ramp
    v=np.clip(v,0,1); xs=[s[0] for s in stops]; return np.stack([np.interp(v,xs,[s[1][c] for s in stops]) for c in range(3)],-1)
def lit(height,ax,ay,k):                     # light falling from the top left
    gx=np.roll(height,-1,1)-np.roll(height,1,1); gy=np.roll(height,-1,0)-np.roll(height,1,0); return -(gx*ax+gy*ay)*k
def save(a,name,q):
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); im.save(O+name,quality=q,method=6); return im

# linen: threads over and under
n=256; yy,xx=np.mgrid[0:n,0:n]
warp=shaped(n,n,.55,26)*1+shaped(n,n,.5,5)*.7; weft=shaped(n,n,26,.55)*1+shaped(n,n,5,.5)*.7
over=((xx//2+yy//2)%2==0); cloth=np.where(over,warp+.55,weft-.55); cloth=cloth*.62+shaped(n,n,1,1)*.18+shaped(n,n,30,30)*.12
L=rgb(.5+cloth*.17,[(0,(44,51,58)),(.5,(73,82,91)),(1,(112,122,131))]); save(L,'linen.webp',62)

# leather: cells pushed up from below, three sizes, lit from the top left
def cells(n,k,jit=.9):
    gx=(np.arange(k)+.5+(R.random((k,k))-.5)*jit)*n/k; gy=(np.arange(k)[:,None]+.5+(R.random((k,k))-.5)*jit)*n/k
    yy,xx=np.mgrid[0:n,0:n]; cx=(xx*k//n); cy=(yy*k//n); ds=[]
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            i=(cy+dy)%k; j=(cx+dx)%k; px=gx[i,j]; py=gy[i,j]; ddx=np.abs(xx-px); ddy=np.abs(yy-py); ddx=np.minimum(ddx,n-ddx); ddy=np.minimum(ddy,n-ddy); ds.append(np.hypot(ddx,ddy))
    d=np.sort(np.stack(ds),0); return (d[1]-d[0])/(n/k)
n=384
h=np.clip(cells(n,46)*2.4,0,1)**.7*1.0+np.clip(cells(n,96)*2.2,0,1)**.8*.42
h=h+shaped(n,n,1.1,1.1)*.05; h=np.real(np.fft.ifft2(np.fft.fft2(h)*np.exp(-2*np.pi**2*(np.fft.fftfreq(n)[:,None]**2+np.fft.fftfreq(n)[None,:]**2)*.8**2)))
s=lit(h,1,1.35,.46); crease=(h-h.mean())/h.std(); v=.48+s*.55+crease*.055+shaped(n,n,60,60)*.035
leather=rgb(v,[(0,(38,17,8)),(.3,(74,37,20)),(.5,(105,57,32)),(.7,(136,80,48)),(1,(186,128,86))]); save(leather,'leather.webp',58)

# wood: rings seen from the side, long pores, a slow change of tone from board to board
H,W=300,900
wob=shaped(H,W,190,16)*1.05+shaped(H,W,70,5)*.22; yy=np.arange(H)[:,None]/H
rings=.5+.5*np.sin(2*np.pi*(yy*9+wob*.62)); rings=rings**1.6
pores=shaped(H,W,34,.6); pores2=shaped(H,W,11,.5)
v=.52+(rings-.4)*.26+pores*.055+pores2*.03-np.clip(pores-1.7,0,3)*.12+shaped(H,W,300,40)*.05
wood=rgb(v,[(0,(74,40,17)),(.3,(122,74,36)),(.55,(168,111,60)),(.78,(198,145,88)),(1,(228,185,130))]); save(wood,'wood.webp',56)

# cork: crumbs
n=320; v=shaped(n,n,2.6,2.6)*.10+shaped(n,n,1.1,1.1)*.07+shaped(n,n,7,7)*.05; big=shaped(n,n,2.2,1.6)
v=.56+v-np.clip(big-1.35,0,2)*.42+np.clip(shaped(n,n,1.9,2.4)-1.5,0,2)*.25
cork=rgb(v,[(0,(74,44,20)),(.3,(136,90,48)),(.55,(190,140,86)),(.8,(216,172,118)),(1,(238,205,156))]); save(cork,'cork.webp',52)

# paper: barely there
n=256; v=shaped(n,n,1.2,1.2)*2.1+shaped(n,n,40,40)*2.0+shaped(n,n,14,.8)*.9+shaped(n,n,.8,14)*.9
paper=np.stack([247+v,243+v,232+v*1.05],-1); save(paper,'paper.webp',55)

# torn edge: one 720 px strip, white below the tear, a rough lighter lip along it
W,H=720,26; e=13+shaped(1,W,22,1)[0]*3.0+shaped(1,W,5,1)[0]*1.5+shaped(1,W,1.3,1)[0]*.8; lip=2.2+np.abs(shaped(1,W,7,1)[0])*1.7
yy=np.arange(H)[:,None]; a=np.clip(yy-e[None,:]+.5,0,1); t=np.clip((yy-e[None,:])/lip[None,:],0,1); col=np.stack([255-(8*t),255-(12*t),255-(23*t)],-1)
torn=np.dstack([col,a*255]).clip(0,255).astype('uint8'); Image.fromarray(torn,'RGBA').save(O+'torn.webp',lossless=False,quality=82,alpha_quality=80,method=6)

sheet=Image.new('RGB',(1400,900),(60,70,78));
def tile(im,x,y,w,h):
    im=im.convert('RGB')
    for j in range(0,h,im.height):
        for i in range(0,w,im.width): sheet.paste(im.crop((0,0,min(im.width,w-i),min(im.height,h-j))),(x+i,y+j))
tile(Image.open(O+'linen.webp'),0,0,460,440); tile(Image.open(O+'leather.webp'),470,0,460,440); tile(Image.open(O+'cork.webp'),940,0,460,440); tile(Image.open(O+'wood.webp'),0,450,930,450); tile(Image.open(O+'paper.webp'),940,450,460,450)
t=Image.open(O+'torn.webp').convert('RGBA'); sheet.paste(t,(690,400),t)
sheet.save('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/years/shots/textures.png'); print({f:os.path.getsize(O+f) for f in sorted(os.listdir(O))})
