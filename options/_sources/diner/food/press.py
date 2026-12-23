"""Turns render passes into printing plates (yellow, red, turquoise, brown), traces them and writes an SVG."""
import sys, os
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
import numpy as np, potrace
from scipy import ndimage as ndi
INK={'y':(255,210,46),'r':(222,24,32),'t':(38,176,170),'k':(58,22,15)}
def tint(p,a):
    c=INK[p]; return '#%02x%02x%02x'%tuple(int(round(255+(v-255)*a)) for v in c)
def load(n): return dict(np.load(f'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food/passes/{n}.npz',allow_pickle=True))
def shift(m,dx,dy):
    o=np.zeros_like(m); H,W=m.shape
    o[max(dy,0):H+min(dy,0),max(dx,0):W+min(dx,0)]=m[max(-dy,0):H-max(dy,0),max(-dx,0):W-max(dx,0)]; return o
def gauss(a,s): return ndi.gaussian_filter(a.astype(np.float32),s)
def masked_blur(a,m,s):
    w=gauss(m,s); return np.where(w>1e-3,gauss(np.where(m,a,0),s)/np.maximum(w,1e-3),0)
def trace(mask,scale,ox,oy,turd=30,alpha=1.15,tol=1.1,smooth=1.2,prec=0,thr=.5):
    if smooth: mask=gauss(mask,smooth)>thr
    if not mask.any(): return ''
    pl=potrace.Bitmap(~mask).trace(turdsize=turd,turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY,alphamax=alpha,opticurve=True,opttolerance=tol)
    k=10**prec
    def P(p): return int(round((p.x-ox)*scale*k)),int(round((p.y-oy)*scale*k))
    def num(v):
        t=f'{v/k:.{prec}f}'.rstrip('0').rstrip('.') if prec else str(v)
        if t in('-0',''): t='0'
        return t.replace('0.','.',1) if t.startswith(('0.','-0.')) else t
    def join(ns):
        o=''
        for n in ns:
            t=num(n); o+=t if (not o or t[0]=='-') else ' '+t
        return o
    out=[]
    for c in pl:
        x,y=P(c.start_point); s='M'+join((x,y)); 
        for g in c.segments:
            if g.is_corner:
                a=P(g.c); b=P(g.end_point); s+='l'+join((a[0]-x,a[1]-y,b[0]-a[0],b[1]-a[1])); x,y=b
            else:
                a=P(g.c1); b=P(g.c2); e=P(g.end_point); s+='c'+join((a[0]-x,a[1]-y,b[0]-x,b[1]-y,e[0]-x,e[1]-y)); x,y=e
        out.append(s+'z')
    return ''.join(out)
class Press:
    def __init__(s,name,width,pad=14,shadow=True,crop=None):
        d=s.d=load(name); s.id=d['id']; s.mats=[str(m) for m in d['mats']]; s.name=name
        s.on=s.id>0; H,W=s.id.shape
        m=s.on.copy()
        ys,xs=np.where(m); s.bx=[xs.min(),ys.min(),xs.max()+1,ys.max()+1]
        s.scale=width/(s.bx[2]-s.bx[0]); s.W=W; s.H=H
        s.plates={k:np.zeros((H,W),np.float32) for k in ('y','r','t','k','yd','rd','td','kd')}
        s.clay=d['clay'].astype(np.float32); s.gloss=d['gloss'].astype(np.float32); s.lines=np.zeros((H,W),bool); s.px=1/s.scale
    def m(s,*names):
        o=np.zeros_like(s.on)
        for n in names:
            if n in s.mats: o|=s.id==s.mats.index(n)+1
        return o
    def paint(s,mask,**t):
        for k,v in t.items(): s.plates[k][mask]=v
    def tone(s,name,base,shade=None,s1=.45,deep=None,s2=.25,hi=None,h=.8,blur=1.2,keep=None):
        """base/shade/deep/hi: dict plate->tint for one material (or list of materials)"""
        ms=[name] if isinstance(name,str) else name; k=s.m(*ms)
        if not k.any(): return
        for p in s.plates: s.plates[p][k]=0
        s.paint(k,**base); c=masked_blur(s.clay,k,blur*s.px); g=masked_blur(s.gloss,k,blur*.6*s.px)
        if shade: s.paint(k&(c<s1),**shade)
        if deep: s.paint(k&(c<s2),**deep)
        if hi: s.paint(k&(g>h),**hi)
    def group(s,fn):
        """relabel objects: fn(name)->label or None (no line)"""
        o=s.d['oid']; out=np.zeros_like(o); lab={}
        for i,n in enumerate(s.d['names']):
            g=fn(str(n))
            if g is None: continue
            out[o==i+1]=lab.setdefault(g,len(lab)+1)
        return out
    def contour(s,w=1.5,thick=1.4,dirn=(1,1),merge=(),skip=(),inner=True,crease=None,only=None,oid=None):
        """ink line round every object, heavier on the lower right"""
        oid=(s.d['oid'] if oid is None else oid).astype(np.int32).copy(); mo={}
        for o in np.unique(oid[oid>0]): mo[int(o)]=s.mats[np.bincount(s.id[oid==o],minlength=2)[1:].argmax()]
        for gi,G in enumerate(merge):
            for o,mm in mo.items():
                if mm in G: oid[oid==o]=1000+gi
        for o,mm in mo.items():
            if mm in skip: oid[oid==o]=0
        a=max(1,int(round(w*s.px/2))); b=int(round(thick*s.px)); L=np.zeros_like(s.on)
        disk=lambda r:(lambda g:(g[0]**2+g[1]**2)<=r*r+.5)(np.mgrid[-r:r+1,-r:r+1])
        labs=np.unique(oid[oid>0]) if inner else [None]
        for o in labs:
            m=(oid==o) if o is not None else s.on
            if only is not None and not (m&only).any(): continue
            if m.sum()<60: continue
            m=gauss(m,1.0*s.px*.6)>.5
            er=ndi.binary_erosion(m,disk(a)); di=ndi.binary_dilation(m,disk(max(1,a//2)))
            L|=di&~er
            if b>0:
                acc=m.copy()
                for i in range(1,b+1): acc&=shift(m,-int(round(dirn[0]*i*.75)),-int(round(dirn[1]*i*.75)))
                L|=m&~acc
        if crease:
            n=s.d['n']; e=np.zeros(s.on.shape,np.float32)
            for i in range(3):
                q=gauss(n[...,i],.8*s.px*.5); e+=ndi.sobel(q,0)**2+ndi.sobel(q,1)**2
            L|=ndi.binary_dilation((np.sqrt(e)>crease)&ndi.binary_erosion(s.on,iterations=3),disk(max(1,a//2)))
        s.lines|=L
    def svg(s,out=None,lines='k',shadow=None,shift_=dict(y=(-1.3,.9),r=(1.1,-.8),t=(.6,1.3),k=(0,0)),title='',dots=4.4,shw=None,pad=10,knock=True,ids='',u=2,shr=None):
        x0,y0,x1,y1=s.bx; sc=s.scale*u; dots=dots*u; pad=pad*u; shift_={k:(a*u,b*u) for k,(a,b) in shift_.items()}
        sh=None
        if shadow:
            v=gauss(s.d['shadow'].astype(np.float32),2.2*s.px); sh=(v<shadow)&~ndi.binary_erosion(s.on,iterations=int(3*s.px))
            if shr:   # round off a shadow that would run out of the frame
                H_,W_=s.on.shape; Y_,X_=np.mgrid[0:H_,0:W_]; q=(np.abs((X_/W_-shr[0])/shr[2])**2.6+np.abs((Y_/H_-shr[1])/shr[3])**2.6)<1; sh&=q
            lab,n=ndi.label(sh); 
            if n:
                sz=ndi.sum(sh,lab,range(1,n+1)); sh=lab==(1+int(np.argmax(sz)))
            ys,xs=np.where(sh); x0,y0,x1,y1=min(x0,xs.min()),min(y0,ys.min()),max(x1,xs.max()),max(y1,ys.max())
        ox,oy=x0-pad/sc,y0-pad/sc; vw,vh=(x1-x0)*sc+2*pad,(y1-y0)*sc+2*pad
        g=[]; defs=[]; n=s.name+ids
        def dotpat(p,a):
            i=f'{n}-{p}{int(a*100)}'; r=dots*np.sqrt(a/np.pi); ang={'y':0,'r':75,'t':15,'k':45}[p]
            if i not in [q[0] for q in defs]: defs.append((i,f'<pattern id="{i}" width="{dots}" height="{dots}" patternUnits="userSpaceOnUse" patternTransform="rotate({ang})"><circle cx="{dots/2}" cy="{dots/2}" r="{r:.2f}" fill="{tint(p,1)}"/></pattern>'))
            return f'url(#{i})'
        if sh is not None:
            g.append(f'<g class="ink ink-s"><path fill="{dotpat("k",.42)}" d="{trace(sh,sc,ox,oy,smooth=2*s.px)}"/></g>')
        if knock: g.append(f'<path class="paper" fill="#fff" d="{trace(s.on,sc,ox,oy,smooth=.8*s.px)}"/>')
        for p in 'yrtk':
            parts=[]
            a=s.plates[p]; lv=[l for l in np.unique(np.round(a,2)) if l>0]
            for l in lv:
                d=trace(a>=l-.005,sc,ox,oy,smooth=.55*s.px); 
                if d: parts.append(f'<path fill="{tint(p,l)}" d="{d}"/>')
            a=s.plates[p+'d']; lv=[l for l in np.unique(np.round(a,2)) if l>0]
            for l in lv:
                d=trace(np.abs(a-l)<.005,sc,ox,oy,smooth=.8*s.px,turd=int(60*s.px))
                if d: parts.append(f'<path fill="{dotpat(p,l)}" d="{d}"/>')
            if p==lines and s.lines.any(): parts.append(f'<path fill="{tint(p,1)}" d="{trace(s.lines,sc,ox,oy,smooth=.42*s.px,turd=int(12*s.px),thr=.34)}"/>')
            if parts:
                dx,dy=shift_[p]; t=f' transform="translate({dx} {dy})"' if (dx or dy) else ''
                g.append(f'<g class="ink ink-{p}"{t}>'+''.join(parts)+'</g>')
        body=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw:.0f} {vh:.0f}" width="{vw/u:.0f}" height="{vh/u:.0f}"><style>.ink{{mix-blend-mode:multiply}}</style><defs>'+''.join(q[1] for q in defs)+'</defs>'+''.join(g)+'</svg>'
        if out: open(out,'w').write(body); import gzip; print(out,len(body)//1024,'KB',len(gzip.compress(body.encode()))//1024,'KB gz',f'{vw/u:.0f}x{vh/u:.0f}')
        return body
