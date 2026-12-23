# Lays out everything the private gallery page needs in one folder: the street, every site, and a viewable copy of the current site.
import io,os,re,shutil,sys,subprocess,glob
S='/tmp/claude-0/s/409494755769/scratchpad/stage'; R='/home/user/personal-website'; O=R+'/options'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import listings
sites=sys.argv[1:] or [x[1] for x in listings.L if x[1]!='current']+['shots','clips']   # only what is on the street
shutil.rmtree(S,ignore_errors=True); os.makedirs(S)
for f in ('index.html','street.css','street.js','back.js'): shutil.copy(f'{O}/{f}',S)
REL=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/release'   # frozen good copies win over the folders still being worked on
for d in sites: shutil.copytree(f'{REL}/{d}' if os.path.isdir(f'{REL}/{d}') else f'{O}/{d}',f'{S}/{d}'); print(d,'from','release' if os.path.isdir(f'{REL}/{d}') else 'options')
t=io.open(S+'/index.html',encoding='utf8').read(); t=t.replace('href="../index.html"','href="current/index.html"'); io.open(S+'/index.html','w',encoding='utf8').write(t)
C=S+'/current'; os.makedirs(C+'/assets/models')
for f in glob.glob(R+'/*'):
    if os.path.isfile(f) and re.search(r'\.(html|css|js|svg|png|ico)$',f): shutil.copy(f,C)
shutil.copytree(R+'/assets/web',C+'/assets/web'); shutil.copytree(R+'/llmcompression',C+'/llmcompression')
for f in ('stabilizer_qec.wasm','wasm-data.js'): shutil.copy(f'{R}/assets/{f}',C+'/assets')
for f in ('classifier','compact','full'):
    for e in ('bin','json'): shutil.copy(f'{R}/assets/models/{f}.{e}',C+'/assets/models')
shutil.copy(R+'/assets/models/csm-metrics.json',C+'/assets/models')
subprocess.run([sys.executable,os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/fixbin.py','--drop',C],check=True,stdout=subprocess.DEVNULL)
for p in (C+'/index.html',C+'/llmcompression/index.html'):
    t=io.open(p,encoding='utf8').read(); deep='../' if 'llm' in p else ''
    t=re.sub(r'(href|src)="(?:\.\./|/)?assets/([\w.-]+\.pdf)[^"]*"',r'\1="https://jaspersands.com/assets/\2" target="_blank" rel="noopener"',t)
    t=t.replace('href="llmcompression/"','href="llmcompression/index.html"')
    t=t.replace("localStorage.getItem('theme')","(() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })()")
    t=re.sub(r'(<title>.*?</title>)',r'\1\n  <meta name="claude:search" content="The current jaspersands.com with the new paper and a Writing section added, kept here to compare with the new designs.">',t,count=1,flags=re.S)
    i=t.rindex('</body>'); t=t[:i]+f'<script src="../{deep}back.js" data-n="0"></script>\n'+t[i:]
    io.open(p,'w',encoding='utf8').write(t)
bad=[];n=0;size=0
for root,_,files in os.walk(S):
    for f in files:
        p=os.path.join(root,f); n+=1; size+=os.path.getsize(p)
        if not re.search(r'\.(html|js|mjs|css|json|svg|png|jpe?g|gif|webp|ico|woff2?|ttf|otf|txt|wasm|mp4|webm|mp3|ogg|wav|csv|webmanifest|xml)$',f): bad.append(os.path.relpath(p,S))
print(n,'files,',round(size/1e6,1),'MB','| not publishable:',bad)
# at most 512 files fit in one page, so the copy that is published shares what the sites have in common (short path, because every file is named when it is published)
P='/home/user/s'; shutil.rmtree(P,ignore_errors=True); shutil.copytree(S,P)
subprocess.run([sys.executable,'-I',os.path.dirname(os.path.abspath(__file__))+'/slim.py',P],check=True)
