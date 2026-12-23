# Paints the still map (img/csm-map.png and its small square) from csmstatic.json. SITE=/path/to/wiki/ SEED=288 python3 -I csmstatic.py
import json, os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; SITE=os.environ.get('SITE', HERE+'../../../wiki/')
V=[(68,1,84),(72,40,120),(62,73,137),(49,104,142),(38,130,142),(31,158,137),(53,183,121),(109,205,89),(180,222,44),(253,231,37)]
o=next(m for m in json.load(open(HERE+'csmstatic.json')) if m['seed']==int(os.environ.get('SEED','288')))
im=Image.new('RGB',(128,128)); px=im.load()
for i,x in enumerate(o['img']):
    v=max(0,min(.9999,x))*9; a,b,t=V[int(v)],V[int(v)+1],v%1
    px[i%128,i//128]=tuple(round(a[k]+(b[k]-a[k])*t) for k in range(3))
im.save(SITE+'img/csm-map.png',optimize=True)
im.resize((144,144),Image.LANCZOS).save(SITE+'img/small/csm-map.webp',quality=86,method=6)
print(o['seed'],o['n'],o['net'],o['old'],o['lines'])
