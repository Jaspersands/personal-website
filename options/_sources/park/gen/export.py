"""Write the finished map into the site: one overview image, 12 close-up tiles, and the line work as plain text."""
import sys,json; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from tk import *; from geo import *
OUT=__file__.rsplit('/',1)[0]; SITE='/home/user/personal-website/options/park'
if 'img' in sys.argv: full=Image.open(OUT+'/../view/full.png').convert('RGB')
if 'img' in sys.argv:
    full.resize((2400,1500),Image.LANCZOS).save(SITE+'/img/map.webp','WEBP',quality=76,method=6)
    for r in range(3):
        for c in range(4):
            x0,y0=c*1200,r*1000; t=full.crop((x0,y0,min(x0+1204,4800),min(y0+1004,3000))); t.save(f'{SITE}/img/map-{r}{c}.webp','WEBP',quality=74,method=6)
V=json.load(open(OUT+'/vec.json')); T=json.load(open(OUT+'/trails.json')); closed=open(OUT+'/closed.txt').read()
def unshare(k,main):     # keep only the part that leaves the main trail, so two sets of dashes never lie on top of each other
    import re
    N=re.compile(r'-?\d*\.?\d+'); d=T[k]['d']; head,_,rest=d[1:].partition('l'); a=[float(v) for v in N.findall(head+' '+rest)]; Q=np.cumsum(np.array(a).reshape(-1,2),0)
    d=T[main]['d']; head,_,rest=d[1:].partition('l'); a=[float(v) for v in N.findall(head+' '+rest)]; M=np.cumsum(np.array(a).reshape(-1,2),0)
    s_=np.r_[0,np.cumsum(np.hypot(*np.diff(M,axis=0).T))]; t=np.arange(0,s_[-1],1.); M=np.c_[np.interp(t,s_,M[:,0]),np.interp(t,s_,M[:,1])]
    near=np.array([np.hypot(*(M-q).T).min() for q in Q])<2.2; i=0
    while i+1<len(Q) and near[i+1]: i+=1
    j=len(Q)-1
    while j>0 and near[j-1]: j-=1
    Q=Q[i:j+1]; r=np.round(Q,1); D_=np.diff(r,axis=0); T[k]['d']=f'M{r[0][0]:g} {r[0][1]:g}l'+' '.join(f'{x:g} {y:g}' for x,y in np.round(D_,1)); print(k,'cut to',len(Q),'points of',len(near))
unshare('adiabatic','mount-nilpotent')
def trailhead(k,x1,y0):   # stop at the corner of the field, so the line does not run across the game played on it
    t=T[k]; P=np.array(t['pts']); n=next(i for i,(x,y) in enumerate(P) if x<=x1 and y>=y0); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; end=L[n]; s_=np.linspace(0,end,72)
    q=np.c_[np.interp(s_,L,P[:,0]),np.interp(s_,L,P[:,1])]; t['prof']=[int(round(v)) for v in np.interp(s_,L,t['prof'])]; t['pts']=[[round(float(x),1),round(float(y),1)] for x,y in q]
    t['km']=round(float(end)*.025,1); t['lo'],t['hi']=min(t['prof']),max(t['prof']); t['up']=int(sum(max(0,b-a) for a,b in zip(t['prof'],t['prof'][1:])))
    r=np.round(q[::3] if len(q)%3==1 else np.r_[q[::3],q[-1:]],1); t['d']=f'M{r[0][0]:g} {r[0][1]:g}l'+' '.join(f'{x:g} {y:g}' for x,y in np.round(np.diff(r,axis=0),1)); print(k,'stops at',q[-1],t['km'],'km')
trailhead('surface-code-flats',2061,571)
for k in ('mount-nilpotent','adiabatic'):   # summit exactly
    t=T[k]; t['up']+=2612-t['hi']; t['hi']=2612; t['prof'][-1]=2612; t['prof'][-2]=max(t['prof'][-2],2540)
from geo import FRACTURE
E=np.load(OUT+'/elev8.npy'); z=np.load(OUT+'/s3.npz')['z']; 
g=resample(gauss(z,4.),40,40,24,201,126); g=np.clip(g,0,None)      # 12-unit grid
A_='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz()*+-.:;<=>?@[]^_{|}~!#$%/'
ev=''.join(A_[int(min(87,round(v/30)))] for v in g.ravel()); print('elev',len(ev),g.max())
wrap=lambda s,n=200:'\n'.join("  '"+s[i:i+n]+"'"+(' +' if i+n<len(s) else '') for i in range(0,len(s),n))
o=['/* The map, as text. Terrain, rivers, trails and 966 dead ends were generated for this site:',' * a heightfield was eroded, lit from the north-west, and every path below was found by walking it.',' * Units: the sheet is 2400 by 1500, y runs down, and one unit is 25 m on the ground. */','window.PARK = {','','  W: 2400, H: 1500, metresPerUnit: 25,','']
o.append('  sea: '+json.dumps(V['sea'])+',\n'); o.append('  lakes: '+json.dumps(V['lakes'])+',\n')
o.append('  // [width at full size, path]'); o.append('  rivers: [\n'+',\n'.join('    ['+str(w)+', '+json.dumps(p_)+']' for w,p_ in V['rivers'])+'\n  ],\n')
o.append('  // d: line on the map. km, up, lo, hi: measured along it. prof: 72 heights. pts: 72 places on the line, matching prof.\n  trails: {')
o.append(',\n'.join('    '+json.dumps(k)+': '+json.dumps(v,separators=(',',':')) for k,v in T.items())); o.append('  },\n')
o.append("  // 966 closed trails, packed: start distance, length, point count, first point, then steps, in half units. See unpackClosed() in map.js.\n  closed:\n"+wrap(closed)+',\n')
o.append("  // Ground height every 12 units, 201 by 126, one character each, in steps of 30 m.\n  heights:\n"+wrap(ev)); o.append('};')
open(SITE+'/mapdata.js','w').write('\n'.join(o)+'\n')
c=V['contours']; open(SITE+'/contours.js','w').write('/* Contour lines every 200 m. Only fetched once you zoom in. */\nwindow.PARK_CONTOURS = {\n'+',\n'.join('  '+str(k)+': '+json.dumps(v) for k,v in c.items())+'\n};\n')
import os
for f in sorted(os.listdir(SITE)): 
    p_=SITE+'/'+f
    if os.path.isfile(p_): print(f,os.path.getsize(p_)//1024,'KB')
print('img',sum(os.path.getsize(SITE+'/img/'+f) for f in os.listdir(SITE+'/img'))//1024,'KB')
