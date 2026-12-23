import numpy as np, sys
from PIL import Image
f=open(sys.argv[1],'rb'); nx,ny=np.fromfile(f,'i4',2); p=np.fromfile(f,'f4').reshape(ny,nx,3)
du=np.gradient(p,axis=1); dv=np.gradient(p,axis=0)
n=np.cross(du,dv); n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12
L=np.array([-.5,-.6,.62]);L/=np.linalg.norm(L)
sh=np.clip((n@L),0,1)
r=2*n[...,2:3]*n-np.array([0,0,1.]); 
spec=np.clip(r@L,0,1)**24
img=np.clip(.15+.6*sh+.6*spec,0,1)
print('z',p[...,2].min(),p[...,2].max(),'nz min',n[...,2].min())
Image.fromarray((img*255).astype('u1')).resize((nx*2,ny*2)).save(sys.argv[2])
z=p[...,2]; Image.fromarray((np.clip(z/ max(1e-6,np.percentile(z,99.5)),0,1)*255).astype('u1')).save(sys.argv[2].replace('.png','_z.png'))
