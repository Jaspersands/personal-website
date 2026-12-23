import sys; from PIL import Image,ImageDraw,ImageFont
src,out,x0,y0,x1,y1,k,ox,oy,ppu=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:11])
im=Image.open(src).convert('RGB').crop((int((x0+ox)*ppu),int((y0+oy)*ppu),int((x1+ox)*ppu),int((y1+oy)*ppu))); im=im.resize((int((x1-x0)*k),int((y1-y0)*k)),Image.LANCZOS)
d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',11); st=100 if k<1.2 else 50
x=int(x0//st*st)
while x<x1:
    if x>=x0: d.line([((x-x0)*k,0),((x-x0)*k,im.height)],fill=(200,30,30),width=1); d.text(((x-x0)*k+2,1),str(x),fill=(150,0,0),font=f)
    x+=st
y=int(y0//st*st)
while y<y1:
    if y>=y0: d.line([(0,(y-y0)*k),(im.width,(y-y0)*k)],fill=(200,30,30),width=1); d.text((2,(y-y0)*k+1),str(y),fill=(150,0,0),font=f)
    y+=st
im.save(out,quality=88)
