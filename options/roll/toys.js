/* The tiles that move. Each toy gets a canvas, is told whether it is the big one, and returns { start, stop, resize }.
   The surface code and the stripe counter are the real thing: Jasper's simulator in WebAssembly and a small network in a worker. */
const Toys = (() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const RED = '#d3202a', NEON = '#f3ef2b', NAVY = '#1c2b55', LEAF = '#8cc63f', INK = '#111318', SKY = '#bfe0f7', FONT = '"Atkinson Hyperlegible Next", sans-serif';
  const script = src => script[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const wait = ms => new Promise(r => setTimeout(r, ms)), rnd = n => Math.floor(Math.random() * n);
  const button = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.textContent = text; b.onclick = fn; return b; };
  /* a run token: start() hands out a fresh one, stop() kills it, loops check it */
  function loop(body) { let id = 0; return { start() { const me = ++id; body(() => me === id); }, stop() { id++; } }; }

  /* ---- the surface code ---- */
  const engine = () => engine.p ||= (async () => { await script('qec/engine.js'); await script('qec/sessions.js'); return QEC.load('qec/stabilizer_qec.wasm'); })();
  function patch(c, big, say) {
    const D = big ? 7 : 5, g = c.getContext('2d'); let s, broken, fix = null, timer = 0, U = 1, ox = 0, oy = 0;
    const at = (v, o) => o + (v + .5) * U;
    const ready = (async () => { const e = await engine(); s = QECSessions.create(e.rawExports, D); broken = new Uint8Array(s.numQubits); draw(); })();
    function draw() {
      if (!s) return;
      const W = c.width, H = c.height; U = Math.min(W, H) / (2 * D + (big ? 1.2 : 2.4)); ox = (W - (2 * D + 1) * U) / 2; oy = (H - (2 * D + 1) * U) / 2 - (big ? 0 : H * .03);
      g.fillStyle = SKY; g.fillRect(0, 0, W, H); const syn = s.syndrome();
      s.stabs.forEach((t, i) => {
        const x = at(t.x, ox), y = at(t.y, oy); g.fillStyle = syn[i] ? NEON : t.type === 'X' ? NAVY : '#fff'; g.beginPath();
        if (t.x === 0) g.arc(at(1, ox), y, U, Math.PI / 2, Math.PI * 1.5); else if (t.x === 2 * D) g.arc(at(2 * D - 1, ox), y, U, -Math.PI / 2, Math.PI / 2);
        else if (t.y === 0) g.arc(x, at(1, oy), U, Math.PI, 0); else if (t.y === 2 * D) g.arc(x, at(2 * D - 1, oy), U, 0, Math.PI);
        else g.rect(x - U - .5, y - U - .5, 2 * U + 1, 2 * U + 1);
        g.fill();
      });
      s.qubits.forEach((q, i) => {
        const f = fix && (fix.cx[i] || fix.cz[i]), hot = broken[i] || f;
        g.beginPath(); g.arc(at(q.x, ox), at(q.y, oy), U * (hot ? .52 : .3), 0, 7); g.fillStyle = f ? LEAF : broken[i] ? RED : INK; g.fill();
        g.lineWidth = U * (hot ? .13 : .09); g.strokeStyle = hot ? INK : '#fff'; g.stroke();
      });
    }
    const hit = i => { s.toggle(i, 'X'); broken[i] ^= 1; draw(); };
    const clear = () => { s.clear(); broken.fill(0); fix = null; draw(); };
    const auto = loop(async on => {
      await ready;
      while (on()) {
        await wait(1100); if (!on()) return;
        const row = rnd(D), col = rnd(D - 1); hit(row * D + col); await wait(260); if (!on()) return clear(); hit(row * D + col + 1);
        if (Math.random() < .5) { await wait(260); if (!on()) return clear(); hit(rnd(s.numQubits)); }
        await wait(1000); if (!on()) return clear(); fix = s.decode(); draw(); await wait(950); clear();
      }
    });
    if (!big) return { start: () => calm.matches ? ready : auto.start(), stop: auto.stop, resize: draw };
    const count = () => broken.reduce((a, b) => a + b, 0), idle = 'Nothing is broken yet.';
    function tap(i) { if (fix) return; hit(i); clearTimeout(timer); if (!count()) { say(idle); return; } say(`${count()} broken. The yellow checks noticed.`); timer = setTimeout(mend, 1700); }
    function mend() {
      fix = s.decode(); draw(); const lost = fix.logical, quiet = !s.syndrome().some(Boolean);
      say(lost ? quiet ? 'Not one check noticed, and the qubit is gone. That’s the nightmare version.' : 'Every check is happy now, and the answer is wrong. You’ve made a logical error. That’s the thing I’m trying to prevent.' : 'Green is the decoder’s guess, and it guessed right. Nobody will ever know.');
      timer = setTimeout(clear, 2600);
    }
    c.addEventListener('click', e => { if (!s) return; const r = c.getBoundingClientRect(), k = c.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; let b = -1, d = (U * 1.6) ** 2; s.qubits.forEach((q, i) => { const m = (at(q.x, ox) - x) ** 2 + (at(q.y, oy) - y) ** 2; if (m < d) { d = m; b = i; } }); if (b >= 0) tap(b); });
    const some = () => { if (!s || fix) return; const row = rnd(D), col = rnd(4); tap(row * D + col); tap(row * D + col + 1); if (Math.random() < .6) tap(rnd(s.numQubits)); };
    const four = () => { if (!s || fix) return; clear(); const row = rnd(D); [0, 1, 2, 3].forEach(k => tap(row * D + k)); };
    return { start() {}, stop() { clearTimeout(timer); if (s) clear(); }, resize: draw, buttons: [button('Break a few', some), button('Four in a row', four)] };
  }

  /* ---- same dots, different order ---- */
  function trick(c, big, say) {
    const P = big ? 23 : 17, g = c.getContext('2d'); let step = big ? 1 : 3, drawn = P;
    const xy = i => { const a = i / P * Math.PI * 2 - Math.PI / 2, r = Math.min(c.width, c.height) * (big ? .43 : .36); return [c.width / 2 + Math.cos(a) * r, c.height / 2 + Math.sin(a) * r - (big ? 0 : c.height * .05)]; };
    function draw() {
      const w = Math.min(c.width, c.height); g.fillStyle = '#ff9ec4'; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = RED; g.lineWidth = w * .013; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...xy(0));
      const full = Math.floor(drawn); for (let k = 1; k <= full; k++) g.lineTo(...xy(k * step % P));
      if (drawn > full) { const [ax, ay] = xy(full * step % P), [bx, by] = xy((full + 1) * step % P), f = drawn - full; g.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); }
      g.stroke(); g.fillStyle = INK; for (let i = 0; i < P; i++) { const [x, y] = xy(i); g.beginPath(); g.arc(x, y, w * (i ? .017 : .026), 0, 7); g.fill(); }
    }
    const trace = async on => { if (calm.matches) { drawn = P; draw(); return; } const t0 = performance.now(), T = big ? 1900 : 2600; for (;;) { const t = await new Promise(requestAnimationFrame); if (!on()) return; drawn = Math.min(P, (t - t0) / T * P); draw(); if (drawn >= P) return; } };
    const auto = loop(async on => { while (on()) { await trace(on); await wait(1300); if (!on()) return; do step = step % (P - 1 >> 1) + 1; while (step < 2); if (calm.matches) return; } });
    if (!big) return { start: auto.start, stop: auto.stop, resize: draw };
    const one = loop(trace), name = k => ({ 1: 'every dot', 2: 'every 2nd dot', 3: 'every 3rd dot' })[k] || `every ${k}th dot`;
    const set = k => { step = (k - 1 + 11) % 11 + 1; drawn = 0; one.start(); say(`Stretched by ${step}: ${name(step)}. Still the same ${P} dots. The annoying number gets multiplied by ${step} × ${step} = ${step * step}.`); };
    c.addEventListener('click', () => set(step + 1));
    return { start: () => set(5), stop: one.stop, resize: draw, buttons: [button('Stretch it more', () => set(step + 1)), button('Less', () => set(step - 1))] };
  }

  /* ---- counting stripes, with a red pen ---- */
  const network = () => network.p ||= (async () => { for (const f of ['csm-gen.js', 'csm-decode.js', 'csm-client.js']) await script('csm/' + f); return CSM.create('csm/'); })();
  const DIGIT = ['M5 1Q1 1 1 6 1 11 5 11 9 11 9 6 9 1 5 1', 'M3 3 6 1V11', 'M1 3Q3 0 6 1 9 3 7 6L1 11H9', 'M1 2Q7-1 8 3 8 5 4 6 9 6 8 9 6 12 1 10', 'M7 11V1L1 8H9', 'M8 1H2L1 5Q8 4 8 8 7 12 1 10', 'M7 1Q0 5 2 9 5 13 8 9 8 5 2 7'];
  function stripes(c, big, say) {
    const g = c.getContext('2d'), small = document.createElement('canvas'); small.width = small.height = 128; let map, lines = null, pen = 1, note = '', job = 0;
    function draw() {
      if (!map) { g.fillStyle = '#777'; g.fillRect(0, 0, c.width, c.height); return; }
      const W = c.width, H = c.height, k = Math.max(W, H) / 128, ox = (W - 128 * k) / 2, oy = (H - 128 * k) / 2; g.imageSmoothingEnabled = false; g.drawImage(small, ox, oy, 128 * k, 128 * k);
      if (!lines) return;
      g.strokeStyle = '#ff2b2b'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(3, k * 1.5);
      const X = x => ox + x * k, Y = y => oy + y * k, n = lines.length, upto = pen * (n + 1);
      lines.forEach((l, i) => { const f = Math.min(1, Math.max(0, upto - i)); if (!f) return; const dx = (l.xe - l.xs) * f, dy = (l.ye - l.ys) * f, b = (i % 2 ? 1.1 : -1.1); g.beginPath(); g.moveTo(X(l.xs - .6), Y(l.ys - 2)); g.quadraticCurveTo(X(l.xs + dx / 2 + b), Y(l.ys + dy / 2), X(l.xs + dx + .8), Y(l.ys + dy + 2 * f)); g.stroke(); });
      if (upto > n && note !== '') {
        const s = k * (big ? 1.6 : 2), px = W * .08, py = H * .08; g.save(); g.translate(px, py); g.lineWidth /= s; g.scale(s, s);
        g.stroke(new Path2D(DIGIT[note] || '')); g.beginPath(); g.ellipse(5, 6, 8.4, 9, -.15, -.6, 5.9); g.stroke(); g.restore();
      }
    }
    async function show(kind, m) {
      const mine = ++job, csm = await network(); if (mine !== job) return; map = m || csm.newMap(kind); if (!m && kind === 'clean') for (let i = 0; i < 40 && map.label.n < 2; i++) map = csm.newMap('clean');
      const im = new ImageData(128, 128); map.img.forEach((v, i) => { const w = 238 - Math.min(1, v * 1.05) * 215; im.data.set([w, w, w * 1.02, 255], i * 4); }); small.getContext('2d').putImageData(im, 0, 0);
      lines = null; note = ''; draw(); const q = await csm.screen(map); if (mine !== job) return;
      if (q.clean < .5) { say?.(q.unstable > q.unclear ? 'It won’t count this one. A charge jumped halfway through the scan, so the bottom half has slid sideways.' : 'It won’t count this one, and honestly I can’t blame it.'); return; }
      const r = await csm.count(map); if (mine !== job) return; lines = r.lines.slice().sort((a, b) => a.xs - b.xs); note = r.n; pen = calm.matches ? 1 : 0;
      say?.(r.n === 0 ? 'No stripes, so no electrons. Nobody’s home.' : `${r.n} ${r.n === 1 ? 'stripe, so 1 electron' : `stripes, so ${r.n} electrons`}.`);
      const t0 = performance.now(); while (pen < 1) { const t = await new Promise(requestAnimationFrame); if (mine !== job) return; pen = Math.min(1, (t - t0) / (380 * (lines.length + 1))); draw(); } draw();
    }
    if (!big) { const auto = loop(async on => { if (!map) await show('clean'); while (on() && !calm.matches) { await wait(5200); if (on()) await show('clean'); } }); return { start: auto.start, stop: auto.stop, resize: draw }; }
    return { start() { if (!map) show('clean'); }, stop() {}, resize: draw, buttons: [button('Another one', () => show()), button('Bump the table', async () => { const csm = await network(); if (map) show('', csm.jump(map, 60, 9)); })] };
  }

  /* ---- factoring 35 on bigger and bigger grids ---- */
  function ft(c, big) {
    const g = c.getContext('2d'), D = [[9, .006], [11, .288], [13, .703], [15, .775], [17, .794], [19, .79]];
    function draw() {
      const W = c.width, H = c.height, tall = H > W * .8, k = W / (c.clientWidth || W), s = big ? Math.max(W / 620, k * .98) : W / 360, L = 22 * s, Rr = 22 * s, B = H - (tall ? 60 : 34) * s, top = (tall ? 90 : 46) * s, X = i => L + 14 * s + (W - L - Rr - 28 * s) * i / (D.length - 1), Y = v => B - (B - top) * v / .79;
      g.fillStyle = '#ff9a2e'; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = INK; g.lineWidth = 2.5 * s;
      g.setLineDash([2 * s, 7 * s]); g.lineCap = 'round'; g.beginPath(); g.moveTo(L, Y(.79)); g.lineTo(W - Rr, Y(.79)); g.stroke(); g.setLineDash([]);
      g.font = `700 ${16 * s}px ${FONT}`; g.textAlign = 'left'; g.fillText('a perfect machine, 79%', L, Y(.79) - (tall ? 34 : 14) * s);
      g.lineWidth = 6 * s; g.lineJoin = 'round'; g.beginPath(); D.forEach(([, v], i) => g[i ? 'lineTo' : 'moveTo'](X(i), Y(v))); g.stroke();
      g.textAlign = 'center'; D.forEach(([d, v], i) => { g.fillStyle = INK; g.beginPath(); g.arc(X(i), Y(v), 9 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(i), Y(v), 4.5 * s, 0, 7); g.fill(); g.fillStyle = INK; g.font = `500 ${15 * s}px ${FONT}`; g.fillText(d, X(i), B + 25 * s); });
      g.font = `700 ${15 * s}px ${FONT}`; [[0, '0.6%'], [1, '29%'], [2, '70%']].forEach(([i, t]) => { g.textAlign = i ? 'left' : 'center'; g.fillText(t, X(i) + (i ? 15 * s : tall ? -11 * s : 0), Y(D[i][1]) + (i ? 14 * s : -18 * s)); });
      if (big) { g.font = `500 ${16 * s}px ${FONT}`; g.textAlign = 'left'; g.fillText('grid size', L, B + 48 * s); }
    }
    return { start: draw, stop() {}, resize: draw };
  }

  /* ---- 966 dead ideas ---- 42 × 23 = 966 ---- */
  function deleted(c, big, say) {
    const N = 966, g = c.getContext('2d'), alive = new Float32Array(N); let label = !big;
    function draw() {
      const W = c.width, H = c.height, cols = W >= H * 1.2 ? 42 : W * 1.2 <= H ? 23 : 31, rows = Math.ceil(N / cols), top = label ? H * .3 : 0, u = Math.min(W / (cols + 1), (H - top) / (rows + 1)), ox = (W - (cols - 1) * u) / 2, oy = top + (H - top - (rows - 1) * u) / 2;
      g.fillStyle = '#e9e9ee'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < N; i++) { const x = ox + i % cols * u, y = oy + Math.floor(i / cols) * u; if (alive[i]) { g.fillStyle = LEAF; g.beginPath(); g.arc(x, y, u * .38, 0, 7); g.fill(); } else { g.strokeStyle = '#8a8d99'; g.lineWidth = Math.max(1, u * .13); const r = u * .24; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); } }
      if (label) { g.fillStyle = INK; g.textAlign = 'left'; g.font = `800 ${W * .118}px ${FONT}`; g.fillText('Recently', W * .07, H * .145); g.fillText('deleted (966)', W * .07, H * .26); }
    }
    if (!big) { const auto = loop(async on => { draw(); while (on() && !calm.matches) { await wait(1500); if (!on()) return; const i = rnd(N); alive[i] = 1; draw(); await wait(700); alive[i] = 0; draw(); } }); return { start: auto.start, stop: auto.stop, resize: draw }; }
    const back = loop(async on => {
      const order = [...Array(N).keys()].sort(() => Math.random() - .5); alive.fill(1); draw(); say('Recovered 966 ideas.'); await wait(1100);
      const t0 = performance.now(); let k = 0; while (k < N) { const t = await new Promise(requestAnimationFrame); if (!on()) return; const f = calm.matches ? 1 : Math.min(1, (t - t0) / 3400), to = Math.floor(N * f * f); while (k < to) alive[order[k++]] = 0; draw(); if (k < N) say(`Checking them again. ${N - k} left.`); }
      say('Nope. All 966 are wrong for the same reasons as last time. No breakthrough yet.');
    });
    return { start: draw, stop() { back.stop(); alive.fill(0); }, resize: draw, buttons: [button('Recover all', () => back.start())] };
  }
  return { patch, trick, stripes, ft, deleted, calm };
})();
