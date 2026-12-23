/* world.js: what the machine hangs in. Everything here follows the thermometer.

   300 K    a hundred bits of air: 78 nitrogen, 21 oxygen, 1 argon
    90 K    oxygen turns liquid and falls, then argon, then nitrogen (77 K)
    63 K    nitrogen freezes, and the snow settles on whatever is lying around
     4.2 K  helium turns liquid: a waterline, with bubbles
     2.7 K  outer space
     2.17 K the helium goes superfluid. The bubbles stop, and anything you stir keeps turning
   100 mK   atoms spread out into waves
    10 mK   now and then a cosmic ray
     0 K    nothing at all */
import { kelvin, air } from './scale.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rand = (a, b) => a + Math.random() * (b - a);
const uAt = K => Math.log(300 / K) / Math.log(3e4);
const lerpTo = (dt, rate) => 1 - Math.exp(-dt * rate);

const GAS = { N: { boil: 77.4, r: 5 }, O: { boil: 90.2, r: 5.4 }, Ar: { boil: 87.3, r: 7.5 } };
const LAMBDA = 2.17;
const NAVY = '23 22 74';

export class World {
  /* o.view() says where we are: { s, vs, u, W, H, wide, edge, col }.
     o.surface: where the helium starts, in page pixels. o.lift: where the way back up begins. */
  constructor(o) {
    Object.assign(this, o);
    this.back = this.sheet('sky');
    this.front = this.sheet('fore');
    this.mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, down: false };
    this.last = 0;
    this.lastS = null;
    this.air = this.makeAir();
    this.bubbles = [];
    this.puffs = [];
    this.vents = Array.from({ length: 11 }, (_, i) => ({ x: (i + rand(.2, .8)) / 11, t: rand(0, 1) }));
    this.wave = { h: new Float32Array(180), v: new Float32Array(180) };
    this.tracers = Array.from({ length: 420 }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0 }));
    this.whirls = [];
    this.atoms = Array.from({ length: 7 }, (_, i) => ({ a: rand(.6, 1.4), b: rand(.5, 1.2), p: rand(0, TAU), q: rand(0, TAU), x: [.08, .3, .5, .66, .8, .93, .42][i], y: [.7, .2, .85, .35, .75, .2, .5][i] }));
    this.stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rand(1.6, 6.5), p: rand(0, TAU), z: rand(.3, 1) }));
    this.rays = [];
    this.nextRay = 3;
    this.tops = [];
    this.ropes = [];
    this.listen();
    this.tick = this.tick.bind(this);
    this.wake();
  }

  sheet(id) {
    const c = document.createElement('canvas');
    c.id = id;
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
    return c.getContext('2d');
  }

  listen() {
    const m = this.mouse;
    addEventListener('pointermove', e => {
      const dt = Math.max(4, e.timeStamp - m.t) / 1000;
      if (m.t && dt < .2) {
        m.vx = mix(m.vx, (e.clientX - m.x) / dt, .5);
        m.vy = mix(m.vy, (e.clientY - m.y) / dt, .5);
        this.stir(m.x, m.y, e.clientX, e.clientY);
      }
      m.x = e.clientX; m.y = e.clientY; m.t = e.timeStamp;
    }, { passive: true });
    addEventListener('pointerdown', e => {
      m.x = e.clientX; m.y = e.clientY; m.t = e.timeStamp;
      this.poke(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { m.x = m.y = -1e4; m.vx = m.vy = 0; });
    document.addEventListener('visibilitychange', () => this.wake());
  }

  wake() {
    if (this.running || document.hidden) return;
    this.running = true;
    this.last = 0;
    requestAnimationFrame(this.tick);
  }

  fit(W, H) {
    const dpr = Math.min(this.wideNow ? 1.5 : 2, devicePixelRatio || 1);
    if (this.W === W && this.H === H && this.dpr === dpr) return;
    Object.assign(this, { W, H, dpr });
    for (const g of [this.back, this.front]) { g.canvas.width = Math.round(W * dpr); g.canvas.height = Math.round(H * dpr); }
  }

  tick(now) {
    if (document.hidden) { this.running = false; return; }
    const dt = Math.min(.05, this.last ? (now - this.last) / 1000 : .016);
    this.last = now;
    this.draw(dt, now / 1000);
    if (this.calm.matches) { this.running = false; return; }      // one still picture; main.js asks for the next one when something changes
    requestAnimationFrame(this.tick);
  }

  draw(dt, t) {
    const v = this.now = this.view();
    this.wideNow = v.wide;
    this.fit(v.W, innerHeight);
    const T = v.u >= 1.146 ? 0 : kelvin(v.u), ds = this.lastS === null ? 0 : clamp(v.s - this.lastS, -400, 400);
    this.lastS = v.s; this.T = T; this.t = t; this.dt = dt; this.ds = ds;
    this.mouse.vx *= Math.exp(-dt * 6); this.mouse.vy *= Math.exp(-dt * 6);
    this.level = this.liquidTop(v);

    const g = this.back;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.W, this.H);
    this.drawStars(g);
    this.drawRings(g);
    this.drawTracers(g);
    this.hushText(g);
    this.drawAir(g, true);
    this.drawRays(g);
    this.drawLiquid(g);
    this.drawRopes(g);

    const f = this.front;
    f.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    f.clearRect(0, 0, this.W, this.H);
    if (!v.wide) this.overStage(f, v);
    this.drawSnow(f);
    this.drawPuffs(f);
    this.drawStrike(f);
  }

  /* On phones the machine's picture is opaque and covers the sky, so the air inside it is painted on top. */
  overStage(f, v) {
    f.save();
    f.beginPath();
    f.rect(0, 0, v.W, v.edge);
    f.clip();
    this.drawAir(f, false);
    this.drawBubbles(f);
    if (this.level < v.edge) this.drawSurface(f, this.level);
    f.restore();
    f.save();
    f.globalCompositeOperation = 'destination-out';
    const fade = f.createLinearGradient(0, v.edge - 90, 0, v.edge);
    fade.addColorStop(0, 'rgb(0 0 0 / 0)');
    fade.addColorStop(1, 'rgb(0 0 0 / 1)');
    f.fillStyle = fade;
    f.fillRect(0, v.edge - 90, v.W, 92);
    f.restore();
  }

  /* Waves and swirls stay faint where there are words in front of them. */
  hushText(g) {
    const { col, wide, W } = this.now, busy = ramp(this.now.u, uAt(2.6), uAt(1.9));
    if (!busy) return;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    if (wide) {
      const l = g.createLinearGradient(col.left - 90, 0, col.right + 90, 0), a = .78 * busy;
      l.addColorStop(0, 'rgb(0 0 0 / 0)'); l.addColorStop(.14, `rgb(0 0 0 / ${a})`); l.addColorStop(.84, `rgb(0 0 0 / ${a})`); l.addColorStop(1, 'rgb(0 0 0 / 0)');
      g.fillStyle = l;
    } else g.fillStyle = `rgb(0 0 0 / ${.6 * busy})`;
    g.fillRect(0, 0, W, this.H);
    g.restore();
  }

  /* ---------- air, rain and snow ---------- */
  makeAir() {
    return Array.from({ length: 100 }, (_, i) => {
      const kind = i < 78 ? 'N' : i < 99 ? 'O' : 'Ar', a = rand(0, TAU);
      return { kind, x: Math.random(), y: Math.random(), z: kind === 'Ar' ? 1.25 : rand(.55, 1.35), dx: Math.cos(a), dy: Math.sin(a), pace: rand(.7, 1.3), a: rand(0, TAU), spin: rand(-1.6, 1.6), px: 0, py: 0, wet: 0, ice: 0, off: rand(-1.4, 1.4), sway: rand(0, TAU), show: 1 };
    });
  }

  drawAir(g, move) {
    const { W, H, T, dt, mouse: m } = this, few = this.now.wide ? 100 : 46, gone = ramp(this.now.u, uAt(20), uAt(9));
    if (gone >= 1) return;
    const speed = 74 * Math.sqrt(T / 300);
    for (let i = 0; i < 100; i++) {
      const p = this.air[i];
      if (i !== 99 && i % 100 >= few && i < 100 - (100 - few) / 5) continue;
      const boil = GAS[p.kind].boil + p.off;
      if (move) {
        p.wet += ((T < boil ? 1 : 0) - p.wet) * lerpTo(dt, 5);
        p.ice += ((T < 63 + p.off ? 1 : 0) - p.ice) * lerpTo(dt, 4);
        let X = p.x * W, Y = p.y * H;
        const ex = X - m.x, ey = Y - m.y, r = Math.hypot(ex, ey), push = r < 130 ? (1 - r / 130) ** 2 : 0;
        if (push) { p.px += (ex / (r + 1) * 900 * push + m.vx * 2.4 * push) * dt; p.py += (ey / (r + 1) * 900 * push + m.vy * 2.4 * push) * dt; }
        p.px *= Math.exp(-2.2 * dt); p.py *= Math.exp(-2.2 * dt);
        const gas = 1 - p.wet, rain = p.wet * (1 - p.ice);
        const vx = p.dx * speed * p.pace * p.z * gas + p.ice * 16 * Math.sin(this.t * .7 + p.sway) + p.px;
        const vy = p.dy * speed * p.pace * p.z * gas + rain * 560 * p.z + p.ice * (34 + 40 * p.z) + p.py;
        X += vx * dt; Y += vy * dt - this.ds * .3 * p.z;
        p.a += p.spin * dt * Math.sqrt(T / 300) + p.ice * dt * .3;
        if (p.ice > .5 && this.catch(p, X, Y)) { Y = -12; X = rand(0, W); }
        if (X < -20) X += W + 40; if (X > W + 20) X -= W + 40;
        if (Y > H + 20) { Y -= H + 40; if (p.wet > .5) X = rand(0, W); }
        if (Y < -20) Y += H + 40;
        p.x = X / W; p.y = Y / H;
      }
      this.drawBit(g, p, p.x * W, p.y * H, (1 - gone) * (.62 + .38 * ((p.z - .55) / .8)));
    }
  }

  drawBit(g, p, X, Y, alpha) {
    const r = GAS[p.kind].r * p.z, wet = p.wet * (1 - p.ice);
    g.save();
    g.translate(X, Y);
    g.globalAlpha = alpha;
    if (p.wet < .97) {
      const k = 1 - p.wet;
      g.save();
      g.rotate(p.a);
      g.scale(k, k);
      if (p.kind === 'Ar') { g.fillStyle = '#E8AE36'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = 1.5; g.strokeStyle = `rgb(${NAVY} / .8)`; g.stroke(); }
      else {
        g.fillStyle = p.kind === 'N' ? '#fff' : '#7F9BE8';
        g.beginPath(); g.arc(-r * .72, 0, r, 0, TAU); g.arc(r * .72, 0, r, 0, TAU); g.fill();
        g.strokeStyle = `rgb(${NAVY} / .3)`; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, -r * .69); g.lineTo(0, r * .69); g.stroke();
      }
      g.restore();
    }
    if (wet > .03) {                                      // a drop: oxygen really is pale blue
      g.fillStyle = p.kind === 'O' ? '#6F95EE' : '#fff';
      g.globalAlpha = alpha * wet;
      g.beginPath(); g.moveTo(0, -r * 4.4); g.quadraticCurveTo(r * .95, -r * .4, r * .72, r * .4); g.arc(0, r * .4, r * .72, 0, Math.PI); g.quadraticCurveTo(-r * .95, -r * .4, 0, -r * 4.4); g.fill();
    }
    if (p.ice > .03) {
      g.globalAlpha = alpha * p.ice;
      g.rotate(p.a);
      g.strokeStyle = '#fff'; g.lineWidth = 1.5 * p.z; g.lineCap = 'round';
      const R = r * 1.6;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const c = Math.cos(k * TAU / 6), s = Math.sin(k * TAU / 6);
        g.moveTo(0, 0); g.lineTo(c * R, s * R);
        const bx = c * R * .58, by = s * R * .58;
        for (const q of [-.9, .9]) { g.moveTo(bx, by); g.lineTo(bx + Math.cos(k * TAU / 6 + q) * R * .36, by + Math.sin(k * TAU / 6 + q) * R * .36); }
      }
      g.stroke();
    }
    g.restore();
  }

  /* ---------- snow lying on things ---------- */
  /* els: whatever snow may lie on */
  settle(els) { this.tops = els.map(e => ({ e, h: null, grain: null, on: false, w: 0 })); const look = new IntersectionObserver(l => l.forEach(x => { this.tops.find(o => o.e === x.target).on = x.isIntersecting; }), { rootMargin: '40px' }); this.tops.forEach(o => look.observe(o.e)); }

  catch(p, X, Y) {
    for (const o of this.tops) {
      if (!o.on || !o.h) continue;
      if (X < o.x || X > o.x + o.w) continue;
      const i = Math.floor((X - o.x) / 5), top = o.y - (o.h[i] || 0);
      if (Y > top - 3 && Y < top + 16) { for (let k = -3; k <= 3; k++) if (o.h[i + k] !== undefined) o.h[i + k] = Math.min(26, o.h[i + k] + 2.4 * Math.exp(-k * k / 4) * p.z); return true; }
    }
    return false;
  }

  drawSnow(g) {
    const { T, dt, mouse: m, H } = this, cold = T < 62.5 && T > 6, thaw = T > 68 || T < 4.6;
    for (const o of this.tops) {
      if (!o.on) continue;
      const r = o.e.getBoundingClientRect(), n = Math.ceil(r.width / 5) + 1;
      o.x = r.left; o.y = r.top + 1; o.w = r.width;
      if (!o.h || o.h.length !== n) {
        o.h = new Float32Array(n);
        const a = rand(0, 9), b = rand(0, 9);
        o.grain = Float32Array.from({ length: n }, (_, i) => 13 + 4.2 * Math.sin(i * .11 + a) + 2.2 * Math.sin(i * .31 + b) + rand(-.5, .5));
      }
      const h = o.h, near = m.y > o.y - 60 && m.y < o.y + 24 && m.x > o.x - 30 && m.x < o.x + o.w + 30, fast = Math.hypot(m.vx, m.vy);
      let any = false;
      for (let i = 0; i < n; i++) {
        if (cold) h[i] += Math.max(0, o.grain[i] - h[i]) * lerpTo(dt, o.brushed ? .1 : 1.1);
        else if (thaw) h[i] *= Math.exp(-dt * (T < 5 ? 9 : 2.4));
        if (near && fast > 60) {
          const d = Math.abs(o.x + i * 5 - m.x);
          if (d < 26 && h[i] > 1.2) {
            o.brushed = true;
            if (Math.random() < .5) this.puffs.push({ x: o.x + i * 5, y: o.y - h[i] * .6, vx: m.vx * rand(.15, .5) + rand(-40, 40), vy: Math.min(0, m.vy * .3) - rand(20, 150), r: rand(1.4, 4.6), life: 1 });
            h[i] *= .35;
          }
        }
        if (h[i] > .4) any = true;
      }
      if (!any) { if (thaw) o.brushed = false; continue; }
      for (let i = 1; i < n - 1; i++) { const d = (h[i - 1] + h[i + 1]) / 2 - h[i]; h[i] += d * .06; }
      if (r.bottom < -30 || r.top > H + 30) continue;
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(o.x + 3, o.y + 2.5);
      for (let i = 0; i < n; i++) { const x = Math.min(o.w, i * 5), end = Math.min(x, o.w - x), round = Math.sqrt(clamp(end / 16)); g.lineTo(o.x + clamp(x, 2, o.w - 2), o.y - h[i] * round + (1 - round) * 3); }
      g.lineTo(o.x + o.w - 3, o.y + 2.5);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgb(120 140 205 / .55)'; g.lineWidth = 1.5;          // a little shade where it lies
      g.beginPath(); g.moveTo(o.x + 5, o.y + 3); g.lineTo(o.x + o.w - 5, o.y + 3); g.stroke();
    }
  }

  drawPuffs(g) {
    const { dt } = this;
    this.puffs = this.puffs.slice(-260).filter(p => p.life > 0);
    g.fillStyle = '#fff';
    for (const p of this.puffs) {
      p.vy += 420 * dt; p.vx *= Math.exp(-1.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * .9;
      g.globalAlpha = clamp(p.life * 2);
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  /* ---------- liquid helium ---------- */
  liquidTop({ s, u, H }) {
    if (s < this.lift()) return this.surface() - s;
    return mix(-80, H + 80, clamp((uAt(3.2) - u) / (uAt(3.2) - uAt(5))));     // on the way back up, you come out of it
  }

  /* Height of the surface at x, as an offset in pixels. */
  ripple(x) {
    const n = this.wave.h.length, i = clamp(x / this.W * (n - 1), 0, n - 1.001), k = Math.floor(i);
    return mix(this.wave.h[k], this.wave.h[k + 1], i - k) + 3.2 * Math.sin(x * .011 + this.t * 1.3) + 1.8 * Math.sin(x * .023 - this.t * 1.9);
  }

  splash(x, size) {
    const { h, v } = this.wave, n = h.length, c = x / this.W * (n - 1);
    for (let i = 0; i < n; i++) v[i] += size * Math.exp(-((i - c) ** 2) / 14);
  }

  drawLiquid(g) {
    const { W, H, T, dt, level: y } = this;
    if (y > H + 60) { this.bubbles.length = 0; return; }
    const { h, v } = this.wave, n = h.length;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < n; i++) v[i] += ((h[Math.max(0, i - 1)] + h[Math.min(n - 1, i + 1)] - 2 * h[i]) * 900 - v[i] * 1.5 - h[i] * 14) * dt / 2;
      for (let i = 0; i < n; i++) h[i] = clamp(h[i] + v[i] * dt / 2, -46, 46);
    }
    if (y > -60 && Math.abs(this.ds) > 3) this.splash(rand(0, W), clamp(this.ds * 2.2, -120, 120) * rand(-.4, 1));
    g.save();
    g.globalCompositeOperation = 'destination-over';
    const a = air(Math.max(this.now.u, .4)), tint = [mix(a[0], 20, .2), mix(a[1], 120, .2), mix(a[2], 170, .16)].map(Math.round), deepen = 1 - ramp(this.now.u, uAt(2.1), uAt(1.25));
    g.fillStyle = `rgb(${tint.join(' ')} / ${.72 * deepen})`;
    this.waterPath(g, y);
    g.fill();
    g.restore();
    if (y > -60) this.drawSurface(g, y);
    this.moveBubbles(T);
    this.drawBubbles(g);
  }

  waterPath(g, y) {
    g.beginPath();
    g.moveTo(-4, this.H + 4);
    if (y < -60) g.lineTo(-4, -4), g.lineTo(this.W + 4, -4);
    else for (let x = -4; x <= this.W + 8; x += 8) g.lineTo(x, y + this.ripple(clamp(x, 0, this.W)));
    g.lineTo(this.W + 4, this.H + 4);
    g.closePath();
  }

  drawSurface(g, y) {
    g.save();
    g.lineJoin = 'round';
    for (const [off, w, a] of [[0, 3, .95], [9, 1.5, .5]]) {
      g.strokeStyle = `rgb(255 255 255 / ${a})`; g.lineWidth = w;
      g.beginPath();
      for (let x = -4; x <= this.W + 8; x += 8) g.lineTo(x, y + off + this.ripple(clamp(x + off * 5, 0, this.W)) * (1 - off * .03));
      g.stroke();
    }
    g.restore();
  }

  moveBubbles(T) {
    const { W, H, dt, level: y } = this, boil = T > LAMBDA && T < 5.2 ? mix(.3, 1, clamp((T - LAMBDA) / 1.9)) : 0;
    if (boil) for (const o of this.vents) { o.t -= dt * boil * 2.6; if (o.t < 0 && this.bubbles.length < 130) { o.t = rand(.12, 1.3); this.bubbles.push({ x: o.x * W + rand(-8, 8), y: H + 12, r: rand(1.6, 5.5), p: rand(0, TAU), grow: rand(1.5, 4) }); } }
    for (const b of this.bubbles) {
      if (!boil) b.r -= dt * 16;                                     // superfluid: they just stop
      b.r += b.grow * dt * (boil ? 1 : 0); b.y -= (46 + b.r * 15) * dt + this.ds; b.x += Math.sin(this.t * 4 + b.p) * 16 * dt;
      const d = Math.hypot(b.x - this.mouse.x, b.y - this.mouse.y); if (d < 70) b.x += (b.x - this.mouse.x) / (d + 1) * 130 * dt;
      if (b.y < y + this.ripple(clamp(b.x, 0, W))) { if (b.y > -40) this.splash(b.x, -9 - b.r * 2.2); b.r = 0; }
    }
    this.bubbles = this.bubbles.filter(b => b.r > .4 && b.y > -40 && b.y < H + 400);
  }

  drawBubbles(g) {
    g.save();
    g.strokeStyle = 'rgb(255 255 255 / .92)'; g.fillStyle = 'rgb(255 255 255 / .28)'; g.lineWidth = 1.4;
    for (const b of this.bubbles) {
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); g.stroke();
      if (b.r > 4) { g.beginPath(); g.arc(b.x, b.y, b.r * .62, 3.6, 4.6); g.stroke(); }
    }
    g.restore();
  }

  /* ---------- outer space, briefly ---------- */
  drawStars(g) {
    const { u, W, H } = this.now, a = ramp(u, uAt(3.1), uAt(2.72)) * (1 - ramp(u, uAt(1.9), uAt(1.45)));
    if (!a) return;
    g.save();
    g.fillStyle = '#fff';
    for (const q of this.stars) {
      q.y -= this.ds * .12 * q.z / H; q.y -= Math.floor(q.y);
      const x = q.x * W, y = q.y * H, r = q.r * (.8 + .2 * Math.sin(this.t * 2 + q.p));
      g.globalAlpha = a;
      g.beginPath();
      for (let k = 0; k < 8; k++) { const R = k % 2 ? r * .3 : r * 1.7, w = k * TAU / 8; g.lineTo(x + Math.sin(w) * R, y - Math.cos(w) * R); }
      g.fill();
    }
    g.restore();
  }

  /* ---------- superfluid: whirlpools that all have the same strength and never slow down ---------- */
  stir(x0, y0, x1, y1) {
    if (!(this.T < LAMBDA && this.T > 1e-3) || this.calm.matches) return;
    const d = Math.hypot(x1 - x0, y1 - y0), far = this.lastWhirl ? Math.hypot(x1 - this.lastWhirl[0], y1 - this.lastWhirl[1]) : 1e4;
    if (Math.hypot(this.mouse.vx, this.mouse.vy) < 260 || far < 120 || !d) return;
    const nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
    this.whirl(x1 + nx * 34, y1 + ny * 34, 1); this.whirl(x1 - nx * 34, y1 - ny * 34, -1);
    this.lastWhirl = [x1, y1];
  }
  poke(x, y) {
    if (this.level > 0 && Math.abs(y - this.level) < 60) this.splash(x, 260);
    if (this.T < LAMBDA && this.T > 1e-3 && !this.calm.matches) { this.whirl(x - 30, y, 1); this.whirl(x + 30, y, -1); }
  }
  whirl(x, y, spin) { this.whirls.push({ x, y, spin, w: 0 }); if (this.whirls.length > 22) this.whirls.shift(); }

  flow(x, y, skip) {
    let vx = 0, vy = 0;
    for (const w of this.whirls) { if (w === skip) continue; const dx = x - w.x, dy = y - w.y, k = w.spin * w.w * 9000 / (dx * dx + dy * dy + 260); vx -= dy * k; vy += dx * k; }
    const v = Math.hypot(vx, vy), cap = 380; if (v > cap) { vx *= cap / v; vy *= cap / v; }
    return [vx, vy];
  }

  drawTracers(g) {
    const { u, W, H, wide } = this.now, { dt } = this, a = ramp(u, uAt(2.17), uAt(1.7)) * (1 - .55 * ramp(u, uAt(.5), uAt(.1))) * (1 - ramp(u, 1.02, 1.1));
    if (!a) { if (u < uAt(3)) this.whirls.length = 0; return; }
    if (!this.whirls.length) for (const [x, y, q] of [[.12, .3, 1], [.36, .74, -1], [.6, .22, -1], [.74, .8, 1], [.92, .42, -1], [.5, .5, 1]]) this.whirl(x * W, y * H, q);
    const still = this.calm.matches;
    for (const w of this.whirls) w.f = this.flow(w.x, w.y, w);
    for (const w of this.whirls) {
      w.w += (1 - w.w) * lerpTo(dt, 2.5);
      if (!still) { w.x += w.f[0] * dt; w.y += w.f[1] * dt; }
      w.y -= this.ds * .55;
      if (w.x < -80) w.x += W + 160; if (w.x > W + 80) w.x -= W + 160; if (w.y < -80) w.y += H + 160; if (w.y > H + 80) w.y -= H + 160;
    }
    g.save();
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    const n = wide ? 420 : 170;
    for (const [lo, hi, width, alpha] of [[0, .5, 1.5, .8], [.5, 1, 2.3, .95]]) {
      g.lineWidth = width; g.globalAlpha = a * alpha;
      g.beginPath();
      for (let i = Math.floor(lo * n); i < hi * n; i++) {
        const q = this.tracers[i], X = q.x * W, Y = q.y * H, [vx, vy] = this.flow(X, Y);
        q.vx += (vx - q.vx) * lerpTo(dt, 9); q.vy += (vy - q.vy) * lerpTo(dt, 9);
        const len = .2;
        g.moveTo(X, Y); g.lineTo(X - q.vx * len - .4, Y - q.vy * len);
        if (still) continue;
        q.x += q.vx * dt / W; q.y += (q.vy * dt - this.ds * .55) / H;
        if (q.x < -.02 || q.x > 1.02 || q.y < -.02 || q.y > 1.02) { q.x -= Math.floor(q.x); q.y -= Math.floor(q.y); }
        else if (Math.random() < dt * .12) { q.x = Math.random(); q.y = Math.random(); q.vx = q.vy = 0; }
      }
      g.stroke();
    }
    g.globalAlpha = a * .9; g.lineWidth = 1.6;
    for (const w of this.whirls) { g.beginPath(); g.arc(w.x, w.y, 5 * w.w, 0, TAU); g.stroke(); }
    g.restore();
  }

  /* ---------- atoms that have spread out into waves ---------- */
  drawRings(g) {
    const { u, W, H } = this.now, a = ramp(u, uAt(.42), uAt(.14)) * (1 - ramp(u, uAt(.045), uAt(.016)));
    if (!a) return;
    const gap = 15 * Math.sqrt(.1 / Math.max(this.T, .012));                 // the wavelength grows as one over the root of the temperature
    g.save();
    g.strokeStyle = `rgb(${NAVY})`; g.lineWidth = 1.3;
    for (const q of this.atoms) {
      const x = q.x * W + 40 * Math.sin(this.t * .13 * q.a + q.p), y = q.y * H + 34 * Math.cos(this.t * .11 * q.b + q.q), phase = (this.t * .35 * q.a) % 1;
      for (let k = 0; k < 15; k++) { const R = (k + phase) * gap, f = a * .34 * Math.exp(-(((k + phase) / 7.5) ** 2)); if (f < .01) continue; g.globalAlpha = f; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); }
    }
    g.restore();
  }

  /* ---------- cosmic rays ---------- */
  drawRays(g) {
    const { u, W, H } = this.now, dark = ramp(u, .9, .97) * (1 - ramp(u, 1.02, 1.08));
    if (!dark || this.calm.matches) { this.rays.length = 0; return; }
    this.nextRay -= this.dt;
    if (this.nextRay < 0) { this.nextRay = rand(3.5, 9); const x = rand(-.1, 1.1) * W, lean = rand(-.5, .5); this.rays.push({ x0: x, y0: -20, x1: x + lean * H, y1: H + 20, t: 0 }); }
    this.rays = this.rays.filter(r => (r.t += this.dt) < 1.4);
    for (const r of this.rays) this.streak(g, r, dark * .9);
  }
  streak(g, r, a) {
    const head = clamp(r.t / .12), fade = Math.exp(-Math.max(0, r.t - .12) * 3.6);
    g.save();
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (const [w, k] of [[7, .14], [2, 1]]) { g.lineWidth = w; g.globalAlpha = a * fade * k; g.beginPath(); g.moveTo(r.x0, r.y0); g.lineTo(mix(r.x0, r.x1, head), mix(r.y0, r.y1, head)); g.stroke(); }
    g.restore();
  }
  /* One through the chip, on request. */
  strike(x, y, done) { const lean = rand(-.35, .35), H = this.H; this.hit = { x0: x - lean * y, y0: -20, x1: x + lean * (H - y), y1: H + 20, t: 0, x, y }; if (this.calm.matches) { this.hit = null; done(); } else setTimeout(done, 90); this.wake(); }
  drawStrike(g) {
    const r = this.hit; if (!r) return; r.t += this.dt; this.streak(g, r, 1);
    g.save(); g.strokeStyle = '#FFC64A'; g.lineWidth = 3; g.globalAlpha = Math.exp(-r.t * 4); g.beginPath(); g.arc(r.x, r.y, 12 + r.t * 260, 0, TAU); g.stroke(); g.restore();
    if (r.t > 1.5) this.hit = null;
  }

  /* ---------- cables from the instruments to the machine ---------- */
  wire(list) { this.ropes = list.map(o => ({ ...o, pts: null, on: false })); const look = new IntersectionObserver(l => l.forEach(x => { const o = this.ropes.find(r => r.el === x.target); o.on = x.isIntersecting; if (!o.on) o.pts = null; }), { rootMargin: '200px' }); this.ropes.forEach(o => look.observe(o.el)); }

  drawRopes(g) {
    if (!this.now.wide) return;
    const N = 18, h = Math.min(this.dt, 1 / 40);
    for (const o of this.ropes) {
      if (!o.on) continue;
      const q = o.el.getBoundingClientRect(), A = [q.left + q.width / 2, q.top + q.height / 2], B = this.plate(o.plate);
      if (!B) continue;
      const dist = Math.hypot(A[0] - B[0], A[1] - B[1]), rest = Math.max(dist * 1.04, Math.abs(A[0] - B[0]) * 1.22 + 40) / (N - 1);
      if (!o.pts) o.pts = Array.from({ length: N }, (_, i) => { const t = i / (N - 1), x = mix(A[0], B[0], t), y = mix(A[1], B[1], t) + 60 * Math.sin(Math.PI * t); return { x, y, px: x, py: y }; });
      const P = o.pts;
      for (const p of P) {
        const vx = clamp((p.x - p.px) * .965, -40, 40), vy = clamp((p.y - p.py) * .965, -40, 40);
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 1500 * h * h;
        const dx = p.x - this.mouse.x, dy = p.y - this.mouse.y, r = Math.hypot(dx, dy); if (r < 46) { p.x += dx / (r + 1) * (46 - r) * .3; p.y += dy / (r + 1) * (46 - r) * .3; }
      }
      for (let k = 0; k < 14; k++) {
        P[0].x = A[0]; P[0].y = A[1]; P[N - 1].x = B[0]; P[N - 1].y = B[1];
        for (let i = 1; i < N; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - rest) / d / 2; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; }
      }
      P[0].x = A[0]; P[0].y = A[1]; P[N - 1].x = B[0]; P[N - 1].y = B[1];
      const path = () => { g.beginPath(); g.moveTo(P[0].x, P[0].y); for (let i = 1; i < N - 1; i++) g.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2); g.lineTo(P[N - 1].x, P[N - 1].y); };
      g.save();
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [c, w, dx, dy] of [[`rgb(${NAVY} / .16)`, 9, 5, 8], ['#8F8C99', 8, 0, 0], ['#F4F2EC', 5.6, -.5, -.8], ['#fff', 1.6, -1.2, -1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.translate(dx, dy); path(); g.stroke(); g.translate(-dx, -dy); }
      g.restore();
    }
  }
}
