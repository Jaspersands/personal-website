"""All pictures on the wall, cut from their sources. t = what the wall shows, f = what opens, -tall = what opens on a phone."""
import os, sys
from PIL import Image, ImageDraw
K='/tmp/claude-0/s/409494755769/scratchpad/kit/photos/'; S='/tmp/claude-0/s/409494755769/scratchpad/roll/src/'; F='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/roll/finish/'
C=F+'cap/'; P=F+'pdf/'; O=F+'new/img/'
only=set(sys.argv[1:]); tot={'t':0,'f':0}
def cut(d,name,src,box=None,w=None,h=None,q=72,pad=None):
    if only and name not in only: 
        p=f'{O}{d}/{name}.webp'; tot[d]+=os.path.getsize(p) if os.path.exists(p) else 0; return
    im=Image.open(src).convert('RGB')
    if box: x,y,bw,bh=box; im=im.crop((x,y,x+bw,y+bh))
    if pad: n=Image.new('RGB',(pad[0],pad[1]),pad[2]); n.paste(im,((pad[0]-im.width)//2,(pad[1]-im.height)//2+(pad[3] if len(pad)>3 else 0))); im=n
    k=min(1,(w/im.width) if w else 1,(h/im.height) if h else 1) if not (w and h) else None
    if k is None: im=im.resize((w,h),Image.LANCZOS)
    elif k<1: im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    p=f'{O}{d}/{name}.webp'; im.save(p,'WEBP',quality=q,method=6); s=os.path.getsize(p); tot[d]+=s; print(f'{d}/{name:18}{im.width:5}x{im.height:<5}{s/1024:7.1f} KB')
t=lambda *a,**k: cut('t',*a,**{'q':70,**k}); f=lambda *a,**k: cut('f',*a,**{'q':74,**k})
# photographs
t('me',K+'portrait.jpg',w=640); f('me',K+'portrait.jpg')
t('banff',K+'bike-icefields.jpg',w=1080); f('banff',K+'bike-icefields.jpg',w=1600); f('banff-tall',K+'bike-icefields-tall.jpg',w=940)
t('sour-patch',K+'sour-patch.jpg',w=640); f('sour-patch',K+'sour-patch.jpg')
t('rings',K+'rings.jpg',h=600); f('rings',K+'rings.jpg'); f('rings-tall',K+'rings-tall.jpg')
t('oceanside',K+'oceanside.jpg',w=960); f('oceanside',K+'oceanside.jpg'); f('oceanside-tall',K+'oceanside-tall.jpg')
t('kid-laptop',K+'kid-laptop.jpg',h=600); f('kid-laptop',K+'kid-laptop.jpg',w=1400)
t('cheesecake',K+'cheesecake.jpg',h=600); f('cheesecake',K+'cheesecake.jpg',w=1400)
t('five-food-groups',K+'five-food-groups.jpg',h=600); f('five-food-groups',K+'five-food-groups.jpg')
t('frozen-pizzas',K+'frozen-pizzas.jpg',w=640); f('frozen-pizzas',K+'frozen-pizzas.jpg')
t('kid-bread',K+'kid-bread.jpg',w=568); f('kid-bread',K+'kid-bread.jpg',q=80)
t('triple-steak',S+'triple-steak.jpg',(0,0,828,1440),w=400); f('triple-steak',S+'triple-steak.jpg',(0,0,828,1440))
t('candy',S+'candy.jpg',h=740); f('candy',S+'candy.jpg',w=1100)
t('kid-ketchup',K+'kid-ketchup.jpg',h=380); f('kid-ketchup',K+'kid-ketchup.jpg',q=80); t('film',K+'kid-ketchup.jpg',(0,120,815,408),w=720)
t('tomahawk',S+'tomahawk.jpg',(48,222,900,900),w=400); f('tomahawk',S+'tomahawk.jpg',(0,210,1206,1190)); f('tomahawk-film',S+'tomahawk.jpg',(73,546,1133,804))
t('lettuce',K+'first-lettuce.jpg',w=400); f('lettuce',K+'first-lettuce.jpg')
t('salad',S+'salad-lunch.jpg',(50,0,548,788),w=400); f('salad',S+'salad-lunch.jpg',(50,0,548,788),q=80)
t('carnivore',K+'kid-carnivore.jpg',h=380); f('carnivore',K+'kid-carnivore.jpg',q=80)
t('lettuce-one',S+'lettuce-snap.jpg',(30,268,534,548),w=400); f('lettuce-one',S+'lettuce-snap.jpg',(30,0,549,1064),q=80)
t('kid-first-pizza',K+'kid-first-pizza.jpg',w=400); f('kid-first-pizza',K+'kid-first-pizza.jpg')
t('kid-yogurt',K+'kid-yogurt.jpg',w=400); f('kid-yogurt',K+'kid-yogurt.jpg',q=78)
# paper and slides
t('paper',P+'p1-01.png',(200,226,1300,1300),w=720); f('paper',P+'p1-01.png',(0,110,1700,1900),w=1500,q=68); f('paper-tall',P+'p1-01.png',(180,250,1340,1560),w=1100,q=68)
t('adiabatic',P+'a10-10.png',(250,690,1070,364),w=720,pad=(1200,600,(0,0,0),-84)); f('adiabatic',P+'a10-10.png',(250,690,1070,364),w=1000,pad=(1200,1100,(0,0,0)))
# the live sites, photographed
def f1card():      # one driver, and nothing behind the caption
    c=Image.open(C+'sc-f1.png').convert('RGB').crop((60,180,800,462)); n=Image.new('RGB',(740,370),c.getpixel((300,250))); n.paste(c,(0,0)); p=F+'new/f1card.png'; n.save(p); return p
def tdfcard():      # one rider's card on the yellow of the site it comes from
    c=Image.open(C+'cards-tdf.png').convert('RGB').crop((24,1245,836,1721)); ImageDraw.Draw(c).rectangle((20,216,c.width-4,c.height),fill=(255,255,255)); m=Image.new('L',(c.width*4,c.height*4),0); ImageDraw.Draw(m).rounded_rectangle((4,4,m.width-5,m.height-5),84,fill=255)
    n=Image.new('RGB',(660,330),(255,210,31)); n.paste(c,(26,24),m.resize(c.size,Image.LANCZOS)); p=F+'new/tdfcard.png'; n.save(p); return p
t('qec',C+'nr-qc.png',(0,690,900,1800),w=400); f('qec',C+'wd-qc2.png',w=1400,q=68); f('qec-tall',C+'nr-qc.png',(0,712,900,866),q=70)
t('qsearch',C+'nr-qs.png',(0,300,900,1800),w=400); f('qsearch',C+'wd-qs.png',w=1400,q=68); f('qsearch-tall',C+'nr-qs.png',(0,340,900,770),q=70)
t('f1',f1card(),w=720); f('f1',C+'wd-f1.png',w=1400,q=68); f('f1-tall',C+'sc-f1.png',(40,166,780,968),q=72)
t('tdf',tdfcard(),w=720); f('tdf',C+'wd-tdf.png',w=1400,q=68); f('tdf-tall',C+'cards-tdf.png',(0,1215,860,1040),q=72)
t('qwordle',C+'qwn-0.png',(96,1270,1008,904),w=720,pad=(1070,1070,(253,253,252))); f('qwordle',C+'qww-0.png',(0,0,1920,2240),w=1200,q=70); f('qwordle-tall',C+'qwn-0.png',(0,1010,1140,1230),w=1000,q=70)
t('crossplay',C+'crb-wd.png',(450,1690,1100,1100),w=720); f('crossplay',C+'crb-wd.png',(0,1221,1920,1773),w=1400,q=70); f('crossplay-tall',C+'crb-ph.png',(0,1912,1290,1440),w=1000,q=70)
# eight synthetic maps for the stripes tile, see stored results in toys.js
t('stripes',F+'csm/stored.png',q=65)
print('thumbs %.0f KB, full %.0f KB'%(tot['t']/1024,tot['f']/1024))
