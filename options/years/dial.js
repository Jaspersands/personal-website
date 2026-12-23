/* dial.js: the big wheel at the bottom of the screen.
   It knows about weight, friction, detents and engraved numerals. It knows nothing about web design.

   Positions are measured in stops: 0 is the first year, 1 the second, and 1.5 is the ridge between them. */
'use strict';

/* ---------------------------------------------------------------- engraved numerals
   One stroke with round ends per digit, the way a pantograph cuts instrument panels.
   Drawn on a 60 x 100 cell; [width, path]. */
const ENGRAVED = {
  0: [58, 'M29 0C12 0 0 19 0 50s12 50 29 50 29-19 29-50S46 0 29 0Z'],
  1: [26, 'M0 21 21 1v98'],
  2: [56, 'M1 27C2 11 13 0 28 0c16 0 27 11 27 26 0 13-8 23-18 34L0 100h57'],
  3: [56, 'M3 15C8 5 17 0 28 0c15 0 25 9 25 23s-10 23-26 23c18 0 29 10 29 27S44 100 27 100C14 100 5 94 0 83'],
  4: [60, 'M45 100V0L0 70h60'],
  5: [56, 'M51 0H10L5 45c6-6 14-9 23-9 17 0 28 12 28 31 0 20-12 33-29 33C14 100 5 94 0 84'],
  6: [57, 'M44 1C20 16 0 43 0 69c0 19 12 31 28 31s29-12 29-30S45 40 29 40C14 40 2 51 0 67'],
  7: [55, 'M0 0h55L21 100'],
  8: [56, 'M28 46C14 46 5 37 5 23S14 0 28 0s23 9 23 23-9 23-23 23C11 46 0 57 0 73s11 27 28 27 28-11 28-27S45 46 28 46Z'],
  9: [57, 'M13 99c24-15 44-42 44-68C57 12 45 0 29 0S0 12 0 30s12 30 28 30c15 0 27-11 29-27']
};
const ENGRAVED_GAP = 21;
const engravedWidth = text => [...text].reduce((w, c) => w + ENGRAVED[c][0] + ENGRAVED_GAP, -ENGRAVED_GAP);

/* The same digits as inline SVG, for the giant numerals between two pages. */
function engravedSVG(text, stroke = 11) {
  let x = 0, d = '';
  for (const c of text) { d += `<path transform="translate(${x})" d="${ENGRAVED[c][1]}"/>`; x += ENGRAVED[c][0] + ENGRAVED_GAP; }
  const p = stroke / 2 + 1;
  return `<svg viewBox="${-p} ${-p} ${engravedWidth(text) + 2 * p} ${100 + 2 * p}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/* ---------------------------------------------------------------- click and clunk (off until asked for) */
const DialSound = {
  on: false, ctx: null, noise: null,
  wake() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      const n = this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * .08, this.ctx.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },
  burst(freq, q, gain, length) {
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + length);
    s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + length);
  },
  thump(freq, gain, length) {
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .5, t + length);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + length);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + length);
  },
  tick() { if (this.on && this.ctx) { this.burst(2600, 2.2, .5, .022); this.thump(190, .16, .03); } },
  clunk() { if (this.on && this.ctx) { this.burst(900, 1.1, .5, .05); this.thump(96, .5, .11); } }
};

/* ---------------------------------------------------------------- the wheel */
class Dial {
  constructor(el, canvas, years, hooks) {
    this.el = el; this.canvas = canvas; this.g = canvas.getContext('2d');
    this.years = years; this.last = years.length - 1; this.hooks = hooks;
    this.pos = 0; this.vel = 0; this.mode = 'rest'; this.target = 0; this.near = 0; this.pushes = 0;
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    this.paths = {}; for (const k in ENGRAVED) this.paths[k] = new Path2D(ENGRAVED[k][1]);
    this.frame = this.frame.bind(this);
    this.listen();
    new ResizeObserver(() => this.measure()).observe(el);
    this.measure();
  }

  /* ---- size: one wheel, three radii */
  measure() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h;
    this.R = w < 560 ? 300 : w < 700 ? 380 : 470;          // radius of the wheel
    this.step = (w < 560 ? 21.5 : w < 700 ? 18.5 : 14.4) * Math.PI / 180;   // angle between two stops
    this.top = 13;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); this.dpr = dpr;
    this.draw();
  }

  /* ---- hands */
  listen() {
    const el = this.el; let id = null, startX = 0, startPos = 0, moved = 0, trail = [];
    const spacing = () => this.step * (this.R - 50);
    el.addEventListener('pointerdown', e => {
      if (id !== null || (e.pointerType === 'mouse' && e.button)) return;
      id = e.pointerId; startX = e.clientX; startPos = this.raw(this.pos); moved = 0; trail = [[e.timeStamp, e.clientX]];
      try { el.setPointerCapture(id); } catch (err) {}
      this.mode = 'drag'; this.vel = 0; el.classList.add('held'); DialSound.on && DialSound.wake();
      this.hooks.grab && this.hooks.grab(); this.run();
    });
    el.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
      let x = startPos - dx / spacing();
      if (x < 0) x = -this.stretch(-x); else if (x > this.last) x = this.last + this.stretch(x - this.last);
      this.wanted = x;
      trail.push([e.timeStamp, e.clientX]); while (trail.length > 2 && e.timeStamp - trail[0][0] > 90) trail.shift();
    });
    const up = e => {
      if (e.pointerId !== id) return; id = null; this.wanted = undefined; el.classList.remove('held');
      if (e.type === 'pointerup' && moved < 6) {           // a tap: go to the year under the finger
        const r = el.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - this.w / 2, this.R + this.top - (e.clientY - r.top));
        const i = Math.round(this.pos + a / this.step);
        if (i !== Math.round(this.pos)) return this.seek(Math.max(0, Math.min(this.last, i)));
        this.mode = 'free'; return this.run();
      }
      const a = trail[0], b = trail[trail.length - 1], dt = Math.max(8, b[0] - a[0]) / 1000;
      const age = e.timeStamp - b[0];
      this.vel = age > 90 ? 0 : Math.max(-26, Math.min(26, -(b[1] - a[1]) / dt / spacing()));
      if (this.pos < -.02 || this.pos > this.last + .02) this.vel = 0;
      this.mode = 'free'; this.run();
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    let roll = 0, rollT = 0;
    el.addEventListener('wheel', e => {
      e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.timeStamp - rollT > 260) roll = 0; rollT = e.timeStamp;
      roll += d * (e.deltaMode ? 30 : 1);
      if (Math.abs(roll) >= 60) { this.hooks.grab && this.hooks.grab(); this.nudgeBy(Math.sign(roll)); roll = 0; }
    }, { passive: false });
    el.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 2, PageDown: -2 }[e.key];
      if (k) { e.preventDefault(); e.stopPropagation(); this.hooks.grab && this.hooks.grab(); this.nudgeBy(k); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); this.hooks.grab && this.hooks.grab(); this.seek(e.key === 'Home' ? 0 : this.last); }
    });
  }

  /* Past the ends the wheel is held by a spring. */
  stretch(x) { return .72 * (1 - 1 / (1 + x * .9)); }

  /* Detents: near a stop the wheel hardly moves, over the ridge it hurries. raw() is the inverse. */
  notch(x) { return x < 0 || x > this.last ? x : x - .74 * Math.sin(2 * Math.PI * x) / (2 * Math.PI); }
  raw(p) { if (p < 0 || p > this.last) return p; let x = p; for (let i = 0; i < 12; i++) x += (p - this.notch(x)) * .7; return x; }

  /* ---- being told where to go */
  seek(i) {
    this.target = i;
    if (this.still.matches) { this.pos = i; this.vel = 0; this.mode = 'rest'; this.settle(); return; }
    this.mode = 'seek'; this.run();
  }
  nudgeBy(k) {
    const from = this.mode === 'seek' ? this.target : Math.max(0, Math.min(this.last, Math.round(this.pos))), to = from + k;
    if (to < 0 || to > this.last) {                        // already against the stop
      if (from === (to < 0 ? 0 : this.last)) {
        this.pushes++; const over = this.pushes >= 3; if (over) this.pushes = 0;
        this.hooks.wall && this.hooks.wall(Math.sign(k), over);
        if (!this.still.matches && !over) { this.mode = 'free'; this.vel = Math.sign(k) * 5.5; this.run(); }
        return;
      }
      return this.seek(to < 0 ? 0 : this.last);
    }
    this.pushes = 0; this.seek(to);
  }
  set(i) { this.pos = this.target = this.near = i; this.vel = 0; this.mode = 'rest'; this.draw(); }

  /* ---- weight */
  run() { if (!this.raf) { this.t = 0; this.raf = requestAnimationFrame(this.frame); } }
  frame(now) {
    this.raf = 0; const dt = this.t ? Math.min(.034, (now - this.t) / 1000) : 1 / 60; this.t = now;
    if (this.mode === 'drag') {
      if (this.wanted !== undefined) { const p = this.notch(this.wanted); this.vel = (p - this.pos) / dt; this.pos = p; }
    } else {
      const n = 5, h = dt / n;
      for (let i = 0; i < n; i++) {
        let a;
        if (this.mode === 'seek') {
          const d = Math.max(-.95, Math.min(.95, this.target - this.pos));
          a = 640 * d - 41 * this.vel;
        } else {
          const slow = Math.exp(-(this.vel * this.vel) / 5);
          a = -58 * Math.sin(2 * Math.PI * this.pos) - (1.9 + 21 * slow) * this.vel;
          if (this.pos < 0) a = -900 * this.pos - 34 * this.vel;
          if (this.pos > this.last) a = -900 * (this.pos - this.last) - 34 * this.vel;
        }
        this.vel += a * h; this.pos += this.vel * h;
      }
      const goal = this.mode === 'seek' ? this.target : Math.max(0, Math.min(this.last, Math.round(this.pos)));
      if (Math.abs(this.vel) < .05 && Math.abs(this.pos - goal) < .003) { this.pos = goal; this.vel = 0; this.mode = 'rest'; }
    }
    const near = Math.max(0, Math.min(this.last, Math.round(this.pos)));
    if (near !== this.near) { this.near = near; this.pushes = 0; DialSound.tick(); try { navigator.vibrate && this.mode !== 'seek' && navigator.vibrate(7); } catch (e) {} this.hooks.tick && this.hooks.tick(near); }
    this.draw(); this.hooks.move && this.hooks.move(this.pos, this.vel, this.mode);
    if (this.mode === 'rest') this.settle(); else this.raf = requestAnimationFrame(this.frame);
  }
  settle() { const i = Math.round(this.pos); if (i !== this.near) { this.near = i; this.hooks.tick && this.hooks.tick(i); } this.draw(); this.hooks.rest && this.hooks.rest(i); }

  /* Leans toward the next year and falls back, once, so people see that it turns. */
  lean() {
    if (this.mode !== 'rest' || this.still.matches || this.leaning) return;
    const p0 = this.pos, t0 = performance.now(); this.leaning = true;
    const f = t => {
      const u = (t - t0) / 1000;
      if (u > 1.5 || this.mode !== 'rest') { this.leaning = false; if (this.mode === 'rest') { this.pos = p0; this.draw(); } return; }
      this.pos = p0 + (p0 >= this.last ? -1 : 1) * .3 * Math.exp(-3.1 * u) * Math.sin(7.2 * u) * (u < .1 ? u * 10 : 1); this.draw(); requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---- ink */
  draw() {
    const { g, w, h, R, step, top, pos, years, last } = this; if (!w) return;
    const cx = w / 2, cy = top + R, turn = pos * step, reach = Math.min(1.4, Math.asin(Math.min(1, (w / 2 + 20) / R)) + .05);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, w, h);

    // shadow the wheel throws on the panel
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(cx, cy + 3.5, R + 2.5, 0, 7); g.fill();

    // knurled rim: the ridges travel, the light does not
    const rim = 11, light = g.createLinearGradient(cx - R * .75, 0, cx + R * .75, 0);
    light.addColorStop(0, '#4d5153'); light.addColorStop(.32, '#a9aead'); light.addColorStop(.46, '#eceeed'); light.addColorStop(.6, '#b4b9b8'); light.addColorStop(1, '#46494b');
    g.fillStyle = light; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    const pitch = 4.6 / R, phase = ((turn % pitch) + pitch) % pitch;
    g.lineWidth = 1.9; g.strokeStyle = 'rgba(23,24,26,.78)'; g.beginPath();
    for (let a = -reach - phase; a < reach; a += pitch) { const s = Math.sin(a), c = Math.cos(a); g.moveTo(cx + s * (R + 1), cy - c * (R + 1)); g.lineTo(cx + s * (R - rim), cy - c * (R - rim)); }
    g.stroke();

    // satin face
    const face = g.createLinearGradient(cx - R * .8, 0, cx + R * .8, 0);
    face.addColorStop(0, '#c9cecd'); face.addColorStop(.3, '#e6e9e8'); face.addColorStop(.5, '#f6f8f7'); face.addColorStop(.7, '#e6e9e8'); face.addColorStop(1, '#c9cecd');
    g.fillStyle = '#17181a'; g.beginPath(); g.arc(cx, cy, R - rim, 0, 7); g.fill();
    g.fillStyle = face; g.beginPath(); g.arc(cx, cy, R - rim - 1.6, 0, 7); g.fill();

    // the scale: a short tick per calendar year, a long one at every stop
    g.strokeStyle = '#17181a'; g.lineCap = 'butt';
    const r0 = R - rim - 5, mark = (a, len, wd) => { if (Math.abs(a) > reach) return; const s = Math.sin(a), c = Math.cos(a); g.lineWidth = wd; g.beginPath(); g.moveTo(cx + s * r0, cy - c * r0); g.lineTo(cx + s * (r0 - len), cy - c * (r0 - len)); g.stroke(); };
    for (let i = 0; i <= last; i++) {
      const a = i * step - turn; mark(a, 13, 2.8);
      if (i < last) { const n = years[i + 1] - years[i]; for (let k = 1; k < n; k++) mark(a + step * k / n, 7, 1.4); }
    }
    // stop pins at both ends of the scale
    for (const p of [-.5, last + .5]) { const a = p * step - turn; if (Math.abs(a) < reach) { g.fillStyle = '#e5341d'; g.beginPath(); g.arc(cx + Math.sin(a) * (r0 - 8), cy - Math.cos(a) * (r0 - 8), 4.5, 0, 7); g.fill(); } }

    // engraved years, larger under the index as if through a lens
    g.lineCap = g.lineJoin = 'round';
    const big = w < 560 ? 35 : 38, small = w < 560 ? 19 : 20;
    for (let i = 0; i <= last; i++) {
      const a = i * step - turn; if (Math.abs(a) > reach) continue;
      const u = Math.max(0, 1 - Math.abs(i - pos) / .62), z = u * u * (3 - 2 * u), H = small + (big - small) * z, r = r0 - 13 - 7 - H / 2, k = H / 100, text = String(years[i]);
      g.save(); g.translate(cx + Math.sin(a) * r, cy - Math.cos(a) * r); g.rotate(a); g.scale(k, k); g.translate(-engravedWidth(text) / 2, -50);
      g.lineWidth = 12.5 - 1.2 * z; g.strokeStyle = '#17181a';
      for (const c of text) { g.stroke(this.paths[c]); g.translate(ENGRAVED[c][0] + ENGRAVED_GAP, 0); }
      g.restore();
    }

    // the index: screwed to the panel, stands a little above the wheel
    const y1 = top + rim + 5 + 14;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(cx - 8, 0); g.lineTo(cx + 12, 0); g.lineTo(cx + 3.5, top + 9); g.lineTo(cx + 3.5, y1 + 1); g.lineTo(cx + .5, y1 + 1); g.fill();
    g.fillStyle = '#e5341d'; g.beginPath(); g.moveTo(cx - 10, 0); g.lineTo(cx + 10, 0); g.lineTo(cx + 1.6, top + 6); g.lineTo(cx + 1.6, y1); g.lineTo(cx - 1.6, y1); g.lineTo(cx - 1.6, top + 6); g.closePath(); g.fill();
  }
}
