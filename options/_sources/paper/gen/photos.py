"""Resize the kit's photos for the paper. Only resizing: no retouching."""
from PIL import Image, ImageOps
import os
P='/tmp/claude-0/s/409494755769/scratchpad/kit/photos/'
O='/home/user/personal-website/options/paper/img/'
# name: (source, longest width in px, quality, crop box as fractions or None)
jobs={
 'ketchup':('kid-ketchup',815,84,None),
 'lettuce':('first-lettuce',843,82,(0,0,1,.8333)),
 'icefields':('bike-icefields',1400,80,None),
 'rings':('rings',1400,82,None),
 'oceanside':('oceanside',1120,82,None),
 'sour-patch':('sour-patch',900,82,None),
 'bread':('kid-bread',568,84,None),
 'yogurt':('kid-yogurt',700,84,None),
 'first-pizza':('kid-first-pizza',800,82,None),
 'carnivore':('kid-carnivore',800,82,None),
 'laptop':('kid-laptop',1200,82,None),
 'food-groups':('five-food-groups',1100,80,None),
 'cheesecake':('cheesecake',1100,82,None),
 'frozen-pizzas':('frozen-pizzas',800,82,None),
 'portrait':('portrait',560,84,None),
}
tot=0
for name,(src,w,q,crop) in jobs.items():
    im=ImageOps.exif_transpose(Image.open(P+src+'.jpg')).convert('RGB')
    if crop: im=im.crop((int(crop[0]*im.width),int(crop[1]*im.height),int(crop[2]*im.width),int(crop[3]*im.height)))
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    f=O+name+'.jpg'; im.save(f,quality=q,optimize=True,progressive=True)
    s=os.path.getsize(f); tot+=s; print(f'{name:14s} {im.width}x{im.height} {s//1024} KB')
print('total',tot//1024,'KB')
