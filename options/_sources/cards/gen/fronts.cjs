/* node gen/fronts.cjs out.png w h dpr front|back [ids...] : each card in the hand, one shot per card */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const [,, out,w,h,dpr,face,...ids]=process.argv;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'};const root='/home/user/personal-website/options/cards';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split(/[?#]/)[0]);if(p==='/')p='/index.html';const f=path.join(root,p);if(!fs.existsSync(f)){console.log('404',p);r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+dpr,hasTouch:+w<900,isMobile:+w<900});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',String(e.stack||e).slice(0,500)));p.on('console',m=>{const t=m.text();if(m.type()==='error')console.log(t.slice(0,200))});
await p.addInitScript(()=>{try{localStorage.setItem('cards-opened','true')}catch(e){}});await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'load'});await p.waitForLoadState('networkidle').catch(()=>{});await p.evaluate(()=>document.fonts.ready);
const all=ids.length?ids:await p.evaluate(()=>[...document.querySelectorAll('.card')].map(c=>c.dataset.id));let k=0;
for(const id of all){await p.evaluate(h=>{location.hash=h},'#card-'+id+(face==='back'?'-back':''));await p.waitForTimeout(1500);await p.screenshot({path:out.replace(/\.png$/,'-'+String(++k).padStart(2,'0')+'.png')});}
await b.close();srv.close()})().catch(e=>{console.error(String(e).slice(0,900));process.exit(1)});
