"""a fold in laminated paper: a white cracked line with a soft shadow on one side"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
import numpy as np; from PIL import Image; from scipy import ndimage as ndi
W,H=2160,60; rng=np.random.default_rng(6); y,x=np.mgrid[0:H,0:W].astype(np.float32)
def n1(s,seed): a=ndi.gaussian_filter1d(np.random.default_rng(seed).standard_normal(W),s,mode='wrap'); return a/a.std()
def n2(sy,sx,seed): a=ndi.gaussian_filter(np.random.default_rng(seed).standard_normal((H,W)),(sy,sx),mode='wrap'); return a/a.std()
c=H/2+1.6*n1(90,1)+.8*n1(14,2); d=y-c
line=np.clip(1.35-np.abs(d-.3*n1(3,3))/ (1.3+.55*np.clip(n1(30,4),-1.4,2)),0,1)*(.62+.38*np.clip(n1(9,5)+.7,0,1))
# short cracks that run off the fold
cr=np.zeros((H,W),np.float32)
for i in range(330):
    x0=rng.uniform(0,W); s=rng.choice([-1,1]); L=abs(rng.normal(0,7))+3; dx=rng.normal(0,.8); w=rng.uniform(.5,1.0)
    for t in np.linspace(0,1,int(L*2)):
        X=int(x0+dx*L*t)%W; Y=c[X]+s*L*t; Yi=int(Y)
        if 0<=Yi<H-1: f=Y-Yi; a=(1-t)*w; cr[Yi,X]=max(cr[Yi,X],a*(1-f)); cr[Yi+1,X]=max(cr[Yi+1,X],a*f)
cr=ndi.gaussian_filter(cr,.45)*1.5
haze=np.exp(-(d/5.0)**2)*.20*np.clip(.8+.5*n2(3,14,8),0,1.4)
white=np.clip(line*.95+cr*.8+haze,0,1)
dark=np.clip(np.exp(-((d-7)/7.5)**2)*.17*(d>0)+np.exp(-((d+2.5)/1.6)**2)*.20,0,1)*(1-white)
lite=np.exp(-((d+10)/8)**2)*.14*(1-white)*(1-dark)
A=1-(1-white)*(1-dark)*(1-lite); C=np.where(A>0,(white+lite)/np.maximum(A,1e-4),1)[...,None]*np.array([255,255,255])+np.where(A>0,dark/np.maximum(A,1e-4),0)[...,None]*np.array([60,20,10])
im=np.concatenate([np.clip(C,0,255),A[...,None]*255],-1).astype(np.uint8); p='/home/user/personal-website/options/diner/table/crease.webp'
Image.fromarray(im).save(p,quality=80,method=6); import os; print(os.path.getsize(p)//1024,'KB')
bg=Image.new('RGB',(1080,150),(61,184,177)); bg.paste((255,214,74),(540,0,1080,75)); bg.paste((255,255,255),(540,75,1080,150)); u=Image.fromarray(im).resize((1080,30),Image.LANCZOS); bg.paste(u,(0,60),u); bg=bg.resize((2160,300)); bg.crop((0,0,1500,300)).save('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/specimen/crease.png')
