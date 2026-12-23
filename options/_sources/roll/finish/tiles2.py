"""Tries for the two fantasy tiles: one driver, one rider."""
from PIL import Image, ImageDraw
C='cap/'
def rounded(im, r):
    m=Image.new('L',(im.width*4,im.height*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,m.width-1,m.height-1),r*4,fill=255); return m.resize(im.size,Image.LANCZOS)
s=Image.open(C+'sc-f1.png').convert('RGB'); print('sc-f1',s.size)
c=Image.open(C+'cards-tdf.png').convert('RGB'); print('cards-tdf',c.size)
s.crop((40,166,820,1134)).save('r18/f1src.png'); c.crop((0,1215,860,2255)).save('r18/tdfsrc.png')
