# Pixel art for 1998. Everything is drawn here with polygons at 8x, shrunk to GIF size and snapped to few colours with hard edges.
from PIL import Image, ImageDraw, ImageFont
import random, math
O='/home/user/personal-website/options/years/img/98/'
S=8
def canvas(w,h): 
    im=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); return im, ImageDraw.Draw(im)
def P(*pts): return [(x*S,y*S) for x,y in pts]
def line(d,pts,w,c):
    d.line(P(*pts),fill=c,width=int(w*S),joint='curve')
    for x,y in pts: d.ellipse([(x-w/2)*S,(y-w/2)*S,(x+w/2)*S,(y+w/2)*S],fill=c)
def done(im,name,w,h,colors=24):
    a=im.resize((w,h),Image.BOX); al=a.getchannel('A').point(lambda v:255 if v>118 else 0)
    # un-premultiply is not needed: BOX on RGBA in PIL premultiplies. Snap colours.
    q=a.convert('RGB').quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB'); q.putalpha(al)
    q.save(O+name,optimize=True); return q

# ---- the sky: one tile, repeated forever
random.seed(12)
W=192; im=Image.new('RGB',(W,W),(0,0,0)); px=im.load()
for _ in range(78):
    x,y=random.randrange(W),random.randrange(W); v=random.choice([85,102,119,136,153,170]); px[x,y]=random.choice([(v,v,v),(v,v,min(255,v+60)),(min(255,v+40),v,v)])
for _ in range(17):
    x,y=random.randrange(3,W-3),random.randrange(3,W-3); c=random.choice([(255,255,255),(204,204,255),(255,255,204),(153,204,255)]); px[x,y]=c
    if random.random()<.5:
        d=tuple(v//2 for v in c)
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): px[x+dx,y+dy]=d
for x,y,c in ((38,52,(255,255,255)),(140,128,(255,255,153))):
    px[x,y]=c
    for r,f in((1,.9),(2,.55),(3,.3)):
        for dx,dy in((r,0),(-r,0),(0,r),(0,-r)): px[x+dx,y+dy]=tuple(int(v*f) for v in c)
im.quantize(32).save(O+'stars.png',optimize=True)

# ---- the sign: somebody has been digging since 1998
Y=(255,204,0); K=(0,0,0)
im,d=canvas(80,80)
d.polygon(P((40,1),(79,40),(40,79),(1,40)),fill=K); d.polygon(P((40,3.6),(76.4,40),(40,76.4),(3.6,40)),fill=Y); d.polygon(P((40,6.6),(73.4,40),(40,73.4),(6.6,40)),fill=K); d.polygon(P((40,9),(71,40),(40,71),(9,40)),fill=Y)
d.ellipse([34.2*S,18.6*S,42.6*S,27*S],fill=K)
d.polygon(P((27.4,34.6),(33,27.4),(40.6,29),(41.8,33.4),(35.4,46.2),(26.4,44.4)),fill=K)
line(d,[(39,31.6),(45,38.6),(51,39)],3.8,K); line(d,[(36,37),(41,43.4),(46.4,43.6)],3.6,K)
line(d,[(42.6,34),(57,53)],2.2,K); d.polygon(P((54,51.4),(58.4,48.4),(62.4,55),(58.6,58.4)),fill=K)
line(d,[(29.6,44),(26.6,51.4),(21.4,58)],5,K); line(d,[(21.4,58.6),(19.4,58.6)],3.2,K)
line(d,[(33,44),(38.4,50.4),(37,58)],5,K); line(d,[(37,58.6),(41,58.6)],3.2,K)
d.polygon(P((49,60.4),(54,56),(58.6,53.6),(62.4,55.6),(64.4,58),(62.2,60.4)),fill=K)
done(im,'sign.png',80,80,8)

# ---- the barricade, lamps in two states
def barricade(on):
    im,d=canvas(152,58); O1=(255,102,0); WH=(255,255,255); G=(153,153,153); DG=(85,85,85)
    for x in (22,122):
        d.polygon(P((x,16),(x+8,16),(x+8,57),(x,57)),fill=G); d.polygon(P((x+6,16),(x+8,16),(x+8,57),(x+6,57)),fill=DG); d.polygon(P((x-7,54),(x+15,54),(x+15,57.6),(x-7,57.6)),fill=DG)
    for y0 in (17,36):
        d.rectangle([1*S,y0*S,151*S,(y0+14)*S],fill=(51,51,51)); m=Image.new('RGBA',im.size,(0,0,0,0)); md=ImageDraw.Draw(m)
        md.rectangle([2.2*S,(y0+1.2)*S,149.8*S,(y0+12.4)*S],fill=WH)
        k=Image.new('L',im.size,0); kd=ImageDraw.Draw(k)
        for i in range(-1,9): kd.polygon(P((i*22+4,y0+14),(i*22+15,y0+14),(i*22+29,y0),(i*22+18,y0)),fill=255)
        o=Image.new('RGBA',im.size,O1+(255,)); m.paste(o,(0,0),Image.composite(k,Image.new('L',im.size,0),m.getchannel('A').point(lambda v:255 if v else 0))); im.alpha_composite(m); d=ImageDraw.Draw(im)
        d.rectangle([2.2*S,(y0+11)*S,149.8*S,(y0+12.4)*S],fill=(204,85,0)) if False else None
    for n,x in enumerate((26,126)):
        lit=(n==on); c=(255,255,0) if lit else (153,85,0)
        d.rectangle([(x-6)*S,13*S,(x+6)*S,17*S],fill=(68,68,68)); d.ellipse([(x-6)*S,3*S,(x+6)*S,15*S],fill=c); d.rectangle([(x-6)*S,9*S,(x+6)*S,13*S],fill=c)
        d.ellipse([(x-3.6)*S,5*S,(x-.4)*S,8.6*S],fill=(255,255,255) if lit else (204,136,51))
        if lit:
            for a in range(0,360,45):
                if a in(90,): continue
                r1,r2=8.4,11.4; x1,y1=x+math.cos(math.radians(a))*r1,9-math.sin(math.radians(a))*r1; x2,y2=x+math.cos(math.radians(a))*r2,9-math.sin(math.radians(a))*r2
                if y2<13.5: d.line(P((x1,y1),(x2,y2)),fill=(255,255,102),width=int(1.3*S))
    return im
a,b=barricade(0),barricade(1); strip=Image.new('RGBA',(152*S,116*S)); strip.paste(a,(0,0)); strip.paste(b,(0,58*S)); done(strip,'barricade.png',152,116,14)

# ---- the shiny ball that was every bullet
def ball(c):
    im,d=canvas(14,14)
    for i in range(40):
        t=i/39; r=6.6*(1-t); cx,cy=7-2*t,7-2.2*t; k=.38+.62*t if t<.7 else .82+.6*(t-.7)
        col=tuple(int(min(255,v*k+(255-v)*max(0,(t-.55))*1.5)) for v in c); d.ellipse([(cx-r)*S,(cy-r)*S,(cx+r)*S,(cy+r)*S],fill=col+(255,))
    return im
strip=Image.new('RGBA',(14*4*S,14*S))
for i,c in enumerate([(255,0,0),(0,204,0),(51,102,255),(255,0,204)]): strip.paste(ball(c),(i*14*S,0))
done(strip,'balls.png',56,14,40)

# ---- 88 x 31, the size of an opinion
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def badge(name,bg,edge,items,extra=None):
    im=Image.new('RGB',(88,31),bg); d=ImageDraw.Draw(im); d.fontmode='1'
    lt=tuple(min(255,int(v*1.0+(255-v)*.55)) for v in edge); dk=tuple(int(v*.45) for v in edge)
    if extra: extra(im,d)
    for k in range(2):
        d.line([(k,k),(87-k,k)],fill=lt); d.line([(k,k),(k,30-k)],fill=lt); d.line([(k,30-k),(87-k,30-k)],fill=dk); d.line([(87-k,k),(87-k,30-k)],fill=dk)
    for t,x,y,s,c in items:
        f=ImageFont.truetype(F,s); d.text((x,y),t,font=f,fill=c)
    im.save(O+name,optimize=True); return im
def splat(im,d):
    d.ellipse([5,5,25,25],fill=(204,0,0)); 
    for x,y,r in((26,9,3),(28,20,2),(7,26,2),(4,12,3),(20,4,3),(16,26,3)): d.ellipse([x-r,y-r,x+r,y+r],fill=(204,0,0))
    d.ellipse([9,8,14,12],fill=(255,153,153))
def monitor(im,d):
    d.rectangle([5,5,27,21],fill=(204,204,204)); d.rectangle([7,7,25,18],fill=(0,0,153)); d.rectangle([12,22,20,24],fill=(153,153,153)); d.rectangle([9,25,23,26],fill=(204,204,204)); d.line([(9,9),(13,9)],fill=(255,255,255)); d.line([(9,11),(17,11)],fill=(255,255,0)); d.line([(9,13),(15,13)],fill=(0,255,255))
def pizza(im,d):
    d.polygon([(5,8),(27,5),(17,27)],fill=(204,136,51)); d.polygon([(8,11),(25,9),(17,25)],fill=(255,204,51))
    for x,y in((13,13),(20,12),(17,19)): d.ellipse([x-2,y-2,x+2,y+2],fill=(204,0,0))
def hand(im,d):
    d.polygon([(24,4),(28,8),(13,23),(8,25),(10,20)],fill=(255,204,0)); d.polygon([(8,25),(10,20),(13,23)],fill=(255,204,153)); d.line([(6,27),(22,27)],fill=(0,0,0)); d.polygon([(24,4),(28,8),(26,10),(22,6)],fill=(255,102,153))
def tick(im,d):
    for y in range(4):
        for x in range(4): d.rectangle([5+x*5,5+y*5,8+x*5,8+y*5],fill=(0,102,0) if (x+y)%2 else (0,153,0))
    d.line([(9,14),(14,20),(25,6)],fill=(255,255,0),width=3)
badge('b-ketchup.png',(255,255,255),(204,0,0),[('KETCHUP',33,4,9,(204,0,0)),('NOW!',36,14,12,(0,0,0))],splat)
badge('b-800.png',(0,102,102),(0,153,153),[('best in',34,3,9,(255,255,255)),('800×600',33,14,10,(255,255,0))],monitor)
badge('b-pizza.png',(0,0,0),(255,102,0),[('powered by',30,3,8,(255,255,255)),('PIZZA',33,13,13,(255,153,0))],pizza)
badge('b-guest.png',(204,204,204),(204,204,204),[('sign my',33,3,9,(0,0,153)),('guestbook',30,15,9,(0,0,153))],hand)
badge('b-ecc.png',(0,0,51),(51,51,204),[('ERROR',33,3,10,(0,255,0)),('corrected',30,16,8,(255,255,255))],tick)
def new(frame):
    w,h=54,30; im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im); d.fontmode='1'; pts=[]
    for i in range(32):
        a=math.pi*2*i/32; r=1 if i%2==0 else .74; pts.append((w/2+math.cos(a)*(w/2-1)*r,h/2+math.sin(a)*(h/2-1)*r))
    A,B=((255,255,0),(204,0,0)) if frame==0 else ((255,0,0),(255,255,0))
    d.polygon(pts,fill=A); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); d.text((9,7),'NEW!',font=f,fill=B); return im
st=Image.new('RGBA',(54,60)); st.paste(new(0),(0,0)); st.paste(new(1),(0,30)); st.save(O+'new.png',optimize=True)
import os; print({f:os.path.getsize(O+f) for f in sorted(os.listdir(O))})
