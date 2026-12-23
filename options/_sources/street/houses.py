# twelve small houses, viewBox 0 0 140 180, ground at y=180. Each is a caricature of the site inside.
import math
K='#1b1b24'
def R(x,y,w,h,f,rx=0,extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"'+(f' rx="{rx}"' if rx else '')+f' {extra}/>'
def P(d,f='none',extra=''): return f'<path d="{d}" fill="{f}" {extra}/>'
def C(x,y,r,f,extra=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {extra}/>'
def L(*p,extra=''): return P('M'+' '.join(f'{x} {y}' for x,y in zip(p[::2],p[1::2])),extra=extra)
thin='stroke-width="2"'
nos='stroke="none"'

def home():
    T,B,W='#ff4f2e','#ffd9df','#fff'; s=''
    # chimney + roof
    s+=R(92,34,14,34,T); s+=P('M10 90 70 32l60 58z','#1f35ff')
    x0,y0,u=25,90,30
    for r in range(3):
        for c in range(3):
            s+=R(x0+c*u,y0+r*u,u,u,T if (r+c)%2==0 else B)
    s+=P(f'M{x0} {y0+u}a15 15 0 0 0 0 {u}z',T); s+=P(f'M{x0+3*u} {y0}a15 15 0 0 1 0 {u}z',B)+P(f'M{x0+3*u} {y0+2*u}a15 15 0 0 1 0 {u}z',B)
    s+=P('M58 180v-34a12 12 0 0 1 24 0v34z',W); s+=C(76,163,1.6,K)
    for r in range(4):
        for c in range(4):
            if (r,c) not in ((3,1),(3,2)): s+=C(x0+c*u,y0+r*u,3.2,K,nos)
    s+=C(70,66,8,'#ffe14a')
    return s
def wiki():
    s=R(6,170,128,10,'#fff')+R(14,160,112,10,'#fff')
    s+=P('M8 82 70 40l62 42z','#fff')+R(12,82,116,14,'#f8f9fa')
    for i in range(5):
        x=20+i*22.5; s+=R(x,102,10,58,'#fff')+R(x-3,96,16,6,'#fff')
    s+=R(55,118,30,42,'#eaf3ff')+L(70,118,70,160,extra=thin)
    s+='<text x="70" y="74" font-family="Georgia,\'Times New Roman\',serif" font-size="24" text-anchor="middle" fill="#1b1b24" stroke="none">J</text>'
    s+=L(30,89,54,89,extra='stroke="#3366cc" stroke-width="3"')+L(60,89,88,89,extra='stroke="#3366cc" stroke-width="3"')+L(94,89,108,89,extra='stroke="#d33" stroke-width="3"')
    s+=L(70,40,70,22)+P('M70 22h20l-5 6 5 6H70z','#fff')
    return s
def ride():
    s=''
    for x in (34,106):
        s+=C(x,152,26,'#fff')+C(x,152,26,'none')
        for a in range(0,180,30):
            dx,dy=26*math.cos(math.radians(a)),26*math.sin(math.radians(a)); s+=L(round(x-dx,1),round(152-dy,1),round(x+dx,1),round(152+dy,1),extra='stroke-width="1.3"')
        s+=C(x,152,3.5,K)
    s+=P('M34 152 56 118h50l0 34M56 118l14 34 36-34','none','stroke="#e4362c" stroke-width="6"')
    s+=C(70,152,7,'#ffd23f')
    s+=R(30,66,78,52,'#ffd23f')+P('M20 70 69 28l49 42z','#e4362c')
    s+=R(42,80,20,20,'#bfeaff')+L(52,80,52,100,extra=thin)+L(42,90,62,90,extra=thin)
    s+=P('M76 118V90a9 9 0 0 1 18 0v28z','#fff')
    s+=P('M108 118l6-46h14','none','stroke-width="4"')
    s+=R(12,84,18,28,'#2a7de1',4)+R(14,80,14,8,'#2a7de1',3)
    s+=L(24,66,14,18)+P('M14 18l24 4-20 12z','#2fae66')
    return s
def diner():
    s=''
    # ketchup sign
    s+=R(58,30,24,46,'#e0261b',6)+P('M62 30l4-14h8l4 14z','#fff')+R(62,44,16,16,'#fff',2)+L(70,76,70,90)
    s+=R(4,92,132,10,'#e8edf0',5)
    s+=R(8,102,124,78,'#fff')
    s+=R(8,150,124,8,'#e0261b')+R(8,164,124,6,'#e0261b')
    s+=R(16,122,34,26,'#ffe9a8')+R(90,122,34,26,'#ffe9a8')
    s+=R(56,120,28,60,'#8fdcd8')+C(78,152,1.8,K)
    # awning
    n=8; w=124/n
    for i in range(n): s+=P(f'M{8+i*w} 102h{w}v12a{w/2} {w/2} 0 0 1 -{w} 0z','#e0261b' if i%2==0 else '#fff')
    return s
def fridge():
    G,G2='#f2b632','#ffd766'; s=R(10,22,120,158,'#ff9b71',10)
    s+=R(10,128,120,52,'#3cc6d8')+R(10,76,120,52,'#ffb9a0')
    s=R(10,18,120,162,'#dff3ff',14)
    s+=L(70,18,70,6)+P('M54 6h32')
    for x in (38,70,102): s+=L(x,34,x,64,extra=thin)
    for x in (46,70,94): s+=L(x,70,x,98,extra=thin)
    for x in (54,70,86): s+=L(x,104,x,130,extra=thin)
    s+=R(24,30,92,9,G)+R(33,62,74,9,G)+R(42,96,56,9,G)+R(50,128,40,9,G)
    s+=R(61,137,18,34,G2)+L(65,146,75,146,extra=thin)+L(65,154,75,154,extra=thin)
    s+=P('M52 39c-14 8 14 16 0 23M88 71c12 8-12 16 0 25','none','stroke="#e4362c" stroke-width="3"')
    s+=R(20,172,100,8,'#fff')
    return s
def bricks():
    r,y,b,g='#e4362c','#ffd23f','#2a7de1','#2fae66'; s=''
    def brick(x,yy,n,c):
        t=''.join(R(x+4+i*15,yy-5,8,5,c,0,thin) for i in range(n)); return t+R(x,yy,n*15,20,c,0)
    s+=brick(47,40,3,g)+brick(32,60,5,g)+brick(17,80,7,g)
    s+=brick(25,100,3,y)+brick(70,100,3,r)
    s+=brick(25,120,2,r)+brick(85,120,2,b)
    s+=brick(25,140,2,b)+brick(85,140,2,y)
    s+=brick(25,160,2,y)+brick(85,160,2,r)
    s+=R(55,120,30,60,'#fff')+C(78,152,2,K)
    s+=R(0,176,140,5,g,0)
    # one loose brick on its way in
    s+=f'<g class="drop">{brick(88,10,2,r)}</g>'
    return s
def park():
    s=P('M-6 180V136L38 62l20 30 14-20 60 108z','#9fb8c9')+P('M38 62l-14 25 8-3 6 7 6-7 8 3z','#fff')
    s+=P('M112 180v-20',extra='stroke-width="6"')+P('M112 70l-22 44h9l-16 30h11l-14 22h64l-14-22h11l-16-30h9z','#1f7a4d')
    for i in range(6): s+=R(14,112+i*11.4,72,11.4,'#a5673f',5)
    s+=P('M4 114 50 74l46 40z','#7b2d1b')
    s+=P('M40 180v-32h20v32z','#ffd98a')+R(66,130,14,14,'#ffd98a')+R(20,130,14,14,'#ffd98a')
    return s
def cards():
    s=''
    s+='<g transform="rotate(-16 50 60)">'+R(34,22,44,60,'#fff',4)+R(40,28,32,26,'#ffd23f')+'</g>'
    s+='<g transform="rotate(4 72 52)">'+R(52,12,44,60,'#fff',4)+R(58,18,32,28,'#1f8a78')+C(74,32,7,'#ffd23f')+'</g>'
    s+='<g transform="rotate(20 96 62)">'+R(72,26,44,60,'#fff',4)+R(78,32,32,26,'#2a4bb0')+'</g>'
    z='M22 66'+''.join(f'l6 -8 6 8' for _ in range(8))+'V172'+''.join('l-6 8 -6 -8' for _ in range(8))+'z'
    s+=P(z,'#e8442f')
    s+=L(24,78,116,78,extra='stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5"')
    s+=R(34,92,38,42,'#fff')+R(39,97,28,24,'#cadbe2')+C(53,107,5,'#16213d',nos)+P('M43 121a10 9 0 0 1 20 0z','#16213d',nos)
    s+=P('M56 172v-26a14 14 0 0 1 28 0v26z','#cadbe2')+C(78,156,1.8,K)
    return s
def years():
    s=''
    # 1990s attic of grey boxes at the bottom, now at the top
    s+=R(20,138,100,42,'#c0c0c0')+R(20,138,100,11,'#0a1a8c')+R(108,140,9,7,'#c0c0c0',0,thin)+R(97,140,9,7,'#c0c0c0',0,thin)+R(30,156,20,16,'#fff',0,thin)+R(88,156,20,16,'#fff',0,thin)+R(60,154,20,26,'#008080')
    s+=R(14,100,100,38,'#17171d')+f'<text x="64" y="126" font-family="Comic Sans MS,Comic Neue,cursive" font-size="19" font-weight="700" text-anchor="middle" fill="#ff3ea5" stroke="none">hi!!</text>'
    s+=C(26,110,2.4,'#7dff6a',nos)+C(102,128,2.4,'#7dff6a',nos)+C(98,110,2.4,'#5ad1ff',nos)
    s+=R(26,64,96,36,'#6cc7ff',9)+P('M28 73q46 14 92 0v-1q0-8-8-8H36q-8 0-8 8z','#c4ecff','stroke="none"')+R(26,64,96,36,'none',9)+R(42,82,16,10,'#fff',5,thin)+R(66,82,16,10,'#fff',5,thin)+R(90,82,16,10,'#fff',5,thin)
    s+=R(18,30,92,34,'#fff')+R(28,40,40,5,'#1b1b24',0,nos)+R(28,49,30,5,'#c9c9d2',0,nos)+R(82,40,18,14,'#ff4f2e',0,nos)
    s+=L(64,30,64,10)+P('M52 16l12-6 12 6',extra=thin)+P('M56 22l8-4 8 4',extra=thin)
    return s
def sentence():
    s=''
    s+=P('M14 60 126 50l-2 24-112 8z','#ffe83d',nos)
    s+=P('M22 40 118 33l-1 18-96 8z','#ff9dcb',nos)
    s+=P('M44 20q-52 80 0 158','none','stroke-width="12" class="pen"')+P('M96 20q52 80 0 158','none','stroke-width="12" class="pen"')
    s+=P('M56 180v-46q14-10 28 0v46z','#8df19c')+C(77,158,2,K)
    s+=L(42,100,98,100,extra='stroke-width="5" class="pen"')+L(48,114,90,114,extra='stroke-width="5" class="pen"')
    s+=C(118,172,5.5,'none','stroke-width="4" class="pen dot"')
    return s
def roll():
    # a phone, standing up, with its photos for windows
    s=R(24,8,92,172,'#1b1b24',15); s+=R(31,20,78,136,'#fff',5,nos)
    u,g=24,2.6; x0,y0=32.2,21.6; cols=['#bfe0f7','#ffd21f','#d3202a','#8cc63f','#fff','#ff9ec4','#ff9a2e','#1c2b55','#bfe0f7','#1e4a3a','#f3ef2b','#8cc63f','#d3202a','#ff9ec4','#1c2b55']
    at=lambda r,c:(round(x0+c*(u+g),1),round(y0+r*(u+g),1))
    for r in range(5):
        for c in range(3): x,y=at(r,c); s+=R(x,y,u,u,cols[r*3+c],0,nos)
    x,y=at(0,0); s+=P(f'M{x} {y+u}l9-14 5 6 4-5 6 13z','#33475c',nos)+P(f'M{x+9} {y+10}l-2.4 4 2.6-1 2 2z','#fff',nos)
    x,y=at(0,1); s+=C(x+12,y+13,6,'#fff',thin)+P(f'M{x+6} {y+12}l-5 1.6 5 2z','#ff7a1a',thin)+C(x+11,y+11.5,1.2,K,nos)
    x,y=at(1,1)
    for i in range(3):
        for j in range(3):
            if (i+j)%2==0: s+=R(round(x+i*8,1),round(y+j*8,1),8,8,'#1c2b55',0,nos)
    x,y=at(1,2); s+=C(x+12,y+12,7.6,'none','stroke="#d3202a" stroke-width="2"')+P(f'M{x+12} {y+4.4}l4.6 13.4-11.8-8.2h14.4l-11.8 8.2z','none','stroke="#d3202a" stroke-width="1.6"')
    x,y=at(0,2); s+=C(x+8.5,y+10,2.4,'#fff',nos)+C(x+15.5,y+10,2.4,'#fff',nos)+P(f'M{x+7} {y+16}q5 4 10 0','none','stroke="#fff" stroke-width="2"')
    x,y=at(2,1)
    for i in range(3): s+=L(x+7+i*5,y+5,x+5+i*5,y+19,extra='stroke="#fff" stroke-width="2"')
    x,y=at(2,0); s+=P(f'M{x+4} {y+20}l5-10 6-4 6 0','none','stroke="#1b1b24" stroke-width="2.6"')
    x,y=at(3,2); s+=P(f'M{x+3} {y+20}h18L{x+12} {y+4}z','#ffb02e',thin)+C(x+11,y+15,2,'#d3202a',nos)+C(x+14,y+18,1.4,'#d3202a',nos)
    s+=P('M58 180v-29a12 12 0 0 1 24 0v29z','#f3ef2b')+C(76,167,1.7,K)
    s+=L(62,14,78,14,extra='stroke="#8b8b98" stroke-width="3"')
    return s
def current():
    # the site as it is now: cream, quiet, faintly checked
    s=R(94,36,12,28,'#e9e2d6')+P('M8 92 70 40l62 52z','#5b6675')
    A,B='#d8e2ea','#f3dcd2'
    for r in range(3):
        for c in range(4): s+=R(20+c*25,92+r*29.4,25,29.4,A if (r+c)%2 else B,0,nos)
    s+=R(20,92,100,88,'none')
    s+=R(29,104,24,24,'#fffdf8')+L(41,104,41,128,extra=thin)+L(29,116,53,116,extra=thin)+R(87,104,24,24,'#fffdf8')+L(99,104,99,128,extra=thin)+L(87,116,111,116,extra=thin)
    s+=R(58,130,24,50,'#1b1b24')+C(77,156,1.7,'#fffdf8',nos)
    s+='<text x="70" y="82" font-family="Georgia,\'Times New Roman\',serif" font-size="21" text-anchor="middle" fill="#fffdf8" stroke="none">J</text>'
    s+=L(6,180,6,156)+R(-2,146,17,11,'#e4362c',3)
    return s
def paper():
    # a sheet of paper with an open manuscript for a roof, and LaTeX's ugly link boxes for windows
    G,R_,C_='#19c24a','#ff2a2a','#19c8e6'; t='stroke="#a9a9b4" stroke-width="3.4"'
    s=R(24,74,92,106,'#fff')
    s+=P('M70 26 8 72q3 9 11 9l51-36 51 36q8 0 11-9z','#fff')+L(70,26,70,45)
    for i,(x,y) in enumerate(((55,43),(45,50.5),(35,58))): s+=L(x,y,x+7,y-5.2,extra=t)+L(140-x,y,133-x,y-5.2,extra=t)
    s+=R(34,86,28,24,'#fff',0,f'stroke="{G}" stroke-width="4"')+R(78,86,28,24,'#fff',0,f'stroke="{C_}" stroke-width="4"')
    s+=P('M39 105q6 0 9-8t9-8','none','stroke="#1f35ff" stroke-width="3"')
    s+=P('M92 89.5 96.4 104 84.6 95.2H99.4L87.6 104z','none','stroke="#1b1b24" stroke-width="1.8"')
    for y in (122,131,140): s+=L(33,y,49,y,extra=t)+L(91,y,107,y,extra=t)
    s+=L(33,149,43,149,extra=t)+L(91,149,107,149,extra=t)
    s+=R(57,122,26,58,'#fff',0,f'stroke="{R_}" stroke-width="4"')+R(73,151,5,5,'none',0,'stroke-width="2"')
    return s
ALL=dict(paper=paper,current=current,roll=roll,home=home,wiki=wiki,ride=ride,diner=diner,fridge=fridge,bricks=bricks,park=park,cards=cards,years=years,sentence=sentence)
def svg(name): return f'<svg viewBox="-2 -2 144 184" aria-hidden="true" focusable="false" stroke="{K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">{ALL[name]()}</svg>'
if __name__=='__main__':
    h='<!DOCTYPE html><meta charset="utf-8"><title>x</title><style>body{margin:0;background:#9fd8ff;padding:30px;display:grid;grid-template-columns:repeat(5,230px);gap:26px}svg{width:230px;display:block;overflow:visible}</style>'+''.join(svg(n) for n in ALL)
    open('houses.html','w').write(h)
