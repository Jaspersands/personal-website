/* pile.js: 966 bricks on the floor. Each one is a small ball as far as gravity is concerned; the brick you see is tied to it.
   Tap one and it gets tried in the hole. It will not fit. */
(function (root) {
  'use strict';
  const { quat, dot } = root.Render, G = 42, CELL = 1.5, NX = 26, NY = 18, NZ = 22, X0 = -19, Z0 = -6;
  const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];

  class Pile {
    constructor(sizes, rnd) {
      const n = this.n = sizes.length; this.rnd = rnd; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.w = new Float32Array(n * 3); this.q = new Float32Array(n * 4); this.r = new Float32Array(n); this.h = new Float32Array(n * 3);
      this.live = new Uint8Array(n); this.touch = new Uint8Array(n); this.lean = new Float32Array(n); this.still = 0; this.age = 0; this.its = 3; this.head = new Int32Array(NX * NY * NZ); this.next = new Int32Array(n); this.cell = new Int32Array(n);
      sizes.forEach((s, i) => { this.h.set(s, i * 3); const [a, b, c] = [...s].sort((x, y) => x - y); this.r[i] = Math.min(0.66, Math.max(0.32, Math.cbrt(Math.max(a, 0.2) * b * c) * 0.83)); this.lean[i] = 0.08 + rnd() * 0.55; const u = quat([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], rnd() * 360); this.q.set(u, i * 4); });
    }
    add(i, p, v) { this.live[i] = 1; this.p.set(p, i * 3); this.o.set(p, i * 3); this.v.set(v, i * 3); const R = this.rnd; this.w.set([(R() - 0.5) * 16, (R() - 0.5) * 16, (R() - 0.5) * 16], i * 3); this.wake(0.6); }
    wake(age = 0) { this.still = 0; if (this.age > age) this.age = age; }
    step(dt) {
      const { n, p, o, v, r, live, head, next, cell, touch, w, q, h, lean } = this, calm = 0.006 + 0.012 * Math.max(0, (this.age += dt) - 0.7);   // the longer nobody touches it, the sooner it stops fidgeting
      for (let i = 0, k = 0; i < n; i++, k += 3) if (live[i]) { v[k + 1] -= G * dt; for (let j = 0; j < 3; j++) { v[k + j] *= 0.997; o[k + j] = p[k + j]; p[k + j] += v[k + j] * dt; } }
      head.fill(-1); touch.fill(0);
      for (let i = 0, k = 0; i < n; i++, k += 3) if (live[i]) { const x = Math.max(0, Math.min(NX - 1, (p[k] - X0) / CELL | 0)), y = Math.max(0, Math.min(NY - 1, p[k + 1] / CELL | 0)), z = Math.max(0, Math.min(NZ - 1, (p[k + 2] - Z0) / CELL | 0)), c = x + NX * (y + NY * z); cell[i] = c; next[i] = head[c]; head[c] = i; }
      for (let it = 0; it < this.its; it++) {
        for (let i = 0; i < n; i++) if (live[i]) {
          const a = i * 3, c = cell[i], cx = c % NX, cy = (c / NX | 0) % NY, cz = c / (NX * NY) | 0;
          for (let dz = -1; dz < 2; dz++) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
            const x = cx + dx, y = cy + dy, z = cz + dz; if (x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ) continue;
            for (let j = head[x + NX * (y + NY * z)]; j >= 0; j = next[j]) { if (j <= i) continue;
              const b = j * 3, ex = p[a] - p[b], ey = p[a + 1] - p[b + 1], ez = p[a + 2] - p[b + 2], R = r[i] + r[j], d2 = ex * ex + ey * ey + ez * ez; if (d2 >= R * R || d2 < 1e-9) continue;
              const d = Math.sqrt(d2), s = (R - d) * 0.5, nx = ex / d, ny = ey / d, nz = ez / d; p[a] += nx * s; p[a + 1] += ny * s; p[a + 2] += nz * s; p[b] -= nx * s; p[b + 1] -= ny * s; p[b + 2] -= nz * s; touch[i] = touch[j] = 1;
              let tx = p[a] - o[a] - p[b] + o[b], ty = p[a + 1] - o[a + 1] - p[b + 1] + o[b + 1], tz = p[a + 2] - o[a + 2] - p[b + 2] + o[b + 2]; const t = tx * nx + ty * ny + tz * nz; tx -= t * nx; ty -= t * ny; tz -= t * nz; const l = Math.hypot(tx, ty, tz); if (l < 1e-7) continue;
              const f = Math.min(1, (0.012 + s * 1.6) / l) * 0.5; p[a] -= tx * f; p[a + 1] -= ty * f; p[a + 2] -= tz * f; p[b] += tx * f; p[b + 1] += ty * f; p[b + 2] += tz * f;
            }
          }
        }
        for (let i = 0, k = 0; i < n; i++, k += 3) if (live[i]) {
          const low = this.low(i); if (p[k + 1] < low) { p[k + 1] = low; touch[i] = 2; p[k] -= (p[k] - o[k]) * 0.35; p[k + 2] -= (p[k + 2] - o[k + 2]) * 0.35; }
          if (p[k + 2] < r[i] + 0.05 && p[k + 1] < 16 && Math.abs(p[k]) < 9.6) p[k + 2] = r[i] + 0.05;                          // the wall
          const ex = p[k] / 11, ez = (p[k + 2] - 6.4) / 7.2, e = Math.hypot(ex, ez); if (e > 1) { const g = Math.min(0.03, (e - 1) * 0.06); p[k] -= ex * 11 * g; p[k + 2] -= ez * 7.2 * g; }
        }
      }
      let most = 0;
      for (let i = 0, k = 0; i < n; i++, k += 3) if (live[i]) {
        let dx = p[k] - o[k], dy = p[k + 1] - o[k + 1], dz = p[k + 2] - o[k + 2], d = Math.hypot(dx, dy, dz); if (touch[i] && d < calm) { p[k] = o[k]; p[k + 1] = o[k + 1]; p[k + 2] = o[k + 2]; dx = dy = dz = d = 0; }
        if (d > 0.6) { const f = 0.6 / d; dx *= f; dy *= f; dz *= f; } v[k] = dx / dt; v[k + 1] = dy / dt; v[k + 2] = dz / dt; if (d > most) most = d;
        if (touch[i]) { const g = 1 / r[i]; w[k] += (v[k + 2] * g - w[k]) * 0.35; w[k + 1] *= 0.7; w[k + 2] += (-v[k] * g - w[k + 2]) * 0.35; }
        const s = Math.hypot(w[k], w[k + 1], w[k + 2]) * dt; if (s > 0.004) this.spin(i, w[k] * dt / s, w[k + 1] * dt / s, w[k + 2] * dt / s, s);
        if (touch[i] && d < 0.09) this.lay(i, touch[i] === 2 ? 0 : lean[i], touch[i] === 2 ? 0.2 : 0.1);
      }
      this.still = most < 0.012 ? this.still + 1 : 0; return this.still < 24;
    }
    spin(i, x, y, z, a) { const k = i * 4, s = Math.sin(a / 2), c = Math.cos(a / 2), q = this.q, u = qmul([x * s, y * s, z * s, c], [q[k], q[k + 1], q[k + 2], q[k + 3]]), l = Math.hypot(...u); q[k] = u[0] / l; q[k + 1] = u[1] / l; q[k + 2] = u[2] / l; q[k + 3] = u[3] / l; }
    /* which way up is it, nearly? height of each of the brick's own axes */
    ups(i) { const k = i * 4, x = this.q[k], y = this.q[k + 1], z = this.q[k + 2], w = this.q[k + 3]; return [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)]; }
    low(i) { const u = this.ups(i), k = i * 3; return Math.min(this.r[i] * 1.5, (Math.abs(u[0]) * this.h[k] + Math.abs(u[1]) * this.h[k + 1] + Math.abs(u[2]) * this.h[k + 2])); }
    lay(i, tilt, k) {                                   // settle on the nearest face, give or take a tilt
      const u = this.ups(i), a = Math.abs(u[0]), b = Math.abs(u[1]), c = Math.abs(u[2]), j = b * 1.15 >= a && b * 1.15 >= c ? 1 : a > c ? 0 : 2, s = Math.sign(u[j]) || 1, e = [0, 0, 0]; e[j] = s; const ang = Math.acos(Math.min(1, Math.abs(u[j]))); if (ang <= tilt + 0.004) return;
      const Q = i * 4, q = this.q, x = q[Q], y = q[Q + 1], z = q[Q + 2], w = q[Q + 3], cr = [y * e[2] - z * e[1] + w * e[0], z * e[0] - x * e[2] + w * e[1], x * e[1] - y * e[0] + w * e[2]], d = [e[0] + 2 * (y * cr[2] - z * cr[1]), e[1] + 2 * (z * cr[0] - x * cr[2]), e[2] + 2 * (x * cr[1] - y * cr[0])];
      const l = Math.hypot(d[2], d[0]) || 1; this.spin(i, -d[2] / l, 0, d[0] / l, (ang - tilt) * k);                         // d × up
    }
  }

  const LINES = ['Doesn’t fit.', 'Nor that one.', 'Close. No.', 'No.', 'Also no.', 'It was never going to be that one.', 'No, but a nice color.', 'Not even a little.'];
  Toys.leftovers = {
    hello: 'One of these might fill the gap. Tap one.',
    play(stage, { tools, say, button, spare }) {            // spare: they have built all seven bags, so there is one more piece, number N, and it is theirs
      let seed = 966; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      const N = stage.model.count, M = spare ? N + 1 : N, bricks = stage.B.filter(b => b.tag === 'loose').concat(spare ? stage.B.filter(b => b.tag === 'spare') : []), st = stage.set.state, info = bricks.map(b => stage.set.info[b.i]), hole = stage.model.hole, GREY = root.Plastic.index.grey;
      const pile = new Pile(info.map(f => f.hi.map((x, j) => (x - f.lo[j]) / 2)), rnd), tried = new Uint8Array(M), size = new Float32Array(M), when = Float32Array.from({ length: N }, (_, i) => 60 + i * 2.6), trips = []; let clock = 0, poured = 0, count = 0, queue = null, line = 0, finger = null, told = 0;
      const start = () => [(rnd() - 0.5) * 9, 23 + rnd() * 3, 6 + (rnd() - 0.5) * 6];
      const put = i => { const b = bricks[i], a = stage.set.at(b.i, 0), q = stage.set.at(b.i, 1), m = info[i].mid, k = i * 3; st[a] = pile.p[k] - m[0]; st[a + 1] = pile.p[k + 1] - m[1]; st[a + 2] = pile.p[k + 2] - m[2]; st[a + 3] = size[i]; st[q] = pile.q[i * 4]; st[q + 1] = pile.q[i * 4 + 1]; st[q + 2] = pile.q[i * 4 + 2]; st[q + 3] = pile.q[i * 4 + 3]; b.s = size[i]; };
      const grey = i => { st[stage.set.at(bricks[i].i, 3)] = tried[i] ? GREY : -1; };
      if (still.matches) { for (let i = 0; i < N; i++) { pile.add(i, [(rnd() - 0.5) * 9, 1 + i * 0.022, 5.6 + (rnd() - 0.5) * 6], [0, 0, 0]); size[i] = 1; } for (let i = 0; i < 150; i++) pile.step(1 / 60); poured = N; for (let i = 0; i < N; i++) put(i); }
      /* theirs comes down last and clicks onto the top of the wall. It only joins the heap once somebody has tried it */
      const own = spare ? { t: 0, gone: false } : null, here = i => pile.live[i] || (i === N && own.t >= 0.5 && !own.gone);
      function perch(dt) {
        const was = own.t, f = info[N]; own.t += dt; const u = Math.min(1, own.t / 0.34), press = Math.sin(clamp((own.t - 0.34) / 0.14, 0, 1) * Math.PI) * 0.09;
        pile.p.set([6, 16.8 + f.mid[1] - f.lo[1] + 11 * (1 - u * u) - press, -0.5], N * 3); pile.q.set([0, 0, 0, 1], N * 4); size[N] = 1; put(N); if (was < 0.34 && u === 1) Sound.click(2);
      }
      if (own) { st[stage.set.at(bricks[N].i, 2) + 3] = 1; say.textContent = '966 that did not fit, plus yours, on top of the wall. Tap it.'; if (still.matches) perch(1); }

      const tell = (t, quiet) => { say.setAttribute('aria-live', quiet ? 'off' : 'polite'); say.textContent = t; };
      function result(i) {
        if (i === N) { tell(tried[N] ? 'You could sand it down a bit.' : 'Yours doesn’t fit either. Welcome to research.'); tried[N] = 1; return grey(N); }
        const again = tried[i]; if (!again) { tried[i] = 1; count++; } grey(i);
        if (queue) { if (count === N) { queue = null; tell(`${N} tried. None of them fit. Somebody had to check.`); all.textContent = 'Start again'; all.disabled = one.disabled = false; } else if (clock - told > 60) { told = clock; tell(`${count} tried. None fit.`, true); } return; }
        tell(again ? 'You’ve tried that one.' : `${LINES[line++ % LINES.length]} ${N - count} to go.`); if (count === N) all.textContent = 'Start again';
      }
      /* out of the heap, up to the hole, shove, shove again the other way round, no */
      function trip(i, quick) {
        if (!here(i)) return; if (still.matches) return result(i); if (i === N) own.gone = true; pile.live[i] = 0; pile.wake(1);
        const k = i * 3; trips.push({ i, t: 0, quick, p: [pile.p[k], pile.p[k + 1], pile.p[k + 2]], q: [...pile.q.subarray(i * 4, i * 4 + 4)], hit: 0, dx: (rnd() - 0.5) * 1.6, dy: (rnd() - 0.5) * 1.2, turn: rnd() * 360 });
      }
      const ease = u => u * u * (3 - 2 * u);
      function travel(s, dt) {
        s.t += dt; const { i, t, quick } = s, k = i * 3, go = quick ? 0.42 : 0.5, at = [hole[0] + s.dx * (quick ? 1 : 0.3), hole[1] + s.dy * (quick ? 1 : 0.3), 0], depth = info[i].hi[2] - info[i].lo[2];
        const u = Math.min(1, t / go), e = ease(u), P = [s.p[0] + (at[0] - s.p[0]) * e, s.p[1] + (at[1] - s.p[1]) * e + Math.sin(u * Math.PI) * 1.6, s.p[2] + (2.2 + depth / 2 - s.p[2]) * e]; let q = s.q;
        const want = quick ? quat([0.2, 1, 0.1], s.turn) : t < go + 0.5 ? [0, 0, 0, 1] : quat([0, 0, 1], 90 * ease(Math.min(1, (t - go - 0.5) / 0.16))), sg = dot4(q, want) < 0 ? -1 : 1, m = q.map((x, j) => x + (want[j] * sg - x) * e), l = Math.hypot(...m); q = m.map(x => x / l);
        const shove = (a, d) => { const x = (t - a) / d; return x <= 0 || x >= 1 ? 0 : Math.sin(x * Math.PI); }; P[2] -= (quick ? shove(go, 0.16) : shove(go + 0.05, 0.3) + shove(go + 0.72, 0.3)) * 2.1;
        const hits = quick ? [go + 0.08] : [go + 0.2, go + 0.87]; while (s.hit < hits.length && t > hits[s.hit]) { s.hit++; if (!quick || rnd() < 0.3) Sound.click(info[i].hi[0] * 2, quick ? 0.4 : 1); if (s.hit === hits.length) result(i); }
        pile.p.set(P, k); pile.q.set(q, i * 4); put(i);
        if (t > (quick ? go + 0.16 : go + 1.08)) { pile.add(i, P, [(rnd() - 0.5) * (quick ? 20 : 7), quick ? 4 + rnd() * 7 : 4, 8 + rnd() * 9]); return false; } return true;
      }
      const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

      let rate = 0, cost = 2;
      stage.tickers.add((t, dt) => {
        if (still.matches && poured === N && !trips.length) return false;
        const steps = Math.max(1, Math.min(3, Math.round(dt / 16.7))), t0 = performance.now(); let awake = false;
        for (let s = 0; s < steps; s++) {
          clock += 16.7; while (poured < N && when[poured] <= clock) { pile.add(poured, start(), [(rnd() - 0.5) * 3, -9, (rnd() - 0.5) * 3]); size[poured] = 1; if (poured % 9 === 0) Sound.click(0.6 + rnd() * 3, 0.35); poured++; }
          if (own && own.t < 0.5 && poured === N && (pile.still > 3 || clock > 7000)) perch(1 / 60);
          if (queue) { rate = Math.min(4.6, rate + 0.016); let k = rate; while (queue.length && (k >= 1 || rnd() < k)) { trip(queue.pop(), true); k--; } }
          if (finger && finger.down) stir();
          if (pile.still < 24 || finger && finger.down) awake = pile.step(1 / 60) || awake; for (let j = trips.length - 1; j >= 0; j--) if (!travel(trips[j], 1 / 60)) trips.splice(j, 1);
        }
        cost = cost * 0.95 + (performance.now() - t0) / steps * 0.05; if (cost > 6) pile.its = 2;                                   // a slower machine gets a slightly softer heap
        for (let i = 0; i < M; i++) if (pile.live[i]) put(i);
        const busy = awake || poured < N || (own && own.t < 0.5) || trips.length > 0 || !!queue || !!(finger && finger.down); if (!busy && stage.oncalm) stage.oncalm(); return busy;
      });

      /* a finger pushes whatever is on top */
      const screen = (x, y) => [(x - stage.eye.ox) / stage.eye.ppu, (stage.eye.oy - y) / stage.eye.ppu];
      function stir() {
        const { R, U, D } = stage.r.basis(), c = stage.eye.centre, f = finger, sp = Math.sin(stage.r.view.pitch * Math.PI / 180), F = [D[0] / Math.cos(stage.r.view.pitch * Math.PI / 180), 0, D[2] / Math.cos(stage.r.view.pitch * Math.PI / 180)], gx = (f.x - f.px) * 34, gy = -(f.y - f.py) / sp * 34; let top = -1e9; const near = [], RAD = 1.9;
        for (let i = 0, k = 0; i < M; i++, k += 3) if (pile.live[i]) { const P = [pile.p[k] - c[0], pile.p[k + 1] - c[1], pile.p[k + 2] - c[2]], sx = dot(P, R) - f.x, sy = dot(P, U) - f.y, d = Math.hypot(sx, sy); if (d < RAD) { const z = dot(P, D); if (z > top) top = z; near.push([i, sx, sy, d, z]); } }
        for (const [i, sx, sy, d, z] of near) if (z > top - 3.2) { const k = i * 3, g = 1 - d / RAD, v = pile.v, out = 7 * g / (d + 0.2), ax = gx * 0.85 + sx * out, ay = gy * 0.85 - sy * out; v[k] += (R[0] * ax + F[0] * ay - v[k]) * 0.4 * Math.min(1, g + 0.3); v[k + 2] += (R[2] * ax + F[2] * ay - v[k + 2]) * 0.4 * Math.min(1, g + 0.3); v[k + 1] += (2.2 + Math.hypot(gx, gy) * 0.22 - v[k + 1]) * 0.35 * g; }
        f.px += (f.x - f.px) * 0.5; f.py += (f.y - f.py) * 0.5; pile.wake();
      }
      function under(x, y) { const { R, U, D } = stage.r.basis(), c = stage.eye.centre, [a, b] = screen(x, y); let best = -1, z = -1e9; for (let i = 0, k = 0; i < M; i++, k += 3) if (size[i] && here(i)) { const P = [pile.p[k] - c[0], pile.p[k + 1] - c[1], pile.p[k + 2] - c[2]], d = Math.hypot(dot(P, R) - a, dot(P, U) - b), t = dot(P, D) - d * 1.2; if (d < Math.max(pile.r[i], 14 / stage.eye.ppu) && t > z) { z = t; best = i; } } return best; }
      stage.toy = {
        down(x, y) { if (under(x, y) < 0) return false; const [a, b] = screen(x, y); finger = { x: a, y: b, px: a, py: b, down: false }; return true; },
        move(x, y) { if (!finger || still.matches) return; const [a, b] = screen(x, y); if (!finger.down && Math.hypot(a - finger.x, b - finger.y) * stage.eye.ppu < 7) return; if (!finger.down && stage.onturn) stage.onturn(); finger.down = true; finger.x = a; finger.y = b; stage.ask(); },
        up(x, y, tap) { if (tap) { const i = under(x, y); if (i >= 0 && !queue) trip(i); } finger = null; stage.ask(); },
        hover(x, y) { stage.canvas.style.cursor = under(x, y) >= 0 ? 'pointer' : ''; }
      };
      const one = button('Try one', () => { if (queue) return; let i = Math.floor(rnd() * N); for (let k = 0; k < N && (tried[i] || !pile.live[i]); k++) i = (i + 1) % N; trip(i); stage.ask(); });
      const all = button('Try all 966', () => {
        if (count === N) { tried.fill(0); count = 0; for (let i = 0; i < M; i++) grey(i); all.textContent = 'Try all 966'; tell('Same 966. Maybe this time.'); stage.ask(); return; }
        if (still.matches) { for (let i = 0; i < N; i++) { tried[i] = 1; grey(i); } count = N; tell(`${N} tried. None of them fit. Somebody had to check.`); all.textContent = 'Start again'; stage.ask(); return; }
        queue = Array.from({ length: N }, (_, i) => i).filter(i => !tried[i]).sort((a, b) => pile.p[a * 3 + 1] - pile.p[b * 3 + 1]); rate = 0.12; all.disabled = one.disabled = true; stage.ask();
      });
      tools.append(one, all); if (own) tools.append(button('Try yours', () => { if (!queue) trip(N); stage.ask(); })); stage.ask(); root.__pile = pile;
      return () => { stage.canvas.style.cursor = ''; };
    }
  };
})(window);
