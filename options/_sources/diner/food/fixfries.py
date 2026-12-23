import sys; sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
import numpy as np
from scipy import ndimage as ndi
p='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/food/passes/fries.npz'; d=dict(np.load(p,allow_pickle=True)); mats=[str(m) for m in d['mats']]; id_=d['id'].copy(); oid=d['oid'].copy()
f=np.isin(id_,[mats.index(m)+1 for m in('fry','fryd','end')]); lab,n=ndi.label(f); sz=ndi.sum(f,lab,range(1,n+1)); print(sorted(sz)[:8], id_.shape)
for i,s in enumerate(sz,1):
    if s<1500:
        m=lab==i; ys,xs=np.where(m); print(i,s,ys.mean(),xs.mean())
        g=ndi.binary_dilation(m,iterations=5)&~f&(id_>0)
        if ys.mean()>650 and g.any():
            id_[m]=np.bincount(id_[g]).argmax(); oid[m]=np.bincount(oid[g]).argmax(); print('patched')
sh=d['shadow']; ys,xs=np.where(sh<.62); print('shadow x',xs.min()/sh.shape[1],xs.max()/sh.shape[1],'y',ys.min()/sh.shape[0],ys.max()/sh.shape[0])
d['id']=id_; d['oid']=oid; np.savez(p,**d)
