# crop.py src out  "x,y,w,h;..."  tile_w  : world-unit crops from a 2px/unit image with 20u margin (or margin given)
import sys; from PIL import Image
src,out,specs,tw=sys.argv[1:5]; m=float(sys.argv[5]) if len(sys.argv)>5 else 20; ppu=float(sys.argv[6]) if len(sys.argv)>6 else 2
Image.MAX_IMAGE_PIXELS=None; im=Image.open(src).convert('RGB'); tw=int(tw); T=[]
for s in specs.split(';'):
    x,y,w,h=map(float,s.split(',')); c=im.crop((int((x+m)*ppu),int((y+m)*ppu),int((x+w+m)*ppu),int((y+h+m)*ppu))); T.append(c.resize((tw,int(tw*h/w)),Image.LANCZOS))
cols=min(3,len(T)) if len(T)!=4 else 2; H=max(t.height for t in T); R=Image.new('RGB',(cols*(tw+6),((len(T)-1)//cols+1)*(H+6)),(30,30,30))
for k,t in enumerate(T): R.paste(t,((k%cols)*(tw+6),(k//cols)*(H+6)))
R.save(out,quality=88)
