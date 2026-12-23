/* The ride itself. Scrolling becomes road, road becomes pedalling, and the signs come up when they come up.
   Everything on the signs is ordinary HTML; without this file the page is one long readable list of them. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, css, mix } = R, root = document.documentElement;
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const back = $('#back'), front = $('#front'), blinkEl = $('#blink'), road = $('#road'), startEl = $('#start'), bell = $('#bell'), computer = $('#computer');
  const cb = back.getContext('2d', { alpha: false }), cf = front.getContext('2d');
  const END = 442.5, calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = R.stops = $$('.stop').map((el) => ({ el, sign: $('.sign', el), id: el.id, x: +el.dataset.x, wide: +el.dataset.x, tall: +(el.dataset.xt || el.dataset.x), name: el.dataset.name, at: el.dataset.at, over: 0 }));
  const byId = (id) => stops.find((s) => s.id === id);
  const probe = document.createElement('i'); probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(probe);

  let mode = '', V = null, W = 0, H = 0, tallH = 0, riding = false;
  let cam = 0, vel = 0, t = 1.2, lift = 0, liftV = 0, current = null;

  /* ------------------------------------------------ scroll <-> road ------------------------------------------------
     One long table: how many pixels of scrolling it takes to reach each point of the road. It is steeper at the signs,
     so the bike rolls slowly past them. Where a sign is taller than its panel (phones), there is extra scrolling to read it. */
  const STEP = 0.1; let table = null, total = 0;
  function buildPath() {
    const signs = mode === 'signs', base = V.U / (signs ? 2.5 : 2), hold = (signs ? 0.62 : 0.5) * H, half = signs ? 1.3 : 0.75, n = Math.ceil(END / STEP);
    table = new Float64Array(n + 1);
    for (let i = 1; i <= n; i++) {
      const x = (i - 0.5) * STEP; let d = base;
      for (const s of stops) { const u = (x - s.x) / half; if (u > -1 && u < 1) d += (hold + s.over) / half * 0.5 * (1 + Math.cos(Math.PI * u)); }
      table[i] = table[i - 1] + d * STEP;
    }
    total = table[n];
    for (const s of stops) { s.p0 = toP(s.x - half); s.p1 = toP(s.x + half); s.p = toP(s.x); s.top = s.p - s.over / 2; if (s.x + half > END) s.top = Math.min(s.top, total - s.over); }
  }
  function toP(x) { const u = clamp(x / STEP, 0, table.length - 1), i = Math.min(table.length - 2, Math.floor(u)); return lerp(table[i], table[i + 1], u - i); }
  function toX(p) { let a = 0, b = table.length - 1; if (p >= total) return END; while (b - a > 1) { const m = (a + b) >> 1; if (table[m] > p) b = m; else a = m; } return Math.max(0, (a + (p - table[a]) / (table[b] - table[a])) * STEP); }
  const scrolled = () => clamp(window.scrollY, 0, total);

  /* ------------------------------------------------ sizes ------------------------------------------------ */
  let res = 1, slow = 0;
  function layout(at = cam) {
    W = root.clientWidth; H = probe.offsetHeight || innerHeight; tallH = Math.max(back.clientHeight, H);
    mode = H < 480 && W > H ? 'side' : W < 900 || W / H < 1.12 ? 'sheet' : 'signs';
    for (const m of ['sheet', 'signs', 'side']) root.classList.toggle(m, m === mode);
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(6.4e6 / (W * tallH)))), k = H / tallH;
    const was = V; V = R.view(W, tallH, dpr, mode === 'side' ? { tall: false, side: true, U: clamp(H * 0.17, 46, 80), ax: W * 0.21, groundAt: 0.8 * k } : { groundAt: (mode === 'signs' ? 0.785 : 0.7) * k });
    V.set(at, t); V.lift = lift; R.arrange(V.tall);
    if (!was || was.U !== V.U || was.dpr !== V.dpr) R.newBank(mode === 'signs' ? 190 : 110);
    front.hidden = mode !== 'signs'; res = 0; sizeCanvas(dpr); rider.size();
    for (const s of stops) { s.x = mode === 'signs' ? s.wide : s.tall; measure(s); }
    for (const c of snacks) c.off = mode === 'signs' && stops.some((s) => c.X > s.x + 0.2 && c.X < s.left + (s.w * s.k / V.U + 0.4) / 0.84);      // nothing floats in front of the words
    buildPath(); road.style.height = Math.ceil(total + tallH) + 'px'; R.computer.size(); idle = 0;
  }
  function sizeCanvas(r) { if (r === res) return; res = r; for (const c of mode === 'signs' ? [back, front] : [back]) { c.width = Math.round(W * r); c.height = Math.round(tallH * r); } V.res = r; }

  function measure(s) {
    const st = s.el.style; st.width = st.maxHeight = st.transform = s.sign.style.transform = ''; s.el.classList.remove('open', 'near', 'more');
    if (mode === 'signs') {                                                  // find a width that keeps the whole sign between the sky and the road
      const left = V.ax + 1.72 * V.U, maxW = W - left - 26, ground = V.yh + V.g * 0.84, k = clamp(H / 880, 0.82, 1.5), room = ground - 18 - 46 * k; let best = null;
      for (const w of [540, 600, 660, 720, 790]) {
        if (best && w * best.k0 > maxW) break; st.width = w + 'px'; const h = s.sign.offsetHeight, k0 = Math.min(k, maxW / w), fit = Math.min(k0, room / h);
        if (!best || fit > best.fit + 0.02) best = { w, h, fit, k0 }; if (fit >= k0 - 0.001) break;
      }
      st.width = best.w + 'px'; s.w = best.w; s.h = best.h; s.k = best.fit; s.post = 46 * k + clamp((room - s.h * s.k) * 0.34, 0, 90 * k); s.left = s.x + 1.72 / 0.84; s.over = 0;
      s.el.style.setProperty('--post', s.post / s.k + 14 + 'px');
    } else {
      s.h = s.sign.offsetHeight; let max = mode === 'side' ? H - 16 : Math.round(H * 0.52); if (mode === 'sheet' && s.h - max < H * 0.065) max = Math.max(max, s.h);       // nearly fits? then let it fit
      s.over = Math.max(0, s.h - max); s.ph = Math.min(s.h, max); st.maxHeight = max + 'px';
    }
  }

  /* ------------------------------------------------ the rider ------------------------------------------------ */
  const rider = {
    s: { wheel: 0, crank: 0.4, stop: 1, lean: 0.2, fast: 0, breath: 0, look: 0, chew: 0, lamp: 0 }, cv: document.createElement('canvas'), g: null, shade: document.createElement('canvas'), face: 1, turn: 1, drive: 0, still: 9, hop: 0, hopV: 0, back: 0, last: 0,
    size() { const s = 2.1 * V.U * V.dpr; this.cv.width = this.cv.height = Math.ceil(s); this.g = this.cv.getContext('2d'); this.shade.width = this.shade.height = Math.ceil(s / 3); },
    step(dt) {
      const s = this.s, v = Math.abs(vel), going = v > 0.06; this.still = going ? 0 : this.still + dt;
      /* which way are we going? takes a moment to make up its mind */
      if (vel * this.face < -0.5) this.back += dt; else this.back = 0; if (this.back > 0.1) { this.face = -this.face; this.back = 0; }
      this.turn = R.calm ? this.face : clamp(this.turn + this.face * dt * 7, -1, 1);
      s.wheel += v * dt / R.rider.WR;
      const speeding = v - this.last > -2.2 * dt; this.last = v; this.drive += ((speeding && going ? 1 : 0) - this.drive) * Math.min(1, dt * 9);   // legs stop when the bike is only rolling
      const spin = Math.min(2.3 * TAU, v * 1.55) * this.drive; s.crank += spin * dt;
      if (this.drive < 0.12 && s.stop < 0.5) { const level = Math.round(s.crank / Math.PI) * Math.PI; s.crank += (level - s.crank) * Math.min(1, dt * 5); }         // coasting with level pedals
      s.stop = clamp(s.stop + (this.still > 0.5 ? dt / 0.34 : -dt / 0.16)); if (R.calm) s.stop = this.still > 0.05 ? 1 : 0;
      s.lean += (clamp(v / 15) * 0.85 + 0.15 - s.lean) * Math.min(1, dt * 4); s.fast += (smooth(5, 17, v) - s.fast) * Math.min(1, dt * 8); s.breath = R.calm ? 0 : Math.sin(t * 1.8);
      s.look += ((current && s.stop > 0.5 ? 0.16 : 0) - s.look) * Math.min(1, dt * 3); s.lamp = V.P.night > 0.55 ? 1 : 0;
      this.eating = Math.max(0, this.eating - dt); s.chew = this.eating > 0 ? Math.abs(Math.sin(t * 13)) : 0;
      if (this.hop > 0 || this.hopV > 0) { this.hopV -= 11 * dt; this.hop = Math.max(0, this.hop + this.hopV * dt); if (!this.hop) this.hopV = 0; }
      R.sound.ticks(this.drive < 0.4 && going ? Math.floor(s.wheel * 5) - Math.floor((s.wheel - v * dt / R.rider.WR) * 5) : 0);
    },
    eating: 0,
    paint() {
      const g = this.g, k = V.U * V.dpr, C = R.painter(V.P, 1); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
      const f = Math.abs(this.turn) < 0.12 ? 0.12 * (Math.sign(this.turn) || 1) : this.turn; g.setTransform(k * f, 0, 0, -k, 0.98 * k - 0.53 * k * f, 2.0 * k); R.rider.draw(g, this.s, C);
      R.riderImage = { cv: this.cv, w: 2.1 * V.U, h: 2.1 * V.U, foot: 2.0 * V.U, r: this.cv.width / (2.1 * V.U), x: V.ax - 0.98 * V.U };
    },
    draw(ctx) {
      const U = V.U, slope = Math.atan2(R.height(cam + 0.53) - R.height(cam - 0.53), 1.06), y = (V.y(cam - 0.53, 1) + V.y(cam + 0.53, 1)) / 2, P = V.P, up = this.hop * U;
      /* a shadow on the road, leaning away from the light */
      const h = this.shade.getContext('2d'), q = this.shade.width; h.globalCompositeOperation = 'copy'; h.drawImage(this.cv, 0, 0, q, q); h.globalCompositeOperation = 'source-in'; h.fillStyle = css(mix(P.shade, [0.05, 0.05, 0.16], 0.72)); h.fillRect(0, 0, q, q);
      ctx.save(); ctx.translate(V.ax, y + up * 0.12); ctx.transform(1, -slope, P.dir * 0.32, 0.088, 0, 0); ctx.globalAlpha = lerp(0.4, 0.26, P.night) * (1 - this.hop); ctx.scale(1, -1); ctx.drawImage(this.shade, -0.98 * U, -2 * U, 2.1 * U, 2.1 * U); ctx.restore();
      ctx.save(); ctx.translate(V.ax, y - up); ctx.rotate(-slope);
      if (P.night > 0.5) {                                                    // the lamp
        const f = this.turn, n = smooth(0.5, 0.75, P.night), x0 = 0.45 * U * f, y0 = -0.73 * U, c = [1, 0.93, 0.72];
        const cone = (far, up, near, a) => { const x1 = x0 + far * U * f, gr = ctx.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, css(c, a * n)); gr.addColorStop(0.45, css(c, a * 0.42 * n)); gr.addColorStop(1, css(c, 0)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0 - up * U); ctx.lineTo(x1, 0.03 * U); ctx.lineTo(x0 + near * U * f, 0.03 * U); ctx.fill(); };
        cone(4.4, 0.34, 1.35, 0.2); cone(3.6, 0.1, 1.9, 0.26);
        ctx.globalAlpha = 0.5 * n; ctx.drawImage(R.tintOnce('#FFE9B4'), x0 + (f > 0 ? 0.5 : -4.9) * U, -0.2 * U, 4.4 * U, 0.5 * U); ctx.globalAlpha = 1;
        ctx.fillStyle = css(c, 0.95 * n); ctx.beginPath(); ctx.arc(x0 + 0.02 * U * f, y0, 0.034 * U, 0, TAU); ctx.fill();
      }
      ctx.drawImage(this.cv, -0.98 * U, -2.0 * U, 2.1 * U, 2.1 * U); ctx.restore();
    },
  };

  /* ------------------------------------------------ the fuel ------------------------------------------------ */
  const CANDY = ['#E8322E', '#F7C81E', '#4DB748', '#F58220', '#2F9BD8', '#E8322E'];
  R.art.snack = { box: [-0.2, -0.2, 0.2, 0.2], draw(g, C, r, L, v) { if (v === 9) R.bagel(g, C, 0, -0.02, 0.165); else R.gummy(g, C, 0, -0.02, 0.122, CANDY[v % 6], v % 4); } };
  const snacks = []; let eaten = { gummy: 0, bagel: 0 }, crumbs = [];
  (() => {
    const r = R.rng(61), at = [0, ...stops.map((s) => s.x)], rhyme = [R.AT.plains + 3.6, R.AT.plains + 23.8];          // let people read the red boards
    for (let i = 1; i < at.length; i++) for (let x = at[i - 1] + (i === 1 ? 4.2 : 4.6); x < at[i] - 3.4; x += r.r(6, 8.5)) {
      const n = r.i(2, 4), b = r.i(0, 2) ? n - 1 : -1; if (x > rhyme[0] && x < rhyme[1]) continue;
      for (let j = 0; j < n; j++) snacks.push({ k: 0, name: 'snack', X: x + j * 0.62, f: 1.0001, s: 1, v: j === b ? 9 : r.i(0, 5), flip: false, z: 1.62 + 0.07 * Math.sin(j * 1.4), bob: R.calm ? 0 : 0.03, rot: null, sway: 0.05, a: 1, gone: 0 });
    }
  })();
  let mouth = 0.27;
  function eat(before, now) {
    if (Math.abs(now - before) > 4) return;                                                      // jumped, didn't ride
    const a = Math.min(before, now), b = Math.max(before, now);
    for (const s of snacks) if (!s.gone && !s.off && s.X > a && s.X <= b) {
      s.gone = 1; rider.eating = 0.9; eaten[s.v === 9 ? 'bagel' : 'gummy']++; R.sound.bite(); tally();
      const col = s.v === 9 ? '#C98645' : CANDY[s.v % 6]; for (let i = 0; i < 7; i++) crumbs.push({ X: s.X, z: s.z, vx: vel * 0.35 + (Math.random() - 0.5) * 2.4, vz: 0.6 + Math.random() * 1.9, r: 0.012 + Math.random() * 0.018, col, t: 0 });
    }
  }
  function tally() {
    const g = eaten.gummy, b = eaten.bagel, say = (n, w) => `${n} ${w}${n === 1 ? '' : g > 1 && w === 'gummy' ? '' : 's'}`;
    $('#tally').textContent = g + b ? `Eaten on the way: ${g} ${g === 1 ? 'gummy' : 'gummies'} and ${say(b, 'Nutella bagel')}.` : 'Eaten on the way: nothing, somehow. There were bagels.';
  }
  function drawSnacks(ctx, dt) {
    for (const s of snacks) if (!s.gone && !s.off && Math.abs(s.X - cam) < V.half + 1) R.drawSprite(ctx, V, s, 1);
    if (!crumbs.length) return; const C = R.painter(V.P, 1); crumbs = crumbs.filter((c) => (c.t += dt) < 0.7);
    for (const c of crumbs) { c.X += c.vx * dt; c.vz -= 9 * dt; c.z += c.vz * dt; if (c.z < 0.02) continue; ctx.globalAlpha = 1 - c.t / 0.7; ctx.fillStyle = C(c.col, 1, 0.3); ctx.beginPath(); ctx.arc(V.x(c.X, 1), V.y(c.X, 1, c.z), c.r * V.U, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  }

  /* a cockatoo sits down on the helmet once you have really arrived; where the last sign stands on the right, it comes in from the left */
  const bird = { u: 0, gone: 0 };
  function drawBird(ctx, dt) {
    const here = cam > END - 1.4 && rider.still > 0.9 && rider.face > 0; bird.u = R.calm ? +here : clamp(bird.u + (here ? dt / 1.5 : -dt / 0.7)); if (!bird.u) return;
    const U = V.U, u = smooth(0, 1, bird.u), y0 = (V.y(cam - 0.53, 1) + V.y(cam + 0.53, 1)) / 2, hx = V.ax + (R.perch ? R.perch[0] : 0.2) * U, hy = y0 - (R.perch ? R.perch[1] : 1.86) * U + 0.045 * U;
    const from = mode === 'signs' ? -1 : 1, x = hx + from * (here ? 4.4 : 3.4) * U * (1 - u), y = hy - Math.sin((1 - u) * 1.5) * 1.5 * U, C = R.painter(V.P, 1), flap = u > 0.985 ? 0 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(-0.4 * U * from, -0.4 * U); if (flap) R.cockatooFly(ctx, C, t * 15); else R.cockatoo(ctx, C, -1, Math.sin(t * 0.8) > 0.55 ? 1 : 0.35, Math.sin(t * 0.5) * 0.2); ctx.restore();
  }

  /* the bell: tap Jasper */
  let ding = 9;
  function ring() { if (rider.hop === 0 && !R.calm) rider.hopV = 2.6; ding = 0; idle = 0; R.sound.bell(); }
  function drawDing(ctx, dt) {
    if ((ding += dt) > 0.55) return; const U = V.U, y = (V.y(cam - 0.53, 1) + V.y(cam + 0.53, 1)) / 2 - rider.hop * U - 1.03 * U, x = V.ax + 0.42 * U * rider.turn, u = ding / 0.55;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - u; ctx.beginPath();
    for (let i = 0; i < 5; i++) { const a = -0.25 - i * 0.55, r0 = (0.14 + 0.2 * u) * U, r1 = r0 + 0.11 * U * (1 - u * 0.5), q = rider.turn < 0 ? Math.PI - a : a; ctx.moveTo(x + Math.cos(q) * r0, y + Math.sin(q) * r0); ctx.lineTo(x + Math.cos(q) * r1, y + Math.sin(q) * r1); } ctx.stroke(); ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------ signs ------------------------------------------------ */
  function showSigns(p) {
    if (mode === 'signs') {
      let cur = null;
      for (const s of stops) {
        const x = V.x(s.left, 0.84), w = s.w * s.k, on = x < W + 60 && x + w > -60; if (on !== !!s.on) { s.on = on; s.el.classList.toggle('near', on); if (on && s.id === 'thesis') R.toys.wake(); }
        if (Math.abs(cam - s.x) < 2.2) cur = s; if (!on) continue;
        const y = V.y(s.left + w / 2 / (V.U * 0.84), 0.84) - s.post - s.h; s.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.k.toFixed(4)})`;
      }
      current = cur; return;
    }
    let cur = null; const edge = 0.05 * H;
    for (const s of stops) if (p > s.p0 + edge && (p < s.p1 - edge || s.x + 0.75 > END)) cur = s;
    if (cur && cur !== current && (Math.abs(vel) > 8 || (auto && auto.rush))) cur = null;       // flying past? leave the view alone
    if (cur !== current) { if (current) current.el.classList.remove('open'); current = cur; if (cur) { cur.el.classList.add('open'); if (cur.id === 'thesis') R.toys.wake(); } }
    if (cur) { const off = clamp(p - cur.top, 0, cur.over); cur.sign.style.transform = cur.over ? `translate3d(0,${-off.toFixed(1)}px,0)` : ''; cur.el.classList.toggle('more', cur.over - off > 4); }
  }
  function wantedLift() { if (mode !== 'sheet' || !current) return 0; const top = innerHeight - 12 - current.ph; return Math.max(0, V.H * V.groundAt - (top - Math.min(30, H * 0.035))); }

  /* ------------------------------------------------ being taken somewhere ------------------------------------------------ */
  let auto = null, blinking = false;
  const cancel = () => { if (auto && !blinking) auto = null; };
  function rideTo(x1, dur, o = {}) { const x0 = toX(scrolled()); if (R.calm) { window.scrollTo(0, o.p === undefined ? toP(x1) : o.p); if (o.done) o.done(); return; } auto = { x0, x1, dur, t: 0, ...o }; }
  function autoStep(dt) {
    if (!auto) return; if (auto.y !== undefined && Math.abs(window.scrollY - auto.y) > 40) { auto = null; return; }      // somebody is dragging the scrollbar: let go
    auto.t += dt; const u = Math.min(1, auto.t / auto.dur), k = auto.rush ? 0.08 : 0.32;        // speed up, cruise, slow down
    const e = u < k ? u * u / (2 * k * (1 - k)) : u > 1 - k ? 1 - (1 - u) * (1 - u) / (2 * k * (1 - k)) : (u - k / 2) / (1 - k);
    const a = auto; a.y = u >= 1 && a.p !== undefined ? a.p : toP(lerp(a.x0, a.x1, e)); window.scrollTo(0, a.y); if (u >= 1) { auto = null; if (a.done) a.done(); }
  }
  /* a long jump is a dissolve: the picture of where you were stays up while the new place is painted underneath, then fades */
  function blink(then) {
    if (R.calm) { then(); return; }
    blinking = true; const g = blinkEl.getContext('2d'); blinkEl.width = back.width; blinkEl.height = back.height; g.drawImage(back, 0, 0); if (mode === 'signs') g.drawImage(front, 0, 0);
    blinkEl.style.transition = 'opacity .16s linear'; blinkEl.style.opacity = 1;
    setTimeout(() => {
      then(); const t0 = performance.now(); while (R.prepare(V, cam, 20) && performance.now() - t0 < 260);
      requestAnimationFrame(() => requestAnimationFrame(() => { blinkEl.style.transition = 'opacity .45s ease-in-out'; blinkEl.style.opacity = 0; blinking = false; }));       // two frames: the new picture has to be there first
    }, 190);
  }
  blinkEl.addEventListener('transitionend', () => { if (blinkEl.style.opacity === '0') blinkEl.width = 1; });      // give the memory back
  function put(x) { cam = x; vel = 0; mouth = x + 0.27; window.scrollTo(0, toP(x)); idle = 0; }
  function go(id, focus) {
    const s = byId(id), p = s ? s.top : 0, x = toX(p), d = x - cam, done = () => { if (s && focus) focusSign(s); };
    auto = null; if (Math.abs(d) < 0.3) { window.scrollTo(0, p); done(); return; }
    if (Math.abs(d) < 23) { rideTo(x, clamp(Math.abs(d) / 7.5, 0.9, 3.2), { p, done }); return; }
    const from = clamp(x - Math.sign(d) * 7, 0, END); blink(() => { put(from); rideTo(x, 1.7, { p, done }); });
  }
  function focusSign(s) { const h = $('h3', s.sign); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  const ahead = () => stops.find((q) => q.top > scrolled() + 8), rideHome = () => { auto = null; rideTo(0, 21, { p: 0, rush: 1 }); };
  let homeward = false; const nextEl = $('#nextbtn');
  function nextLabel() { const end = !ahead(); if (end !== homeward) { homeward = end; nextEl.textContent = end ? 'Ride home' : 'Next stop'; } }        // past the last sign there is only one way to go
  function nextStop() { const s = ahead(); if (s) go(s.id, true); else { setHash('start'); rideHome(); } }

  /* ------------------------------------------------ one frame ------------------------------------------------ */
  const map = $('#map'), keys = { right: 0, left: 0 };
  let raf = 0, last = 0, idle = 0, odd = 0, prepared = 1e9, moving = 0, late = 0, timed = 0;

  /* a spring with just enough damping: turns the jerks of a mouse wheel into a bicycle, and stays close to a finger */
  function follow(goal, dt) {
    const w = 2 / (mode === 'signs' ? 0.18 : 0.12), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = cam - goal, k = (vel + w * d) * dt;
    vel = (vel - w * k) * e; cam = goal + (d + k) * e; if (Math.abs(cam - goal) < 0.002 && Math.abs(vel) < 0.02) { cam = goal; vel = 0; }
  }
  let fails = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    try { pedal(now); fails = 0; } catch (e) { if (!fails++) console.error(e); if (fails > 20) stopRide(''); }        // if the drawing keeps failing, the words are still there
  }
  function pedal(now) {
    const real = (now - last) / 1000, dt = Math.min(0.05, real); last = now; if (dt <= 0 || map.open) return;
    if (keys.right !== keys.left) { cancel(); window.scrollBy(0, (keys.right - keys.left) * 1300 * dt); }
    autoStep(dt);
    const goal = toX(scrolled()), was = mouth, camWas = cam;
    if (!blinking) {
      if (R.calm) { cam = goal; vel = 0; }
      else if (Math.abs(goal - cam) > 45) { const from = clamp(goal - Math.sign(goal - cam) * 6, 0, END); blink(() => { cam = from; vel = 0; mouth = cam + 0.27; idle = 0; }); }   // somebody dragged the scrollbar
      else follow(goal, dt);
    }
    const quietNow = Math.abs(vel) < 0.02 && Math.abs(lift - wantedLift()) < 0.5 && !auto && ding > 0.6 && !rider.hop && Math.abs(cam - camWas) < 1e-4;
    idle = quietNow ? idle + real : 0; if (R.calm && idle > 0.6) return;
    odd++; if (idle > 1.2 && odd % 2) return;                        // standing still: half the frames will do
    if (!R.calm) t += idle > 1.2 ? Math.min(0.09, real * 2) : dt;

    /* keep up on slow machines: fewer pixels while moving, all of them again at rest */
    if (Math.abs(vel) > 1.5) { moving += real; if (real < 0.25) { timed++; if (real > 0.027) late++; } if (timed > 45) { if (late > 27 && slow < 2) slow++; timed = late = 0; } sizeCanvas(V.dpr * [1, 0.74, 0.55][slow]); }
    else if (quietNow && idle > 0.25) sizeCanvas(V.dpr);

    mouth = cam + 0.27 * (rider.face || 1); eat(was, mouth);
    const L = wantedLift(); if (R.calm) lift = L; else { const w = 2 / 0.24, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = lift - L, k = (liftV + w * d) * dt; liftV = (liftV - w * k) * e; lift = L + (d + k) * e; }
    V.lift = lift; V.set(cam, t); rider.step(dt); rider.paint();
    const v = Math.abs(vel); R.bank.frame(v > 3 ? 2.5 : 5, v > 3 ? 0.09 : 0.04);
    R.render(cb, mode === 'signs' ? cf : cb, V, { rider(ctx) { drawSnacks(ctx, dt); rider.draw(ctx); drawBird(ctx, dt); drawDing(ctx, dt); } });
    showSigns(scrolled()); words(); nextLabel(); tone(); R.computer.show(cam, eaten.gummy + eaten.bagel);
    if (Math.abs(cam - prepared) > 1.5 || prepared > 1e8) { const dir = Math.sign(vel) || rider.face; if (!R.prepare(V, clamp(cam + dir * 6 + clamp(vel * 0.5, -9, 9), 0, END), v > 3 ? 3 : 7)) prepared = cam; }
  }
  /* the browser's own colours follow the sky: the bar on a phone, and what shows when the page is pulled past either end */
  const bar = $('meta[name="theme-color"]'), barWas = bar.content; let toned = 1e9;
  function tone() { if (Math.abs(cam - toned) < 1.5) return; toned = cam; const c = R.css(V.P.sky[0]); bar.content = c; root.style.backgroundColor = cam > END - 20 ? '#3F6E5E' : c; }

  /* the words painted on the bricks of the quay slide off with the quay; the bell sits on the rider */
  function words() {
    const x = -cam * V.U * 1.17, on = x > -W; if (on) { const y = V.yh + V.g * 1.17 + (V.c + (0.545 - R.height(cam)) / 2) * V.U * 1.17; startEl.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; }
    startEl.classList.toggle('gone', !on);
    bell.style.transform = `translate3d(${(V.ax - 0.9 * V.U).toFixed(1)}px,${(V.yg - 1.95 * V.U).toFixed(1)}px,0)`;
  }

  /* ------------------------------------------------ two ways to see the site ------------------------------------------------ */
  function startRide(id) { try { mount(id); } catch (e) { console.error(e); stopRide(''); } }
  function mount(id) {
    if (!riding) {
      riding = true; root.className = 'ride'; computer.hidden = bell.hidden = false; R.calm = calmQuery.matches; const s = byId(id);
      tally(); layout(0); bell.style.width = 1.8 * V.U + 'px'; bell.style.height = 1.95 * V.U + 'px';
      const x = s ? toX(s.top) : 0; cam = x; mouth = x + 0.27; window.scrollTo(0, s ? s.top : 0); if (s) rider.still = 9; prepared = 1e9; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    } else go(id);
  }
  function stopRide(id) {
    riding = false; cancelAnimationFrame(raf); auto = null; blinking = false; blinkEl.style.opacity = 0; if (current) current = null; if (map.open) map.close();
    root.className = 'page'; root.style.backgroundColor = ''; bar.content = barWas; toned = 1e9; computer.hidden = bell.hidden = true; startEl.classList.remove('gone'); startEl.style.transform = ''; road.style.height = '';
    for (const s of stops) { s.el.classList.remove('open', 'near', 'more'); s.on = false; s.el.removeAttribute('style'); s.sign.style.transform = ''; }
    R.toys.wake(); const to = id && document.getElementById(id); if (to && id !== 'everything') to.scrollIntoView(); else { window.scrollTo(0, 0); if (id) $('.contents-title').focus({ preventScroll: true }); }
  }

  /* wrong turn */
  function deadEnd() {
    if ($('#deadend')) return; const d = document.createElement('div'); d.id = 'deadend'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-labelledby', 'dead'); d.innerHTML = '<b id="dead">No through road</b><p>Whatever you were looking for isn’t down here.</p><button type="button">Turn around</button>';
    const off = () => { d.remove(); location.hash = 'start'; }; $('button', d).addEventListener('click', off); d.addEventListener('keydown', (e) => { if (e.key === 'Escape') off(); }); document.body.append(d); $('button', d).focus();
  }

  /* where a #name leads */
  let lastHash = null;
  function follows(id, first) {
    lastHash = id; const known = !id || id === 'start' || byId(id); const page = !riding && root.classList.contains('page');
    if (id === 'everything' || id === 'contents') { stopRide(id); return; }
    if (id && !known) { if (!riding) startRide(); deadEnd(); return; }
    if (first && calmQuery.matches && id !== 'start') { stopRide(id); return; }                   // reduced motion starts on the still pages
    if (page && !first && id !== 'start') { const e = document.getElementById(id); if (e) e.scrollIntoView(); return; }
    startRide(id);
  }
  function setHash(id) { const y = window.scrollY; lastHash = id; try { if (location.hash.slice(1) !== id) location.hash = id; } catch (e) { /* sandboxed */ } if (riding) window.scrollTo(0, y); }
  const hashId = () => { const h = location.hash.slice(1); try { return decodeURIComponent(h).trim().toLowerCase(); } catch (e) { return h; } };
  addEventListener('hashchange', () => { const id = hashId(); if (id !== lastHash) follows(id); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (!riding && id !== 'start' && id !== 'everything') return;     // the plain page has ordinary anchors
    e.preventDefault(); if (map.open) map.close(); setHash(id);
    if (a.id === 'home') { rideHome(); return; }
    if (id === 'everything') stopRide(id); else if (!riding) startRide(id === 'start' ? '' : id); else go(id === 'start' ? '' : id, true);
  });

  /* ------------------------------------------------ hands ------------------------------------------------ */
  const typing = (e) => e.target.closest && e.target.closest('dialog, button, input');
  addEventListener('keydown', (e) => {
    if (!riding || map.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { keys.right = 1; e.preventDefault(); } else if (e.key === 'ArrowLeft') { keys.left = 1; e.preventDefault(); }
    else if (/^(Arrow|Page|Home|End| )/.test(e.key) && !(e.key === ' ' && typing(e))) cancel();
  });
  addEventListener('keyup', (e) => { if (e.key === 'ArrowRight') keys.right = 0; if (e.key === 'ArrowLeft') keys.left = 0; }); addEventListener('blur', () => { keys.right = keys.left = 0; });
  addEventListener('wheel', cancel, { passive: true }); addEventListener('touchstart', (e) => { if (!e.target.closest('#computer')) cancel(); }, { passive: true });
  nextEl.addEventListener('click', nextStop); $('#mapbtn').addEventListener('click', () => { cancel(); R.map.open(cam); }); bell.addEventListener('click', ring);
  const sound = $('#sound'); sound.addEventListener('click', () => { const on = R.sound.toggle(); sound.setAttribute('aria-pressed', on); sound.textContent = on ? 'Sound is on' : 'Sound is off'; });
  /* a browser that scrolls a long sign by itself (find in page, a screen reader) scrolls the road instead */
  for (const s of stops) s.el.addEventListener('scroll', () => { const d = s.el.scrollTop; if (!d) return; s.el.scrollTop = 0; if (riding && s.over) { cancel(); window.scrollBy(0, d); } });
  /* tabbing to a link further down a long sign scrolls the sign to it */
  for (const s of stops) s.el.addEventListener('focusin', (e) => {
    if (!riding || !s.over || !e.target.matches(':focus-visible')) return; s.el.scrollTop = 0; const box = s.el.getBoundingClientRect(), r = e.target.getBoundingClientRect();       // first undo what the browser scrolled by itself, then measure
    if (r.bottom > box.bottom - 14 || r.top < box.top + 14) { const off = clamp(scrolled() - s.top, 0, s.over) + (r.top + r.height / 2) - (box.top + box.height / 2); cancel(); window.scrollTo(0, s.top + clamp(off, 0, s.over)); }
  });

  let queued = 0; const relayout = () => { if (!riding || queued) return; queued = requestAnimationFrame(() => { queued = 0; const x = cam, had = document.activeElement; root.classList.add('measuring'); layout(x); window.scrollTo(0, toP(x)); if (auto) auto.y = undefined; current = null; for (const s of stops) s.on = false;
    showSigns(toP(x)); road.getBoundingClientRect(); root.classList.remove('measuring'); if (had && had !== document.activeElement && had.isConnected) had.focus({ preventScroll: true });       // the open sign stays open, and so does your place in it
    bell.style.width = 1.8 * V.U + 'px'; bell.style.height = 1.95 * V.U + 'px'; }); };
  let size = ''; addEventListener('resize', () => { const k = root.clientWidth + 'x' + probe.offsetHeight + 'x' + (window.devicePixelRatio || 1); if (k !== size) { size = k; relayout(); } }); document.addEventListener('resized', relayout);
  calmQuery.addEventListener && calmQuery.addEventListener('change', () => { R.calm = calmQuery.matches; });

  /* ------------------------------------------------ go ------------------------------------------------ */
  /* paper gets the plain page; afterwards the bike is where you left it */
  let parked = null;
  addEventListener('beforeprint', () => { if (riding) { parked = window.scrollY; stopRide(''); } });
  addEventListener('afterprint', () => { if (parked !== null) { const y = parked; parked = null; startRide(''); window.scrollTo(0, y); } });
  try { history.scrollRestoration = 'manual'; } catch (e) { /* fine */ }
  const kmBase = byId('signpost'); if (kmBase) for (const b of $$('[data-mi]')) { const m = Math.round((R.miles(+b.dataset.mi) - R.miles(kmBase.x)) / 10) * 10; b.textContent = m.toLocaleString('en-US'); }
  R.toys.start(); R.map.build(stops, (id) => { setHash(id); go(id, true); });
  /* a handle for the console: R.ride.go("paper"), R.ride.cam */
  Object.assign(R, { ride: { get cam() { return cam; }, get V() { return V; }, get mode() { return mode; }, get path() { return { total, table }; }, toP, toX, go, layout, rider, eaten, frame } });

  const sheet = $('#fonts'), styled = new Promise((ok) => { if (!sheet || sheet.media !== 'print') ok(); else for (const e of ['load', 'error']) sheet.addEventListener(e, () => setTimeout(ok, 0)); });
  const fonts = styled.then(() => (document.fonts && document.fonts.load ? Promise.all(['400 60px "Krona One"', '900 60px Overpass', '700 60px Overpass', '800 60px "National Park"'].map((f) => document.fonts.load(f))) : 0)).catch(() => {});
  let begun = false; const begin = () => { if (begun) return; begun = true; size = root.clientWidth + 'x' + probe.offsetHeight + 'x' + (window.devicePixelRatio || 1); follows(hashId(), true); };
  fonts.then(() => { R.fontsReady = 1; if (begun && riding) { R.bank.clear(); relayout(); } else begin(); }); setTimeout(begin, 1800);
})(window.R);
