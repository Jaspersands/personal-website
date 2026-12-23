/* placemat.js: four puzzles and a box of crayons.
   1. star polygons and the paper's trick   2. a real surface code decoder on a pizza
   3. the thesis demo networks              4. a word search */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)'), NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const svg = (t, a, x) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (x != null) n.textContent = x; return n; };
  const RED = '#D8232A', BLUE = '#1E5FB4', GREEN = '#1F9152', ORANGE = '#EE7A1B', PURPLE = '#7A3E9D', BROWN = '#7B4A26', PINK = '#E0518B', TEAL = '#138F95';
  const BOX = [RED, BLUE, GREEN, ORANGE, PURPLE, TEAL, PINK, BROWN];

  /* ── wax on paper: strokes drawn a few times over, then rubbed through the tooth of the paper ── */
  const tooth = (function () {
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), v = new Float32Array(n * n);
    for (const [s, w] of [[128, .62], [64, .30], [20, .22]]) { const a = Array.from({ length: s * s }, () => Math.random()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * s, t = y / n * s, i = u | 0, j = t | 0, f = u - i, h = t - j, p = (a, b, k) => a + (b - a) * k; v[y * n + x] += w * p(p(a[j * s + i], a[j * s + (i + 1) % s], f), p(a[(j + 1) % s * s + i], a[(j + 1) % s * s + (i + 1) % s], f), h); } }
    for (let i = 0; i < n * n; i++) { const a = Math.max(0, Math.min(1, (v[i] - .36) * 4.2)); im.data[i * 4 + 3] = 60 + a * 195; } g.putImageData(im, 0, 0); return c;
  })();
  function Crayon(canvas) {
    const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, tmp = document.createElement('canvas'), dry = document.createElement('canvas'); tmp.width = dry.width = W; tmp.height = dry.height = H; const t = tmp.getContext('2d'), d = dry.getContext('2d'); let pat = null;
    function lay(ctx, pts, color, w, u) { // pts: polyline, u: how much of it so far
      let L = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
      const stop = L * u; t.clearRect(0, 0, W, H); t.globalCompositeOperation = 'source-over'; t.strokeStyle = color; t.lineCap = t.lineJoin = 'round'; let tip = pts[0];
      for (const [k, a, off] of [[1, .62, 0], [.72, .55, .16], [.42, .5, -.2]]) { t.globalAlpha = a; t.lineWidth = w * k; t.beginPath(); t.moveTo(pts[0][0] + off * w, pts[0][1] - off * w);
        for (let i = 1; i < pts.length && acc[i - 1] < stop; i++) { const f = Math.min(1, (stop - acc[i - 1]) / (acc[i] - acc[i - 1] || 1)), x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f; tip = [x, y]; t.lineTo(x + off * w, y - off * w); } t.stroke(); }
      t.globalAlpha = 1; t.globalCompositeOperation = 'destination-in'; pat = pat || t.createPattern(tooth, 'repeat'); t.fillStyle = pat; t.fillRect(0, 0, W, H); t.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(tmp, 0, 0); ctx.restore(); return tip;
    }
    return { g, wet(pts, c, w, u) { g.clearRect(0, 0, W, H); g.drawImage(dry, 0, 0); return lay(g, pts, c, w, u); }, keep(pts, c, w) { lay(d, pts, c, w, 1); g.clearRect(0, 0, W, H); g.drawImage(dry, 0, 0); }, clear() { d.clearRect(0, 0, W, H); g.clearRect(0, 0, W, H); } };
  }
  // a hand doesn't draw straight lines
  function shaky(a, b, n, amp) { const o = [], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, p = Math.random() * 6, q = .6 + Math.random(); for (let i = 0; i <= n; i++) { const u = i / n, k = Math.sin(u * Math.PI) * amp * (Math.sin(u * 5 * q + p) * .7 + (Math.random() - .5) * .5); o.push([a[0] + dx * u - dy / L * k, a[1] + dy * u + dx / L * k]); } return o; }

  /* ── 1. connect the dots ── */
  (function dots() {
    const cv = $('dots-c'), stage = cv.parentElement, cr = Crayon(cv), C = 320, R = 236, best = { 5: 2, 7: 3, 11: 3, 13: 2 };
    const art = svg('svg', { viewBox: '0 0 640 640', class: 'dots__ring', 'aria-hidden': 'true' }), ring = svg('g', {}), penny = svg('g', { class: 'penny' }), stick = el('div', 'dots__crayon'); art.append(ring, penny); stick.append(el('i')); stage.append(art, stick);
    penny.innerHTML = '<ellipse cx="3" cy="5" rx="22" ry="21" fill="rgba(50,20,10,.28)"/><circle r="21" fill="#C9743A"/><circle r="21" fill="none" stroke="#8A4419" stroke-width="2.500"/><circle r="16.500" fill="none" stroke="#E9A673" stroke-width="1.500"/><path d="M-13-9A16 16 0 0 1 4-15" fill="none" stroke="#FBD9BE" stroke-width="3.500" stroke-linecap="round"/><text y="8" text-anchor="middle" font-size="22" font-weight="800" fill="#6B300E" font-family="Libre Franklin,Arial,sans-serif">1¢</text>';
    let p = 5, sum = 0, used = [], busy = 0; const at = (i, r) => { const a = i / p * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * (r || R), C + Math.sin(a) * (r || R)]; };
    const putPenny = i => { const [x, y] = at(i, R + 62); penny.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
    function setup(n, first) {
      p = n; sum = 0; used = []; busy++; cr.clear(); ring.replaceChildren(); stick.style.opacity = 0;
      for (let i = 0; i < p; i++) { const [x, y] = at(i), [u, v] = at(i, R + 28); ring.append(svg('circle', { cx: x, cy: y, r: 9.5, fill: i ? '#1c2a57' : RED })); ring.append(svg('text', { x: u, y: v + 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, fill: i ? '#1c2a57' : RED }, String(i))); }
      putPenny(0); const s = $('dots-steps'); s.replaceChildren(...Array.from({ length: (p - 1) / 2 }, (_, i) => { const b = el('button', '', String(i + 1)); b.type = 'button'; b.addEventListener('click', () => { $('dots-score').setAttribute('aria-live', 'polite'); if (window.Kitchen) Kitchen.scribble(); draw(i + 1); }); return b; }));
      document.querySelectorAll('.dots__p button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === p));
      $('dots-score').textContent = first ? '' : `A clean sheet with ${p} dots. The penny is back at the top.`; cv.setAttribute('aria-label', `A ring of ${p} dots to join with crayon`);
    }
    function tell() {
      const s = $('dots-score'), eq = used.map(k => k + '²').join(' + '), v = used.reduce((a, k) => a + k * k, 0), n = used.length, words = ['', 'one star', 'two stars', 'three stars', 'four stars', 'five stars', 'six stars'];
      if (mine) { s.textContent = `I drew the first one, counting by 2. The penny moved 4 dots, so it’s on dot 4. How do you get it home?`; return; }
      if (sum) { s.textContent = `${eq} = ${v}. The penny is on dot ${sum}. Keep going.`; return; }
      const w = words[n] || n + ' stars'; s.textContent = `${eq} = ${v}, and that’s home. You did it in ${w}. ` + (used.every(k => k === 1) ? `That’s the old way: one star for every dot. Try skipping some.` : n > best[p] ? `It can be done in ${best[p]}.` : `Nobody can do it in fewer. Counting only by 1 would have taken ${p}.`);
    }
    let mine = false; // the first star is mine, to show how it goes
    function draw(k, example) {
      mine = !!example;
      if (!sum && used.length) { used = []; cr.clear(); }
      const id = ++busy, color = BOX[used.length % BOX.length]; used.push(k); const from = sum; sum = (sum + k * k) % p;
      let pts = []; for (let i = 0; i < p; i++) pts = pts.concat(shaky(at(i * k % p), at((i + 1) * k % p), 9, 5));
      if (calm.matches) { cr.keep(pts, color, 13); putPenny(sum); tell(); return; }
      const T = 420 + p * 120, t0 = performance.now(), hops = k * k; stick.style.setProperty('--wax', color); let kept = false;
      (function step(now) {
        const u = Math.min(1, (now - t0) / T);
        if (id !== busy) { if (!kept && used.length) cr.keep(pts, color, 13); return; }
        if (u < 1) { const [x, y] = cr.wet(pts, color, 13, u); stick.style.opacity = 1; stick.style.transform = `translate(${x / 640 * stage.clientWidth}px,${y / 640 * stage.clientWidth}px) rotate(${28 + Math.sin(now * .012) * 5}deg)`; requestAnimationFrame(step); return; }
        if (!kept) { kept = true; cr.keep(pts, color, 13); stick.style.opacity = 0; }
        const v = Math.min(1, (now - t0 - T) / Math.min(1300, 160 * hops)), h = hops * v, i = Math.floor(h), f = h - i, a = from + i + f * f * (3 - 2 * f); putPenny(a); penny.firstChild.setAttribute('cy', 5 + Math.sin(f * Math.PI) * 9);
        if (v < 1) requestAnimationFrame(step); else { putPenny(sum); tell(); }
      })(t0);
    }
    document.querySelectorAll('.dots__p button').forEach(b => b.addEventListener('click', () => setup(+b.dataset.p))); $('dots-clear').addEventListener('click', () => setup(p)); setup(5, true);
    if (window.IntersectionObserver) { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); if (!used.length && p === 5) draw(2, true); } }, { threshold: .7 }); io.observe(cv); }
  })();

  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
  function whenNear(node, fn) { if (!window.IntersectionObserver) return fn(); const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '500px' }); io.observe(node); }

  /* ── the drawings at the top: tap one and somebody scribbles on it ── */
  document.querySelectorAll('.colorin').forEach(b => {
    const HUES = { pan: [RED, '#F0A21E', GREEN], waffle: ['#EE9A1B', BROWN, BLUE], toast: [BROWN, '#3B2A24', TEAL], duck: ['#F7C313', ORANGE, BLUE], bacon: [RED, PINK, PURPLE] }[b.dataset.color]; let cr = null, cv = null, n = 0, job = 0, last = null;
    function zigzag(cx, cy, rx, ry, turn, gap) { // up and down inside an oval, getting carried away at the ends
      const o = [], c = Math.cos(turn), s = Math.sin(turn), R = Math.max(rx, ry); let k = 1; for (let u = -R; u <= R; u += gap * (.75 + Math.random() * .5)) { const h = Math.sqrt(Math.max(0, 1 - (u / R) ** 2)) * R * (.9 + Math.random() * .22) + gap * .4, v = k * h; k = -k; const x = u * c - v * s, y = u * s + v * c; o.push([cx + x * rx / R, cy + y * ry / R]); } return o;
    }
    b.addEventListener('click', () => {
      if (!cv) { cv = document.createElement('canvas'); const r = b.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * 1.2 * k); cv.height = Math.round(r.height * 1.2 * k); b.append(cv); cr = Crayon(cv); }
      if (last) { cr.keep(...last); last = null; } if (n === 3) { n = 0; job++; cr.clear(); return; }
      const W = cv.width, H = cv.height, w = W * .032, spot = [[.5, .53, .36, .33, .6, W * .042], [.36 + Math.random() * .2, .42, .2, .2, -.5, W * .038], [.62, .66, .19, .15, 1.2, W * .036]][n], pts = zigzag(spot[0] * W, spot[1] * H, spot[2] * W, spot[3] * H, spot[4], spot[5]), c = HUES[n], id = ++job; n++; if (window.Kitchen) Kitchen.scribble();
      if (calm.matches) { cr.keep(pts, c, w); return; } last = [pts, c, w]; const T = 1000 - n * 130, t0 = performance.now(); (function step(now) { if (id !== job) return; const u = Math.min(1, (now - t0) / T); if (u < 1) { cr.wet(pts, c, w, u); requestAnimationFrame(step); } else { cr.keep(pts, c, w); last = null; } })(t0);
    });
  });

  /* two columns of puzzles, like a newspaper: number 4 moves up under number 2 */
  (function pack() { const a = $('dots'), b = $('pepperoni'), c = $('words'), wide = matchMedia('(min-width: 1000px)'); if (!window.ResizeObserver) return; const fit = () => { c.style.marginTop = wide.matches && a.offsetHeight ? Math.min(0, b.offsetHeight - a.offsetHeight) + parseFloat(getComputedStyle(b).marginTop) + 'px' : ''; }; const ro = new ResizeObserver(fit); ro.observe(a); ro.observe(b); wide.addEventListener('change', fit); })();

  /* ── 2. which pepperoni did it ── */
  (function pepperoni() {
    const stage = $('pep-stage'), say = t => { $('pep-say').textContent = t; }, U = 60, d = 5, S = U * d + 74, P = v => 37 + v * U / 2;
    let s = null, hidden = new Set(), mine = new Set(), lamps = [], peps = [], level = 1, wins = 0, over = false;
    const pic = svg('svg', { viewBox: `0 0 ${S} ${S}`, role: 'group', 'aria-label': 'A square pizza with five rows of five pepperoni and twelve small lights' });
    function build() {
      // a printed line drawing: crust, twelve lights, twenty-five pepperoni
      pic.append(svg('rect', { x: 9, y: 9, width: S - 18, height: S - 18, rx: 34, fill: '#F6B352', stroke: '#1c2a57', 'stroke-width': 3.5 }), svg('rect', { x: 23, y: 23, width: S - 46, height: S - 46, rx: 20, fill: '#FFF0B8', stroke: '#1c2a57', 'stroke-width': 2 }));
      s.stabs.forEach((t, i) => { if (t.type !== 'Z') return; const x = P(t.x), y = P(t.y), near = s.qubits.map((q, j) => [q, j]).filter(([q]) => Math.abs(q.x - t.x) === 1 && Math.abs(q.y - t.y) === 1);
        const g = svg('g', { class: 'lamp' }); near.forEach(([q]) => g.append(svg('path', { d: `M${x} ${y}L${P(q.x)} ${P(q.y)}`, class: 'lamp__wire' }))); g.append(svg('circle', { cx: x, cy: y, r: 25, class: 'lamp__glow' }), svg('circle', { cx: x, cy: y, r: 10.5, class: 'lamp__bulb' })); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + .39; g.append(svg('path', { d: `M${(x + Math.cos(a) * 14).toFixed(1)} ${(y + Math.sin(a) * 14).toFixed(1)}L${(x + Math.cos(a) * 20).toFixed(1)} ${(y + Math.sin(a) * 20).toFixed(1)}`, class: 'lamp__ray' })); } pic.append(g); lamps.push({ g, i, near: near.length }); });
      s.qubits.forEach((q, i) => { const x = P(q.x), y = P(q.y), row = (i / d | 0) + 1, col = i % d + 1, g = svg('g', { class: 'pepr', tabindex: i ? -1 : 0, role: 'button', 'aria-pressed': 'false', 'aria-label': `Pepperoni, row ${row}, number ${col}`, transform: `translate(${x} ${y})` });
        const a = i * 1.7; g.append(svg('circle', { r: 24, fill: 'transparent' })); const f = svg('g', { class: 'pepr__in' }); f.append(svg('circle', { r: 16.5, fill: '#D8402A', stroke: '#1c2a57', 'stroke-width': 2.4 }), svg('circle', { r: 11.5, fill: '#E8664A' }), svg('circle', { cx: Math.cos(a) * 6, cy: Math.sin(a) * 6, r: 2.4, fill: '#B22A1A' }), svg('circle', { cx: Math.cos(a + 2) * 5, cy: Math.sin(a + 2) * 5, r: 1.8, fill: '#B22A1A' }), svg('circle', { cx: Math.cos(a + 4) * 6.5, cy: Math.sin(a + 4) * 6.5, r: 2, fill: '#B22A1A' })); g.append(f, svg('path', { d: 'M0 2 9-27M4-27h11l-3 5 3 5H6', class: 'pepr__flag' }), svg('circle', { r: 21.5, class: 'pepr__ring' }));
        g.addEventListener('click', () => tap(i)); g.addEventListener('keydown', e => { const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -d, ArrowDown: d }[e.key]; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } else if (m) { e.preventDefault(); const j = i + m; if (j >= 0 && j < d * d) { peps.forEach(n => n.setAttribute('tabindex', -1)); peps[j].setAttribute('tabindex', 0); peps[j].focus(); } } }); pic.append(g); peps.push(g); });
      stage.replaceChildren(pic);
    }
    const lit = () => { const y = s.syndrome(); let n = 0; for (const l of lamps) { const on = !!y[l.i]; l.g.classList.toggle('on', on); n += on; } return n; };
    const count = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][n] || n;
    function fresh() {
      s.clear(); hidden = new Set(); mine = new Set(); over = false; for (const g of peps) { g.classList.remove('mine', 'was', 'turn'); g.setAttribute('aria-pressed', 'false'); }
      let guard = 0; do { s.clear(); hidden.clear(); while (hidden.size < level) hidden.add(Math.random() * d * d | 0); hidden.forEach(q => s.toggle(q, 'X')); } while (guard++ < 40 && (s.syndrome().reduce((a, b) => a + b, 0) < (level === 1 ? 2 : 1)));
      const n = lit(); say(level === 1 ? `${count(n)} lights came on, so one pepperoni got flipped. Which?` : `${count(n)} ${n === 1 ? 'light is' : 'lights are'} on. This time ${level === 2 ? 'two' : 'three'} pepperoni got flipped, maybe next to each other.`);
    }
    function finish(who) {
      over = true; hidden.forEach(q => peps[q].classList.add('was')); const same = hidden.size === mine.size && [...hidden].every(q => mine.has(q)), bad = s.decode().logical;
      if (bad) { say(`Every light is off, and it’s still wrong. ${who ? 'The decoder' : 'You'} joined the wrong ones up, and now nobody can tell. That’s the bad kind of mistake.`); return; }
      if (!who) { wins++; if (wins === 1 || wins === 3) level = Math.min(3, level + 1); }
      const one = hidden.size === 1 && mine.size === 1;
      say((who ? 'The decoder got it' : 'You got it') + (same ? (one ? '. Every light is off and that was the one.' : '. Every light is off and those were the ones.') : (one ? '. That isn’t the one that was flipped' : '. Those aren’t the ones that were flipped') + ', but the pizza is fixed all the same. That’s allowed.') + (who ? '' : ' Try another, they get harder.'));
    }
    function tap(i) {
      if (!s) return; if (over) { fresh(); return; } s.toggle(i, 'X'); if (mine.has(i)) mine.delete(i); else mine.add(i); const g = peps[i]; g.classList.toggle('mine', mine.has(i)); g.setAttribute('aria-pressed', mine.has(i)); g.classList.remove('turn'); void g.getBoundingClientRect(); g.classList.add('turn');
      const n = lit(); if (!n) finish(false); else say(`${count(n)} ${n === 1 ? 'light' : 'lights'} still on. ${mine.size >= level + 1 ? 'Tap one again to put it back.' : 'Keep looking.'}`);
    }
    $('pep-new').addEventListener('click', () => s && fresh());
    $('pep-help').addEventListener('click', () => { if (!s) return; if (over) fresh(); const r = s.decode(); r.cx.forEach((v, q) => { if (v) { s.toggle(q, 'X'); if (mine.has(q)) mine.delete(q); else mine.add(q); peps[q].classList.toggle('mine', mine.has(q)); peps[q].classList.remove('turn'); void peps[q].getBoundingClientRect(); peps[q].classList.add('turn'); } }); lit(); finish(true); });
    whenNear(stage, async () => { try { await script('qec/engine.js'); await script('qec/sessions.js'); const e = await QEC.load('qec/stabilizer_qec.wasm'); s = QECSessions.create(e.rawExports, d); build(); fresh(); } catch (x) { say('The oven didn’t start in this browser. The other three puzzles still work.'); } });
  })();

  /* ── 3. count the bacon ── */
  (function bacon() {
    const cv = $('bacon-c'), g = cv.getContext('2d'), go = $('bacon-go'), row = $('bacon-guess'), say = t => { $('bacon-say').textContent = t; }, cr = document.createElement('canvas'); cr.width = cr.height = 512; const over = Crayon(cr);
    let csm = null, map = null, base = null, you = 0, net = 0, old = 0, n = 0, busy = false;
    // fat to lean
    const ramp = [[0, 255, 243, 226], [.22, 255, 224, 196], [.42, 247, 176, 142], [.60, 219, 92, 70], [.80, 168, 38, 30], [1, 92, 16, 14]];
    const lut = new Uint8ClampedArray(256 * 3); for (let i = 0; i < 256; i++) { const v = i / 255; let k = 1; while (ramp[k][0] < v) k++; const a = ramp[k - 1], b = ramp[k], f = (v - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c++) lut[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; }
    function fry(m) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData(128, 128), v = [...m.img].sort((a, b) => a - b), lo = v[v.length * .02 | 0], hi = Math.max(lo + .25, v[v.length * .992 | 0]);
      m.img.forEach((q, i) => { const k = Math.max(0, Math.min(255, (q - lo) / (hi - lo) * 255)) | 0; im.data[i * 4] = lut[k * 3]; im.data[i * 4 + 1] = lut[k * 3 + 1]; im.data[i * 4 + 2] = lut[k * 3 + 2]; im.data[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); return c;
    }
    function show() { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(base, 0, 0, 512, 512); }
    // the first picture is an easy one: the clearest of a few with three to five stripes. After that you take what you get
    const some = () => { let m; do m = csm.newMap('clean'); while (!m.label.n && Math.random() < .7); return m; };
    function clear() {
      const see = m => { const L = m.label.lines, gap = Math.abs(L[1].xs - L[0].xs) / 2, at = (x, y) => m.img[Math.max(0, Math.min(127, Math.round(y))) * 128 + Math.max(0, Math.min(127, Math.round(x)))]; return Math.min(...L.map(l => { let s = 0; for (let i = 0; i < 24; i++) { const u = i / 40, x = l.xs + (l.xe - l.xs) * u, y = l.ys + (l.ye - l.ys) * u; s += at(x, y) - (at(x - gap, y) + at(x + gap, y)) / 2; } return s; })); };
      let best = null, top = -Infinity, tries = 0; while (tries++ < 60 && (tries < 16 || !best)) { const m = csm.newMap('clean'); if (m.label.n < 3 || m.label.n > 5) continue; const v = see(m); if (v > top) { top = v; best = m; } } return best || some();
    }
    async function next() {
      map = n ? some() : clear(); base = fry(map); over.clear(); show(); busy = false; say(n ? 'How many this time?' : 'How many? Count near the bottom, where they’re darkest.'); [...row.children].forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
    }
    async function guess(k, b) {
      if (busy) { if (b.disabled) return; } if (busy || !map) return; busy = true; b.setAttribute('aria-pressed', 'true'); [...row.children].forEach(x => { if (x.dataset.n) x.disabled = true; });
      const r = await csm.count(map), t = map.label.n; n++; you += k === t; net += r.n === t; old += r.classical === t;
      const lines = r.lines.map(l => shaky([l.xs * 4, l.ys * 4], [l.xe * 4, l.ye * 4], 8, 2.5)), T = 300, t0 = performance.now(), end = () => { lines.forEach(p => over.keep(p, BLUE, 9)); show(); g.drawImage(cr, 0, 0); };
      if (calm.matches || !lines.length) end(); else (function step(now) { const q = Math.max(0, now - t0) / T, i = Math.floor(q), u = q - i; if (i >= lines.length) { end(); return; } for (let j = 0; j < i; j++) if (!lines[j].kept) { over.keep(lines[j], BLUE, 9); lines[j].kept = 1; } show(); over.wet(lines[i], BLUE, 9, u); g.drawImage(cr, 0, 0); requestAnimationFrame(step); })(t0);
      say(`${t ? (k === t ? 'Yes' : 'Not quite') + `, there ${t === 1 ? 'is' : 'are'} ${t}.` : k ? 'Trick question. There are 0, it’s all background.' : 'Yes, there are 0. It’s all background.'} The network said ${r.n}. The old-fashioned way of counting said ${r.classical}. So far: you ${you} of ${n}, network ${net}, old way ${old}.`);
    }
    go.addEventListener('click', async () => {
      go.disabled = true; go.firstChild.textContent = 'Frying'; try {
        for (const f of ['csm-gen', 'csm-decode', 'csm-client']) await script(`csm/${f}.js`); csm = await CSM.create('csm/'); go.hidden = true; row.hidden = false;
        for (let i = 0; i < 8; i++) { const b = el('button', '', String(i)); b.type = 'button'; b.dataset.n = i; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => guess(i, b)); row.append(b); } const m = el('button', 'more', 'More bacon'); m.type = 'button'; m.addEventListener('click', next); row.append(m); await next();
      } catch (x) { go.disabled = false; go.firstChild.textContent = 'Put some bacon on'; say('The stove didn’t light in this browser. The other three puzzles still work.'); }
    });
    // something to look at before anyone presses the button: plain stripes, not a real map
    g.fillStyle = '#FFE9D2'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? 'rgba(214,92,70,.34)' : 'rgba(240,160,130,.34)'; g.lineWidth = 24 + (i * 37 % 17); g.beginPath(); for (let y = -20; y <= 540; y += 20) g.lineTo(18 + i * 60 + Math.sin(y * .016 + i * .4) * 13, y); g.stroke(); }
  })();

  /* ── 4. find the words ── */
  (function words() {
    const ROWS = ['QRRCGYS', 'PUALEGO', 'UABNNBK', 'OYDIPAE', 'OYRFTNT', 'SSPFUFC', 'SUDIYFH', 'EOULZGU', 'WACRNZP', 'LTKDACA', 'HSTEAKK'], W = 7, H = 11;
    const FIND = { // word: [x, y, dx, dy, what's true about it]
      QUBIT: [0, 0, 1, 1, 'QUBIT. Looking at one ruins it.'], SYDNEY: [0, 5, 1, -1, 'SYDNEY. Where the thesis is happening, until May 2027.'], BANFF: [5, 2, 0, 1, 'BANFF. 500 miles by bike, starting in Jasper.'], DUCK: [2, 6, 0, 1, 'DUCK. Won its challenge at MIT’s iQuHACK in 2026.'],
      RINGS: [2, 4, 1, -1, 'RINGS. Gymnastics, twelve years. Not the onion kind.'], STEAK: [1, 10, 1, 0, 'STEAK. Plain, alone on the plate.'], PIZZA: [2, 5, 1, 1, 'PIZZA. School lunch, every single day.'], LEGO: [3, 1, 1, 0, 'LEGO. Was offered as a bribe, in return for one bite.'],
      OATS: [1, 7, 0, 1, 'OATS. “I bring dry oats, specifically oat bran, with me everywhere I go.”'], KETCHUP: [6, 2, 0, 1, 'KETCHUP. There’s a bottle at the bottom of the page. Go on.']
    };
    const grid = $('words-grid'), list = $('words-list'), say = t => { $('words-say').textContent = t; }, cells = [], found = new Set(); let first = null; grid.style.gridTemplateColumns = `repeat(${W}, 1fr)`;
    const cv = document.createElement('canvas'); cv.width = W * 80; cv.height = H * 80; cv.className = 'words__wax'; const cr = Crayon(cv);
    ROWS.forEach((r, y) => { const line = el('div', 'words__row'); line.setAttribute('role', 'row'); [...r].forEach((c, x) => { const cell = el('div'); cell.setAttribute('role', 'gridcell'); const b = el('button', '', c); b.type = 'button'; b.tabIndex = x || y ? -1 : 0; b.setAttribute('aria-label', `${c}, row ${y + 1}, column ${x + 1}`); b.addEventListener('click', () => tap(x, y, b)); cell.append(b); line.append(cell); cells.push(b); }); grid.append(line); }); grid.append(cv);
    grid.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], i = cells.indexOf(document.activeElement); if (!m || i < 0) return; e.preventDefault(); const x = Math.max(0, Math.min(W - 1, i % W + m[0])), y = Math.max(0, Math.min(H - 1, (i / W | 0) + m[1])); cells[i].tabIndex = -1; cells[y * W + x].tabIndex = 0; cells[y * W + x].focus(); });
    Object.keys(FIND).forEach(w => { const li = el('li', '', w); li.id = 'w-' + w; list.append(li); });
    function loop(x0, y0, x1, y1) { // a wobbly ring round the word
      const a = [x0 * 80 + 40, y0 * 80 + 40], b = [x1 * 80 + 40, y1 * 80 + 40], t = Math.atan2(b[1] - a[1], b[0] - a[0]), o = [], r = 32; for (let i = 0; i <= 14; i++) { const u = t + Math.PI / 2 + i / 14 * Math.PI; o.push([a[0] + Math.cos(u) * r, a[1] + Math.sin(u) * r]); } const far = []; for (let i = 0; i <= 14; i++) { const u = t - Math.PI / 2 + i / 14 * Math.PI; far.push([b[0] + Math.cos(u) * r, b[1] + Math.sin(u) * r]); }
      return [...o, ...shaky(o[14], far[0], 8, 4), ...far, ...shaky(far[14], [o[0][0] + 5, o[0][1] + 4], 8, 4)];
    }
    function tap(x, y, b) {
      if (!first) { first = { x, y, b }; b.classList.add('picked'); b.setAttribute('aria-pressed', 'true'); say(`Starting at ${b.textContent}. Now the last letter.`); return; }
      const f = first; first = null; f.b.classList.remove('picked'); f.b.removeAttribute('aria-pressed'); if (f.x === x && f.y === y) { say(''); return; }
      for (const w in FIND) { const [a, c, dx, dy, t] = FIND[w], e = [a + dx * (w.length - 1), c + dy * (w.length - 1)]; if ((f.x === a && f.y === c && x === e[0] && y === e[1]) || (x === a && y === c && f.x === e[0] && f.y === e[1])) {
        if (found.has(w)) { say(t); return; } const color = BOX[found.size % BOX.length], pts = loop(a, c, e[0], e[1]); found.add(w); $('w-' + w).classList.add('found'); say(t + (found.size === 10 ? ' That’s all ten. You may leave the table.' : ''));
        if (calm.matches) cr.keep(pts, color, 8); else { const t0 = performance.now(); (function step(now) { const u = Math.min(1, (now - t0) / 460); if (u < 1) { cr.wet(pts, color, 8, u); requestAnimationFrame(step); } else cr.keep(pts, color, 8); })(t0); } return; } }
      say('That’s not one of them. Tap a first letter to try again.');
    }
  })();

  const ans = $('answers'); ans.addEventListener('click', () => ans.setAttribute('aria-expanded', ans.getAttribute('aria-expanded') !== 'true'));
})();
