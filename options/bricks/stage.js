/* stage.js: puts a model on the page and moves its bricks about.
   Knows about steps, dropping, taking apart and turning round. Knows nothing about pages. */
(function (root) {
  'use strict';
  const { Renderer, quat, dot } = root.Render;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- the click ---------- */
  const Sound = {
    on: false, ctx: null, last: 0,
    set(on) { this.on = on; if (on && !this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ctx = new A(); } if (on && this.ctx) this.ctx.resume(); },
    /* two bits of plastic meeting: a tick of noise and a short hollow knock. big bricks knock lower */
    click(size = 1, loud = 1) {
      if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime; if (t - this.last < 0.022) return; this.last = t;
      if (!this.noise) { const b = this.noise = c.createBuffer(1, c.sampleRate * 0.03, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 5); }
      const f = clamp(2300 / Math.sqrt(0.6 + size), 420, 2400) * (0.92 + Math.random() * 0.16);
      const n = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = f * 1.9; bp.Q.value = 1.4; g.gain.value = 0.5 * loud; n.connect(bp).connect(g).connect(c.destination); n.start(t);
      const o = c.createOscillator(), h = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.045); h.gain.setValueAtTime(0.16 * loud, t); h.gain.exponentialRampToValueAtTime(0.0005, t + 0.06); o.connect(h).connect(c.destination); o.start(t); o.stop(t + 0.07);
    },
    quack() {
      if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime;
      const o = c.createOscillator(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(310, t); o.frequency.linearRampToValueAtTime(265, t + 0.05); o.frequency.linearRampToValueAtTime(190, t + 0.2);
      f.type = 'bandpass'; f.frequency.setValueAtTime(1350, t); f.frequency.linearRampToValueAtTime(900, t + 0.2); f.Q.value = 3.2; f2.type = 'highpass'; f2.frequency.value = 420;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55, t + 0.018); g.gain.setValueAtTime(0.5, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.23); o.connect(f).connect(f2).connect(g).connect(c.destination); o.start(t); o.stop(t + 0.25);
    }
  };

  class Stage {
    constructor() {
      this.canvas = document.createElement('canvas'); this.canvas.className = 'stage'; this.canvas.setAttribute('aria-hidden', 'true');
      this.r = new Renderer(this.canvas);
      this.turn = 0; this.tilt = 0; this.vt = 0; this.vl = 0; this.held = null; this.tw = []; this.raf = 0; this.seen = true; this.w = this.h = 0; this.slow = 0;
      this.scale = Math.min(2, window.devicePixelRatio || 1); this.best = this.scale;
      this.tickers = new Set(); this.onturn = null; this.ondraw = null;
      this.frame = this.frame.bind(this);
      this.watch = new IntersectionObserver(e => { this.seen = e[0].isIntersecting; if (this.seen) this.ask(); });
      this.size = new ResizeObserver(() => this.resize());
      document.addEventListener('visibilitychange', () => { this.t = 0; if (!document.hidden) this.ask(); });
      this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      this.canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.r.targets = {}; this.r.setup(); if (this.again) this.again(); });
      this.pointer();
    }

    /* bricks: a flat list, each with .step added. room: the element the model has to fit in */
    open(host, room, model, step) {
      this.close(); this.host = host; this.room = room; this.model = model; host.prepend(this.canvas);
      const list = [], B = [], N = model.steps.length, gone = {}, moves = {};
      model.steps.forEach((s, k) => { for (const b of s.bricks) { list.push(b); B.push({ step: k + 1, from: (b[5] && b[5].from) || s.from || null }); } for (const t of s.remove || []) gone[t] = k + 1; for (const t in s.move || {}) (moves[t] = moves[t] || []).push([k + 1, s.move[t]]); });
      const set = this.set = this.r.load(list); this.N = N;
      this.B = B; B.forEach((b, i) => { const f = set.info[i]; b.i = i; b.tag = f.tag; b.gone = gone[f.tag] || 1e9; b.moves = moves[f.tag] || []; b.vol = Math.cbrt(Math.max(0.05, (f.hi[0] - f.lo[0]) * (f.hi[1] - f.lo[1]) * (f.hi[2] - f.lo[2]))); b.o = [0, 0, 0]; b.s = 0; b.q = [0, 0, 0, 1]; });
      this.base = { yaw: model.view.yaw, pitch: model.view.pitch }; this.turn = this.tilt = this.vt = this.vl = 0; this.tw = []; this.tickers.clear();
      set.floorY = Math.min(...set.info.map(i => i.lo[1])); this.top = Math.max(...set.info.map(i => i.hi[1]));
      this.watch.observe(host); this.size.observe(host); this.size.observe(room); this.rest(step, false); this.resize(true);
    }
    close() { if (!this.set) return; this.swap(null); cancelAnimationFrame(this.raf); this.raf = 0; this.watch.disconnect(); this.size.disconnect(); this.set.free(); this.set = null; this.B = []; this.tw = []; this.tickers.clear(); this.canvas.remove(); }

    /* for toys: repaint a brick, turn it about some other point, or put all that back */
    paint(b, colour, flash = 0) { this.set.put(b.i, 3, [colour ? root.Plastic.index[colour] : -1, flash, 0, 0]); }
    hinge(b, p) { const k = this.set.at(b.i, 2); for (let j = 0; j < 3; j++) this.set.state[k + j] = p[j]; }
    clean() { if (this.set) for (const b of this.B) { this.hinge(b, this.set.info[b.i].mid); this.paint(b); } }
    mid(b) { return this.set.info[b.i].mid.map((x, j) => x + b.o[j]); }
    /* show some other bricks for a while. swap(null) brings the model back */
    swap(list) {
      if (!list && !this.home) return; this.finish();
      if (this.home) { this.set.free(); Object.assign(this, this.home); this.home = null; } if (!list) return; this.home = { set: this.set, B: this.B };
      this.set = this.r.load(list); this.set.floorY = this.home.set.floorY; this.B = list.map((b, i) => ({ i, step: 0, gone: 1e9, moves: [], tag: this.set.info[i].tag, from: null, vol: 1, o: [0, 0, 0], s: 1, q: [0, 0, 0, 1] })); this.ask();
    }

    /* where brick b is when step n is finished */
    at(b, n) { const o = [0, 0, 0]; for (const [k, m] of b.moves) if (k <= n) for (let j = 0; j < 3; j++) o[j] += m[j]; return { on: b.step <= n && n < b.gone, o }; }
    write(b, fresh) { const s = this.set, i = b.i; s.put(i, 0, [b.o[0], b.o[1], b.o[2], b.s]); s.put(i, 1, b.q); const p = s.at(i, 2) + 3; if (fresh !== undefined) s.state[p] = fresh ? 1 : 0; }
    rest(n, mark = true) { this.tw = []; this.n = n; for (const b of this.B) { const r = this.at(b, n); b.o = r.o; b.s = r.on ? 1 : 0; b.q = [0, 0, 0, 1]; this.write(b, mark && r.on && b.step === n); } this.aim(n); this.ask(); }

    /* move the camera so everything standing at step n fits the room */
    aim(n, snap) {
      if (!this.set || !this.w) return; const h = this.host.getBoundingClientRect(), r = this.room.getBoundingClientRect(), rect = { x: r.left - h.left, y: r.top - h.top, w: Math.max(40, r.width), h: Math.max(40, r.height) };
      const box = k => this.model.box ? [this.model.box] : this.B.filter(b => this.at(b, k).on).map(b => { const f = this.set.info[b.i], o = this.at(b, k).o; return { lo: f.lo.map((x, j) => x + o[j]), hi: f.hi.map((x, j) => x + o[j]) }; });
      const v = this.base, all = this.r.fit(box(this.N), rect, v), here = n >= this.N || !n ? all : this.r.fit(box(n), rect, v, all.ppu * 1.3);
      this.goal = here; if (snap || !this.eye || still.matches) this.eye = { ...here, centre: here.centre.slice() };
    }
    resize(first) {
      if (!this.set) return; const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
      const same = w === this.w && h === this.h; this.w = w; this.h = h;
      if (!same || first) { this.canvas.width = Math.round(w * this.scale); this.canvas.height = Math.round(h * this.scale); this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px'; }
      this.aim(this.n, first || !same); if (first || !same) { cancelAnimationFrame(this.raf); this.raf = 0; this.frame(performance.now()); } else this.ask();
    }

    /* ---------- moving bricks ---------- */
    tween(b, o) { this.tw.push({ b, t0: performance.now() + (o.wait || 0), dur: 300, ...o }); this.ask(); }
    /* one brick: pop up out of reach, fall, press home a hair too far, settle */
    drop(b, n, wait, high) {
      const r = this.at(b, n), f = b.from || [0, high || 6.5, 0], side = !!b.from && Math.abs(f[1]) < Math.hypot(f[0], f[2]);
      b.o = r.o.map((x, j) => x + f[j]); b.s = 0; b.q = [0, 0, 0, 1]; this.write(b, true);
      const fall = side ? 420 : 250 + (high ? 90 : 0), hit = { done: false };
      this.tween(b, { wait, dur: 90 + fall + 130, go: (u, t) => {
        b.s = clamp(t / 90, 0, 1); let k = clamp((t - 90) / fall, 0, 1); const over = clamp((t - 90 - fall) / 130, 0, 1);
        k = side ? 1 - Math.pow(1 - k, 3) : k * k; const push = Math.sin(over * Math.PI) * (over > 0 && over < 1 ? 0.075 : 0);
        for (let j = 0; j < 3; j++) b.o[j] = r.o[j] + f[j] * (1 - k) - Math.sign(Math.round(f[j] * 10)) * push;
        if (k >= 1 && !hit.done) { hit.done = true; Sound.click(b.vol, high ? 0.5 : 1); }
      }, end: () => { b.o = r.o; b.s = 1; } });
      return wait + 90 + fall;
    }
    lift(b, wait = 0) { const o = b.o.slice(), f = b.from || [0, 5, 0]; this.tween(b, { wait, dur: 190, go: u => { const k = u * u; for (let j = 0; j < 3; j++) b.o[j] = o[j] + f[j] * 0.7 * k; b.s = 1 - k; }, end: () => { b.s = 0; } }); }

    /* go to step n. Returns how long it takes */
    go(n) {
      const was = this.n; if (still.matches || Math.abs(n - was) !== 1) { this.rest(n); this.aim(n, still.matches); return 0; }
      this.finish(); this.n = n; let long = 0;
      if (n > was) {
        const fresh = this.B.filter(b => b.step === n && b.gone > n).sort((p, q) => { const a = this.set.info[p.i], c = this.set.info[q.i]; return (a.lo[1] - c.lo[1]) * 4 + (a.mid[0] - c.mid[0]) * 0.5 - (a.mid[2] - c.mid[2]) * 0.3; });
        for (const b of this.B) if (b.step < n) { const r = this.at(b, n), p = this.at(b, was); this.write(b, false); if (p.on && !r.on) this.lift(b); else if (r.on && r.o.some((x, j) => x !== p.o[j])) { const a = p.o; this.tween(b, { dur: 520, wait: 120, go: u => { const k = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; for (let j = 0; j < 3; j++) b.o[j] = a[j] + (r.o[j] - a[j]) * k; }, end: () => { b.o = r.o; } }); long = 640; } }
        const gap = Math.min(85, 900 / fresh.length), after = this.model.steps[n - 1].remove ? 160 : long ? 420 : 0; fresh.forEach((b, k) => { long = Math.max(long, this.drop(b, n, after + k * gap)); });
      } else {
        for (const b of this.B) { const r = this.at(b, n); if (b.step > n) { if (b.s) this.lift(b); } else { if (r.on && !b.s) { b.o = r.o; b.s = 1; } else if (r.on) b.o = r.o; this.write(b, r.on && b.step === n); } }
        long = 200;
      }
      this.aim(n); this.ask(); return long;
    }
    /* everything that is still missing, from the sky. each(n) is called as steps fill up */
    rain(each) {
      const from = this.n; this.finish(); this.n = this.N; const left = this.B.filter(b => b.step > from && b.gone > this.N); let end = 0;
      for (const b of this.B) { if (b.step <= from) this.write(b, false); const r = this.at(b, this.N); if (b.step <= from) { if (!r.on) { if (b.s) this.lift(b); } else b.o = r.o; } }
      if (still.matches) { this.rest(this.N, false); if (each) each(this.N); return 0; }
      const gap = Math.min(48, 2600 / Math.max(1, left.length)), last = {};
      left.forEach((b, k) => { const t = this.drop(b, this.N, 60 + k * gap, 13); last[b.step] = Math.max(last[b.step] || 0, t); end = Math.max(end, t); });
      if (each) for (const n in last) setTimeout(() => { if (this.n === this.N) each(+n); }, last[n]);
      setTimeout(() => { if (this.set && this.n === this.N) { for (const b of this.B) this.write(b, false); this.ask(); } }, end + 200);
      this.aim(this.N); this.ask(); return end;
    }
    /* take it to bits */
    burst() {
      if (still.matches) return 0; this.finish(); const c = this.set.info.reduce((s, i) => s.map((x, j) => x + i.mid[j] / this.set.n), [0, 0, 0]);
      for (const b of this.B) if (b.s) {
        const m = this.set.info[b.i].mid, d = [m[0] - c[0], 0, m[2] - c[2]], l = Math.hypot(d[0], d[2]) || 1, o = b.o.slice(), v = [d[0] / l * (5 + Math.random() * 11), 15 + Math.random() * 13 + m[1], d[2] / l * (5 + Math.random() * 11)], ax = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5], w = 200 + Math.random() * 500;
        this.write(b, false); this.tween(b, { dur: 760, wait: Math.random() * 70, go: (u, t) => { const s = t / 1000; for (let j = 0; j < 3; j++) b.o[j] = o[j] + v[j] * s; b.o[1] -= 47 * s * s; b.q = quat(ax, w * s); b.s = clamp((1 - u) * 5, 0, 1); }, end: () => { b.s = 0; b.q = [0, 0, 0, 1]; } });
      }
      Sound.click(9, 1.300); setTimeout(() => Sound.click(4), 60); setTimeout(() => Sound.click(1.500, .6), 130);
      return 620;
    }
    finish() { for (const w of this.tw) { if (w.end) w.end(); this.write(w.b); } this.tw = []; }

    /* ---------- drawing ---------- */
    ask() { if (!this.raf && this.set && !document.hidden) this.raf = requestAnimationFrame(this.frame); }
    frame(t) {
      this.raf = 0; if (!this.set || !this.w || this.lost) return; const dt = this.t ? Math.min(50, t - this.t) : 16; let busy = false;
      if (!this.seen && !this.held) { this.t = 0; return; }
      if (this.tw.length) { this.tw = this.tw.filter(w => { const s = t - w.t0; if (s < 0) return true; const u = Math.min(1, s / w.dur); w.go(u, s); if (u >= 1 && w.end) w.end(); this.write(w.b); return u < 1; }); busy = busy || this.tw.length > 0; }
      for (const f of this.tickers) if (f(t, dt)) busy = true;
      if (this.eye && this.goal) { const e = this.eye, g = this.goal, k = 1 - Math.exp(-dt / 110); let far = 0; for (const p of ['ppu', 'ox', 'oy']) { const d = g[p] - e[p]; e[p] += d * k; far = Math.max(far, Math.abs(d) * (p === 'ppu' ? 12 : 1)); } for (let j = 0; j < 3; j++) { const d = g.centre[j] - e.centre[j]; e.centre[j] += d * k; far = Math.max(far, Math.abs(d) * e.ppu); } if (far > 0.15) busy = true; else this.eye = { ...g, centre: g.centre.slice() }; }
      if (!this.held && !still.matches && (this.turn || this.tilt)) {                                          // let go and it swings back
        const s = dt / 1000, home = Math.round(this.turn / 360) * 360; this.vt += (-(this.turn - home) * 95 - this.vt * 13.500) * s; this.turn += this.vt * s; this.vl += (-this.tilt * 95 - this.vl * 15) * s; this.tilt += this.vl * s;
        if (Math.abs(this.turn - home) < 0.05 && Math.abs(this.vt) < 0.6 && Math.abs(this.tilt) < 0.05) { this.turn = this.tilt = this.vt = this.vl = 0; } busy = true;
      }
      const e = this.eye, r = this.r; r.view = { yaw: this.base.yaw + this.turn, pitch: clamp(this.base.pitch + this.tilt, 6, 88), centre: e.centre, ppu: e.ppu, ox: e.ox, oy: e.oy };
      r.ink = clamp(e.ppu * 0.058, 0.75, 1.700); r.ring = clamp(e.ppu * 0.17, 2.200, 4.500);
      r.draw(this.set, this.w, this.h, this.scale); if (this.ondraw) { const f = this.ondraw; this.ondraw = null; f(); }
      if (busy && this.t && dt < 49) { this.slow = this.slow * 0.9 + dt * 0.1; if (this.slow > 27 && this.scale > 1) { this.scale = Math.max(1, this.scale - 0.5); this.slow = 12; this.w = 0; this.resize(); } }
      if (busy) { this.t = t; this.ask(); } else { this.t = 0; }
    }

    /* ---------- fingers ---------- */
    project(p) { const { R, U } = this.r.basis(), e = this.eye, q = p.map((x, j) => x - e.centre[j]); return [e.ox + dot(q, R) * e.ppu, e.oy - dot(q, U) * e.ppu]; }
    /* nearest brick under x,y (page px inside the host) that `want` says yes to */
    pick(x, y, want, grow = 0) {
      const { R, U, D } = this.r.basis(), e = this.eye, a = (x - e.ox) / e.ppu, b = (e.oy - y) / e.ppu, O = [0, 1, 2].map(j => e.centre[j] + R[j] * a + U[j] * b + D[j] * 200); let best = null, near = 1e9;
      for (const k of this.B) { if (k.s < 0.5 || (want && !want(k))) continue; const f = this.set.info[k.i]; let t0 = -1e9, t1 = 1e9;
        for (let j = 0; j < 3 && t0 <= t1; j++) { const lo = f.lo[j] + k.o[j] - grow, hi = f.hi[j] + k.o[j] + grow, d = -D[j]; if (Math.abs(d) < 1e-6) { if (O[j] < lo || O[j] > hi) t0 = 1e10; } else { let p = (lo - O[j]) / d, q = (hi - O[j]) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); } }
        if (t0 <= t1 && t0 < near) { near = t0; best = k; } }
      return best;
    }
    /* the same from the keyboard: turn a little, and swing back after a while */
    nudge(d) { this.held = { key: true }; this.turn += d; if (this.onturn) this.onturn(); clearTimeout(this.wait); this.wait = setTimeout(() => { if (this.held && this.held.key) { this.held = null; this.t = 0; this.ask(); } }, 1100); this.ask(); }
    pointer() {
      const c = this.canvas, xy = e => { const r = this.host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      c.addEventListener('pointerdown', e => { if (e.button) return; const [x, y] = xy(e), grab = this.toy && this.toy.down && this.toy.down(x, y, e); this.held = { id: e.pointerId, x, y, x0: x, y0: y, t: performance.now(), turn: this.turn, tilt: this.tilt, grab, far: 0 }; this.vt = this.vl = 0; try { c.setPointerCapture(e.pointerId); } catch (_) {} this.ask(); });
      c.addEventListener('pointermove', e => {
        const h = this.held; if (!h || h.id !== e.pointerId) { if (e.pointerType === 'mouse' && this.toy && this.toy.hover && this.set) this.toy.hover(...xy(e)); return; }
        const [x, y] = xy(e); h.far = Math.max(h.far, Math.hypot(x - h.x0, y - h.y0)); if (h.grab) { this.toy.move && this.toy.move(x, y, e); } else if (h.far > 5) { this.turn = h.turn - (x - h.x0) * 0.42; this.tilt = h.tilt + (e.pointerType === 'mouse' ? clamp((y - h.y0) * 0.25, -40, 50) : 0); if (this.onturn) this.onturn(); } h.x = x; h.y = y; this.ask(); });
      const up = e => { const h = this.held; if (!h || h.id !== e.pointerId) return; this.held = null; const [x, y] = xy(e), tap = h.far < 7 && e.type === 'pointerup'; this.flick = !h.grab && e.type === 'pointerup' && e.pointerType !== 'mouse' && performance.now() - h.t < 260 && Math.abs(x - h.x0) > 55 && Math.abs(x - h.x0) > 1.800 * Math.abs(y - h.y0) ? Math.sign(h.x0 - x) : 0; if (h.grab) { if (this.toy && this.toy.up) this.toy.up(x, y, tap); } else if (tap && this.toy && this.toy.tap) this.toy.tap(x, y); if (this.flick && this.onflick) this.onflick(this.flick); this.t = 0; this.ask(); };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    }
  }
  root.Stage = Stage; root.Sound = Sound; root.still = still; root.clamp = clamp;
})(typeof globalThis !== 'undefined' ? globalThis : this);
