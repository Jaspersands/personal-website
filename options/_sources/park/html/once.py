"""Assemble index.html from the text in this folder. Run while drafting; the result is plain HTML and is edited by hand after that."""
import re,json,sys
from places import *
H='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/park/'
rd=lambda f:open(H+'html/'+f).read()
icons=re.search(r'<!--ICONS-->\n(.*)<!--/ICONS-->',open(H+'test/icons.html').read(),re.S).group(1).rstrip()
T=json.load(open(H+'gen/trails.json'))
grade={'green':'<svg class="grade" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#2f8f4e"/></svg>',
'blue':'<svg class="grade" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h18v18H3z" fill="#2a6fb5"/></svg>',
'black':'<svg class="grade" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l11 11-11 11L1 12z" fill="#000"/></svg>',
'double':'<svg class="grade wide-grade" viewBox="0 0 44 24" aria-hidden="true"><path d="M12 1l11 11-11 11L1 12zM32 1l11 11-11 11-11-11z" fill="#000"/></svg>',
'closed':'<svg class="grade" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#e2473d" stroke-width="4.500" fill="none"/></svg>'.replace('4.500','4.5')}
line={'closed':'<svg class="sample" viewBox="0 0 44 16" aria-hidden="true"><path d="M1 8h32" stroke="#b3261e" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M34 3.500l8 9M42 3.500l-8 9" stroke="#b3261e" stroke-width="2"/></svg>'.replace('3.500','3.5'),
'faint':'<svg class="sample" viewBox="0 0 44 16" aria-hidden="true"><path d="M2 8h40" stroke="#333" stroke-width="1.8" stroke-dasharray="0.1 5" stroke-linecap="round"/></svg>',
'road':'<svg class="sample" viewBox="0 0 44 16" aria-hidden="true"><path d="M1 8h42" stroke="#fff" stroke-width="7"/><path d="M1 8h42" stroke="#b3261e" stroke-width="4"/></svg>'}
use=lambda i:f'<svg class="icon" aria-hidden="true"><use href="#i-{i}"/></svg>'
def fill(s):
    s=re.sub(r'\{\{grade:(\w+)\}\}',lambda m:grade[m[1]],s); s=re.sub(r'\{\{line:(\w+)\}\}',lambda m:line[m[1]],s); s=re.sub(r'\{\{icon:(\w+)\}\}',lambda m:use(m[1]),s)
    s=re.sub(r'\{\{(tent|fire|station|fish|mirage|farm|llama|info|book|here)\}\}',lambda m:use(m[1]),s)
    s=re.sub(r'\{\{profile:([\w-]+)\}\}',lambda m:f'<figure class="profile" data-trail="{m[1]}"></figure>',s)
    s=re.sub(r'\{\{photo:([\w-]+)\|(\d+)\|(\d+)\|([^|]+)\|([^}]+)\}\}',lambda m:f'<figure class="photo"><img src="img/{m[1]}.webp" width="{m[2]}" height="{m[3]}" loading="lazy" alt="{m[4]}"><figcaption>{m[5]}</figcaption></figure>',s)
    return s
def pin(p):
    id,name,x,y,ic,rank,side,plain,grp,small=p
    sm=f' <small>{small}</small>' if small else ''
    return f'        <a class="pin r{rank} {side}" href="#{id}" style="--x:{x:g};--y:{y:g}">{use(ic)}<span>{name}{sm}</span></a>'
pins='\n'.join(pin(p) for p in P)
idx=[]
names={p[0]:p[1] for p in P}; long={'lake-placid':'Lake Placid','columbia-campground':'Columbia Campground','washu-campground':'WashU Campground','copenhagen-campground':'Copenhagen Campground','smack-station':'Smack Technologies Station'}
for g,t,sub in GROUPS:
    it=[p for p in P if p[8]==g]
    idx.append(f'    <section class="group">\n      <h3>{t}{" <span>"+sub+"</span>" if sub else ""}</h3>\n      <ul>')
    for p in it: idx.append(f'        <li><a href="#{p[0]}"><b>{long.get(p[0],p[1])}</b> <span>{p[7]}</span></a> <i>{ref(p[2],p[3])}</i></li>')
    if g=='help': idx.append('        <li><a href="#contact"><b>Getting here</b> <span>Email, GitHub, LinkedIn, résumé, CV</span></a> <i></i></li>')
    idx.append('      </ul>\n    </section>')
BEDS=[('jasper','From July 2027','Jasper, at the surface','Not yet laid down. Open for full&#8209;time work.'),
('silicon','Sep 2026 to now','Diraq Silicon','Thesis year at Diraq and UNSW Sydney. Still settling.'),
('sand','May to Aug 2026','Smack Sandstone','AI intern, Smack Technologies. Physics and sensor simulation.'),
('shale','Sep 2025 to Jun 2026','Barracuda Shale','Cidon Systems Research Lab, Columbia. Spam and phishing detection.'),
('lime','Sep 2025 to May 2027','Columbia Limestone','MS in computer science, quantum computing track. Runs under everything above it.'),
('loam','Sep to Dec 2025','Desdr Loam','Crop-loss estimates for insurance, Columbia.'),
('clay','May to Dec 2025','CRIS Clay','Fewer hallucinations in generative protein modeling, Columbia.'),
('gravel','Sep 2024 to Jun 2025','Forum Gravel','Computer Vision &amp; AI Lab, WashU. Billions of posts, mostly small.'),
('silt','Sep 2024 to May 2025','Llama Siltstone','Foster Care Policy Database, WashU.'),
('slate','May to Jul 2024','Highnote Slate','Cybersecurity engineer intern, Highnote.'),
('chalk','Spring 2024','Copenhagen Chalk','DIS Copenhagen.'),
('marl','May to Jul 2023','Mindtrip Marl','Software engineer intern, Mindtrip.'),
('dolo','Aug 2021 to May 2025','WashU Dolomite','BS in computer science and economics, Washington University in St. Louis.'),
('mud','May to Jul 2020','Bugcrowd Mudstone','Associate application security engineer, Bugcrowd.'),
('block','Jan to Jul 2020','Sparkiverse Blockstone','Programming instructor, Sparkiverse. Square grains, from Minecraft.')]
import random
fx=[.925-.0022*i+random.Random(i*7+3).uniform(-.0022,.0022) for i in range(17)]      # where the fault crosses each contact, as a share of the width
def contact(i,W=1440,M=18):
    """The line where one bed rests on the next: a broad fold shared by the whole pile, its own roughness, and a step where the fault cuts it."""
    r=random.Random(40+i); import math
    ph=[r.uniform(0,6.28) for _ in range(4)]; f=round(W*fx[i]); pts=[]; xs=sorted({round(W*j/22) for j in range(23)}|{f-1,f+1})
    for x in xs:
        u=x/W; y=5*math.sin(u*5.1+.6+i*.045)+2.6*math.sin(u*13+ph[0])+1.5*math.sin(u*31+ph[1])+r.uniform(-.9,.9); y=y*.8-4 if x<f else y*.45+8; pts.append((x,max(-15,min(15,y))))
    line=lambda g:'L'.join(f'{x} {g(y)+M:.0f}' for x,y in pts)
    up=f'M0 {M}L{line(lambda y:min(y,0))}L{W} {M}Z'; dn=f'M0 {M}L{line(lambda y:max(y,0))}L{W} {M}Z'
    return f'<svg class="seam" viewBox="0 0 {W} {2*M}" preserveAspectRatio="none" aria-hidden="true"><path class="u" d="{up}"/><path class="d" d="{dn}"/><path d="M{line(lambda y:y)}"/></svg>'
slip=lambda i:f'<svg class="slip" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="M{fx[i]:.4f} 0L{fx[i+1]:.4f} 1"/></svg>'.replace('0.','.')
FOSSIL={'shale':'fish','silt':'llama','mud':'bug'}
beds='\n'.join(f'      <li class="{c}">{contact(i) if i else ""}{slip(i)}<span class="when">{w}</span> <b>{n}</b> <span>{t}</span>{"<svg class=fossil aria-hidden=true><use href=#i-"+FOSSIL[c]+"></use></svg>" if c in FOSSIL else ""}</li>'.replace('class=fossil aria-hidden=true','class="fossil" aria-hidden="true"').replace('href=#i-'+FOSSIL.get(c,'zz'),'href="#i-'+FOSSIL.get(c,'zz')+'"').replace('></use>','/>') for i,(c,w,n,t) in enumerate(BEDS))
sec=lambda k:T[k]['km']
import numpy as np
mn=T['mount-nilpotent']; j=int(np.hypot(np.array(mn['pts'])[:,0]-972,np.array(mn['pts'])[:,1]-470).argmin()); rest=mn['km']*(1-j/71); extra=T['adiabatic']['km']-rest; print('shortcut',T['adiabatic']['km'],'replaces',round(rest,1),'extra',round(extra,1))
page=rd('head.html').replace('{{icons}}',icons).replace('{{pins}}',pins)
page+=(rd('articles1.html')+'\n'+rd('articles2.html')).replace('{{shortcut}}',f'{extra:.1f}')+rd('mid.html')
page+=rd('reverse.html').replace('{{index}}','\n'.join(idx)).replace('{{beds}}',beds)+rd('foot.html')
ICON={q[0]:q[4] for q in P}      # links to places under Things to do carry the same sign as their pin on the map
i=page.index('id="things-to-do"'); j=page.index('id="safety"')
part=re.sub(r'<a href="#([\w-]+)">([^<]+)</a>(<br>)?',lambda m:f'<a class="to-map" href="#{m[1]}"><svg class="icon" aria-hidden="true"><use href="#i-{ICON[m[1]]}"/></svg>{m[2]}</a>'+(' ' if m[3] else ''),page[i:j]); page=page[:i]+part+page[j:]
page=fill(page); left=re.findall(r'\{\{[^}]*\}\}',page); assert not left,left
open('/home/user/personal-website/options/park/index.html','w').write(page); print(len(page)//1024,'KB')
