/* window shapes the checker leaves out. One browser, closed at the end with its server. */
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const SITE = '/home/user/personal-website/options/cards', MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(SITE, q.url.split(/[?#]/)[0].replace(/\/$/, '/index.html')); if (!f.startsWith(SITE) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [W, H, touch] of [[320, 568, 1], [568, 320, 1], [820, 1180, 1], [1180, 820, 1], [1024, 600, 0], [1366, 625, 0], [2560, 1300, 0]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: !!touch, isMobile: !!touch }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160))); const n = `${W}x${H}`, w = ms => p.waitForTimeout(ms), at = s => p.screenshot({ path: `shots/odd-${n}-${s}.png` });
    await p.goto(base); await w(3200); await at('1hero'); const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await p.evaluate(() => { location.hash = '#binder'; }); await w(1200); await at('2binder'); await p.evaluate(() => { location.hash = '#card-oceanside'; }); await w(1300); await at('3front'); await p.evaluate(() => { location.hash = '#card-qsearch-back'; }); await w(1500); await at('4back');
    const fit = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }; const s = document.querySelector('.slot.top').getBoundingClientRect(); return { put: vis(document.querySelector('#put-back')), prev: vis(document.querySelector('#prev')), flip: vis(document.querySelector('#flip')), next: vis(document.querySelector('#next')), card: [Math.round(s.width), Math.round(s.height)], cardIn: s.top >= -1 && s.bottom <= innerHeight + 1 }; });
    await p.locator('#put-back').click(); await w(800); await p.evaluate(() => scrollTo(0, 1e6)); await w(700); await at('5end'); console.log(n, 'sideways', over, JSON.stringify(fit), errs.length ? errs : 'no errors'); await c.close();
  }
  await b.close(); srv.close();
})().catch(e => { console.log('FAILED', e.message.slice(0, 400)); process.exit(1); });
