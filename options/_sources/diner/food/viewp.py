import sys
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
import numpy as np; from PIL import Image
n=sys.argv[1]; d=np.load(f'passes/{n}.npz',allow_pickle=True)
pal=np.array([[255,255,255],[230,60,50],[250,200,60],[60,160,160],[120,70,40],[240,140,40],[90,120,200],[160,90,160],[40,40,40],[180,220,120],[255,120,160],[100,200,120]],np.uint8)
def g(a,lo=None,hi=None):
    lo=np.nanpercentile(a,1) if lo is None else lo; hi=np.nanpercentile(a,99.5) if hi is None else hi
    return np.repeat((np.clip((a-lo)/(hi-lo+1e-9),0,1)**(1/2.2)*255).astype(np.uint8)[...,None],3,2)
ims=[pal[d['id']%12],g(np.where(d['alpha']>.5,d['clay'],1.0),0,None),g(d['gloss'],0,1.5),g(d['shadow'],0) if 'shadow' in d else g(d['z'])]
W=Image.fromarray(np.concatenate([np.concatenate(ims[:2],1),np.concatenate(ims[2:],1)],0)); W.thumbnail((1400,1400)); W.save(f'view_{n}.png'); print(d['mats'])
