/* blanket.js
   A rotated surface code drawn as a picnic blanket.

   The knots are the data qubits, on a d by d grid. The tiles and the half-moons are the checks: a tile hangs from
   four knots, a half-moon from two. When the knots move, the tiles between them bend, so the thing behaves like
   cloth. Errors live on knots. Tiles that notice something wake up. Mending asks the real decoder (Rust, compiled
   to WebAssembly, in qec/) which knots to flip, and draws its answer as a running stitch.

   Grid coordinates follow the engine: knots at odd x and y, checks at even x and y, 0 to 2d. */
(function (root) {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeBack = t => { const s = 2.2; t -= 1; return t * t * ((s + 1) * t + s) + 1; };

  /* ---------- the code itself ---------- */

  // Every check of a distance-d patch. Red tiles are Z checks, pink ones are X checks. The top and bottom hems only
  // have red half-moons, the left and right hems only pink ones, and they alternate with gaps.
  function checksOf(d) {
    const list = [], knot = (x, y) => ((y - 1) / 2) * d + (x - 1) / 2;
    for (let y = 0; y <= 2 * d; y += 2) for (let x = 0; x <= 2 * d; x += 2) {
      const type = ((x + y) / 2) % 2 === 0 ? 'Z' : 'X';
      const inX = x > 0 && x < 2 * d, inY = y > 0 && y < 2 * d;
      if (inX && inY) {
        list.push({ x, y, type, side: null, knots: [knot(x - 1, y - 1), knot(x + 1, y - 1), knot(x + 1, y + 1), knot(x - 1, y + 1)] });
      } else if (inX && !inY) {
        const top = y === 0, ky = top ? 1 : 2 * d - 1;
        list.push({ x, y, type, side: top ? 'top' : 'bottom', gap: type !== 'Z', knots: top ? [knot(x - 1, ky), knot(x + 1, ky)] : [knot(x + 1, ky), knot(x - 1, ky)] });
      } else if (!inX && inY) {
        const left = x === 0, kx = left ? 1 : 2 * d - 1;
        list.push({ x, y, type, side: left ? 'left' : 'right', gap: type !== 'X', knots: left ? [knot(kx, y + 1), knot(kx, y - 1)] : [knot(kx, y - 1), knot(kx, y + 1)] });
      }
    }
    return list;
  }

  // Letters as chains of errors, on a grid 3 knots wide and 5 tall.
  const GLYPHS = {
    J: [[[1, 0], [2, 0], [2, 1], [2, 2], [2, 3], [1, 4], [0, 3]]],
    A: [[[0, 4], [0, 3], [0, 2], [0, 1], [1, 0], [2, 1], [2, 2], [2, 3], [2, 4]], [[0, 3], [1, 3], [2, 3]]],
    S: [[[2, 0], [1, 0], [0, 1], [1, 2], [2, 3], [1, 4], [0, 4]]],
    P: [[[0, 4], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 1], [1, 2], [0, 2]]],
    E: [[[2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4]], [[0, 2], [1, 2]]],
    R: [[[0, 4], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 1], [1, 2], [0, 2]], [[1, 2], [2, 3], [2, 4]]],
    N: [[[0, 4], [0, 3], [0, 2], [0, 1], [0, 0]], [[0, 1], [1, 2], [2, 3]], [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]]],
    D: [[[0, 0], [1, 0], [2, 1], [2, 2], [2, 3], [1, 4], [0, 4], [0, 3], [0, 2], [0, 1], [0, 0]]]
  };
  function spell(word, col, row) {
    const knots = [], links = [], seen = new Set();
    [...word].forEach((ch, i) => GLYPHS[ch].forEach(stroke => stroke.forEach(([x, y], k) => {
      const c = col + i * 4 + x, r = row + y, key = c + ',' + r;
      if (!seen.has(key)) { seen.add(key); knots.push([c, r]); }
      if (k) { const p = stroke[k - 1]; links.push([col + i * 4 + p[0], row + p[1], c, r]); }
    })));
    return { knots, links };
  }

  /* ---------- one blanket on one canvas ---------- */

  function create(canvas, options) {
    const o = Object.assign({ still: false, knots: true, eyes: true, colours: {} }, options);
    let clipAt = 0;                                                            // while zooming, nothing below this line
    const ctx = canvas.getContext('2d');
    const C = Object.assign({ red: '#ff4b2b', pink: '#ffd5dc', blue: '#1f35ff', ink: '#1c1024', white: '#ffffff' }, o.colours);

    let d = 0, t = 0, ox = 0, oy = 0, w = 0, h = 0, dpr = 1, n = 0;
    let checks = [], byKnot = [];
    let hx, hy, ux, uy, vx, vy, px, py, err, popAt, goneAt, fat, arms = null;
    const links = new Map(), lit = new Map();
    let zoom = 1, zoomAnim = null, hem = 1, hemAnim = null;
    let swapped = false, swapAnim = null;
    let gusts = [], mending = null, hover = null, press = null, cursor = null;
    let engine = null; const sessions = new Map();
    let raf = 0, last = 0, onscreen = true, energy = 0;

    const now = () => performance.now();
    const still = () => (typeof o.still === 'function' ? o.still() : o.still);

    /* ----- layout ----- */
    function size(width, height) {
      zoomAnim = hemAnim = null; zoom = hem = 1;                               // a zoom towards the old size has nowhere to go
      w = width; h = height; dpr = Math.min(2, root.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    }
    function place(L) {
      if (L.d !== d) {
        d = L.d; n = d * d; checks = checksOf(d);
        byKnot = Array.from({ length: n }, () => []);
        checks.forEach((c, i) => { if (!c.gap) c.knots.forEach(k => byKnot[k].push(i)); });
        hx = new Float32Array(n); hy = new Float32Array(n);
        ux = new Float32Array(n); uy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
        px = new Float32Array(n); py = new Float32Array(n);
        err = new Uint8Array(n); popAt = new Float64Array(n).fill(-1e9); goneAt = new Float64Array(n).fill(Infinity);
        fat = new Float32Array(n).fill(0.68); arms = null; links.clear(); lit.clear(); mending = null;
        if (engine) session().clear();
      }
      t = L.t; ox = L.ox; oy = L.oy;
      for (let r = 0; r < d; r++) for (let c = 0; c < d; c++) { hx[r * d + c] = ox + (c + 0.5) * t; hy[r * d + c] = oy + (r + 0.5) * t; }
    }

    /* ----- the decoder ----- */
    function useEngine(e) { engine = e; if (d) { const s = session(); s.clear(); for (let q = 0; q < n; q++) { if (err[q] & 1) s.toggle(q, 'X'); if (err[q] & 2) s.toggle(q, 'Z'); } } }
    function session() {
      if (!engine) return null;
      if (!sessions.has(d)) sessions.set(d, root.QECSessions.create(engine.rawExports, d));
      return sessions.get(d);
    }

    /* ----- errors ----- */
    const linkKey = (a, b) => (a < b ? a + ':' + b : b + ':' + a);
    function toggle(q, type, at) {
      const bit = type === 'Z' ? 2 : 1, was = err[q];
      err[q] ^= bit;
      const s = session(); if (s) s.toggle(q, type === 'Z' ? 'Z' : 'X');
      if (!was && err[q]) { popAt[q] = at === undefined ? now() : at; goneAt[q] = Infinity; fat[q] = 0.68; }
      if (!err[q]) { links.forEach((l, k) => { if (l[0] === q || l[1] === q) links.delete(k); }); arms = null; }
      wakeTiles(); wake();
    }
    const link = (a, b) => { if (a !== b && err[a] && err[b]) { links.set(linkKey(a, b), [a, b]); arms = null; } };

    // A check wakes when an odd number of its knots carry the kind of error it watches for.
    function noticing(i) {
      const c = checks[i], bit = c.type === 'Z' ? 1 : 2; let p = 0;
      for (const k of c.knots) if (err[k] & bit) p ^= 1;
      return p === 1;
    }
    function wakeTiles() {
      for (let i = 0; i < checks.length; i++) {
        if (checks[i].gap) continue;
        const on = noticing(i), e = lit.get(i);
        if (on && !e) lit.set(i, { at: now(), corner: 0, turn: 0, lx: 0, ly: 0, shut: 0 });
        else if (on && e.shut) { e.shut = 0; e.at = now(); }
        else if (!on && e && !e.shut) e.shut = now();
      }
    }
    const awake = () => { let k = 0; lit.forEach(e => { if (!e.shut) k++; }); return k; };
    function clear() {
      if (!d) return;
      err.fill(0); links.clear(); arms = null; goneAt.fill(Infinity); popAt.fill(-1e9); mending = null;
      const s = session(); if (s) s.clear();
      wakeTiles(); wake();
    }

    // The decoder answers with a set of knots. In terms of tiles, each knot is a step from one check of the right
    // colour to the next, so the answer is a set of walks between sleepless tiles (or from one of them to the hem).
    function walks(flips, type) {
      const steps = new Map(), used = new Set(), out = [];
      const add = (a, q) => { if (!steps.has(a)) steps.set(a, []); steps.get(a).push(q); };
      const ends = q => byKnot[q].filter(i => checks[i].type === type);
      const list = []; for (let q = 0; q < n; q++) if (flips[q]) list.push(q);
      list.forEach(q => { const e = ends(q); e.forEach(i => add(i, q)); });
      const walkFrom = start => {
        const path = [{ c: start }], knots = []; let at = start;
        for (;;) {
          const q = (steps.get(at) || []).find(k => !used.has(k)); if (q === undefined) break;
          used.add(q); knots.push(q); path.push({ k: q });
          const next = ends(q).find(i => i !== at);
          if (next === undefined) { path.push({ out: q }); break; }
          path.push({ c: next }); at = next;
          if (noticing(at) && at !== start) break;
        }
        if (knots.length) out.push({ path, knots });
      };
      steps.forEach((qs, i) => { if (noticing(i)) while ((steps.get(i) || []).some(q => !used.has(q))) walkFrom(i); });
      steps.forEach((qs, i) => { while (qs.some(q => !used.has(q))) walkFrom(i); });
      return out;
    }

    // Asks the decoder, stitches, pulls the thread, clears. Resolves with {logical, steps}.
    function mend(opt) {
      opt = Object.assign({ draw: 420, hold: 240, pull: 420, sweep: false }, opt);
      const s = session();
      if (!s || mending) return Promise.resolve(null);
      let any = 0; for (let q = 0; q < n; q++) any |= err[q];
      if (!any) return Promise.resolve(null);
      const r = s.decode();
      const paths = walks(r.cx, 'Z').concat(walks(r.cz, 'X'));
      return new Promise(done => {
        mending = { at: now(), paths, logical: r.logical, opt, done, phase: 0 };
        if (still()) { opt.draw = 0; opt.hold = 900; opt.pull = 0; }
        wake();
      });
    }
    function advanceMend(T) {
      const m = mending, e = T - m.at, { draw, hold, pull, sweep } = m.opt;
      if (m.phase === 0 && e >= draw + hold) {
        m.phase = 1;
        // Each knot lets go when the thread reaches it. The whole name lets go in a sweep across the cloth.
        const when = q => sweep ? ((q % d) / d * 0.75 + Math.random() * 0.25) * pull : Math.random() * pull * 0.3;
        for (let q = 0; q < n; q++) if (err[q]) goneAt[q] = T + when(q);
        m.paths.forEach(p => p.knots.forEach((q, i) => { if (err[q]) goneAt[q] = T + (sweep ? when(q) : pull * 0.8 * i / p.knots.length); pluck(p, i); }));
        lit.forEach(l => { if (!l.shut) l.shut = T + pull * 0.6; });
      }
      if (m.phase === 1 && e >= draw + hold + pull + 180) {
        const done = m.done, res = { logical: m.logical, paths: m.paths.length };
        mending = null; clear(); done(res);
      }
    }
    // Pulling a thread puckers the cloth towards the middle of the seam.
    function pluck(p, i) {
      if (still()) return;
      const q = p.knots[i], mid = p.knots[p.knots.length >> 1];
      const k = 2.4 * Math.min(1, p.knots.length / 4);
      vx[q] += (hx[mid] - hx[q]) * k; vy[q] += (hy[mid] - hy[q]) * k + t * 0.8;
    }

    /* ----- cloth ----- */
    const K0 = 60, K1 = 520, C0 = 3.4, C1 = 9;
    function step(dt) {
      energy = 0;
      for (let r = 0, i = 0; r < d; r++) for (let c = 0; c < d; c++, i++) {
        let lx = 0, ly = 0, mx = 0, my = 0;
        if (c > 0) { const j = i - 1; lx += ux[j] - ux[i]; ly += uy[j] - uy[i]; mx += vx[j] - vx[i]; my += vy[j] - vy[i]; }
        if (c < d - 1) { const j = i + 1; lx += ux[j] - ux[i]; ly += uy[j] - uy[i]; mx += vx[j] - vx[i]; my += vy[j] - vy[i]; }
        if (r > 0) { const j = i - d; lx += ux[j] - ux[i]; ly += uy[j] - uy[i]; mx += vx[j] - vx[i]; my += vy[j] - vy[i]; }
        if (r < d - 1) { const j = i + d; lx += ux[j] - ux[i]; ly += uy[j] - uy[i]; mx += vx[j] - vx[i]; my += vy[j] - vy[i]; }
        let tx = 0, ty = 0;
        if (press) {
          // Something under the cloth where the finger is: knots move out of its way.
          const ex = hx[i] - press.x, ey = hy[i] - press.y, rr = Math.hypot(ex, ey) / (press.r * t);
          if (rr < 3.2 && rr > 0.001) { const m = press.a * t * Math.exp(0.5 * (1 - rr * rr)); tx = ex / (press.r * t) * m; ty = ey / (press.r * t) * m; }
        }
        px[i] = vx[i] + dt * (K0 * (tx - ux[i]) + K1 * lx - C0 * vx[i] + C1 * mx);
        py[i] = vy[i] + dt * (K0 * (ty - uy[i]) + K1 * ly - C0 * vy[i] + C1 * my);
      }
      const cap = t * 0.42;
      for (let i = 0; i < n; i++) {
        vx[i] = px[i]; vy[i] = py[i];
        ux[i] = clamp(ux[i] + dt * vx[i], -cap, cap); uy[i] = clamp(uy[i] + dt * vy[i], -cap, cap);
        energy += vx[i] * vx[i] + vy[i] * vy[i];
      }
      energy /= n * t * t;
    }
    // Air under the cloth. 'land' is the whole blanket coming down; 'pass' is one fold travelling across.
    function gust(g) { if (!still()) { gusts.push(Object.assign({ at: now(), kind: 'pass', amp: 0.34, angle: 0.35, len: 6, speed: 22, life: 2.6 }, g)); wake(); } }
    function pose(T) {
      const cx = ox + d * t / 2, cy = oy + d * t / 2;
      for (let i = 0; i < n; i++) { px[i] = hx[i] + ux[i]; py[i] = hy[i] + uy[i]; }
      gusts = gusts.filter(g => (T - g.at) / 1000 < g.life);
      for (const g of gusts) {
        const s = (T - g.at) / 1000, ca = Math.cos(g.angle), sa = Math.sin(g.angle);
        const fade = g.kind === 'land' ? Math.exp(-s / (g.life * 0.23)) * clamp((g.life - s) / 0.4, 0, 1) : 1;
        const front = g.kind === 'pass' ? -5 + s * g.speed : 0;
        for (let i = 0; i < n; i++) {
          const a = ((hx[i] - ox) * ca + (hy[i] - oy) * sa) / t; let m;
          if (g.kind === 'land') m = g.amp * fade * Math.sin(TAU * (a / g.len - s * 0.9));
          else { const k = (a - front) / g.len; m = Math.abs(k) > 1.6 ? 0 : g.amp * Math.sin(TAU * k * 0.7) * Math.exp(-k * k * 2.2); }
          px[i] += m * t * ca; py[i] += m * t * (sa + 0.22);
        }
      }
      if (zoom !== 1) for (let i = 0; i < n; i++) { px[i] = cx + (px[i] - cx) * zoom; py[i] = cy + (py[i] - cy) * zoom; }
    }

    /* ----- drawing ----- */
    const mid = c => { let x = 0, y = 0; for (const k of c.knots) { x += px[k]; y += py[k]; } return [x / c.knots.length, y / c.knots.length]; };
    // How red a check is showing: 1 fully red, 0 fully pink, in between while its tile turns over.
    function redness(c, T) {
      const before = (c.type === 'Z') !== swapped ? 1 : 0;
      if (!swapAnim) return before;
      const p = clamp(((T - swapAnim.at) / 1000 * swapAnim.speed - (c.x / 2 + c.y * 0.12)) / 1.6, 0, 1), k = Math.cos(Math.PI * p);
      return before ? Math.max(0, k) : Math.max(0, -k);
    }
    function hemPiece(c, depth, round) {
      const [a, b] = c.knots, ax = px[a], ay = py[a], bx = px[b], by = py[b];
      const len = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / len, ny = -(bx - ax) / len, D = depth * len / 2, R = Math.min(round * len / 2, D);
      ctx.moveTo(ax, ay);
      ctx.arcTo(ax + nx * D, ay + ny * D, bx + nx * D, by + ny * D, R);
      ctx.arcTo(bx + nx * D, by + ny * D, bx, by, R);
      ctx.lineTo(bx, by); ctx.closePath();
    }
    function drawCloth(T) {
      // Pink underneath in one piece, red tiles on top: no seams, and two fills for the whole blanket.
      ctx.fillStyle = C.pink; ctx.beginPath();
      ctx.moveTo(px[0], py[0]);
      for (let c = 1; c < d; c++) ctx.lineTo(px[c], py[c]);
      for (let r = 1; r < d; r++) ctx.lineTo(px[r * d + d - 1], py[r * d + d - 1]);
      for (let c = d - 2; c >= 0; c--) ctx.lineTo(px[(d - 1) * d + c], py[(d - 1) * d + c]);
      for (let r = d - 2; r > 0; r--) ctx.lineTo(px[r * d], py[r * d]);
      ctx.closePath(); ctx.fill();
      const pinkMoons = [], redMoons = [];
      ctx.fillStyle = C.red; ctx.beginPath();
      for (const c of checks) {
        if (c.side) { const r = redness(c, T); (r > 0.5 ? redMoons : pinkMoons).push(c); continue; }
        const s = redness(c, T); if (s <= 0.01) continue;
        const [a, b, e, f] = c.knots;
        if (s >= 0.99) { ctx.moveTo(px[a], py[a]); ctx.lineTo(px[b], py[b]); ctx.lineTo(px[e], py[e]); ctx.lineTo(px[f], py[f]); }
        else {
          const m = (px[a] + px[b] + px[e] + px[f]) / 4, X = k => m + (px[k] - m) * s;
          ctx.moveTo(X(a), py[a]); ctx.lineTo(X(b), py[b]); ctx.lineTo(X(e), py[e]); ctx.lineTo(X(f), py[f]);
        }
        ctx.closePath();
      }
      ctx.fill();
      for (const [list, colour] of [[pinkMoons, C.pink], [redMoons, C.red]]) {
        ctx.fillStyle = colour; ctx.beginPath();
        for (const c of list) { if (!c.gap) hemPiece(c, 1, hem); else if (hem < 1) hemPiece(c, 1 - hem, 0); }
        ctx.fill();
      }
      if (o.knots) {
        ctx.fillStyle = C.white; ctx.beginPath(); const r = t * zoom * 0.05;
        for (let i = 0; i < n; i++) { ctx.moveTo(px[i] + r, py[i]); ctx.arc(px[i], py[i], r, 0, TAU); }
        ctx.fill();
      }
    }
    function errScale(q, T) {
      if (!err[q]) return 0;
      const a = clamp((T - popAt[q]) / 220, 0, 1), b = clamp((T - goneAt[q]) / 170, 0, 1);
      return (still() ? (a > 0 ? 1 : 0) : easeBack(a)) * (1 - b * b);
    }
    // Chains are drawn as curves through their knots, made of the same quarter circles as the hem. Where a straight
    // arm meets a diagonal one the curve leaves along the straight arm; two diagonals make a round turn; two straight
    // arms at right angles stay a proper corner (the E, the D).
    function bend(a, b) {
      const at = arms.get(a), dx = px[b] - px[a], dy = py[b] - py[a];
      if (at.length !== 2) return [dx / 3, dy / 3];
      const o = at[0] === b ? at[1] : at[0], row = q => Math.floor(q / d);
      const c1 = b % d - a % d, r1 = row(b) - row(a), c2 = o % d - a % d, r2 = row(o) - row(a);
      const flat1 = c1 === 0 || r1 === 0, flat2 = c2 === 0 || r2 === 0, dot = c1 * c2 + r1 * r2;
      if (flat1 || (flat1 && flat2 && dot === 0) || (!flat1 && !flat2 && dot < 0)) return [dx / 3, dy / 3];
      const vx_ = flat2 ? px[a] - px[o] : (px[b] - px[o]) / 2, vy_ = flat2 ? py[a] - py[o] : (py[b] - py[o]) / 2;
      return [vx_ * 0.55, vy_ * 0.55];
    }
    function drawErrors(T) {
      if (o.hidden && o.hidden()) return;
      if (!arms) { arms = new Map(); links.forEach(([a, b]) => { for (const [p, q] of [[a, b], [b, a]]) { if (!arms.has(p)) arms.set(p, []); arms.get(p).push(q); } }); }
      const T0 = t * zoom, key = T0 * 0.08; ctx.lineCap = 'round';
      for (const [colour, extra] of [[C.white, key * 2], [C.blue, 0]]) {
        ctx.strokeStyle = ctx.fillStyle = colour;
        links.forEach(([a, b]) => {
          const s = Math.min(errScale(a, T) * fat[a], errScale(b, T) * fat[b]); if (s <= 0.02) return;
          const h1 = bend(a, b), h2 = bend(b, a);
          ctx.lineWidth = T0 * s + extra; ctx.beginPath(); ctx.moveTo(px[a], py[a]);
          ctx.bezierCurveTo(px[a] + h1[0], py[a] + h1[1], px[b] + h2[0], py[b] + h2[1], px[b], py[b]); ctx.stroke();
        });
        ctx.beginPath();
        for (let q = 0; q < n; q++) { const s = errScale(q, T) * fat[q]; if (s <= 0.02) continue; const r = (T0 * s + extra) / 2; ctx.moveTo(px[q] + r, py[q]); ctx.arc(px[q], py[q], r, 0, TAU); }
        ctx.fill();
      }
    }
    function pointOf(p) {
      if (p.c !== undefined) return mid(checks[p.c]);
      if (p.k !== undefined) return [px[p.k], py[p.k]];
      const q = p.out, r = Math.floor(q / d), c = q % d;                        // off the edge of the cloth
      if (c === 0) return [px[q] - t * zoom * 0.5, py[q]];
      if (c === d - 1) return [px[q] + t * zoom * 0.5, py[q]];
      return [px[q], py[q] + (r === 0 ? -1 : 1) * t * zoom * 0.5];
    }
    function drawStitches(T) {
      const m = mending, { draw, hold, pull } = m.opt, e = T - m.at;
      const a = draw ? easeInOut(clamp(e / draw, 0, 1)) : 1, b = pull ? easeInOut(clamp((e - draw - hold) / pull, 0, 1)) : (e >= draw + hold ? 1 : 0);
      if (b >= 1) return;
      const T0 = t * zoom;
      for (const p of m.paths) {
        const pts = p.path.map(pointOf); let total = 0; const seg = [];
        for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
        const from = total * b, to = total * a; if (to - from < 1) continue;
        const trace = () => {
          let run = 0; ctx.beginPath(); let started = false;
          for (let i = 1; i < pts.length; i++) {
            const l = seg[i - 1], s0 = run, s1 = run + l; run = s1;
            if (s1 <= from || s0 >= to) continue;
            const f0 = clamp((from - s0) / l, 0, 1), f1 = clamp((to - s0) / l, 0, 1), A = pts[i - 1], B = pts[i];
            if (!started) { ctx.moveTo(A[0] + (B[0] - A[0]) * f0, A[1] + (B[1] - A[1]) * f0); started = true; }
            ctx.lineTo(A[0] + (B[0] - A[0]) * f1, A[1] + (B[1] - A[1]) * f1);
          }
        };
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.setLineDash([]); ctx.strokeStyle = C.ink; ctx.lineWidth = T0 * 0.17; trace(); ctx.stroke();
        ctx.setLineDash([T0 * 0.16, T0 * 0.2]); ctx.lineDashOffset = 0; ctx.strokeStyle = C.white; ctx.lineWidth = T0 * 0.075; trace(); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    function drawEyes(T, dt) {
      const T0 = t * zoom; if (!o.eyes || T0 < 22) return;
      const whites = [], pupils = [];
      lit.forEach((e, i) => {
        const age = T - e.at; if (age < 0) return;
        const shutting = e.shut && T >= e.shut ? (still() ? 1 : clamp((T - e.shut) / 140, 0, 1)) : 0;
        if (shutting >= 1) { lit.delete(i); return; }
        let open = still() ? 1 : clamp(easeBack(clamp((age - 60) / 220, 0, 1)), 0, 1.15); open *= 1 - shutting;
        const c = checks[i], [mx, my] = mid(c);
        // It knows one of its corners is wrong. It doesn't know which one, so it keeps checking.
        if (T > e.turn) { e.corner = still() ? e.corner : (e.corner + 1 + Math.floor(Math.random() * (c.knots.length - 1 || 1))) % c.knots.length; e.turn = T + 380 + Math.random() * 520; if (!still() && Math.random() < 0.16) e.blink = T; }
        const k = c.knots[e.corner], L = Math.hypot(px[k] - mx, py[k] - my) || 1, gx = (px[k] - mx) / L, gy = (py[k] - my) / L, f = still() ? 1 : Math.min(1, dt * 16);
        e.lx += (gx - e.lx) * f; e.ly += (gy - e.ly) * f;
        if (e.blink) { const b = (T - e.blink) / 160; if (b >= 1) e.blink = 0; else open *= Math.abs(Math.cos(Math.PI * b)); }
        const moon = !!c.side; let ex = mx, ey = my, r = T0 * (moon ? 0.145 : 0.185), gap = T0 * (moon ? 0.155 : 0.2);
        if (moon) { const [a, b] = c.knots, l = Math.hypot(px[b] - px[a], py[b] - py[a]) || 1; ex += (py[b] - py[a]) / l * T0 * 0.2; ey += -(px[b] - px[a]) / l * T0 * 0.2; }
        for (const side of [-1, 1]) {
          whites.push([ex + side * gap, ey, r, r * Math.max(0.02, open)]);
          pupils.push([ex + side * gap + e.lx * r * 0.42, ey + e.ly * r * 0.42 * open, r * 0.56, r * 0.56 * Math.max(0.02, open)]);
        }
      });
      for (const [list, colour] of [[whites, C.white], [pupils, C.ink]]) {
        ctx.fillStyle = colour; ctx.beginPath();
        for (const [x, y, rx, ry] of list) { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
        ctx.fill();
      }
    }
    function drawPointers() {
      const ring = (q, r, colour, lw) => { ctx.strokeStyle = colour; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(px[q], py[q], r, 0, TAU); ctx.stroke(); };
      if (hover !== null && !err[hover]) { ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(px[hover], py[hover], t * 0.21, 0, TAU); ctx.fill(); ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(px[hover], py[hover], t * 0.14, 0, TAU); ctx.fill(); }
      if (cursor !== null) { ring(cursor, t * 0.46, C.white, 7); ring(cursor, t * 0.46, C.ink, 3); }
    }

    /* ----- the loop: runs only while something is moving ----- */
    function frame(T) {
      raf = 0;
      if (!d) return;
      const dt = clamp((T - last) / 1000, 0.001, 0.034); last = T;
      if (zoomAnim) { const p = clamp((T - zoomAnim.at) / zoomAnim.ms, 0, 1); zoom = 1 + (zoomAnim.to - 1) * easeInOut(p); if (p >= 1) { const f = zoomAnim.done; zoomAnim = null; zoom = 1; f(); } }
      if (hemAnim) { const p = clamp((T - hemAnim.at) / hemAnim.ms, 0, 1); hem = easeOut(p); if (p >= 1) { hem = 1; hemAnim = null; } }
      if (!still()) { step(dt / 2); step(dt / 2); }
      if (mending) advanceMend(T);
      if (swapAnim && (T - swapAnim.at) / 1000 * swapAnim.speed > d * 1.24 + 3) { swapAnim = null; swapped = !swapped; }
      pose(T);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const clipped = clipAt && zoomAnim; if (clipped) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, clipAt); ctx.clip(); }
      drawCloth(T); if (clipped) ctx.restore();
      drawErrors(T); if (mending) drawStitches(T); drawEyes(T, dt); drawPointers();
      if (o.after) o.after(ctx, T, api);
      let popping = false; for (let q = 0; q < n && !popping; q++) if (err[q] && T - popAt[q] < 240) popping = true;
      if (onscreen && !document.hidden && (energy > 1e-5 || gusts.length || mending || (lit.size && !still()) || swapAnim || zoomAnim || hemAnim || press || popping || (o.busy && o.busy()))) wake();
      else energy = 0;
    }
    function wake() { if (!raf && onscreen && !document.hidden) { if (now() - last > 100) last = now() - 16; raf = requestAnimationFrame(frame); } }
    function paint() { cancelAnimationFrame(raf); raf = 0; last = now() - 16; frame(now()); }

    /* ----- hands ----- */
    function nearest(x, y) {
      const c = clamp(Math.round((x - ox) / t - 0.5), 0, d - 1), r = clamp(Math.round((y - oy) / t - 0.5), 0, d - 1);
      return r * d + c;
    }
    // Every knot between two knots, one step at a time, so a fast finger leaves no holes.
    function between(a, b) {
      let ar = Math.floor(a / d), ac = a % d; const br = Math.floor(b / d), bc = b % d, out = [];
      while (ar !== br || ac !== bc) { if (Math.abs(bc - ac) >= Math.abs(br - ar)) ac += Math.sign(bc - ac); else ar += Math.sign(br - ar); out.push(ar * d + ac); }
      return out;
    }

    const api = {
      size, place, useEngine, toggle, link, clear, mend, gust, nearest, between, wake, paint, awake, noticing, walks, session,
      get d() { return d; }, get t() { return t; }, get ox() { return ox; }, get oy() { return oy; }, get err() { return err; }, get checks() { return checks; },
      get mending() { return !!mending; }, get swapped() { return swapped; }, get busy() { return !!(zoomAnim || mending || swapAnim); }, get lit() { return lit; },
      get px() { return px; }, get py() { return py; }, ctx, C,
      set hover(q) { if (q !== hover) { hover = q; wake(); } }, set cursor(q) { cursor = q; wake(); }, get cursor() { return cursor; },
      set press(p) { press = p; wake(); }, set clipAt(y) { clipAt = y; },
      set onscreen(v) { onscreen = v; if (v) wake(); },
      hurry() { if (mending) { mending.at = -1e9; advanceMend(now()); wake(); } },      // somebody can't wait: finish the mending now
      kick(q, x, y) { if (!still()) { vx[q] += x * t; vy[q] += y * t; wake(); } },
      swap(instant) { if (instant || still()) { swapped = !swapped; } else { swapAnim = { at: now(), speed: Math.max(16, d * 0.9) }; } wake(); },
      // Zoom the cloth in until its tiles are `to.t` wide, then hem it at the new size.
      zoomTo(to, ms) {
        if (still()) { place(to); paint(); return Promise.resolve(); }
        return new Promise(res => { zoomAnim = { at: now(), ms: ms || 900, to: to.t / t, done: () => { place(to); hem = 0; hemAnim = { at: now(), ms: 420 }; res(); } }; wake(); });
      },
      // Write words in errors. `lines` is [[word, col, row], ...]; `ms` spreads the letters over time.
      // `notice` holds the tiles' eyes shut for that long, then opens them in a wave.
      write(lines, ms, notice, weight) {
        const T = now(), knots = [], seams = [];
        lines.forEach(([word, c, r]) => { const s = spell(word, c, r); knots.push(...s.knots); seams.push(...s.links); });
        const at = i => (ms && !still() ? T + ms * i / knots.length : -1e9);
        knots.forEach(([c, r], i) => { const q = r * d + c; if (!(err[q] & 1)) toggle(q, 'X', at(i)); });
        seams.forEach(([c1, r1, c2, r2]) => link(r1 * d + c1, r2 * d + c2));
        knots.forEach(([c, r]) => { fat[r * d + c] = weight || 0.98; });
        if (notice && !still()) lit.forEach((e, i) => { e.at = T + notice + checks[i].x / (2 * d) * 420 + Math.random() * 160; });
        wake();
      }
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    return api;
  }

  // Pressing something should never change a picture you can't see, and on a phone the buttons sit well below the pictures.
  // If some of the picture has gone off the top, the page comes back up to it, keeping the button in view when both fit.
  // Then `act` runs: at once if nothing had to move, otherwise when the page gets there. `off` is how much of the
  // picture may be missing before that happens.
  let acting = 0;
  function onView(pic, button, act, off = 0.05) {
    clearTimeout(acting);
    const p = pic.getBoundingClientRect(), H = window.innerHeight, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (-p.top <= p.height * off) { act(); return; }
    let up = (button ? 4 : 24) - p.top;
    if (button) { const b = button.getBoundingClientRect(), keep = H - (b.right > innerWidth - 86 ? 92 : 20) - b.bottom; if (keep < up && p.top + keep >= 0) up = keep; }
    window.scrollTo({ top: window.scrollY - up, behavior: calm ? 'auto' : 'smooth' });
    if (calm) act(); else acting = setTimeout(act, 420);
  }

  const Blanket = { create, checksOf, spell, GLYPHS, onView };
  if (typeof module === 'object' && module.exports) module.exports = Blanket; else root.Blanket = Blanket;
})(typeof window !== 'undefined' ? window : globalThis);
