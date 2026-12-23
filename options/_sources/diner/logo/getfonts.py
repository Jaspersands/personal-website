import sys,re,urllib.request,io
sys.path.insert(0,'/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/diner/py')
from fontTools.ttLib import TTFont
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}
for name,q in {'molle':'Molle:ital@1','yellowtail':'Yellowtail','dafoe':'Mr+Dafoe','norican':'Norican','league':'League+Gothic','franklin':'Libre+Franklin:wght@800','ranchers':'Ranchers','yesteryear':'Yesteryear','galada':'Galada'}.items():
    css=urllib.request.urlopen(urllib.request.Request(f'https://fonts.googleapis.com/css2?family={q}&display=swap',headers=UA),timeout=30).read().decode()
    blocks=re.findall(r'/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}',css,re.S)
    lat=[b for n,b in blocks if n=='latin'] or [b for n,b in blocks]
    u=re.search(r'url\((.*?)\)',lat[0]).group(1); d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30).read()
    f=TTFont(io.BytesIO(d)); f.flavor=None; f.save(name+'.ttf'); print(name,len(d))
