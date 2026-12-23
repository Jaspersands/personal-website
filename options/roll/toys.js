/* The tiles that move. Each toy gets a canvas, is told whether it is the big one, and returns { start, stop, resize, buttons }.
   The surface code and the stripe counter are the real thing: Jasper's simulator in WebAssembly and a small network in a worker.
   If an engine doesn't arrive, the toy says so in one sentence and does what it can without it. */
window.Toys = (() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const RED = '#d3202a', NEON = '#f3ef2b', NAVY = '#1c2b55', LEAF = '#8cc63f', INK = '#111318', SKY = '#bfe0f7', PINK = '#ff9ec4', FONT = '"Atkinson Hyperlegible Next", "Segoe UI", sans-serif';
  const script = src => script[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
  const wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(requestAnimationFrame), rnd = n => Math.floor(Math.random() * n);
  const word = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] || String(n);
  const button = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.textContent = text; b.onclick = fn; return b; };
  /* a run token: start() hands out a fresh one, stop() kills it, loops check it */
  function loop(body) { let id = 0; return { start() { const me = ++id; body(() => me === id); }, stop() { id++; } }; }

  /* ---- the surface code: dots are qubits, and there is a check on every square between them ---- */
  const engine = () => engine.p ||= (async () => { await script('qec/engine.js'); await script('qec/sessions.js'); return QEC.load('qec/stabilizer_qec.wasm'); })();
  function patch(c, big, say) {
    const g = c.getContext('2d'); let D = 0, dots, checks, broken, fix = null, s = null, U = 1, ox = 0, oy = 0, timer = 0;
    function lay(d) {
      D = d; dots = []; checks = []; fix = null; if (s) s.free(); s = null; broken = new Uint8Array(D * D);
      for (let y = 1; y < 2 * D; y += 2) for (let x = 1; x < 2 * D; x += 2) dots.push({ x, y });
      for (let y = 0; y <= 2 * D; y += 2) for (let x = 0; x <= 2 * D; x += 2) { const odd = (x + y) / 2 % 2; if (odd ? y > 0 && y < 2 * D : x > 0 && x < 2 * D) checks.push({ x, y, blue: odd }); }
    }
    /* a white check lights up when an odd number of its corners is broken (this kind of break never bothers the blue ones) */
    const lit = t => { let odd = 0; if (!t.blue) for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = (t.x + a - 1) / 2, y = (t.y + b - 1) / 2; if (x >= 0 && y >= 0 && x < D && y < D) odd ^= broken[y * D + x]; } return odd; };
    const X = v => ox + (v + .5) * U, Y = v => oy + (v + .5) * U;
    function draw() {
      const W = c.width, H = c.height, tall = !big && H > W * 1.5, d = big ? 7 : tall ? 11 : 5; if (d !== D) lay(d);
      U = tall ? W / 10 : Math.min(W, H) / (2 * D + (big ? 1.2 : 2.4)); ox = (W - (2 * D + 1) * U) / 2; oy = (H - (2 * D + 1) * U) / 2 - (big || tall ? 0 : H * .03);
      g.fillStyle = SKY; g.fillRect(0, 0, W, H);
      for (const t of checks) {
        const x = X(t.x), y = Y(t.y); g.fillStyle = lit(t) ? NEON : t.blue ? NAVY : '#fff'; g.beginPath();
        if (t.x === 0) g.arc(X(1), y, U, Math.PI / 2, Math.PI * 1.5); else if (t.x === 2 * D) g.arc(X(2 * D - 1), y, U, -Math.PI / 2, Math.PI / 2);
        else if (t.y === 0) g.arc(x, Y(1), U, Math.PI, 0); else if (t.y === 2 * D) g.arc(x, Y(2 * D - 1), U, 0, Math.PI);
        else g.rect(x - U - .5, y - U - .5, 2 * U + 1, 2 * U + 1);
        g.fill();
      }
      dots.forEach((q, i) => {
        const green = fix && fix.flips[i], hot = green || broken[i];
        g.beginPath(); g.arc(X(q.x), Y(q.y), U * (hot ? .52 : .3), 0, 7); g.fillStyle = green ? LEAF : hot ? RED : INK; g.fill();
        g.lineWidth = U * (hot ? .13 : .09); g.strokeStyle = hot ? INK : '#fff'; g.stroke();
      });
    }
    const hit = i => { broken[i] ^= 1; draw(); }, clear = () => { broken.fill(0); fix = null; draw(); };
    async function decode() {
      const e = await engine(); s ||= QECSessions.create(e.rawExports, D); s.clear(); broken.forEach((b, i) => { if (b) s.toggle(i, 'X'); });
      const r = s.decode(); fix = { flips: r.cx, lost: r.logical }; draw();
    }
    const auto = loop(async on => {
      draw(); if (calm.matches) return; const works = await engine().then(() => true, () => false);
      while (on()) {
        await wait(1100); if (!on()) return; clear();
        const near = dots.map((q, i) => i).filter(i => X(dots[i].x) > U && X(dots[i].x + 2) < c.width - U && dots[i].x < 2 * D - 1 && Y(dots[i].y) > U && Y(dots[i].y) < c.height * .74), i = near[rnd(near.length)];
        hit(i); await wait(260); if (!on()) return clear(); hit(i + 1);
        if (Math.random() < .5) { await wait(260); if (!on()) return clear(); hit(near[rnd(near.length)]); }
        await wait(1000); if (!on()) return clear(); if (works) { await decode(); await wait(950); } clear();
      }
    });
    if (!big) return { start: auto.start, stop: auto.stop, resize: draw };

    const count = () => broken.reduce((a, b) => a + b, 0), noticed = () => checks.filter(lit).length, buttons = [button('Break a few', () => some()), button('Four side by side', () => four())];
    engine().catch(() => { say('The decoder didn’t load, so nobody will clean this up. You can still break things.'); buttons.forEach(b => b.remove()); });
    function tap(i) {
      if (fix) clear(); hit(i); clearTimeout(timer); const n = count(), k = noticed(); if (!n) return say('Nothing is broken any more. Tap a dot.');
      say(`${word(n)} broken. ${k ? `${word(k)} check${k > 1 ? 's' : ''} noticed.` : 'Not one check noticed.'}`); timer = setTimeout(mend, 1700);
    }
    async function mend() {
      try { await decode(); } catch { return; }
      const quiet = !noticed();
      say(fix.lost ? quiet ? 'Not one check noticed, and the qubit is gone. That’s the nightmare version.' : 'All the checks are happy and the answer is wrong. That’s a logical error, the thing I’m trying to prevent.'
        : quiet ? 'Not one check noticed, and for once it didn’t matter.' : 'Green is the decoder’s guess, and it guessed right. Nobody will ever know.');
      timer = setTimeout(clear, 3200);
    }
    const some = () => { clear(); const row = rnd(D), col = rnd(D - 1); tap(row * D + col); tap(row * D + col + 1); const i = rnd(D * D); if (Math.random() < .6 && !broken[i]) tap(i); };
    const four = () => { clear(); const row = rnd(D), col = rnd(D - 3); for (let k = 0; k < 4; k++) tap(row * D + col + k); };
    c.addEventListener('click', e => {
      const r = c.getBoundingClientRect(), k = c.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; let best = -1, far = (U * 1.6) ** 2;
      dots.forEach((q, i) => { const m = (X(q.x) - x) ** 2 + (Y(q.y) - y) ** 2; if (m < far) { far = m; best = i; } }); if (best >= 0) tap(best);
    });
    return { start: draw, stop() { clearTimeout(timer); clear(); }, resize: draw, buttons };
  }

  /* ---- same dots, different order: a ring of 17, visited in strides ---- */
  function trick(c, big, say) {
    const P = 17, g = c.getContext('2d'), sum = k => (1 + k * k) % P; let step = big ? 1 : 3, drawn = P, mark = sum(step);
    const at = (i, far = 1) => { const a = i / P * Math.PI * 2 - Math.PI / 2, r = Math.min(c.width, c.height) * (big ? .39 : .36) * far; return [c.width / 2 + Math.cos(a) * r, c.height / 2 + Math.sin(a) * r - (big ? 0 : c.height * .05)]; };
    const dot = (p, r) => { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); };
    function draw() {
      const w = Math.min(c.width, c.height), whole = Math.floor(drawn); g.fillStyle = PINK; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = g.fillStyle = RED; g.lineWidth = w * .013; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...at(0)); for (let k = 1; k <= whole; k++) g.lineTo(...at(k * step % P));
      if (drawn > whole) { const [ax, ay] = at(whole * step % P), [bx, by] = at((whole + 1) * step % P), f = drawn - whole; g.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); }
      if (big && drawn >= P && !sum(step)) g.fill('evenodd'); g.stroke(); g.fillStyle = INK;
      for (let i = 0; i < P; i++) { dot(at(i), w * (i || big ? .017 : .026)); g.fill(); }
      if (!big) return;
      const k = c.width / (c.clientWidth || c.width); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `500 ${Math.max(14 * k, w * .03)}px ${FONT}`; for (let i = 0; i < P; i++) g.fillText(i, ...at(i, 1.19));
      g.lineWidth = w * .011; g.strokeStyle = INK; dot(at(0), w * .05); g.stroke(); dot(at(mark), w * .036); g.fill();
    }
    const trace = async on => {
      const from = mark, to = sum(step), t0 = performance.now(), T = big ? 1300 : 2600; if (calm.matches) { drawn = P; mark = to; draw(); return; }
      for (;;) { const t = await frame(); if (!on()) return; const f = Math.min(1, Math.max(0, (t - t0) / T)); drawn = P * f; mark = from + ((to - from + P * 1.5) % P - P / 2) * (1 - (1 - f) ** 3); draw(); if (f >= 1) { mark = to; draw(); return; } }
    };
    if (!big) { const auto = loop(async on => { draw(); while (on() && !calm.matches) { await wait(1300); if (!on()) return; step = step % 8 + 1; if (step < 2) step = 2; await trace(on); } }); return { start: auto.start, stop: auto.stop, resize: draw }; }
    const one = loop(trace), every = ['', 'every dot', 'Every second dot', 'Every third dot', 'Every fourth dot', 'Every fifth dot', 'Every sixth dot', 'Every seventh dot', 'Every eighth dot'];
    const where = { 2: '', 3: '', 4: ', which on this ring is zero. Two copies instead of 17. That’s the trick.', 5: ', which goes once around and lands on 9. You had it.', 6: ', which lands on 3.', 7: ', which lands on 16. So close.', 8: ', which lands on 14.' };
    const more = button('Stretch it more', () => set(step % 8 + 1)), less = button('Less', () => set((step + 6) % 8 + 1));
    function set(k) { step = k; say(step === 1 ? 'Not stretched yet. 1 + 1 = 2.' : `${every[step]}. 1 + ${step} × ${step} = ${1 + step * step}${where[step] || '.'}`); one.start(); }
    c.addEventListener('click', () => set(step % 8 + 1));
    return { start: () => set(1), stop: one.stop, resize: draw, buttons: [more, less] };
  }

  /* ---- counting stripes, with a red pen. The wall shows eight pictures the network has already marked; it loads only when this is opened ---- */
  const network = () => network.p ||= (async () => { for (const f of ['csm-gen.js', 'csm-decode.js', 'csm-client.js']) await script('csm/' + f); return CSM.create('csm/'); })();
  const marked = [[[47,109,65,29],[60,110,73,33],[73,110,90,24],[84,111,101,31],[96,112,113,33]],[[51,94,45,43],[61,96,57,44],[70,97,64,41]],[[56,99,56,28],[69,96,66,20],[80,96,81,26],[95,97,95,18]],[[40,119,44,54],[51,119,55,57]],[[21,118,6,53],[43,119,31,52],[59,116,46,52],[79,119,69,55],[100,117,87,48],[116,118,103,57]],[[43,126,55,48],[54,124,62,49],[63,124,75,51]],[[30,123,22,60],[48,123,39,53],[66,122,55,52],[86,122,79,51],[105,125,96,60]],[[49,121,37,49],[61,121,46,46],[71,120,57,45],[82,122,68,46]]];
  const sheet = () => sheet.p ||= new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = 'img/t/stripes.webp'; });
  const DIGIT = ['M5 1Q1 1 1 6 1 11 5 11 9 11 9 6 9 1 5 1', 'M3 3 6 1V11', 'M1 3Q3 0 6 1 9 3 7 6L1 11H9', 'M1 2Q7-1 8 3 8 5 4 6 9 6 8 9 6 12 1 10', 'M7 11V1L1 8H9', 'M8 1H2L1 5Q8 4 8 8 7 12 1 10', 'M7 1Q0 5 2 9 5 13 8 9 8 5 2 7', 'M1 1H9L4 11'];
  function stripes(c, big, say) {
    const g = c.getContext('2d'), pic = document.createElement('canvas'); pic.width = pic.height = 128; let map = null, counted = false, lines = null, pen = 1, tally = -1, job = 0, next = 0, live = null;
    function draw() {
      const W = c.width, H = c.height; if (tally < 0 && !lines && !draw.any) { g.fillStyle = '#c9cace'; g.fillRect(0, 0, W, H); return; }
      /* the picture is square and the canvas often isn't, so it slides until the stripes are in the middle and none gets cut off */
      const k = Math.max(W, H) / 128, on = map ? map.label.lines : lines || [], off = (size, a, b) => { const v = on.flatMap(l => [l[a], l[b]]), mid = v.length ? (Math.min(...v) + Math.max(...v)) / 2 : 64; return Math.min(0, Math.max(size - 128 * k, size / 2 - mid * k)); };
      const ox = off(W, 'xs', 'xe'), oy = off(H, 'ys', 'ye'); g.imageSmoothingEnabled = false; g.drawImage(pic, ox, oy, 128 * k, 128 * k);
      if (!lines) return; const x = v => ox + v * k, y = v => oy + v * k, n = lines.length, upto = pen * (n + 1);
      g.strokeStyle = '#ff2b2b'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(3, k * 1.5);
      lines.forEach((l, i) => { const f = Math.min(1, Math.max(0, upto - i)), dx = (l.xe - l.xs) * f, dy = (l.ye - l.ys) * f, b = i % 2 ? 1.1 : -1.1; if (!f) return; g.beginPath(); g.moveTo(x(l.xs - .6), y(l.ys - 2)); g.quadraticCurveTo(x(l.xs + dx / 2 + b), y(l.ys + dy / 2), x(l.xs + dx + .8), y(l.ys + dy + 2 * f)); g.stroke(); });
      if (upto > n && DIGIT[tally]) { const s = Math.min(W, H) / 128 * (big ? 1.6 : 2); g.save(); g.translate(Math.min(W, H) * .09, Math.min(W, H) * .09); g.lineWidth /= s; g.scale(s, s); g.stroke(new Path2D(DIGIT[tally])); g.beginPath(); g.ellipse(5, 6, 8.4, 9, -.15, -.6, 5.9); g.stroke(); g.restore(); }
    }
    async function write(mine, found) {
      lines = found.sort((a, b) => a.xs - b.xs); tally = lines.length; pen = calm.matches ? 1 : 0; const t0 = performance.now();
      while (pen < 1) { const t = await frame(); if (mine !== job) return; pen = Math.min(1, Math.max(0, t - t0) / (380 * (tally + 1))); draw(); } draw();
    }
    const total = n => say(n ? `Synthetic picture. ${word(n)} ${n === 1 ? 'stripe, so one electron' : `stripes, so ${word(n).toLowerCase()} electrons`}.` : 'Synthetic picture. No stripes, so no electrons. Nobody’s home.');
    async function stored() {
      const mine = ++job; counted = false; const m = await sheet(), tall = c.height > c.width * 1.5; let i; do i = next++ % marked.length; while (tall && ![1, 2, 3, 5, 7].includes(i)); if (mine !== job) return;
      map = null; pic.getContext('2d').drawImage(m, i * 128, 0, 128, 128, 0, 0, 128, 128); draw.any = true; const found = marked[i].map(([xs, ys, xe, ye]) => ({ xs, ys, xe, ye })); if (big) total(found.length); await write(mine, found);
    }
    async function fresh(m) {
      const mine = ++job; map = m || live.newMap(); counted = false; const im = new ImageData(128, 128); map.img.forEach((v, i) => { const w = 238 - Math.min(1, v * 1.05) * 215; im.data.set([w, w, w * 1.02, 255], i * 4); }); pic.getContext('2d').putImageData(im, 0, 0); draw.any = true;
      lines = null; tally = -1; draw(); const q = await live.screen(map); if (mine !== job) return;
      if (q.clean < .5) return say(q.unstable > q.unclear ? 'It won’t count this one. It thinks a charge jumped during the scan.' : 'It won’t count this one, and honestly I can’t blame it.');
      const r = await live.count(map); if (mine !== job) return; counted = true; total(r.n); await write(mine, r.lines.slice());
    }
    if (!big) { const auto = loop(async on => { try { await stored(); while (on() && !calm.matches) { await wait(5200); if (on()) await stored(); } } catch { draw(); } }); return { start: auto.start, stop: auto.stop, resize: draw }; }
    const another = button('Another one', () => live ? fresh() : stored().catch(() => {}));
    /* everything below one row shifts sideways, and that row has to cross the stripes or nobody would see it */
    const bump = button('Bump the table', async () => { const m = counted ? map : live.newMap('clean'), l = counted ? lines : (await live.count(m)).lines, y = l.length ? l.reduce((s, q) => s + q.ys + q.ye, 0) / l.length / 2 : 60; fresh(live.jump(m, Math.round(y), 9)); });
    return {
      start() {
        bump.disabled = !live; stored().catch(() => say('The pictures didn’t load, sorry. Imagine some stripes.'));
        network().then(n => { live = n; bump.disabled = false; }, () => { bump.remove(); say('The network didn’t load, so these are pictures it marked earlier.'); });
      }, stop() { job++; }, resize: draw, buttons: [another, bump]
    };
  }

  /* ---- factoring 35 on bigger and bigger grids ---- */
  function ft(c, big) {
    const g = c.getContext('2d'), D = [[9, .006], [11, .288], [13, .703], [15, .775], [17, .794], [19, .79]];
    function draw() {
      const W = c.width, H = c.height, k = W / (c.clientWidth || W), s = big ? Math.max(W / 620, k * .98) : W / 360, L = 22 * s, R = 22 * s, B = H - (big ? 60 : 34) * s, top = (big ? 90 : 46) * s, in_ = (big ? 30 : 14) * s, X = i => L + in_ + (W - L - R - in_ - 14 * s) * i / (D.length - 1), Y = v => B - (B - top) * v / .79;
      g.fillStyle = '#ff9a2e'; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = INK; g.lineWidth = 2.5 * s;
      g.setLineDash([2 * s, 7 * s]); g.lineCap = 'round'; g.beginPath(); g.moveTo(L, Y(.79)); g.lineTo(W - R, Y(.79)); g.stroke(); g.setLineDash([]);
      g.font = `700 ${16 * s}px ${FONT}`; g.textAlign = 'left'; g.fillText('a perfect machine, 79%', L, Y(.79) - (big ? 34 : 14) * s);
      g.lineWidth = 6 * s; g.lineJoin = 'round'; g.beginPath(); D.forEach(([, v], i) => g[i ? 'lineTo' : 'moveTo'](X(i), Y(v))); g.stroke();
      g.textAlign = 'center'; D.forEach(([d, v], i) => { g.fillStyle = INK; g.beginPath(); g.arc(X(i), Y(v), 9 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(i), Y(v), 4.5 * s, 0, 7); g.fill(); g.fillStyle = INK; g.font = `500 ${15 * s}px ${FONT}`; g.fillText(d, X(i), B + 25 * s); });
      g.font = `700 ${15 * s}px ${FONT}`; [[0, '0.6%'], [1, '29%'], [2, '70%']].forEach(([i, t]) => { const beside = big || i; g.textAlign = beside ? 'left' : 'center'; g.fillText(t, X(i) + (beside ? 15 * s : 0), Y(D[i][1]) + (beside ? 14 * s : -18 * s)); });
      if (big) { g.font = `500 ${16 * s}px ${FONT}`; g.textAlign = 'left'; g.fillText('grid size', L, B + 48 * s); }
    }
    return { start: draw, stop() {}, resize: draw };
  }

  /* ---- 966 dead ideas ---- 42 × 23 = 966 ---- */
  function deleted(c, big, say) {
    const N = 966, g = c.getContext('2d'), alive = new Uint8Array(N);
    function draw() {
      const W = c.width, H = c.height, top = big ? 0 : H * .34, shape = W / (H - top), cols = shape > 1.35 ? 42 : shape < .8 ? 23 : 31, rows = Math.ceil(N / cols), u = Math.min(W / (cols + 1), (H - top) / (rows + 1)), ox = (W - (cols - 1) * u) / 2, oy = top + (H - top - (rows - 1) * u) / 2;
      g.fillStyle = '#e9e9ee'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < N; i++) { const x = ox + i % cols * u, y = oy + Math.floor(i / cols) * u; if (alive[i]) { g.fillStyle = LEAF; g.beginPath(); g.arc(x, y, u * .38, 0, 7); g.fill(); } else { g.strokeStyle = '#8a8d99'; g.lineWidth = Math.max(1, u * .13); const r = u * .24; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); } }
    }
    if (!big) { const auto = loop(async on => { draw(); while (on() && !calm.matches) { await wait(1500); if (!on()) return; const i = rnd(N); alive[i] = 1; draw(); await wait(700); alive[i] = 0; draw(); } }); return { start: auto.start, stop: auto.stop, resize: draw }; }
    const back = loop(async on => {
      const order = [...Array(N).keys()].sort(() => Math.random() - .5); alive.fill(1); draw(); say('Recovered 966 ideas.'); await wait(1100); if (!on()) return;
      const t0 = performance.now(); let k = 0; while (k < N) { const t = await frame(); if (!on()) return; const f = calm.matches ? 1 : Math.min(1, Math.max(0, t - t0) / 3400), to = Math.floor(N * f * f); while (k < to) alive[order[k++]] = 0; draw(); if (k < N) say(`Checking them again. ${N - k} left.`, true); }
      say('Nope. All 966 are wrong for the same reasons as last time. No breakthrough yet.');
    });
    return { start: draw, stop() { back.stop(); alive.fill(0); }, resize: draw, buttons: [button('Recover all', () => back.start())] };
  }
  return { patch, trick, stripes, ft, deleted };
})();
