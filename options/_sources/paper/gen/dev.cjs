// my own small harness: node dev.cjs flow.cjs [w=1440 h=900 dpr=1 mobile=0 reduced=0 js=1]; same CSP as the kit's checker
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const SITE='/home/user/personal-website/options/paper';
const o={w:1440,h:900,dpr:1,mobile:0,reduced:0,js:1,hash:''};for(const a of process.argv.slice(3)){const [k,v]=a.split('=');o[k]=isNaN(+v)||v===''?v:+v}
const src=fs.readFileSync('/tmp/claude-0/s/409494755769/scratchpad/kit/check.cjs','utf8');const CSP=/const CSP="([^"]+)"/.exec(src)[1];
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.wasm':'application/wasm','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split(/[?#]/)[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);if(!f.startsWith(SITE)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','content-security-policy':CSP,'cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
const kill=setTimeout(()=>{console.log('TIMED OUT');process.exit(2)},+(o.limit||150000));
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${srv.address().port}/`;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:o.w,height:o.h},deviceScaleFactor:o.dpr,isMobile:!!o.mobile,hasTouch:!!o.mobile,reducedMotion:o.reduced?'reduce':'no-preference',javaScriptEnabled:!!o.js});
 const page=await ctx.newPage();page.on('console',m=>{if(['error','warning'].includes(m.type())&&!/sandbox/.test(m.text()))console.log('  console:',m.text().slice(0,400))});page.on('pageerror',e=>console.log('  UNCAUGHT',String(e.stack||e).slice(0,900)));
 const crop=async(name,clip,opt={})=>{const f=`/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/${name}`;fs.mkdirSync(path.dirname(f),{recursive:true});await page.screenshot({path:f,...(clip?{clip}:{}),...(f.endsWith('.jpg')?{type:'jpeg',quality:86}:{}),...opt});return f};
 try{const t=Date.now();await page.goto(base+(o.hash?'#'+o.hash:''),{waitUntil:'load'});if(o.js)await page.waitForFunction(()=>document.documentElement.classList.contains('ready'),null,{timeout:15000}).catch(()=>console.log('  never ready'));await page.waitForTimeout(500);
  await require(path.resolve(process.argv[2]))({page,ctx,base,crop,o,log:console.log,t})}catch(e){console.log('FLOW ERROR',String(e.stack||e).slice(0,900))}
 await b.close();srv.close();clearTimeout(kill)})();
