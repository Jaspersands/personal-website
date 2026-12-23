"""Numbers along the contour lines, tops pointing uphill, none upside down. Adds window.PARK_NUMBERS to contours.js"""
import numpy as np,sys,re; sys.path.insert(0,__file__.rsplit('/',1)[0])
from tk import *
D=__file__.rsplit('/',1)[0]; S='/home/user/personal-website/options/park/contours.js'
q=np.load(D+'/s3.npz'); z=(q['z']+q['h'].astype(F)).astype(F)[40:3040,40:4840]; zs=gauss(z,5); src=open(S).read().split('\nwindow.PARK_NUMBERS')[0].rstrip()+'\n'
C={int(m[1]):m[2] for m in re.finditer(r'(\d+): "([^"]+)"',src)}
NUM=re.compile(r'-?\d*\.?\d+')
def polys(d):
    out=[]
    for part in re.split(r'(?=M)',d):
        if not part: continue
        head,_,rest=part[1:].partition('l'); close=rest.endswith('z'); a=[float(v) for v in NUM.findall(head)]; b=[float(v) for v in NUM.findall(rest)]
        P=np.array(a[:2]+b).reshape(-1,2); out.append(np.cumsum(P,0))
    return out
import json,importlib.util
T=json.load(open(D+'/trails.json')); road=np.concatenate([np.array(T[k]['pts'],float) for k in T if 'pts' in T[k]])
sys.path.insert(0,D+'/../html'); from places import P as PL
pins=np.array([(p[2],p[3]) for p in PL],float); spots=np.array([(float(a),float(b)) for a,b in re.findall(r'--x:([\d.]+)px;--y:([\d.]+)px',open(D+'/../html/head.html').read())])
def clear(x,y):
    side=np.array([1]*len(pins)); d=pins-np.array([x,y]); 
    if ((np.abs(d[:,0])<92)&(np.abs(d[:,1])<17)).any() or ((np.abs(d[:,0])<44)&(np.abs(d[:,1])<34)).any(): return False
    d=spots-np.array([x,y])
    if ((np.abs(d[:,0])<90)&(np.abs(d[:,1])<16)).any(): return False
    return np.hypot(*(road-np.array([x,y])).T).min()>17
take=[]; out=[]
def free(x,y,r): return all((x-a)**2+(y-b)**2>r*r for a,b in take)
for lv in sorted(C,key=lambda v:(v%1000!=0,-v)):
    for P in polys(C[lv]):
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
        if s[-1]<110: continue
        t=np.arange(20,s[-1]-20,6.); X=np.interp(t,s,P[:,0]); Y=np.interp(t,s,P[:,1])
        w=3; bend=np.full(len(t),9.)
        for i in range(w,len(t)-w):
            a=np.arctan2(Y[i]-Y[i-w],X[i]-X[i-w]); b=np.arctan2(Y[i+w]-Y[i],X[i+w]-X[i]); bend[i]=abs((b-a+np.pi)%(2*np.pi)-np.pi)
        for i in np.argsort(bend):
            if bend[i]>.30: break
            x,y=X[i],Y[i]
            if not(30<x<2370 and 30<y<1470) or not free(x,y,104 if lv%1000==0 else 92) or not clear(x,y): continue
            r,c=int(y*2),int(x*2); gx=zs[r,min(c+6,4799)]-zs[r,c-6]; gy=zs[min(r+6,2999),c]-zs[r-6,c]
            if np.hypot(gx,gy)<18: continue
            an=np.degrees(np.arctan2(gx,-gy)); 
            if abs(an)>78: continue
            ta=np.degrees(np.arctan2(Y[i+w]-Y[i-w],X[i+w]-X[i-w])); ta=(ta+90)%180-90
            if abs(ta-an)>34: continue
            take.append((x,y)); out.append((round(x),round(y),round(ta),lv))
print(len(out),'numbers'); open(S,'w').write(src+'window.PARK_NUMBERS = "'+' '.join(','.join(map(str,o)) for o in out)+'";\n')
