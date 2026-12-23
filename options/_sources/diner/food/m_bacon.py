from sdf import *; from stage import Stage
S=Stage('bacon',size=1300,elev=60,azim=0,span=10.2,target=(.1,-.1,.3))
rng=np.random.default_rng(12)
def n1d(x,seed,sc): return noise(np.asarray(x,np.float32)*sc,np.zeros_like(x,np.float32)+seed*1.7,np.zeros_like(x,np.float32),1,seed)
cuts=[[(.10,'meat'),(.24,'fat'),(.50,'meat'),(.60,'fat'),(.86,'meat'),(1.01,'fat')],
      [(.17,'fat'),(.36,'meat'),(.47,'fat'),(.74,'meat'),(.84,'fat'),(1.01,'meat')],
      [(.12,'meat'),(.30,'fat'),(.42,'meat'),(.56,'fat'),(.88,'meat'),(1.01,'fat')],
      [(.20,'fat'),(.44,'meat'),(.54,'fat'),(.66,'meat'),(.78,'fat'),(1.01,'meat')]]
def strip(k,t,rz,L=8.2,W=1.36,ph=0.0,wl=1.55,amp=.33):
    nu,nv=620,70; u=np.linspace(0,1,nu); v=np.linspace(0,1,nv); U,V=np.meshgrid(u,v,indexing='ij')
    x=(U-.5)*L; w=W*(1+.10*n1d(U*9,k+3,1)); 
    env=.75+.25*np.sin(U*7+k); y=(V-.5)*w+.16*n1d(U*5,k+9,1)
    phase=2*np.pi*x/wl+ph+.8*n1d(U*4,k+20,1)
    z=amp*env*np.sin(phase)*(.72+.55*np.abs(V-.5)*2*.9)+.10*np.sin(phase*2+3*V)+amp+.12
    x=x-.16*np.cos(phase)
    endw=np.clip(np.minimum(U,1-U)*26,0,1)**.5; y=(y)*(.82+.18*endw)
    P=np.stack([x,y,z],-1); du=np.gradient(P,axis=0); dv=np.gradient(P,axis=1); N=np.cross(du,dv); N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    th=.075; A=(P+N*th).reshape(-1,3); B=(P-N*th).reshape(-1,3); q=gridfaces(nu,nv); nn=nu*nv
    e=[]; 
    i=np.arange(nu-1); 
    for j,flip in ((0,0),(nv-1,1)):
        a=i*nv+j; b=(i+1)*nv+j; fq=np.stack([a,a+nn,b+nn,b],-1); e.append(fq if not flip else fq[:,::-1])
    j=np.arange(nv-1)
    for ii,flip in ((0,1),(nu-1,0)):
        a=ii*nv+j; b=ii*nv+j+1; fq=np.stack([a,a+nn,b+nn,b],-1); e.append(fq if not flip else fq[:,::-1])
    vs=np.concatenate([A,B]); uu=(U[:-1,:-1]).ravel(); vv=(V[:-1,:-1]).ravel()
    vb=vv+.055*n1d(uu*13,k+31,1)+.03*n1d(uu*31+vv*6,k+37,1)
    mat=np.empty(len(vv),object); lo=-1
    for hi,m in cuts[k]:
        mat[(vb>=lo)&(vb<hi)]=m; lo=hi
    mat[vb>=lo]=cuts[k][-1][1]
    cr=(n1d(uu*22+k,k+50,1)+n1d(vv*9+uu*8,k+53,1))>.62
    mat[(mat=='meat')&cr]='crisp'
    w3=move(vs,t,rz=rz)
    for m in ('meat','fat','crisp'):
        s=mat==m; fs=np.concatenate([q[s],(q[s]+nn)[:,::-1]]); 
        if len(fs): S.addnp(f'{m}{k}',w3,fs,m,gloss=.16)
    for m in ('fat','meat'):
        fs=e[0] if cuts[k][0][1]==m else None
        if fs is not None: S.addnp(f'edge{m}{k}',w3,fs,m,gloss=.2)
        fs=e[1] if cuts[k][-1][1]==m else None
        if fs is not None: S.addnp(f'edge2{m}{k}',w3,fs,m,gloss=.2)
    S.addnp(f'ends{k}',w3,np.concatenate(e[2:]),'crisp',gloss=.3)
strip(0,(-.25,1.95,.0),19,W=1.42,ph=.4); strip(1,(.12,-.02,.0),16.5,W=1.46,ph=2.4,wl=1.72); strip(2,(-.02,-2.02,.0),20.5,W=1.40,ph=4.2,wl=1.6)
S.light(energy=1900,loc=(-7.5,6,12),size=3.0,fill=.40)
S.passes(ground=0)
