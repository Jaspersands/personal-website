/* snap.cjs page.html out.png [w h dpr selector|full wait]  : quick local render of a scratch page (serves scratch+site folders) */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const [,, page_, out, w='1200', h='900', dpr='1', sel='', wait='500']=process.argv;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.wasm':'application/wasm','.bin':'application/octet-stream','.woff2':'font/woff2'};
const root='/';const srv=http.createServer((q,r)=>{const p=decodeURIComponent(q.url.split(/[?#]/)[0]);const f=path.join(root,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+dpr});const p=await c.newPage();p.on('console',m=>console.log('['+m.type()+']',m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',String(e.stack||e).slice(0,600)));
await p.goto(`http://127.0.0.1:${srv.address().port}${path.resolve(page_)}`,{waitUntil:'load',timeout:60000});await p.waitForLoadState('networkidle',{timeout:9000}).catch(()=>{});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(+wait);
if(sel==='full')await p.screenshot({path:out,fullPage:true});else if(sel){await p.locator(sel).first().screenshot({path:out,omitBackground:true})}else await p.screenshot({path:out});
await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
