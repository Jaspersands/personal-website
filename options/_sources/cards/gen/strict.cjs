/* the page inside a frame with no storage and a foreign origin, and with WebGL switched off altogether; the server stops when the script ends */
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const SITE = '/home/user/personal-website/options/cards', MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const p = q.url.split(/[?#]/)[0]; if (p === '/outer') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!DOCTYPE html><body style="margin:0"><iframe sandbox="allow-scripts allow-popups" src="/index.html" style="border:0;width:100vw;height:100vh;display:block"></iframe>'); } const f = path.join(SITE, p); if (!f.startsWith(SITE) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  for (const [name, args, url] of [['strict-frame', ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], '/outer'], ['no-webgl', ['--disable-gpu', '--disable-3d-apis'], '/index.html']]) {
    const b = await chromium.launch({ args }), page = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200))); page.on('console', m => { if (m.type() !== 'log') errs.push(m.type() + ': ' + m.text().slice(0, 160)); });
    await page.goto(base + url); await page.waitForTimeout(3500); const f = url === '/outer' ? page.frames()[1] : page.mainFrame(); const say = async m => console.log(name, m, JSON.stringify(await f.evaluate(() => ({ hash: location.hash, open: !document.querySelector('#hand').hidden, opened: document.documentElement.classList.contains('opened'), gl: document.documentElement.classList.contains('has-gl'), live: !!document.querySelector('canvas.foil-live'), name: document.querySelector('#hand-name').textContent, storage: (() => { try { localStorage.length; return 'yes'; } catch (e) { return 'blocked'; } })() }))));
    await say('start'); await page.screenshot({ path: `shots/${name}-1.png` });
    await f.locator('#tear').click(); await page.waitForTimeout(3500); await say('torn'); await page.screenshot({ path: `shots/${name}-2.png` });
    await f.locator('#next').click(); await page.waitForTimeout(900); await say('next'); await page.screenshot({ path: `shots/${name}-3.png` });
    await f.locator('#put-back').click(); await page.waitForTimeout(900); await say('back'); await page.screenshot({ path: `shots/${name}-4.png` }); console.log(name, 'messages:', JSON.stringify(errs)); await b.close();
  }
  srv.close();
})().catch(e => { console.log('FAILED', e.message); process.exit(1); });
