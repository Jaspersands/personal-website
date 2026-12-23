/* The painted world. Everything stands on one ground plane seen from the roadside: depth f is 1 at the road, near 0 at the horizon,
   above 1 between you and the road. A thing at f moves f times as fast as the road and is f times as big. That is all the parallax there is. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, rng, noise, css, mix, light, painter, airy, air } = R;
  const art = R.art = {};            // name -> {box:[x0,y0,x1,y1] in metres, draw(g, C, rand, L, v)}
  const list = [];                   // everything in the world, sorted by depth once at the start
  let sorted = false;

  /* ---------- the road's own ups and downs ---------- */
  const A = R.AT;
  const ROLL = [[-40, 0.02], [A.france - 4, 0.03], [A.france + 12, 0.2], [A.south - 8, 0.17], [A.south, 0.05], [A.plains + 20, 0.05], [A.desert, 0.12], [A.desert + 20, 0.18], [A.pacific + 6, 0.2], [A.pacific + 26, 0.05],
    [A.montana - 8, 0.03], [A.montana + 6, 0.2], [A.montana + 26, 0.26], [A.icefields + 18, 0.3], [A.newyork - 8, 0.24], [A.newyork + 2, 0.03], [A.sydney - 4, 0.03], [A.sydney + 8, 0.12], [A.end + 20, 0.12]];
  const bumps = [];                  // [centre, width, height]
  function roll(x) { let i = 0; while (i < ROLL.length - 2 && x > ROLL[i + 1][0]) i++; return lerp(ROLL[i][1], ROLL[i + 1][1], smooth(ROLL[i][0], ROLL[i + 1][0], x)); }
  function height(x) {
    let h = roll(x) * (Math.sin(x * 0.29 + 1.2) + 0.55 * Math.sin(x * 0.163 + 2.4));
    for (const b of bumps) { const d = (x - b[0]) / b[1]; if (d > -4 && d < 4) h += b[2] * Math.exp(-d * d); }
    return h;
  }

  /* ---------- the view ---------- */
  function view(W, H, dpr, o = {}) {
    const tall = W < 900 || W / H < 1.12;
    const V = { W, H, dpr, tall, t: 0, cam: 0, lift: 0,
      U: tall ? clamp(W * 0.2, 64, 118) : clamp(Math.min(W * 0.084, H * 0.136), 74, 160),
      ax: W * (tall ? 0.36 : 0.3), groundAt: tall ? 0.7 : 0.775 };
    Object.assign(V, o);
    V.x = (X, f) => V.ax + (X - V.cam) * V.U * f;
    V.y = (X, f, z = 0) => V.yh + V.g * f + (V.c - z - (f > 0.35 ? height(X) * smooth(0.35, 0.8, f) : 0)) * V.U * f;
    V.set = (cam, t) => {
      V.cam = cam; V.t = t; V.P = light(cam); V.g = V.P.camH * V.U; V.yg = V.H * V.groundAt - V.lift; V.yh = V.yg - V.g;
      V.c = (height(cam - 0.5) + height(cam) + height(cam + 0.6)) / 3 * 0.8;
      V.half = Math.max(V.ax, V.W - V.ax) / V.U;                 // metres of road from the rider to the farther edge
      V.right = (V.W - V.ax) / V.U; V.left = V.ax / V.U;
      return V;
    };
    return V;
  }

  /* ---------- sprites: each drawing is painted once at the size it is needed, then stamped ---------- */
  function Bank(limitMB) {
    const map = new Map(); let bytes = 0, budget = 0, tick = 0, drift = 0.035;
    function bake(key, a, v, px, flip, P, f, old) {
      const b = typeof a.box === 'function' ? a.box(v) : a.box, w = Math.max(1, Math.ceil((b[2] - b[0]) * px) + 4), h = Math.max(1, Math.ceil((b[3] - b[1]) * px) + 4);
      const cv = old && old.cv.width === w && old.cv.height === h ? old.cv : document.createElement('canvas');
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      if (flip) g.setTransform(-px, 0, 0, -px, 2 + b[2] * px, 2 + b[3] * px); else g.setTransform(px, 0, 0, -px, 2 - b[0] * px, 2 + b[3] * px);
      const L = (P.dir < 0 ? -1 : 1) * (flip ? -1 : 1);
      a.draw(g, painter(P, a.air === undefined ? f : a.air), rng(1 + v * 13 + (a.seed || 0)), L, v, P);
      const sp = { cv, px, ox: 2 + (flip ? b[2] : -b[0]) * px, oy: 2 + b[3] * px, k: P.k, used: tick, bytes: w * h * 4 };
      if (old) bytes -= old.bytes; bytes += sp.bytes; map.set(key, sp);
      if (bytes > limitMB * 1048576) sweep();
      return sp;
    }
    function sweep() {
      for (const [k, s] of [...map].sort((p, q) => p[1].used - q[1].used)) { if (bytes < limitMB * 734003 || s.used >= tick - 2) break; bytes -= s.bytes; map.delete(k); }
    }
    /* sizes are rounded to a ladder, so a few stamps serve every depth */
    function spec(name, v, f, s, flip, V) {
      const a = art[name]; if (!a) throw new Error('no drawing called ' + name);
      const q = Math.ceil(Math.log(f * s) / 0.24), size = Math.exp(q * 0.24) * V.U * V.dpr;
      return [a, Math.min(size, a.max ? a.max * V.dpr : 1e9, 2600 / Math.max(1, (typeof a.box === 'function' ? a.box(v) : a.box)[3])), name + '|' + v + '|' + q + (flip ? 'f' : '')];
    }
    return {
      /* once a frame: how many ms may go on repainting, and how far the light may drift before a stamp counts as stale */
      frame(ms, d = 0.035) { tick++; budget = ms; drift = d; },
      get(name, v, f, s, flip, V, force) {
        const [a, px, key] = spec(name, v, f, s, flip, V); let sp = map.get(key);
        if (!sp) sp = bake(key, a, v, px, flip, V.P, f, null);
        else if ((force || budget > 0) && Math.abs(sp.k - V.P.k) > (force ? 0.0005 : drift)) {
          const t0 = performance.now(); sp = bake(key, a, v, px, flip, V.P, f, sp); budget -= performance.now() - t0 + 0.4;
        }
        sp.used = tick; return sp;
      },
      has: (name, v, f, s, flip, V) => map.has(spec(name, v, f, s, flip, V)[2]),
      stats: () => ({ sprites: map.size, MB: +(bytes / 1048576).toFixed(1) }), clear() { map.clear(); bytes = 0; },
    };
  }
  let bank = Bank(110);

  /* ---------- filling the world ---------- */
  /* stand a drawing at X metres along the road, f deep. win: [from, to, fade] of rider positions when it may be seen */
  function put(name, X, f, o = {}) { list.push({ k: 0, name, X, f, s: o.s || 1, v: o.v || 0, flip: !!o.flip, z: o.z || 0, win: o.win || null, o: o.order || 0, rot: o.rot || null, a: o.a === undefined ? 1 : o.a, sway: o.sway || 0, reflect: !!o.reflect, bob: o.bob || 0, drift: o.drift || 0, Xt: X, Xd: o.Xd === undefined ? X : o.Xd, st: o.s || 1, sd: o.sd || o.s || 1, only: o.only || '' }); }
  /* a few things stand in a different spot (Xd) or at another size (sd) on wide screens so the views compose */
  function arrange(tall) { for (const it of list) if (it.k === 0) { it.X = tall ? it.Xt : it.Xd; it.s = tall ? it.st : it.sd; it.off = it.only && it.only !== (tall ? 'tall' : 'wide'); } }
  /* draw something by hand every frame while the rider is between a and b */
  function paint(f, a, b, draw, fade = 0, order = 0) { list.push({ k: 1, f, a, b, draw, fade, o: order }); }
  /* clouds hang from the sky, not the ground: y is a fraction of the sky, w a width in screen terms */
  function cloud(name, X, f, y, s, win, o = {}) { list.push({ k: 2, name, X, f, y, s, win, v: o.v || 0, flip: !!o.flip, o: o.order || 0, drift: o.drift === undefined ? 0.25 : o.drift, a: o.a || 1 }); }

  /* scatter drawings over the ground between two depths, evenly as seen on screen */
  function scatter(names, a, b, f0, f1, n, seed, o = {}) {
    const r = rng(seed); for (let i = 0; i < n; i++) { const f = 1 / lerp(1 / f0, 1 / f1, r()); const pick = names[Math.floor(r() * names.length)]; const s = (pick[3] || 1) * r.r(0.8, 1.2), it = Object.assign({ v: r.i(pick[1], pick[2]), s, flip: r() > 0.5 }, o), X = r.r(a, b);
      if (f > 1.1) { const box = art[pick[0]] && art[pick[0]].box, top = (box ? (typeof box === 'function' ? box(it.v) : box)[3] : 1) * s; it.z = Math.min(it.z || 0, 1.55 * (1 - 1.15 / f) - top + 0.1); }   // nothing on this side may hide the bike
      put(pick[0], X, f, it); }
  }

  const winA = (w, cam) => (w ? smooth(w[0] - w[2], w[0] + w[2], cam) * (1 - smooth(w[1] - w[2], w[1] + w[2], cam)) : 1);

  function drawSprite(ctx, V, it, alpha, force) {
    const X = it.X + (it.drift ? V.t * it.drift : 0), x = V.x(X, it.f); const sc = V.U * it.f * it.s;
    const a = art[it.name], b = typeof a.box === 'function' ? a.box(it.v) : a.box;
    if (x + Math.max(b[2], -b[0]) * sc < -4 || x - Math.max(b[2], -b[0]) * sc > V.W + 4) return;
    const y = V.y(X, it.f, it.z + (it.bob ? Math.sin(V.t * 1.1 + it.X) * it.bob : 0));
    const sp = bank.get(it.name, it.v, it.f, it.s, it.flip, V, force), k = sc / sp.px;
    ctx.globalAlpha = alpha;
    if (it.sway || it.rot) {
      const ang = (it.rot ? it.rot(V) : 0) + (it.sway ? Math.sin(V.t * 0.9 + it.X * 1.7) * it.sway : 0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.drawImage(sp.cv, -sp.ox * k, -sp.oy * k, sp.cv.width * k, sp.cv.height * k); ctx.restore();
    } else ctx.drawImage(sp.cv, x - sp.ox * k, y - sp.oy * k, sp.cv.width * k, sp.cv.height * k);
    ctx.globalAlpha = 1;
  }

  /* ---------- sky ---------- */
  let glowTile = null;
  function glow() {
    if (glowTile) return glowTile;
    glowTile = document.createElement('canvas'); glowTile.width = glowTile.height = 256; const g = glowTile.getContext('2d'), d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (let i = 0; i <= 12; i++) { const t = i / 12; d.addColorStop(t, `rgba(255,255,255,${(Math.pow(1 - t, 2.2)).toFixed(4)})`); }
    g.fillStyle = d; g.fillRect(0, 0, 256, 256); return glowTile;
  }
  const tint = document.createElement('canvas'); tint.width = tint.height = 128; let tintKey = '';
  function tinted(col) {                                    // the halo, in the sun's colour
    const key = css(col); if (key === tintKey) return tint; tintKey = key; const g = tint.getContext('2d');
    g.globalCompositeOperation = 'copy'; g.drawImage(glow(), 0, 0, 128, 128); g.globalCompositeOperation = 'source-in'; g.fillStyle = key; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'source-over'; return tint;
  }
  function sky(ctx, V) {
    const P = V.P, h = V.yh + 2, gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, css(P.sky[0])); gr.addColorStop(P.sp[0], css(P.sky[1])); gr.addColorStop(P.sp[1], css(P.sky[2])); gr.addColorStop(1, css(P.sky[3]));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, V.W, h);
    const S = Math.min(V.W, V.H), sx = P.sun[0] * V.W, sy = P.sun[1] * V.yh, r = P.sun[2] * (V.tall ? 0.0775 * Math.min(V.W, V.H * 0.62) : 0.06 * S);
    if (P.glowA > 0.02) { const q = (V.tall ? 1.5 : 1.15) * Math.max(V.yh, V.W * 0.6); ctx.globalAlpha = P.glowA * 0.85; ctx.drawImage(tinted(P.glow), sx - q, sy - q, q * 2, q * 2); ctx.globalAlpha = 1; }
    V.sunX = sx; V.sunY = sy; V.sunR = r;
    if (r > 2 && P.sun[1] < 1.25) { ctx.fillStyle = css(P.sunC); ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill(); }
  }

  /* ---------- the ground, and the road along it ---------- */
  function ground(ctx, V) {
    const P = V.P, y0 = V.yh - 1, y1 = V.yh + V.g * 0.9 + V.c * V.U * 0.9, gr = ctx.createLinearGradient(0, y0, 0, Math.max(y0 + 4, y1));
    gr.addColorStop(0, css(airy(P, P.gA, 0.02))); gr.addColorStop(0.16, css(airy(P, P.gA, 0.16))); gr.addColorStop(0.5, css(airy(P, P.gB, 0.5))); gr.addColorStop(1, css(P.gC));
    ctx.fillStyle = gr; ctx.fillRect(0, y0, V.W, V.H - y0);
  }
  /* a strip of ground between depths a and b that follows the road's height */
  function strip(ctx, V, fa, fb, fill, step = 26) {
    ctx.beginPath(); const n = Math.ceil(V.W / step);
    for (let i = 0; i <= n; i++) { const sx = i * step, X = V.cam + (sx - V.ax) / (V.U * fa); ctx[i ? 'lineTo' : 'moveTo'](sx, V.y(X, fa)); }
    if (fb === null) { ctx.lineTo(n * step, V.H + 2); ctx.lineTo(0, V.H + 2); } else for (let i = n; i >= 0; i--) { const sx = i * step, X = V.cam + (sx - V.ax) / (V.U * fb); ctx.lineTo(sx, V.y(X, fb)); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function swell(ctx, V, f, amp, seed, fill) {
    ctx.beginPath(); ctx.moveTo(-4, V.H + 4); const n = Math.ceil(V.W / 14);
    for (let i = 0; i <= n; i++) { const sx = i * 14 - 4, X = V.cam + (sx - V.ax) / (V.U * f); ctx.lineTo(sx, V.y(X, f, amp * (noise(X * 0.55, seed) + 0.5 * noise(X * 1.7, seed + 3)))); }
    ctx.lineTo(V.W + 14, V.H + 4); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  const ROAD = { a: 0.865, b: 1.1, mid: 0.958 };
  function road(ctx, V) {
    const P = V.P, ozA = smooth(A.sydney - 8, A.sydney, V.cam), a = lerp(ROAD.a, 0.9, ozA), b = lerp(ROAD.b, 1.135, ozA), midF = lerp(ROAD.mid, 1.05, ozA);   // in Sydney the lanes swap: keep left
    V.roadA = a; V.roadB = b;
    const gc = P.gC, dark = mix(gc, P.shade, 0.25);
    strip(ctx, V, 0.79, a + 0.01, css(mix(gc, P.light, 0.12)));                                   // mown edge
    const y = V.y(V.cam, 1), gr = ctx.createLinearGradient(0, y - V.g * 0.14, 0, y + V.g * 0.11);
    gr.addColorStop(0, css(mix(P.road, P.haze, 0.2))); gr.addColorStop(0.5, css(P.road)); gr.addColorStop(1, css(mix(P.road, P.shade, 0.2)));
    strip(ctx, V, a, b, gr);
    strip(ctx, V, b, b + 0.018, css(mix(P.road, [0.1, 0.1, 0.2], 0.35)));                          // the edge of the tarmac catches shadow
    strip(ctx, V, b + 0.017, null, css(dark));
    swell(ctx, V, 1.42, 0.1, 11, css(mix(gc, P.front, 0.42))); swell(ctx, V, 1.95, 0.13, 23, css(mix(gc, P.front, 0.72))); swell(ctx, V, 2.75, 0.16, 37, css(P.front));
    /* worn streaks, so you can feel the speed */
    ctx.fillStyle = css(mix(P.road, [0, 0, 0.1], 0.14));
    const x0 = V.cam - V.left / a - 1, x1 = V.cam + V.right / a + 1;
    for (let i = Math.floor(x0 / 0.83); i * 0.83 < x1; i++) {
      const q = R.hash(i * 3.1), f = lerp(a + 0.02, b - 0.012, R.hash(i * 7.7)); const X = i * 0.83 + q * 0.7, w = (0.12 + 0.5 * R.hash(i * 1.9)) * V.U * f; const sx = V.x(X, f);
      if (sx > -w && sx < V.W + w) ctx.fillRect(sx, V.y(X, f), w, Math.max(1, V.U * 0.009));
    }
    /* paint */
    const kinds = [[P.edgeA, 1 - P.edgeT], [P.edgeB, P.edgeT]];
    const col = css(P.line), W = V.U * 0.05;
    const dash = (f, len, gap, h, al, c = col) => {
      ctx.fillStyle = c; ctx.globalAlpha = al; const per = len + gap;
      for (let i = Math.floor((V.cam - V.left / f) / per) - 1; i * per < V.cam + V.right / f + per; i++) {
        const xa = V.x(i * per, f), xb = V.x(i * per + len, f); if (xb < 0 || xa > V.W) continue; const ya = V.y(i * per, f), yb = V.y(i * per + len, f);
        ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.lineTo(xb + h * 0.4, yb + h); ctx.lineTo(xa + h * 0.4, ya + h); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const solid = (f, h, al, c) => { ctx.globalAlpha = al; strip(ctx, V, f, f + h / V.g, c); ctx.globalAlpha = 1; };
    const white = css(mix([1, 1, 1], P.shade, 0.18 + 0.5 * P.night * 0.7));
    for (const [kind, al] of kinds) {
      if (al < 0.03) continue;
      if (kind === 0) dash(midF, 0.9, 1.5, W * 0.62, al);                                            // cycle path
      if (kind === 1 || kind === 2) { dash(midF, 2.2, 3.6, W * 0.55, al); if (kind === 2) solid(midF + 0.016, W * 0.45, al, col); solid(b - 0.024, W * 0.6, al, white); solid(a + 0.012, W * 0.42, al * 0.9, white); }
      if (kind === 3) { solid(a + 0.012, W * 0.45, al, white); solid(b - 0.022, W * 0.6, al, white); }
      if (kind === 4) { dash(midF, 1.4, 1.9, W * 0.6, al, white); }
    }
  }

  /* a sheet of flat water between two lines across the ground, from X=a to X=b */
  function sheet(ctx, V, a, b, f0, f1, drop = 0) {
    const y = (X, f) => V.yh + V.g * f + (V.c + drop) * V.U * f;
    ctx.beginPath(); ctx.moveTo(clamp(V.x(a, f0), -20, V.W + 20), y(a, f0)); ctx.lineTo(clamp(V.x(b, f0), -20, V.W + 20), y(b, f0));
    ctx.lineTo(clamp(V.x(b, f1), -4000, V.W + 4000), y(b, f1)); ctx.lineTo(clamp(V.x(a, f1), -4000, V.W + 4000), y(a, f1)); ctx.closePath();
    return [y(a, f0), y(a, f1)];
  }
  /* the outline of a pool on this side of the road: X from a to b, D metres down, its ends wandering by wob metres, its far shore by far */
  function pool(ctx, V, a, b, D, f0, wob, seed, far = 0) {
    const f1 = 4, n = 22, y = (f) => V.yh + V.g * f + (V.c + D) * V.U * f, end = (X, i, s) => { const f = 1 / lerp(1 / f0, 1 / f1, i / n), w = wob * (noise(f * 3.1 + s, seed) + 0.5 * noise(f * 9 + s, seed + 5)) * Math.min(1, i / 3); ctx.lineTo(clamp(V.x(X + w, f), -9000, V.W + 9000), y(f)); };
    ctx.beginPath(); const xa = clamp(V.x(a, f0), -30, V.W + 30), xb = clamp(V.x(b, f0), -30, V.W + 30);
    for (let i = 0; i <= 40; i++) { const x = lerp(xa, xb, i / 40), X = V.cam + (x - V.ax) / (V.U * f0); ctx.lineTo(x, y(f0) + (far ? (noise(X * 0.9, seed) + 0.6) * V.U * far : 0)); }
    for (let i = 1; i <= n; i++) end(b, i, 0); for (let i = n; i >= 1; i--) end(a, i, 40); ctx.closePath();
  }
  function waterFill(ctx, V, y0, y1, a0 = 0, near = 1) {
    const P = V.P, gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, css(mix(P.w0, P.haze, a0))); gr.addColorStop(0.55, css(mix(P.w0, P.w1, 0.55 * near))); gr.addColorStop(1, css(mix(P.w0, P.w1, near))); return gr;
  }

  /* ---------- one frame ---------- */
  function render(back, front, V, opt = {}) {
    if (!sorted) { list.sort((p, q) => p.f - q.f || p.o - q.o); sorted = true; }
    const { cam } = V, force = !!opt.force, k = V.res || V.dpr;                                     // res: pixels per point just now, fewer on a slow machine in a hurry
    back.setTransform(k, 0, 0, k, 0, 0); if (front !== back) { front.setTransform(k, 0, 0, k, 0, 0); front.clearRect(0, 0, V.W, V.H); }
    sky(back, V); let didGround = false, didRoad = false, didRider = false, ctx = back;
    for (const it of list) {
      if (!didGround && it.f >= 0.1) { ground(ctx, V); didGround = true; }
      if (!didRoad && it.f >= 0.862) { road(ctx, V); didRoad = true; }
      if (!didRider && it.f > 1) { if (opt.under) opt.under(back, V); ctx = front; if (opt.rider) opt.rider(ctx, V); didRider = true; }
      if (it.k === 1) {
        if (cam < it.a - it.fade || cam > it.b + it.fade) continue;
        const w = it.fade ? smooth(it.a - it.fade, it.a + it.fade, cam) * (1 - smooth(it.b - it.fade, it.b + it.fade, cam)) : 1;
        if (w > 0.004) it.draw(ctx, V, w);
      } else if (it.k === 0) {
        if (it.off) continue;
        if (Math.abs(it.X - cam) * it.f > V.half + 26 * it.f + 3) continue;
        const w = winA(it.win, cam) * it.a; if (w > 0.01) drawSprite(ctx, V, it, w, force);
      } else {
        const w = winA(it.win, cam) * it.a; if (w < 0.01) continue;
        const u = V.tall ? Math.min(V.W / 390, V.H / 640) : V.H / 640, sp = bank.get(it.name, it.v, it.s * u / V.U * 1, 1, it.flip, V, force);
        const x = V.x(it.X, it.f) + V.t * it.drift * u * 4, y = it.y * V.yh, k = it.s * u / sp.px * 1, b = art[it.name].box;
        if (x + b[2] * it.s * u < 0 || x + b[0] * it.s * u > V.W) continue;
        ctx.globalAlpha = w; ctx.drawImage(sp.cv, x - sp.ox * k, y - sp.oy * k, sp.cv.width * k, sp.cv.height * k); ctx.globalAlpha = 1;
      }
    }
    if (!didRider && opt.rider) { if (opt.under) opt.under(back, V); opt.rider(front, V); }
  }

  /* paint what is coming up before it is needed, a few ms at a time. at = where the rider will be shortly */
  let next = 0;
  function prepare(V, at, ms) {
    const t0 = performance.now(), Q = { U: V.U, dpr: V.dpr, P: light(at) }; let n = list.length;
    while (n-- > 0) {
      next = (next + 1) % list.length; const it = list[next]; if (it.k === 1 || it.off) continue;
      if (winA(it.win, at) * it.a <= 0.01) continue;
      if (it.k === 0) { if (Math.abs(it.X - at) * it.f > V.half + 14 * it.f) continue; if (bank.has(it.name, it.v, it.f, it.s, it.flip, V)) continue; bank.get(it.name, it.v, it.f, it.s, it.flip, Q); }
      else { const s = it.s * (V.tall ? Math.min(V.W / 390, V.H / 640) : V.H / 640) / V.U; if (bank.has(it.name, it.v, s, 1, it.flip, V)) continue; bank.get(it.name, it.v, s, 1, it.flip, Q); }
      if (performance.now() - t0 > ms) return true;
    }
    return false;                                              // nothing left to do
  }

  Object.assign(R, { list, prepare, put, scatter, arrange, paint, cloud, view, render, height, roll, bumps, strip, sheet, pool, waterFill, drawSprite, winA, glow, tinted,
    newBank(mb) { R.bank = bank = Bank(mb); return bank; } });
  R.bank = bank;
})(window.R);
