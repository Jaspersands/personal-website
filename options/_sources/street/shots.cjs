/* Pictures for the street's listings: node shots.cjs [slug ...]
   desktop 1440×900 shrunk to 1200×750, phone 390×844. Each site can say where to stand and what to touch first. */
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const S = process.env.SITES || '/tmp/claude-0/s/409494755769/scratchpad/stage', OUT = process.env.SHOTS || '/home/user/personal-website/options/shots', W = ms => ({ wait: ms });
const HOW = require('./shots-how.cjs');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm', '.txt': 'text/plain', '.csv': 'text/csv', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split(/[?#]/)[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(S, p); if (!f.startsWith(S) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); fs.mkdirSync(OUT, { recursive: true });
  for (const slug of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(HOW)) for (const size of ['desktop', 'phone']) {
    const how = { hash: '', wait: 2500, ...HOW[slug], ...(HOW[slug] || {})[size] }, phone = size === 'phone';
    const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: phone ? 1.6 : 1, isMobile: phone, hasTouch: phone });
    const p = await c.newPage(); p.on('pageerror', e => console.log(slug, size, 'ERROR', e.message)); await p.goto(base + slug + '/index.html' + (how.hash ? '#' + how.hash : '')); await p.waitForTimeout(how.wait);
    if (how.run) await how.run(p, size); await p.evaluate(() => document.querySelectorAll('body > div').forEach(d => d.shadowRoot && d.remove()));
    const png = `/tmp/claude-0/s/409494755769/scratchpad/gallery/${slug}-${size}.png`; await p.screenshot({ path: png }); await c.close();
    execFileSync('convert', [png, '-resize', phone ? '546x' : '1200x750!', '-strip', '-interlace', 'Plane', '-quality', '84', `${OUT}/${slug}-${size}.jpg`]); fs.unlinkSync(png);
    console.log(slug, size, Math.round(fs.statSync(`${OUT}/${slug}-${size}.jpg`).size / 1024) + ' KB');
  }
  await b.close(); srv.close();
})();
