# Makes every picture the site uses from the original photos: medium, large and a small square. Crops and resizes only.
# python3 images.py /folder/of/photos/ /path/to/wiki/img/
from PIL import Image, ImageOps
import json, os, sys
SRC, OUT = sys.argv[1:3]
# name -> (focus x, focus y, square size as share of the short side) for the small square
FOCUS={
 'portrait':(.52,.36,.72),'bike-icefields':(.62,.62,.62),'bike-icefields-tall':(.55,.6,.8),'rings':(.48,.42,.8),'rings-tall':(.5,.42,.8),
 'oceanside':(.5,.42,.95),'kid-laptop':(.5,.42,.9),'svb-shirt':(.5,.56,1)}
sizes={}
# the risk management T-shirt: the left part of the cheesecake selfie
def load(n): return Image.open(SRC+'cheesecake.jpg').crop((0,0,690,980)) if n=='svb-shirt' else Image.open(SRC+n+'.jpg')
def save(im,path,q): im.save(OUT+path,quality=q,method=6); 
for n,(fx,fy,k) in FOCUS.items():
    im=ImageOps.exif_transpose(load(n)).convert('RGB')
    m=im.copy(); m.thumbnail((900,900),Image.LANCZOS); save(m,n+'.webp',80)
    l=im.copy(); l.thumbnail((1500,1500),Image.LANCZOS); save(l,'large/'+n+'.webp',78)
    s=min(im.size)*k; x=min(max(im.width*fx-s/2,0),im.width-s); y=min(max(im.height*fy-s/2,0),im.height-s)
    save(im.crop((int(x),int(y),int(x+s),int(y+s))).resize((144,144),Image.LANCZOS),'small/'+n+'.webp',76)
    sizes[n]={'w':m.width,'h':m.height,'W':l.width,'H':l.height}
# the stare: face from the cheesecake selfie, for the appeal banner
im=Image.open(SRC+'cheesecake.jpg').convert('RGB'); r=im.crop((40,0,640,600)); r=r.resize((480,480),Image.LANCZOS); save(r,'stare.webp',82)
sizes['stare']={'w':480,'h':480,'W':480,'H':480}
json.dump(sizes,open('sizes.json','w'),indent=1)
tot=0
for d,_,f in os.walk(OUT):
    for x in f: tot+=os.path.getsize(os.path.join(d,x))
print(tot/1e6,'MB'); print(sizes)
