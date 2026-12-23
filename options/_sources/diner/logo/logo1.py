import sys
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py'); sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
def text(font,s,size,W,H,x,y,track=0,scale1=1.0):
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); f=ImageFont.truetype(font+'.ttf',size)
    for i,ch in enumerate(s):
        ff=f if not(i==0 and scale1!=1) else ImageFont.truetype(font+'.ttf',int(size*scale1))
        d.text((x,y),ch,font=ff,fill=255,anchor='ls'); 
        nxt=s[i:i+2]; adv=f.getlength(nxt)-f.getlength(nxt[1:]) if len(nxt)==2 else f.getlength(ch)
        if i==0 and scale1!=1: adv=adv*scale1
        x+=adv+track
    return np.asarray(im)>127
def bez(P,n=80):
    P=np.array(P,float); t=np.linspace(0,1,n)[:,None]; return (1-t)**3*P[0]+3*(1-t)**2*t*P[1]+3*(1-t)*t*t*P[2]+t**3*P[3]
rows=[]
for font,emb,size,s1 in (('molle',0,620,1.12),('yellowtail',16,820,1.05),('dafoe',10,820,1.0),('norican',8,760,1.05),('galada',0,680,1.05)):
    m=text(font,'Jasper’s',size,2700,1150,180,760,0,s1)
    if emb: m=ndi.distance_transform_edt(~m)<=emb
    im=Image.fromarray(np.where(m[...,None],np.uint8([255,255,255]),np.uint8([206,26,32])).astype(np.uint8)).rotate(5,resample=Image.BICUBIC,fillcolor=(206,26,32)); im.thumbnail((900,500)); rows.append(np.asarray(im))
w=max(r.shape[1] for r in rows)
Image.fromarray(np.concatenate([np.concatenate(rows[:2],1),np.concatenate(rows[2:4],1),np.concatenate([rows[4],rows[4]*0+np.uint8([206,26,32])],1)],0)).save('a.png')
