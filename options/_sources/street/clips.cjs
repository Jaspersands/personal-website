/* Short silent clips for the street: node clips.cjs [slug ...]
   Time inside the page is stepped by hand, one frame at a time, so the motion is smooth however slow this machine is. */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process'), { chromium } = require('playwright');
const ROOT = process.env.SITES || '/home/user/personal-website/options', OUT = process.env.CLIPS || path.join(__dirname, 'clips'), SHOTS = process.env.SHOTS || '/home/user/personal-website/options/shots', FPS = 30, STEP = 1000 / FPS;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm', '.txt': 'text/plain', '.csv': 'text/csv', '.woff2': 'font/woff2' };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
/* CSS transitions and animations keep their own time: pause each one as it appears and move it along by hand */
const STEPPER = `window.__css = (() => { const seen = new WeakMap(); return ms => { for (const a of document.getAnimations()) { try {
  if (!seen.has(a)) { if (a.playState !== 'running') continue; seen.set(a, 1); a.pause(); }
  if (a.playState !== 'paused') continue;
  const t = (a.currentTime || 0) + ms, end = a.effect ? a.effect.getComputedTiming().endTime : Infinity;
  if (t >= end) a.finish(); else a.currentTime = t; } catch (e) {} } }; })();`;
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split(/[?#]/)[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), HOW = require('./clips-how.cjs'); fs.mkdirSync(OUT, { recursive: true });
  for (const slug of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(HOW)) {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1.4, isMobile: true, hasTouch: true }), p = await c.newPage(), cdp = await c.newCDPSession(p);
    p.on('pageerror', e => console.log(slug, 'ERROR', e.message)); await p.route('**/back.js', q => q.fulfill({ contentType: 'text/javascript', body: '' })); await p.clock.install(); await p.addInitScript(STEPPER);
    await p.goto(base + slug + '/index.html' + (HOW[slug].hash ? '#' + HOW[slug].hash : '')); await p.waitForTimeout(HOW[slug].wait || 2500);
    for (let m = 50; ; m *= 3) { try { await p.clock.pauseAt(await p.evaluate(m => Date.now() + m, m)); break; } catch (e) { if (m > 9000) throw e; } }   // a page busy drawing is slow to answer
    await p.evaluate(() => { const d = document.createElement('div'); d.id = '__dot'; d.style.cssText = 'position:fixed;z-index:2147483647;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(20,20,30,.38);border:3px solid rgba(255,255,255,.95);pointer-events:none;opacity:0;left:0;top:0'; document.documentElement.append(d); });
    const file = `${OUT}/${slug}.mp4`, ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'slow', '-crf', HOW[slug].crf || 27, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    let n = 0; const t0 = Date.now(), done = new Promise(r => ff.on('close', r));
    const dot = (x, y, o, s = 1) => p.evaluate(([x, y, o, s]) => { const d = document.getElementById('__dot'); if (!d.isConnected) document.documentElement.append(d); d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.opacity = o; d.style.transform = `scale(${s})`; }, [x, y, o, s]);
    const shoot = async () => { const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true }); if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); n++; };
    const frame = async () => { await p.clock.runFor(STEP); await p.evaluate(ms => __css(ms), STEP); await shoot(); };
    const spot = async what => { if (Array.isArray(what)) return what; const l = typeof what === 'string' ? p.locator(what).first() : what, r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
    const r = {
      page: p, frame, spot,
      hold: async s => { for (let i = 0; i < s * FPS; i++) await frame(); },
      scroll: async (to, s = 1.2, how = ease) => { const a = await p.evaluate(() => scrollY), z = typeof to === 'number' ? to : await p.evaluate(q => { const e = document.querySelector(q); return e.getBoundingClientRect().top + scrollY - 40; }, to), k = Math.round(s * FPS); for (let i = 1; i <= k; i++) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), a + (z - a) * how(i / k)); await frame(); } },
      tap: async (what, after = .5) => { const [x, y] = await spot(what); for (let i = 4; i >= 0; i--) { await dot(x, y, 1 - i / 5, 1 + i * .12); await frame(); } await dot(x, y, 1, .82); await frame(); await p.touchscreen.tap(x, y); await frame(); for (let i = 1; i <= 5; i++) { await dot(x, y, 1 - i / 5, .82 + i * .1); await frame(); } await r.hold(after); },
      drag: async (pts, s = 1) => { const seg = []; for (let i = 1; i < pts.length; i++) seg.push([pts[i - 1], pts[i]]); const k = Math.max(2, Math.round(s * FPS / seg.length)); await dot(...pts[0], 1); await frame(); await touch('touchStart', [pts[0]]); for (const [a, z] of seg) for (let i = 1; i <= k; i++) { const t = ease(i / k), q = [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t]; await touch('touchMove', [q]); await dot(...q, 1); await frame(); } await touch('touchEnd', []); await dot(0, 0, 0); },
    };
    try { await HOW[slug].run(r); } catch (e) { console.log(slug, 'STOPPED', e.message.split('\n')[0]); }
    ff.stdin.end(); await done; await c.close(); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-frames:v', '1', '-q:v', '4', `${SHOTS}/${slug}-phone.jpg`]);
    console.log(slug, n, 'frames,', (n / FPS).toFixed(1) + ' s,', Math.round(fs.statSync(file).size / 1024) + ' KB, took', Math.round((Date.now() - t0) / 1000) + ' s');
  }
  await b.close(); srv.close();
})();
