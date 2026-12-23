"""Shaded relief. usage: render.py x y w h out.jpg   |   render.py full out.png [lo]"""
import sys,time; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *; from geo import *
OUT=__file__.rsplit('/',1)[0]; t0=time.time(); log=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
S=.5; M=20; MU=M_PER_U
import os; PANO=float(os.environ.get('PANO',0)); full=sys.argv[1]=='full'       # PANO=azimuth: the same ground lit for the panorama, no lines on the ice
q=np.load(OUT+'/s2b.npz'); q3=np.load(OUT+'/s3.npz'); H0=q3['h']; Z0=q3['z']; NY0,NX0=Z0.shape
if full: a0,b0,a1,b1=0,0,NX0,NY0; out=sys.argv[2]
else:
    CX,CY,CW,CH=map(float,sys.argv[1:5]); out=sys.argv[5]; mg=80; a0=max(0,int((CX+M)/S)-mg); b0=max(0,int((CY+M)/S)-mg); a1=min(NX0,int((CX+CW+M)/S)+mg); b1=min(NY0,int((CY+CH+M)/S)+mg)
def load(k): return np.ascontiguousarray(q[k][b0:b1,a0:a1])
z=np.ascontiguousarray(Z0[b0:b1,a0:a1]).astype(F); sea=load('sea'); water=load('water'); sd=load('sd'); plat=load('plat'); flat=load('flat'); keep=load('keep'); fins=load('fins'); H=np.ascontiguousarray(H0[b0:b1,a0:a1]).astype(F)
NY,NX=z.shape; X0=a0*S-M; Y0=b0*S-M; dx=S*MU
yy,xx=np.mgrid[0:NY,0:NX].astype(F); xx=xx*S+X0; yy=yy*S+Y0
def N(freq,oct,seed,gain=.5,kind=0): return fbm(NX,NY,X0,Y0,S,freq,oct,seed=seed,gain=gain,kind=kind)
C3=lambda *c:np.array(c,F)/255.
def mix(a,b,t):
    t=np.clip(t,0,1)[...,None] if np.ndim(t) else t; return a+(b-a)*t
def ramp(t,st):
    xs=[s[0] for s in st]; return np.stack([np.interp(t,xs,[s[1][k]/255. for s in st]) for k in range(3)],-1).astype(F)
wet=sea|water; land=~wet
# ---- terrain variants
ice=H>8; surf=z+H; hz=smooth(0,1750,surf)
zl=gauss(z,2.4); zg=zl+(z-zl)*smooth(170,820,z+plat*700+keep*600)          # calm the low country
isf=gauss(surf,3.2); zg=np.where(ice,isf,zg).astype(F)
gx,gy=grad(gauss(z,1.6),dx); slope=np.hypot(gx,gy); warm=np.clip((gx*.7+gy*.7)*1.2,-1,1)    # + faces the light
hollow=gauss(z,14)-gauss(z,2)
log('prep')
# ---- forest density
n1=N(1/115.,5,301); n2=N(1/26.,4,302); tl=1330+190*N(1/150.,3,303)-120*warm
broc=np.exp(-(((xx-650)/150)**2+((yy-1010)/95)**2)**2)
fd=smooth(12,60,z)*smooth(tl+170,tl-190,z)*smooth(-.20,.16,n1+.30*n2-.16*warm+.10*np.clip(hollow/40,-1,1)+.30*smooth(500,900,z)+.02)
fd=np.maximum(fd,broc*.96*smooth(-.55,-.25,n2)); fd*=(1-flat)*smooth(1.05,.75,slope)*(1-.90*plat)*(1-np.clip(keep*1.2,0,1))
fd=np.maximum(fd,.17*smooth(-.1,.25,n2)*(1-flat)*(1-plat)*smooth(12,40,z)*smooth(1350,1000,z)*(1-keep)); fd=np.maximum(fd,plat*(1-keep)*.20*smooth(0,.3,n2)*smooth(.5,.2,slope))
bsand=smooth(18,3,sd)*smooth(150,110,np.abs(xx-705))*(yy>1150); fd*=smooth(3,9,sd)*(1-bsand)*smooth(24,30,np.hypot(xx-300,(yy-930)*1.1))*smooth(12,19,np.hypot(xx-394,yy-956))
wd=edt(water)*S if water.any() else np.full(z.shape,1e3,F); fd*=smooth(1.2,4.5,wd); fd*=1-smooth(4,9,H); fd[wet]=0
ddm=np.hypot(xx-DOME[0],(yy-DOME[1])*1.06); fd*=smooth(DOME[2]+1,DOME[2]+7,ddm); fd*=1-.93*(np.hypot(xx-432,yy-1356)<74); ig=gauss(ice.astype(F),14); fd*=1-smooth(.02,.12,ig)
lk=np.hypot((xx-SINKHOLES[0])/SINKHOLES[2],(yy-SINKHOLES[1])/SINKHOLES[3]); fd*=smooth(.75,1.25,lk+.5*n2)*.9+.1
crown,tint=crowns(fd*.92,3.7,1.35,2.7,seed=9); cr2,ti2=crowns(fd*.62,5.9,2.0,3.9,seed=19); m=cr2>crown; crown=np.where(m,cr2,crown); tint=np.where(m,ti2,tint); log('trees')
if PANO: np.save(OUT+'/fd.npy',fd.astype(np.float16))
if sys.argv[1]=='full': np.save(OUT+'/crown.npy',crown.astype(np.float16)); print('crown',crown.shape,float(crown.max()),float(crown.mean()))
# ---- shading
zc=zg+gauss(crown,.6)*10.5
def sh(a,ex,az=315): return shade(a,dx,az+(PANO-315 if PANO else 0),45,ex)-np.float32(np.sin(np.pi/4))
s0=sh(zc,1.12); s1=sh(gauss(zg,3),1.30); zz=gauss(zg,9); s2=.5*sh(zz,1.7,300)+.5*sh(zz,1.7,330); zz=gauss(zg,28); s3=.5*sh(zz,2.7,295)+.5*sh(zz,2.7,335); zz=None
if full and len(sys.argv)>3: s=.26*s0+.24*s1+.32*s2+.18*s3
else: s=.38*s0+.25*s1+.24*s2+.13*s3
lit=np.clip(s/.27,0,1); dk=np.clip(-s/.62,0,1)**.92; log('shade')
k=4; sv=skyview(np.ascontiguousarray(gauss(zg,1.5)[::k,::k]),dx*k,12,36); sv=np.clip(resample(sv,0,0,1/k,NX,NY),0,1); sv=gauss(sv,2); log('sky')
# ---- ground colour
jit=N(1/60.,5,311)*130+N(1/7.,3,312)*26
c=ramp(z+jit-90*slope*(z>400),[(0,(203,216,164)),(120,(199,213,160)),(420,(207,215,165)),(800,(217,216,174)),(1150,(222,212,178)),(1500,(218,206,180)),(1850,(212,203,188)),(2300,(222,217,209)),(2650,(233,231,227))])
c*=(1+.030*N(1/11.,4,313))[...,None]
st=smooth(.62,1.05,slope)*smooth(500,1100,z); c=mix(c,C3(196,186,174),st*.55)
# plateau: beds of red and cream rock, tan tops
bed=(z+N(1/40.,3,321)*16+N(1/8.,2,322)*5)/118.; fr=bed-np.floor(bed); kk=np.floor(bed)
band=ramp(fr,[(0,(214,158,116)),(.22,(226,184,138)),(.40,(238,216,174)),(.55,(206,146,108)),(.72,(230,196,150)),(1,(214,158,116))])
top=ramp(N(1/85.,5,323),[(-.5,(231,211,166)),(-.05,(228,214,168)),(.12,(222,212,166)),(.45,(208,207,156))])
pc=mix(top,band,smooth(.20,.42,slope+.05*N(1/10.,3,324))); pc=mix(pc,C3(200,212,158),smooth(150,70,z+N(1/30.,3,325)*40)); c=mix(c,pc,plat)
c=mix(c,C3(196,112,78),smooth(8,40,fins)*.92); fg=gauss(np.roll(np.roll((fins>20).astype(F),5,0),5,1),1.6); c=c*(1-(fg*(fins<14)*.40))[...,None]
du=np.hypot((xx-DUNES[0])/DUNES[2],(yy-DUNES[1])/DUNES[3]); c=mix(c,C3(239,220,170),smooth(1.1,.8,du+N(1/20.,3,327)*.3))
cr=np.hypot(xx-432,yy-1356); c=mix(c,ramp(z+N(1/7.,3,343)*16,[(0,(244,222,170)),(40,(232,194,122)),(90,(214,156,84)),(150,(186,118,56))]),smooth(76,72,cr)*land)
# dome: pale as a baked top with a browner rim
dd=np.hypot(xx-DOME[0],(yy-DOME[1])*1.06); c=mix(c,C3(240,223,180),smooth(DOME[2]+1.5,DOME[2]-2.5,dd)); c=mix(c,C3(206,158,104),np.exp(-((dd-DOME[2]*.86)/3.4)**2)*.62)
for x,y,r in RINGS:
    d=np.hypot(xx-x,yy-y); c=mix(c,C3(226,214,190),np.exp(-((d-r*.78)/4.4)**2)*.9)
# the plain: two tones, sixteen units to a field
fcx,fcy=2008.,624.; u=(xx-(fcx-48))/16.; v=(yy-(fcy-48))/16.; iu,iv=np.floor(u),np.floor(v); ce=np.hypot((iu+.5-3)*16/232.,(iv+.5-3)*16/128.)
hs=(np.sin(iu*127.1+iv*311.7)*43758.5453)%1; hs2=(np.sin(iu*269.5+iv*183.3)*24634.6345)%1; on=(ce+(hs-.5)*.62+.35*np.sin(iu*.9+1.3)*np.sin(iv*.7+.4))<.90; par=((iu+iv)%2)
A=C3(231,221,164); B=C3(178,199,131); fc=np.where(par[...,None]>0,A,B)*(1+.05*(hs2-.5))[...,None]; plough=np.where(par>0,np.sin(v*np.pi*2*6),np.sin(u*np.pi*2*6))*.016; fc=fc*(1+plough)[...,None]
eu=np.minimum(u-iu,1-(u-iu)); ev=np.minimum(v-iv,1-(v-iv)); hedge=smooth(.060,.018,np.minimum(eu,ev)); fc=mix(fc,C3(150,172,112),hedge*.55)
c=mix(c,C3(205,213,152),flat*.7); c=np.where((on&(flat>.55))[...,None],fc,c)
# beach, sinter, the red spring
c=mix(c,C3(243,230,196),bsand); c=mix(c,C3(233,222,186),smooth(5,1,sd)*.5*land)
d=np.hypot(xx-300,(yy-930)*1.12)+N(1/12.,4,331)*7; c=mix(c,C3(242,231,212),smooth(25,17,d)*.9); c=mix(c,C3(236,170,92),smooth(15.5,12.5,d)); c=mix(c,C3(214,92,46),smooth(12.4,10.4,d)); c=mix(c,C3(168,30,24),smooth(10,7.8,d))
ru=np.hypot(xx-300,yy-930)+0; an=np.degrees(np.arctan2(yy-930,xx-300)); 
for a_,l_ in ((28,42),(64,34),(-8,30),(112,26)): 
    dv=np.abs((an-a_+180+14*np.sin(ru/6.+a_))%360-180)*np.pi/180*ru; c=mix(c,C3(226,146,84),smooth(2.6,.8,dv)*smooth(l_,l_-14,ru)*(ru>9)*.85)
d=np.hypot(xx-394,yy-956)+N(1/8.,3,332)*4; c=mix(c,C3(247,241,229),smooth(13,7,d)); c=mix(c,C3(120,178,196),smooth(2.6,1.6,d))
# forest
fl=C3(158,181,122); fdark=C3(108,140,96); fu=mix(fl,fdark,.35+.65*tint); under=smooth(.35,.95,gauss(fd,3))
c=mix(c,C3(150,174,122),under*.62); c=mix(c,fu,smooth(.05,.42,crown)*(.90-.25*smooth(900,1400,z)))
# snow in the hollows of the high rock, then ice
bsl=np.hypot(*grad(gauss(z,5),dx)); near=smooth(.0,.22,ig); sn=smooth(1350,2350,z+N(1/16.,5,341)*760+np.clip(hollow,-90,130)*4.6-warm*150+near*330); c=mix(c,C3(247,250,252),smooth(.50,.60,sn)*smooth(1.7,1.15,bsl)*land*.95)
# ---- light
warm_sh=mix(C3(92,103,140),C3(122,98,112),plat); amt=(.52+.44*hz+.10*plat)
c=c*(1-(dk*amt)[...,None]*(1-warm_sh)); c=c+(C3(255,249,226)-c)*(lit*(.24+.42*hz))[...,None]
c*=(1-.20*(1-sv)*(1-.3*hz))[...,None]
si=np.clip((.30*sh(isf,1.6)+.4*sh(gauss(surf,8),2.0)+.3*sh(gauss(surf,20),2.6))/.42*.5+.62,0,1); ic=ramp(si,[(0,(163,187,214)),(.35,(196,215,232)),(.62,(231,240,247)),(1,(255,255,254))]); 
crev=N(1/2.6,2,351); gxi,gyi=grad(gauss(surf,10),dx); ic*=(1-.05*smooth(.25,.6,np.hypot(gxi,gyi))*smooth(.05,.35,crev))[...,None]; lv=gauss(surf,4)/50.; fl_=np.abs(lv-np.round(lv)); gm=np.hypot(*grad(gauss(surf,4),1.))/50.; ic=mix(ic,C3(120,166,205),smooth(1.0,.35,fl_/np.maximum(gm,1e-4))*(0. if PANO else .42)); ed=gauss(ice.astype(F),1.1); c=mix(c,ic,smooth(.35,.75,ed))
c=mix(c,C3(150,158,172),np.exp(-((ed-.32)/.16)**2)*.34*land)                                  # a dirty edge where ice meets rock
haze=(1-hz)*land; c=mix(c,C3(233,238,226),haze*.13); log('colour')
# ---- water
de=np.clip(-sd,0,None); dn=de+N(1/90.,4,361)*46*smooth(4,60,de); wc=ramp(dn,[(0,(190,222,230)),(7,(180,217,228)),(40,(163,207,222)),(110,(143,194,214)),(230,(122,179,205)),(420,(104,164,196)),(700,(92,152,188))])
sf=(-dn*2.0+N(1/70.,6,362)*120*smooth(20,200,de)).astype(F); wc*=(1+.17*np.clip(shade(gauss(sf,3),dx,315,45,1.4)-.707,-.5,.4)*smooth(8,60,de))[...,None]
surfl=smooth(150,110,np.abs(xx-705))*(yy>1150)*np.exp(-((de-1.6-.8*np.sin(xx/9.))/.9)**2); wc=mix(wc,C3(255,255,255),surfl*.75); c=np.where(sea[...,None],wc,c)
if water.any():
    di=edt(~water)*S; lc=ramp(di,[(0,(176,217,224)),(3,(160,208,218)),(12,(136,193,209)),(28,(120,181,202))]); c=np.where(water[...,None],lc,c)
c=np.clip(c,0,1); im=Image.fromarray((c*255+.5).astype(np.uint8))
if full: im=im.crop((int(M/S),int(M/S),int((M+W)/S),int((M+HH)/S)))
else: x0p=int(round((CX-X0)/S)); y0p=int(round((CY-Y0)/S)); im=im.crop((x0p,y0p,x0p+int(CW/S),y0p+int(CH/S)))
im.save(out,quality=92); log('saved',im.size)
