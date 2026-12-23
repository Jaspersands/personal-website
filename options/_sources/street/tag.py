# puts the little house button on every site page (safe to run again): python3 tag.py [slug=spot ...]
import io,os,re,sys
O=os.environ.get('SITES','/home/user/personal-website/options').rstrip('/')+'/'   # SITES=<folder> tags the frozen copies instead
SPOT=dict(home='top right',wiki='bottom right',roll='top right',ride='bottom right',diner='top right',fridge='top right+52',bricks='bottom right+100/top right',park='bottom right/top right',cards='bottom right',years='top right',sentence='bottom right+62',paper='bottom right+50/top right')   # measured with corners.cjs; +N keeps N pixels clear of the site's own bar, /spot is for windows from 1000px
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import listings
N={x[1]:x[0] for x in listings.ALL}
SPOT.update(a.split('=') for a in sys.argv[1:])
for s,spot in SPOT.items():
    spot,_,wide=spot.partition('/'); spot,_,off=spot.partition('+')
    if not os.path.isdir(O+s): continue
    for root,_,files in os.walk(O+s):
        for f in files:
            if not f.endswith('.html'): continue
            p=os.path.join(root,f); t=io.open(p,encoding='utf8').read(); depth=os.path.relpath(root,O).count('/')+1
            t=re.sub(r'<script src="(?:\.\./)+back\.js"[^>]*></script>\n?','',t)
            if '</body>' not in t: print('no body end in',p); continue
            i=t.rindex('</body>'); t=t[:i]+f'<script src="{"../"*depth}back.js" data-n="{N[s]}"{"" if spot=="top right" else f" data-spot=\"{spot}\""}{f" data-off=\"{off}\"" if off else ""}{f" data-wide=\"{wide}\"" if wide else ""}></script>\n'+t[i:]
            io.open(p,'w',encoding='utf8').write(t)
    print(s,spot,off)
