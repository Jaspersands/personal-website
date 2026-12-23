/* ketchup.js: a squeeze bottle.
   The ketchup is a thickness map kept in 256px tiles over the whole page, so it stays where you put it when you scroll.
   Thickness is stored squared (q): a drop is then just a paraboloid, edges stay smooth, and neighbouring drops can be
   joined with a rounded seam. Each frame only the patch that changed is mixed and lit again. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TILE = 256, EMPTY = -1e5, MAX_TILES = 170;
  const D = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), N = Math.round(TILE * D);
  const layer = document.createElement('div'); layer.className = 'ketchup-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer);
  const tiles = new Map(), rnd = (a, b) => a + Math.random() * (b - a);
  let live = [], drips = [], raf = 0, pageW = 0;

  /* a little lumpiness, so highlights aren't perfect. Repeats every 128 px. */
  const LN = 128, lump = new Float32Array(LN * LN);
  (function () {
    const g = (n) => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; return a; };
    for (const [n, w] of [[8, .55], [16, .35], [40, .14]]) { const a = g(n); for (let y = 0; y < LN; y++) for (let x = 0; x < LN; x++) { const u = x / LN * n, v = y / LN * n, i = u | 0, j = v | 0, fx = u - i, fy = v - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), i1 = (i + 1) % n, j1 = (j + 1) % n;
      lump[y * LN + x] += w * ((a[j * n + i] * (1 - sx) + a[j * n + i1] * sx) * (1 - sy) + (a[j1 * n + i] * (1 - sx) + a[j1 * n + i1] * sx) * sy); } }
  })();

  function tile(i, j, make) {
    const k = i + ',' + j; let t = tiles.get(k); if (t || !make) return t;
    if (tiles.size >= MAX_TILES) return null;
    const c = document.createElement('canvas'); c.width = c.height = N; c.style.cssText = `left:${i * TILE}px;top:${j * TILE}px;width:${TILE}px;height:${TILE}px`; layer.append(c);
    t = { c, g: c.getContext('2d'), q: new Float32Array(N * N).fill(EMPTY) }; tiles.set(k, t); return t;
  }

  /* lay one drop into a buffer. Existing ketchup lifts it a bit, which is what makes coils show. */
  function stamp(buf, bx, by, bw, bh, x, y, r, h) {
    const R = r * 1.5, x0 = Math.max(0, Math.ceil(x - R - bx)), x1 = Math.min(bw - 1, Math.floor(x + R - bx)), y0 = Math.max(0, Math.ceil(y - R - by)), y1 = Math.min(bh - 1, Math.floor(y + R - by));
    const H = h * h, ir = 1 / (r * r), k = H * .42, ik = 1 / k, k4 = k * .25;
    for (let v = y0; v <= y1; v++) { const dy = v + by - y; let o = v * bw + x0; for (let u = x0; u <= x1; u++, o++) {
      const dx = u + bx - x, a = buf[o]; let b = H * (1 - (dx * dx + dy * dy) * ir); if (b < -1.25 * H) continue; if (a > 0) b += a * .5;
      const d = a > b ? a - b : b - a, m = a > b ? a : b;
      if (d < k) { const e = 1 - d * ik; buf[o] = m + e * e * k4; } else buf[o] = m;
    } }
  }

  /* light a patch of page (device pixels) and put it on the tiles */
  const M = 14; let buf = new Float32Array(0), img = null;
  function paint(x0, y0, x1, y1) {
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1); if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0;
    const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    const bx = x0 - M, by = y0 - M, bw = w + 2 * M, bh = h + 2 * M; if (buf.length < bw * bh) buf = new Float32Array(Math.ceil(bw * bh * 1.3)); 
    buf.fill(EMPTY, 0, bw * bh);
    const i0 = Math.floor(bx / N), i1 = Math.floor((bx + bw - 1) / N), j0 = Math.floor(by / N), j1 = Math.floor((by + bh - 1) / N);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = tile(i, j); if (!t) continue;
      const X0 = Math.max(bx, i * N), X1 = Math.min(bx + bw, (i + 1) * N), Y0 = Math.max(by, j * N), Y1 = Math.min(by + bh, (j + 1) * N);
      for (let y = Y0; y < Y1; y++) { const s = (y - j * N) * N + X0 - i * N; buf.set(t.q.subarray(s, s + X1 - X0), (y - by) * bw + X0 - bx); } }
    for (const d of live) if (d.on && d.x + d.r * 1.5 > bx && d.x - d.r * 1.5 < bx + bw && d.y + d.r * 1.5 > by && d.y - d.r * 1.5 < by + bh) stamp(buf, bx, by, bw, bh, d.x, d.y, d.r, d.h);
    if (!img || img.width < w || img.height < h) img = new ImageData(Math.max(w, img ? img.width : 0), Math.max(h, img ? img.height : 0));
    const P = img.data, IW = img.width, so = Math.round(4 * D), soy = Math.round(5.5 * D), is = 1 / (90 * D * D), hs = 1 / (9 * D);
    for (let y = 0; y < h; y++) {
      let o = (y + M) * bw + M, p = y * IW * 4; const ly = ((y + y0) / D | 0) & 127;
      for (let x = 0; x < w; x++, o++, p += 4) {
        const q = buf[o]; let sh = buf[o - so - soy * bw] * is + .55; sh = sh <= 0 ? 0 : sh >= 1 ? 1 : sh; sh = sh * sh * .42;
        if (q <= -40 * D) { P[p] = 30; P[p + 1] = 4; P[p + 2] = 4; P[p + 3] = sh * 255; continue; }
        const qw = buf[o - 1], qe = buf[o + 1], qn = buf[o - bw], qs = buf[o + bw], gx = (qe - qw) * .5, gy = (qs - qn) * .5, gl = Math.sqrt(gx * gx + gy * gy) + 1e-6;
        let a = q / gl + .5; if (a <= 0 || qw < -9e4 || qe < -9e4 || qn < -9e4 || qs < -9e4) { P[p] = 30; P[p + 1] = 4; P[p + 2] = 4; P[p + 3] = sh * 255; continue; } if (a > 1) a = 1;
        const H = Math.sqrt(q > .4 ? q : .4), l = lump[ly * LN + (((x + x0) / D | 0) & 127)], lx = lump[ly * LN + (((x + x0) / D + 1 | 0) & 127)] - l;
        let nx = -gx / (2 * H) - lx * .42, ny = -gy / (2 * H) + (l - lump[((ly + 1) & 127) * LN + (((x + x0) / D | 0) & 127)]) * .42;
        const il = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= il; ny *= il; const nz = il;
        // body colour: deep where thick, a little orange where it thins out at the rim
        const thin = Math.exp(-H * hs * 2.4), df = Math.max(0, nx * -.46 + ny * -.55 + nz * .70), f = .50 + .60 * df;
        let R = (176 + 62 * thin) * f, G = (12 + 40 * thin) * f, B = (10 + 12 * thin) * f;
        // what it reflects: a window up and to the left, a tube light, a bit of turquoise table
        const rx = 2 * nz * nx, ry = 2 * nz * ny; let s = 0;
        const wx = Math.abs(rx + .44), wy = Math.abs(ry + .50);
        if (wx < .25 && wy < .27) { const e = Math.min(1, (.25 - wx) * 11) * Math.min(1, (.27 - wy) * 11), bar = Math.min(1, Math.max(0, (wx - .022) * 26)) * Math.min(1, Math.max(0, (Math.abs(ry + .47) - .02) * 26)); s = e * (.30 + .70 * bar); }
        const tx = Math.abs(rx - .30), ty = Math.abs(ry + .66 - rx * .2); if (tx < .36 && ty < .075) s = Math.max(s, .55 * Math.min(1, (.36 - tx) * 8) * Math.min(1, (.075 - ty) * 30));
        const fr = 1 - nz, rim = fr * fr * fr * .55, tq = rx > .1 && ry > .1 ? Math.min(.30, (rx * ry) * .55) * fr : 0;
        R += (255 - R) * s * .93 + 60 * rim - R * tq * .6; G += (250 - G) * s * .93 + 70 * rim + 120 * tq; B += (244 - B) * s * .93 + 66 * rim + 115 * tq;
        const A = a + (1 - a) * sh, ia = a / A; P[p] = R * ia; P[p + 1] = G * ia; P[p + 2] = B * ia; P[p + 3] = A * 255;
      }
    }
    const I0 = Math.floor(x0 / N), I1 = Math.floor((x1 - 1) / N), J0 = Math.floor(y0 / N), J1 = Math.floor((y1 - 1) / N);
    for (let j = J0; j <= J1; j++) for (let i = I0; i <= I1; i++) { const X0 = Math.max(x0, i * N), X1 = Math.min(x1, (i + 1) * N), Y0 = Math.max(y0, j * N), Y1 = Math.min(y1, (j + 1) * N), t = tile(i, j, true); if (t) t.g.putImageData(img, x0 - i * N, y0 - j * N, X0 - x0, Y0 - y0, X1 - X0, Y1 - Y0); }
  }
  function bake(d) {
    const R = d.R * 1.5, i0 = Math.floor((d.x - R) / N), i1 = Math.floor((d.x + R) / N), j0 = Math.floor((d.y - R) / N), j1 = Math.floor((d.y + R) / N);
    for (let j = Math.max(0, j0); j <= j1; j++) for (let i = Math.max(0, i0); i <= i1; i++) { const t = tile(i, j, true); if (t) stamp(t.q, i * N, j * N, N, N, d.x, d.y, d.R, d.H); }
  }

  /* every drop swells, overshoots a touch and settles, and only then becomes part of the page */
  function drop(x, y, R, H, delay, dur) { live.push({ x: x * D, y: y * D, R: R * D, H: H * D, r: 0, h: 0, t: performance.now() + (calm.matches ? 0 : delay || 0), dur: calm.matches ? 1 : dur || 240, on: false }); if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0; const boxes = [];
    for (const d of drips) stepDrip(d, now); drips = drips.filter(d => !d.done);
    for (const d of live) { const was = d.on ? d.r : 0, u = (now - d.t) / d.dur; if (u < 0) continue; const e = u >= 1 ? 1 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); d.on = true; d.r = Math.max(1, d.R * (u >= 1 ? 1 : .42 + .58 * e)); d.h = d.H * (u >= 1 ? 1 : 1 + .55 * (1 - u) * (1 - u)); d.u = u; const r = Math.max(was, d.r) * 1.12 + 11 * D; if (u < 1 || !d.last) boxes.push([d.x - r, d.y - r, d.x + r, d.y + r]); if (u >= 1) d.last = true; }
    while (live.length && live[0].on && live[0].u >= 1) bake(live.shift());
    // join boxes that overlap, so nothing is lit twice
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]) { boxes[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; boxes.splice(j, 1); j = i; } }
    for (const b of boxes) paint(b[0], b[1], b[2], b[3]);
    if (boxes.length && $('napkin').hidden) showNapkin();
    if (live.length || drips.length) raf = requestAnimationFrame(frame);
  }
  function stepDrip(d, now) { // a bead that slides down a little and leaves a thinner trail
    const t = (now - d.t) / 1000; if (t < 0) return; const L = d.len * (1 - Math.exp(-t / d.slow)); let guard = 0;
    while (d.at < L && guard++ < 14) { d.at += 1.7; const u = d.at / d.len; drop(d.x + Math.sin(d.at * .11 + d.k) * 1.1, d.y + d.at, d.r * (.72 + .28 * u * u), d.r * (.42 + .16 * u), 0, 70); }
    if (t > d.slow * 4.2) { d.done = true; drop(d.x + Math.sin(d.len * .11 + d.k) * 1.1, d.y + d.len + 1, d.r * 1.16, d.r * .74, 0, 160); }
  }

  /* one tap */
  function squirt(x, y) {
    const kind = Math.random(), s = rnd(.82, 1.22), a0 = rnd(0, 6.28), dir = Math.random() < .5 ? 1 : -1; let low = y;
    if (kind < .62) { // a coil that closes in on itself, then a little peak
      const n = 15, R = 25 * s; for (let i = 0; i < n; i++) { const u = i / n, a = a0 + dir * u * 9.6, rr = R * Math.pow(1 - u, .8) + rnd(-1, 1); const X = x + Math.cos(a) * rr, Y = y + Math.sin(a) * rr * .94; drop(X, Y, (12.5 + 3.5 * u) * s, (7.6 + 1.2 * u) * s, u * 230, 210); low = Math.max(low, Y + 12 * s); }
      drop(x + rnd(-2, 2), y + rnd(-3, 1), 11.5 * s, 9.6 * s, 250, 300); drop(x + rnd(3, 6), y - rnd(4, 7), 4.8 * s, 6 * s, 285, 220); drop(x + rnd(7, 9), y - rnd(8, 11), 2.4 * s, 3.4 * s, 300, 200);
    } else if (kind < .88) { // one heavy blob
      drop(x, y, 30 * s, 13.5 * s, 0, 300); for (let i = 0; i < 4; i++) { const a = a0 + i * 1.57 + rnd(-.4, .4), rr = rnd(12, 21) * s; drop(x + Math.cos(a) * rr, y + Math.sin(a) * rr, rnd(13, 20) * s, rnd(8, 11) * s, 40 + i * 28, 260); low = Math.max(low, y + Math.sin(a) * rr + 15 * s); } drop(x - 4 * s, y - 6 * s, 14 * s, 10 * s, 150, 280); low = Math.max(low, y + 28 * s);
    } else { // air in the bottle
      drop(x, y, 17 * s, 9 * s, 0, 220); for (let i = 0; i < 11; i++) { const a = rnd(0, 6.28), rr = rnd(16, 62) * s; const r = rnd(2.2, 7.5) * (1.1 - rr / 110); drop(x + Math.cos(a) * rr, y + Math.sin(a) * rr, Math.max(1.8, r), Math.max(1.3, r * .62), 20 + rr * 1.1, 150); } low = y + 15 * s;
    }
    for (let i = 0, n = Math.random() * 3.6 | 0; i < n; i++) { const a = rnd(0, 6.28), rr = rnd(42, 74) * s, r = rnd(1.8, 4.6); drop(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r, r * .62, 60 + rr, 140); }
    if (!calm.matches && Math.random() < .42) { const X = x + rnd(-9, 9) * s; drips.push({ x: X, y: low - 9 * s, at: 0, len: rnd(18, 74) * s, r: rnd(4.6, 7) * s, slow: rnd(.5, 1.1), t: performance.now() + rnd(260, 520), k: rnd(0, 6) }); }
    if (window.Kitchen) Kitchen.squirt(kind > .88); if (navigator.vibrate) try { navigator.vibrate(14); } catch (e) { /* no motor */ }
  }

  /* holding it down: a rope that wobbles, thin when you're quick and fat when you're slow */
  let rope = null;
  function pour(x, y) { // page coordinates of the nozzle, called once per frame while pouring
    const now = performance.now();
    if (!rope) { rope = { x, y, ph: rnd(0, 6), t: now, still: 0, v: 0 }; }
    const dx = x - rope.x, dy = y - rope.y, d = Math.hypot(dx, dy), dt = Math.max(1, now - rope.t), v = d / dt; rope.t = now;
    rope.still = v < .05 ? Math.min(1, rope.still + dt / 1600) : Math.max(0, rope.still - dt / 260);
    rope.v += (v - rope.v) * .35; const r = Math.max(6.2, Math.min(13, 12.5 - rope.v * 4.6)) + Math.sin(rope.ph * .37) * .7 + rope.still * 5, amp = Math.max(0, 7 - v * 12) + rope.still * 12, n = Math.max(1, Math.ceil(d / (r * .42))), ux = d ? -dy / d : 1, uy = d ? dx / d : 0;
    for (let i = 1; i <= n; i++) { const u = i / n; rope.ph += .30 + (d / n) * .03; const c = Math.cos(rope.ph) * amp, s = Math.sin(rope.ph) * amp * (d > 1 ? .35 : 1); drop(rope.x + dx * u + ux * c + (d ? dx / d : 0) * s, rope.y + dy * u + uy * c + (d ? dy / d : 1) * s, r, r * .62, 0, 130); }
    rope.x = x; rope.y = y;
  }
  function stopPour() { if (rope && !calm.matches && Math.random() < .3) drips.push({ x: rope.x, y: rope.y + 6, at: 0, len: rnd(14, 44), r: rnd(4.4, 6), slow: .7, t: performance.now() + 200, k: 0 }), raf = raf || requestAnimationFrame(frame); rope = null; }

  /* ── picking it up ── */
  const bottle = $('bottle'), held = $('held'), pic = held.firstElementChild, catcher = $('catcher'), note = $('holding'); let holding = false, px = 0, py = 0, tx = 0, ty = 0, ang = -34, squeeze = 0, press = 0, pouring = false, timer = 0, moveRaf = 0, down = null, away = false, rest = true;
  const say = t => { $('announce').textContent = t; };
  function pick() {
    holding = true; pageW = document.documentElement.clientWidth; document.documentElement.classList.add('holding-ketchup'); bottle.setAttribute('aria-pressed', 'true'); catcher.hidden = held.hidden = note.hidden = false;
    const r = bottle.getBoundingClientRect(); px = r.left + 20; py = r.top; tx = innerWidth * (innerWidth < 700 ? .60 : .5); ty = innerHeight * (innerWidth < 700 ? .52 : .45); rest = true; away = false; catcher.focus({ preventScroll: true }); say('You’re holding the ketchup. Tap anywhere to squirt. Escape puts it back.'); go();
  }
  function put() { holding = pouring = false; clearTimeout(timer); stopPour(); document.documentElement.classList.remove('holding-ketchup'); bottle.setAttribute('aria-pressed', 'false'); catcher.hidden = held.hidden = note.hidden = true; bottle.focus({ preventScroll: true }); say('The ketchup is back on the table.'); }
  function go() { if (!moveRaf) moveRaf = requestAnimationFrame(move); }
  function move() {
    moveRaf = 0; if (!holding) return; const k = calm.matches ? 1 : down ? .62 : .34, vx = (tx - px) * k, vy = (ty - py) * k; px += vx; py += vy;
    const want = -34 + Math.max(-16, Math.min(16, vx * .8)); ang += (want - ang) * .25; squeeze += ((pouring || press > performance.now() ? 1 : 0) - squeeze) * .42; const s = squeeze;
    held.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${ang.toFixed(2)}deg)`; pic.style.transform = `translateY(${(-9 * s + (rest ? 0 : 6)).toFixed(1)}px) scale(${(1 + .075 * s).toFixed(3)},${(1 - .035 * s).toFixed(3)})`; held.style.opacity = away ? 0 : 1;
    if (pouring && down) pour(down.x + scrollX, down.y + scrollY);
    if (pouring || Math.abs(tx - px) + Math.abs(ty - py) > .3 || squeeze > .01 || press > performance.now()) go();
  }
  function aim(x, y) { tx = x; ty = y; rest = false; go(); }
  function start() { if (!down || pouring) return; pouring = true; if (window.Kitchen) Kitchen.pour(true); go(); }
  function end(tap) { clearTimeout(timer); if (window.Kitchen) Kitchen.pour(false); if (pouring) { pouring = false; stopPour(); } else if (tap && down) { press = performance.now() + 170; squirt(down.x + scrollX, down.y + scrollY); go(); } down = null; }

  bottle.addEventListener('click', () => holding ? put() : pick()); $('put-back').addEventListener('click', put);
  catcher.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType !== 'mouse' && !e.isPrimary) return; down = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId }; aim(e.clientX, e.clientY); if (e.pointerType === 'mouse') { try { catcher.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } } timer = setTimeout(start, 190); });
  catcher.addEventListener('pointermove', e => { aim(e.clientX, e.clientY); if (!down || e.pointerId !== down.id) return; down.x = e.clientX; down.y = e.clientY; const m = Math.hypot(down.x - down.x0, down.y - down.y0); if (!pouring && (e.pointerType === 'mouse' ? m > 5 : Math.abs(down.x - down.x0) > 9 && Math.abs(down.x - down.x0) > Math.abs(down.y - down.y0))) { clearTimeout(timer); start(); } });
  catcher.addEventListener('pointerup', () => end(true)); catcher.addEventListener('pointercancel', () => end(false));
  catcher.addEventListener('touchmove', e => { if (pouring && e.cancelable) e.preventDefault(); }, { passive: false });   // once it's pouring, the page holds still
  catcher.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('pointermove', e => { if (!holding) return; const off = e.target !== catcher && !down; if (off !== away) { away = off; go(); } });
  catcher.addEventListener('keydown', e => {
    const s = e.shiftKey ? 90 : 26; let x = tx, y = ty;
    if (e.key === 'ArrowLeft') x -= s; else if (e.key === 'ArrowRight') x += s; else if (e.key === 'ArrowUp') y -= s; else if (e.key === 'ArrowDown') y += s;
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { rest = false; press = performance.now() + 170; squirt(tx + scrollX, ty + scrollY); go(); } return; } else return;
    e.preventDefault(); const top = 40, bot = innerHeight - 120; if (y < top) { scrollBy(0, y - top); y = top; } if (y > bot) { scrollBy(0, y - bot); y = bot; } aim(Math.max(6, Math.min(innerWidth - 6, x)), y);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && holding && !document.querySelector('dialog[open]')) put(); });

  /* ── the napkin ── */
  const nap = $('napkin');
  function showNapkin() { nap.hidden = false; nap.classList.add('is-new'); setTimeout(() => nap.classList.remove('is-new'), 500); }
  function clear() { live = []; drips = []; rope = null; for (const t of tiles.values()) t.c.remove(); tiles.clear(); nap.hidden = true; }
  let wiping = false;
  function wipe() {
    if (wiping || !tiles.size) return; if (calm.matches || !layer.animate) { clear(); say('Wiped.'); return; }
    wiping = true; live.forEach(bake); live = []; drips = []; if (holding) put();
    const el = document.createElement('div'); el.className = 'wiper'; el.innerHTML = '<img src="table/napkin.webp" width="230" height="230" alt=""><img class="wiper__stain" src="table/napkin-used.webp" width="230" height="230" alt="" style="position:absolute;inset:0;opacity:0">'; document.body.append(el);
    const W = innerWidth, H = innerHeight - 60, r = nap.getBoundingClientRect(), rows = Math.max(3, Math.ceil(H / 165)), pts = [[r.left + 30, r.top + 30]]; const Y0 = scrollY, X0 = scrollX;
    for (let i = 0; i < rows; i++) { const y = H * (i + .45) / rows, a = [W + 30, y - 30], b = [-30, y + 30]; pts.push(...(i % 2 ? [b, a] : [a, b])); } pts.push([W * .5, H + 260]);
    const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([tot, d]); tot += d; } const T = 260 + rows * 270, t0 = performance.now(), hit = [...tiles.entries()].map(([k, t]) => { const [i, j] = k.split(',').map(Number); return { t, x: i * TILE - X0, y: j * TILE - Y0 }; }).filter(o => o.y < H + 200 && o.y > -TILE); let last = pts[0], stain = 0; const im = el.lastChild;
    if (window.Kitchen) Kitchen.wipe();
    (function step(now) {
      const u = Math.min(1, (now - t0) / T), s = tot * u; let i = seg.findIndex(q => s <= q[0] + q[1]); if (i < 0) i = seg.length - 1; const f = Math.min(1, (s - seg[i][0]) / seg[i][1]), x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${Math.sin(s * .012) * 16}deg)`;
      for (const o of hit) { const ax = Math.min(last[0], x) - 110, bx = Math.max(last[0], x) + 110; if (o.x > bx || o.x + TILE < ax || o.y > Math.max(y, last[1]) + 110 || o.y + TILE < Math.min(y, last[1]) - 110) continue; const g = o.t.g; g.save(); g.scale(N / TILE, N / TILE); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 196; g.beginPath(); g.moveTo(last[0] - o.x, last[1] - o.y); g.lineTo(x - o.x, y - o.y); g.stroke(); g.restore(); stain = Math.min(1, stain + .012); }
      im.style.opacity = stain; last = [x, y];
      if (u < 1) requestAnimationFrame(step); else { el.remove(); clear(); wiping = false; say('Wiped.'); }
    })(t0);
  }
  nap.addEventListener('click', wipe);
  addEventListener('resize', () => { if (tiles.size && Math.abs(document.documentElement.clientWidth - pageW) > 8) clear(); });

  window.Ketchup = { squirt: (x, y) => { pageW = document.documentElement.clientWidth; squirt(x, y); }, clear, wipe, put: () => holding && put(), get holding() { return holding; }, get amount() { return tiles.size; } };
})();
