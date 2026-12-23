import io,os,sys,html
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
import houses,listings
O=os.environ.get('OUTDIR','/home/user/personal-website/options/')
street='';out=''
def house(slug): return houses.svg(slug)
# on a phone the houses stand in rows: the four that were done over first, the rest four or five to a row
def rows(n):
    k=-(-n//5) if n>5 else 1
    return [n//k+(i<n%k) for i in range(k)]
F=len(listings.FOUR); rest=sorted(listings.L[F:])
share=[F]*F+[w for w in rows(len(rest)) for _ in range(w)]
for k,(w,(n,slug,href,name,what,first,catch)) in enumerate(zip(share,listings.L[:F]+rest)):
    street+=f'      <li{" class=\"big\"" if k<F else ""} style="--w:{100/w:.4g}%"><a href="#n{n}" aria-label="Number {n}, {html.escape(name)}">{house(slug)}<span class="no" aria-hidden="true">{n}</span></a></li>\n'
for k,(n,slug,href,name,what,first,catch) in enumerate(listings.L):
    d,p=f'shots/{slug}-desktop.jpg',f'shots/{slug}-phone.jpg'; go=href+('index.html')
    lazy='eager' if k<1 else 'lazy'
    if k==F: out+=f'<div class="more"><h2>{listings.MORE}</h2><p>{listings.MORELEAD}</p></div>\n'
    out+=f'''<section class="listing" id="n{n}" aria-labelledby="t{n}">
  <div class="top"><div class="plot">{house(slug)}</div><h2 id="t{n}"><span class="n">Number {n}</span>{html.escape(name)}</h2></div>
  <a class="shots" href="{go}" tabindex="-1" aria-hidden="true"><img class="d" src="{d}" width="1200" height="750" alt="" loading="{lazy}"><video class="p" data-src="clips/{slug}.mp4" poster="{p}" width="390" height="780" muted loop playsinline preload="none" tabindex="-1"></video></a>
  <div class="words">
    <p>{what}</p>
    <p class="small"><b>Try first:</b> {first}</p>
    <p class="small"><b>The catch:</b> {catch}</p>
    <p class="do"><a class="go" href="{go}">Go inside</a><button class="keep" type="button" value="{n}" aria-label="Hold number {n}">Hold it for me</button></p>
  </div>
</section>
'''
t=io.open(H+'/template.html',encoding='utf8').read()
for a,b in (('@@N@@',str(len(listings.L)-F)),('@@STREET@@',street.rstrip()),('@@LISTINGS@@',out),('@@TITLE@@',listings.TITLE),('@@LEAD@@',listings.LEAD),('@@SEARCH@@',listings.SEARCH)): t=t.replace(a,b)
io.open(O+'index.html','w',encoding='utf8').write(t)
for f in ('street.css','street.js','back.js'):
    if os.path.exists(H+'/'+f): io.open(O+f,'w',encoding='utf8').write(io.open(H+'/'+f,encoding='utf8').read())
print(listings.N,'sites plus the current one')
