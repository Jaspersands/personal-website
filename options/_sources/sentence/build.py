# Turns source.txt and template.html into index.html:  python3 -I build.py [folder of the site]
#   ⟦phrase¦id¦what is folded into it⟧   <<link text|address>>   {{IMG:name}} {{MAP}} {{PATCH}} {{TRICK}} {{DIST}} {{IDEAS}} {{STOP}}
#   A line break in the source is a space. ~ is a space that never breaks (Knuth's tie, for Knuth's typeface).
import re,io,math,os,sys
K=os.path.dirname(os.path.abspath(__file__))+'/'   # source.txt and template.html are next to this file; the site is ../../sentence, unless you say otherwise
S=os.path.join(sys.argv[1] if len(sys.argv)>1 else next(d for d in (K+'../../sentence','/home/user/personal-website/options/sentence') if os.path.exists(d+'/index.html')),'')
src=re.sub(r'\s*\n\s*',' ',io.open(K+'source.txt',encoding='utf8').read().strip())

NB='\u00a0'
def tie(t):   # words that should not be left hanging at the end of a line
    t=t.replace('~',NB)
    t=re.sub(r'(?<![\w’])([Aa]|Dr\.|St\.|C\.) ',r'\1'+NB,t)
    t=re.sub(r'(\d) (miles|minutes|hours|times|million|noise)\b',r'\1'+NB+r'\2',t)
    t=re.sub(r'\b(May|July|summer|September|December|Formula|iQuHACK|Oceanside) (\d)',r'\1'+NB+r'\2',t)
    t=re.sub(r'(stabilizer-qec|ft-algorithms|Q-Search|Union-Find)',r'<span class="nb">\1</span>',t)   # names that keep their hyphen
    return t.replace(' × ',NB+'×'+NB)

IMG={'portrait':(700,768,'Jasper smiling, in a navy sweater'),
'kid-laptop':(800,600,'Jasper as a small kid in a racing-car shirt, typing on a large black laptop'),
'sour-patch':(700,869,'Jasper, eyes closed, hugging a shoulder-high red Sour Patch Kid statue'),
'bike-icefields':(900,603,'A loaded touring bike seen from behind, rolling down the Icefields Parkway toward a turquoise lake and glaciers'),
'rings':(900,596,'Jasper holding a support position on the still rings in a maroon singlet'),
'oceanside':(900,424,'Jasper crossing the Oceanside 70.3 finish line with both arms thrown wide'),
'kid-first-pizza':(700,771,'Jasper as a small kid, eating triangles of pizza at a table by a window'),
'kid-ketchup':(700,627,'Jasper as a small kid with a plate of apple and banana slices and a separate plate of ketchup'),
'cheesecake':(800,600,'Jasper, completely deadpan, next to a homemade cheesecake')}
def img(n):
    w,h,alt=IMG[n]; return f'<img class="fig {n}" src="img/{n}.jpg" width="{w}" height="{h}" loading="lazy" alt="{alt}">'

def button(id_,text,label=''):   # an inline button: a real <button> would let the line break before the comma after it
    return f'<a class="n" role="button" href="#{id_}" id="{id_}"'+(f' aria-label="{label}"' if label else '')+f'>{text}</a>'

def star(p,steps):   # p dots on a circle, joined by counting in steps; main.js draws the others the same way
    at=lambda k:'{:.1f} {:.1f}'.format(150+126*math.sin(2*math.pi*k/p),150-126*math.cos(2*math.pi*k/p))
    lines=''.join(f'<path pathLength="1" d="M{"L".join(at(k*s) for k in range(p))}Z"/>' for s in steps)
    return lines+''.join('<circle cx="{}" cy="{}" r="8"/>'.format(*at(k).split()) for k in range(p))

# a figure, then the words that go with it; .still is what you read when the toy can't run
TOY=lambda live,why:f'<span class="live">{live}</span><span class="still">there’s a working one here, but it {why}</span>'
PARTS={
'MAP':('<canvas class="fig" id="map" width="512" height="512" role="img" aria-label="A grainy picture with a few diagonal stripes"></canvas>',
  TOY(f'my small copy of a network by <a class="x" href="https://arxiv.org/abs/2607.20871" target="_blank" rel="noopener">Vallabhapurapu and others</a>, whose work my thesis continues, <span id="map-says" aria-live="polite">is having a look at this one</span>; the picture is synthetic, like the 2,000 others it was tested on, where it got the count exactly right 99.65% of the time; ask for {button("map-new","another one")}, or {button("map-bump","bump the table")} and watch it refuse','needs JavaScript')),
'PATCH':('<canvas class="fig" id="patch" width="960" height="960" tabindex="0" role="application" aria-label="A checkerboard of 48 tiles with 49 dots on the corners. The arrow keys move from dot to dot, and space breaks one."></canvas>',
  TOY(f'tap a few dots to break them, and the tiles that light up are the checks, which only ever see the two ends of the damage and never the middle; <span id="patch-says" aria-live="polite">nothing’s broken yet, so </span>{button("patch-break","break a few for me")}','needs JavaScript')),
'TRICK':(f'<svg class="fig" id="star" viewBox="0 -1 300 278" width="300" height="278" role="img" aria-label="Five dots in a circle, joined up twice: once in order, and once by skipping every other dot, which makes a star">{star(5,[1,2])}</svg>',
  f'every copy of the quantum state carries a number you don’t want, so you collect copies until their numbers cancel to zero; say they’re all 1 and you’re counting mod~{button("prime","5","mod 5, tap to change")}; adding ones takes <span id="ones">5</span> copies, but we swap the problem for a bigger one where a copy can be stretched, so it visits the same dots in a different order, and stretching by 2 multiplies its number by 2<sup>2</sup>, so <span id="squares">1<sup>2</sup> + 2<sup>2</sup> = 5</span>, which is zero, and <span id="copies">2</span> copies will do'),
'DIST':('',f'the size is called the distance, and at distance~{button("dist","13","distance 13, tap to change")} factoring 35 lands on a right answer <span id="dist-pct">70%</span> of the time, when a perfect machine would manage 79%'),
'IDEAS':('','<span class="crosses" role="img" aria-label="966 crosses, one for each idea">'+'\u200b'.join(['×'*7]*138)+'</span>'),
'STOP':('','<a class="stop" role="button" href="#end" aria-label="the period">.</a><span class="after" id="end"> “You are a new person every single second (this is my official position on anything I’ve said in the past).”</span>')}
assert 7*138==966

def conv(t,depth):
    out='';i=0
    while i<len(t):
        if t[i]=='⟦':
            lvl=0;j=i
            while True:
                lvl+=(t[j]=='⟦')-(t[j]=='⟧')
                if lvl==0:break
                j+=1
            phrase,id_,content=t[i+1:j].split('¦',2); fig=''
            m=re.match(r'\{\{(?:IMG:([\w-]+)|(\w+))\}\}',content)   # a figure comes before its parenthesis, so the ( never dangles above a photo
            if m and m[1]: fig=img(m[1]); content=content[m.end():]
            elif m: fig=PARTS[m[2]][0]
            out+=f'<a class="o" data-d="{depth}" href="#{id_}">{tie(phrase)}</a><span class="u" data-d="{depth}" id="{id_}"> {fig}<i class="l">(</i>{conv(content,depth+1)}<i class="r">)</i></span>'
            i=j+1
        elif t.startswith('<<',i):
            j=t.index('>>',i); a,u=t[i+2:j].split('|')
            ext='' if u.startswith('mailto') else ' target="_blank" rel="noopener"'
            out+=f'<a class="x" href="{u}"{ext}>{tie(a)}</a>'; i=j+2
        elif t.startswith('{{',i):
            j=t.index('}}',i); out+=PARTS[t[i+2:j]][1].replace('~',NB); i=j+2
        else:
            j=min([k for k in (t.find(s,i) for s in ('⟦','<<','{{')) if k>=0] or [len(t)])
            out+=tie(t[i:j]); i=j
    return out
body=conv(src,0)
# readable source: a line break instead of the space before a phrase
body=body.replace(' <a class="o"','\n<a class="o"')
ids=re.findall(r'class="u" data-d="\d" id="([^"]+)"',body); allids=re.findall(r'\bid="([^"]+)"',body); assert len(allids)==len(set(allids)),'dup ids'
t=io.open(K+'template.html',encoding='utf8').read().replace('@@SENTENCE@@',body)
old=io.open(S+'index.html',encoding='utf8').read() if os.path.exists(S+'index.html') else ''
for house in re.findall(r'<script src="\.\./back\.js".*?</script>',old): t=t.replace('</body>',house+'\n</body>')   # the way back to the other sites stays, if it is there
io.open(S+'index.html','w',encoding='utf8').write(t)
for m in re.findall(r'href="#([^"]+)"',t): assert f'id="{m}"' in t,m
plain=re.sub(r'<span class="(after|still)".*?</span>','',body,flags=re.S)
plain=re.sub(r'<svg.*?</svg>|<[^>]+>','',plain,flags=re.S)
assert '—' not in plain and '~' not in plain
print(len(ids),'phrases,',plain.count('('),'pairs of parentheses, ids:',' '.join(ids))
print('periods that are not in a name or a number:',re.findall(r'.{25}\.(?!\d|com|\w).{0,3}',re.sub(r'\b(Dr|St|C)\.','',plain)))
