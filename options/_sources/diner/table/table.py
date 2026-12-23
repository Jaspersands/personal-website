import numpy as np, math
S=480
rng=np.random.default_rng(5)
SH=["M0-31C13-31 20-19 28-5C38 11 61 17 61 28C61 37 49 38 39 34C24 28 11 15 0 15C-11 15-25 27-41 33C-52 37-61 35-60 27C-59 16-38 10-29-5C-21-19-13-31 0-31z",
    "M-3-30C11-32 19-22 28-8C37 6 58 22 55 32C52 41 38 38 29 32C17 24 10 13-1 14C-14 15-26 24-41 28C-53 31-62 27-60 19C-57 9-39 8-31-6C-24-19-16-28-3-30z",
    "M2-29C15-28 21-16 27-3C34 12 57 13 59 24C60 33 48 37 36 34C22 30 13 17 1 17C-10 17-20 31-35 38C-46 43-57 41-56 32C-55 20-37 13-29-2C-21-18-11-30 2-29z"]
base='#3DB8B1'
fills=['#2B9F99']*6+['#6FD2CA']*6+['#A9E6E0']*3+['#FFD64A']*2
pts=[]; t=0
while len(pts)<len(fills) and t<200000:
    t+=1; p=rng.uniform(0,S,2)
    if all(np.hypot(*np.minimum(np.abs(p-q),S-np.abs(p-q)))>97 for q in pts): pts.append(p)
print(len(pts)); rng.shuffle(fills)
A=[];B=[]
for p,c in zip(pts,fills):
    c=str(c); k=int(rng.integers(0,3)); sc=.62 if c=='#FFD64A' else rng.uniform(.80,1.02); ang=rng.uniform(0,360); fl=1 if rng.random()<.5 else -1
    line='#FFFFFF' if c in('#2B9F99','#FFD64A') else ('#1F8782' if rng.random()<.65 else '#FFFFFF')
    a2=ang+rng.uniform(-9,9); ox,oy=rng.uniform(4,8)*rng.choice([-1,1]),rng.uniform(4,8)*rng.choice([-1,1])
    for dx in (-S,0,S):
        for dy in (-S,0,S):
            x,y=p[0]+dx,p[1]+dy
            if -72<x<S+72 and -72<y<S+72:
                A.append(f'<use href="#b{k}" fill="{c}" transform="translate({x:.0f} {y:.0f}) rotate({ang:.0f}) scale({sc*fl:.2f} {sc:.2f})"/>')
                B.append(f'<use href="#b{k}" fill="none" stroke="{line}" stroke-width="{1.5/sc:.1f}" transform="translate({x+ox:.0f} {y+oy:.0f}) rotate({a2:.0f}) scale({sc*fl:.2f} {sc:.2f})"/>')
D=[]
for i in range(34):
    x,y=rng.uniform(5,S-5,2)
    if min(np.hypot(*np.minimum(np.abs(np.array([x,y])-q),S-np.abs(np.array([x,y])-q))) for q in pts)<46: continue
    D.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(1.2,2.2):.1f}" fill="{["#fff","#1F8782","#FFD64A"][int(rng.integers(0,3))]}"/>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}"><defs>'+''.join(f'<path id="b{i}" d="{d}"/>' for i,d in enumerate(SH))+f'</defs><rect width="{S}" height="{S}" fill="{base}"/>'+''.join(A)+''.join(B)+''.join(D)+'</svg>'
open('table.svg','w').write(svg); print(len(svg)//1024,'KB')
