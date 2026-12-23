# Photo variants for "Same page, different year". Crop, resize, palette only.
from PIL import Image
import os
K='/tmp/claude-0/s/409494755769/scratchpad/kit/photos/'
O='/home/user/personal-website/options/years/img/'
os.makedirs(O,exist_ok=True)
def load(n): return Image.open(K+n).convert('RGB')
def crop(im,box): 
    w,h=im.size; return im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)))
def fit(im,w): 
    return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def web(im,name,w,q=80):
    fit(im,w).save(O+name+'.jpg',quality=q,optimize=True,progressive=True)
def webp(im,name,w,q=78):
    fit(im,w).save(O+name+'.webp',quality=q,method=6)
# web-safe 6x6x6 cube, the palette an 8-bit display had to use
cube=[]
for r in range(6):
    for g in range(6):
        for b in range(6): cube+= [r*51,g*51,b*51]
pal=Image.new('P',(1,1)); pal.putpalette(cube+[0]*(768-len(cube)))
def gif94(im,name,w):
    fit(im,w).quantize(palette=pal,dither=Image.Dither.FLOYDSTEINBERG).save(O+name+'-94.gif',optimize=True)
def gif98(im,name,w,colors=64):
    fit(im,w).quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.FLOYDSTEINBERG).save(O+name+'-98.gif',optimize=True)

portrait=load('portrait.jpg'); bike=load('bike-icefields.jpg'); bt=load('bike-icefields-tall.jpg')
rings=load('rings.jpg'); ocean=load('oceanside.jpg'); ketchup=load('kid-ketchup.jpg'); laptop=load('kid-laptop.jpg')
sour=load('sour-patch.jpg'); food=load('five-food-groups.jpg')
web(portrait,'portrait',620,82)
web(bike,'bike',1200,80); webp(bike,'bike-wide',1800,74); webp(bt,'bike-tall',1008,74)
web(crop(rings,(0.1,0.0,0.92,0.97)),'rings',1000,80); webp(rings,'rings-wide',1400,72)
web(ocean,'oceanside',1120,82)
web(ketchup,'ketchup',760,82)
web(laptop,'laptop',900,80)
web(sour,'sourpatch',760,80)
for im,n,b in [(portrait,'portrait',(0,0,1,1)),(bike,'bike',(0,0,1,1)),(rings,'rings',(.2,.12,.86,.92)),(ocean,'oceanside',(.12,0,.84,1)),(ketchup,'ketchup',(0,0,1,1)),(laptop,'laptop',(0,0,1,1)),(sour,'sourpatch',(0,0,1,1))]:
    c=crop(im,b); w=200 if c.width<c.height*1.05 else 240
    gif94(c,n,w); gif98(c,n,w)
m=Image.open('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/years/maps/m04_n5_s9.pgm'); m.save(O+'map.png',optimize=True)
for f in sorted(os.listdir(O)): print(f, os.path.getsize(O+f)//1024,'KB', Image.open(O+f).size)
# the bike photo lost its yellow shirt and red pack in 64 colours: pick the colours by how far apart they are instead
c=crop(bike,(.08,.06,.94,1)); fit(c,240).quantize(colors=96,method=Image.Quantize.MAXCOVERAGE,dither=Image.Dither.FLOYDSTEINBERG).save(O+'bike-98.gif',optimize=True)
