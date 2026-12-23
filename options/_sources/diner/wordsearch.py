import random, itertools
W,H=8,10
words=['KETCHUP','PIZZA','SYDNEY','QUBIT','STEAK','DUCK','RINGS','BANFF','LEGO','OATS']
bad=['ASS','TIT','FUK','SEX','CUM','DIE','GOD','FAT','GAY','NIG','CUNT','SHIT','DAMN','HELL','ANAL','ARSE','POO','PEE','WEE','BUM','KKK','NAZ','COK','DIK','JIZ','VAG','HOE','SLUT','RAPE','KILL']
dirs=[(1,0),(0,1),(1,1),(1,-1)]
best=None
for seed in range(4000):
    r=random.Random(seed); g=[[None]*W for _ in range(H)]; pos={}
    def put(w,x,y,d):
        for i,c in enumerate(w):
            X,Y=x+d[0]*i,y+d[1]*i
            if not(0<=X<W and 0<=Y<H) or (g[Y][X] not in (None,c)): return False
        for i,c in enumerate(w): g[y+d[1]*i][x+d[0]*i]=c
        pos[w]=(x,y,d); return True
    if not put('KETCHUP',W-1,2,(0,1)): continue
    ok=True
    for w in words[1:]:
        for t in range(300):
            if put(w,r.randrange(W),r.randrange(H),r.choice(dirs)): break
        else: ok=False;break
    if not ok: continue
    nd=len({pos[w][2] for w in words}); cross=sum(len(w) for w in words)-sum(c is not None for row in g for c in row)
    diag=sum(pos[w][2][0]*pos[w][2][1]!=0 for w in words); score=nd*3+cross+min(diag,4)
    if best is None or score>best[0]: best=(score,seed,[row[:] for row in g],dict(pos))
score,seed,g,pos=best; r=random.Random(seed+1)
def lines(g):
    L=[]
    for d in dirs+[(-a,-b) for a,b in dirs]:
        for y in range(H):
            for x in range(W):
                s='';X,Y=x,y
                while 0<=X<W and 0<=Y<H: s+=g[Y][X]; X+=d[0]; Y+=d[1]
                L.append(s)
    return L
for t in range(5000):
    G=[[c or r.choice('AEILNORSTUDGHMCPBKYWF') for c in row] for row in g]; L=lines(G)
    if any(b in s for b in bad for s in L): continue
    if any(sum(s[:len(w)]==w for s in L)!=1 for w in words): continue
    break
for row in G: print(' '.join(row))
print({w:(p[0],p[1],p[2]) for w,p in pos.items()}, score)
print([''.join(r) for r in G])
