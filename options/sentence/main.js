/* One sentence: unfolding, fitting the type to the screen, and four small toys.
   Everything readable is already in index.html; without this file it is simply all unfolded. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
  const text = $('s'), bar = $('bar'), count = $('count'), allBtn = $('all'), index = $('index'), indexBtn = $('index-btn');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phrases = all('.o', text), box = o => $(o.hash.slice(1)), handle = u => u.previousElementSibling;

  /* ---- word counts: each parenthesis knows its own words, not its children's ---- */
  const own = new Map();
  const words = new Intl.NumberFormat('en-US');
  (() => {
    const walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (n.parentElement.closest('.crosses, .after')) continue;
      const home = n.parentElement.closest('.u') || text, k = (n.data.match(/[\p{L}\p{N}][\p{L}\p{N}’'.,/@:-]*/gu) || []).length;
      own.set(home, (own.get(home) || 0) + k);
    }
  })();
  const total = [...own.values()].reduce((a, b) => a + b, 0), pairs = phrases.length;
  const isOpen = o => o.getAttribute('aria-expanded') === 'true';
  const shown = el => { for (let u = el.closest('.u'); u; u = u.parentElement.closest('.u')) if (!u.classList.contains('open')) return false; return true; };
  const depth = el => { let d = 0; for (let u = el.closest('.u'); u; u = u.parentElement.closest('.u')) d++; return d; };

  let touched = false;
  function report() {
    const open = phrases.filter(o => isOpen(o) && shown(o));
    const n = own.get(text) + open.reduce((a, o) => a + (own.get(box(o)) || 0), 0), deep = Math.max(0, ...open.map(o => depth(o) + 1));
    document.title = 'Jasper Sands' + (deep ? ' ' + '('.repeat(deep) : '');
    const everything = open.length === pairs;
    allBtn.textContent = everything ? '(fold it up)' : '(unfold it all)';
    if (!touched) return;
    count.textContent = everything ? `All ${words.format(total)} words, ${pairs} pairs of parentheses, still one sentence.`
      : deep ? `${words.format(n)} of ${words.format(total)} words, ${deep} ${deep > 1 ? 'parentheses' : 'parenthesis'} deep`
      : 'Back to one short sentence.';
  }

  /* ---- type size: as big as fits on one screen, until it would get hard to read ---- */
  const main = text.parentElement;
  let size = 0, raf = 0;
  for (const i of all('img', text)) { i.width_ = +i.getAttribute('width'); i.height_ = +i.getAttribute('height'); }
  const floor = () => innerWidth < 700 ? 20 : 22;
  function fit() {
    const pad = getComputedStyle(main), room = innerHeight - bar.querySelector('.row').offsetHeight - parseFloat(pad.paddingTop) - 18;
    const was = text.style.fontSize, h = s => { text.style.fontSize = s + 'px'; margins(); return text.offsetHeight; };
    let lo = floor(), hi = Math.min(innerWidth * .155, 168);
    if (h(lo) < room) for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; h(mid) <= room ? lo = mid : hi = mid; }
    text.style.fontSize = was;
    return Math.round(lo * 10) / 10;
  }
  const photos = all('img', text);
  function margins() {   // when there is a margin, photos move into it, next to the words they belong to
    const fs = parseFloat(text.style.fontSize) || 22, side = parseFloat(getComputedStyle(main).paddingLeft), column = fs * 35;
    const free = main.clientWidth - side * 2 - column - 44, on = free > 230;
    document.body.classList.toggle('margins', on);
    if (!on) { photos.forEach(i => { i.style.cssText = ''; }); return; }
    const cols = free > 430 ? 2 : 1, gap = 18, w = Math.min(cols === 2 ? 300 : 340, (free - gap * (cols - 1)) / cols), low = Array(cols).fill(0), top = text.getBoundingClientRect().top;
    for (const img of photos) {
      if (!shown(img)) continue;
      const h = w * img.height_ / img.width_, at = handle(img.closest('.u')).getClientRects()[0].top - top, c = low.indexOf(Math.min(...low));
      const y = Math.max(at, low[c]); low[c] = y + h + gap;
      img.style.cssText = `width:${w}px;height:${h}px;left:${column + 44 + c * (w + gap)}px;top:${y}px`;
    }
  }
  function settle(anchor, quick) {
    cancelAnimationFrame(raf);
    const from = size, to = fit(), y = anchor && anchor.getClientRects()[0] ? anchor.getClientRects()[0].top : null;
    size = to;
    const set = s => { text.style.fontSize = s + 'px'; margins(); };
    const hold = () => { if (y === null) return; const r = anchor.getClientRects()[0]; if (r) scrollBy({ top: r.top - y, behavior: 'instant' }); };
    if (quick || calm.matches || Math.abs(from - to) < .6) { set(to); hold(); return; }
    const t0 = performance.now(), T = 420;
    (function step(t) {
      const k = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - k, 3);
      set(from + (to - from) * e); hold();
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  }

  /* ---- open and close ---- */
  function put(o, open, fresh) {
    const u = box(o);
    o.setAttribute('aria-expanded', open);
    u.classList.toggle('open', open);
    u.classList.toggle('fresh', open && !!fresh);
    if (open) { wake(u); if (fresh) setTimeout(() => u.classList.remove('fresh'), 1600); }
    else all('.o', u).forEach(c => { if (isOpen(c)) put(c, false); });   // folding a phrase folds what was inside it
  }
  function toggle(o) {
    const before = o.getClientRects()[0].top; touched = true;
    put(o, !isOpen(o), true); report();
    const drift = o.getClientRects()[0].top - before; if (drift) scrollBy({ top: drift, behavior: 'instant' });
    settle(o);
  }
  function goTo(id) {
    const u = $(id); if (!u || !u.classList.contains('u')) return false;
    touched = true; closeIndex();
    for (let v = u; v; v = v.parentElement.closest('.u')) if (!v.classList.contains('open')) put(handle(v), true, v === u);
    report(); settle(null, true);
    const r = handle(u).getClientRects()[0], top = r.top + scrollY - innerHeight * .22;
    scrollTo({ top: Math.max(0, top), behavior: calm.matches ? 'instant' : 'smooth' });
    u.classList.remove('fresh'); void u.offsetWidth; u.classList.add('fresh');
    handle(u).focus({ preventScroll: true });
    return true;
  }

  for (const o of phrases) {
    o.setAttribute('role', 'button'); o.setAttribute('aria-expanded', 'false'); o.setAttribute('aria-controls', o.hash.slice(1));
    o.addEventListener('click', e => { e.preventDefault(); toggle(o); });
    o.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); toggle(o); } });
  }
  text.addEventListener('click', e => {
    const p = e.target.closest('.l, .r'); if (!p) return;
    const o = handle(p.parentElement); toggle(o); o.focus({ preventScroll: true });
  });
  text.addEventListener('pointerover', e => { all('.match', text).forEach(u => u.classList.remove('match')); const p = e.target.closest('.l, .r'); if (p) p.parentElement.classList.add('match'); });

  /* the whole thing at once, one layer of parentheses at a time */
  let run = 0;
  allBtn.addEventListener('click', () => {
    touched = true; closeIndex();
    const opening = phrases.some(o => !isOpen(o)), layers = [0, 1, 2, 3, 4].map(d => phrases.filter(o => depth(o) === d)).filter(l => l.length);
    const mine = ++run, seq = opening ? layers : [...layers].reverse();
    if (!opening || calm.matches) scrollTo({ top: 0, behavior: 'instant' });
    let i = 0;
    (function next() {
      if (mine !== run || i >= seq.length) return;
      seq[i++].forEach(o => { if (isOpen(o) !== opening) put(o, opening, !calm.matches); });
      report(); settle(null, calm.matches);
      if (calm.matches) next(); else setTimeout(next, 430);
    })();
  });

  /* index */
  const closeIndex = () => { index.hidden = true; indexBtn.setAttribute('aria-expanded', 'false'); };
  indexBtn.addEventListener('click', () => { index.hidden = !index.hidden; indexBtn.setAttribute('aria-expanded', String(!index.hidden)); if (!index.hidden) index.querySelector('a').focus(); });
  index.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); goTo(a.hash.slice(1)); } });

  /* typing "(" opens the next phrase, ")" closes the last one opened */
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !index.hidden) { closeIndex(); indexBtn.focus(); }
    if (e.key === '(') { const o = phrases.find(o => shown(o) && !isOpen(o)); if (o) { toggle(o); o.focus({ preventScroll: true }); } }
    if (e.key === ')') { const o = phrases.filter(o => shown(o) && isOpen(o)).pop(); if (o) { toggle(o); o.focus({ preventScroll: true }); } }
  });

  /* the only period */
  const stop = text.querySelector('.stop'), after = text.querySelector('.after');
  stop.addEventListener('click', () => { after.hidden = !after.hidden; touched = true; settle(stop); if (after.hidden) report(); else count.textContent = 'That was the only period.'; });

  /* ======================= toys ======================= */
  const woken = new Set();
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  function wake(u) {
    const start = { grid: patchToy, stripes: mapToy }[u.id];
    if (start && !woken.has(u.id)) { woken.add(u.id); start().catch(err => { console.warn(err); }); }
  }

  /* a surface code patch, decoded by the real simulator */
  async function patchToy() {
    await load('qec/engine.js'); await load('qec/sessions.js');
    const eng = await QEC.load('qec/stabilizer_qec.wasm'), D = 7, s = QECSessions.create(eng.rawExports, D);
    const c = $('patch'), g = c.getContext('2d'), says = $('patch-says'), U = c.width / (2 * D + 1), at = v => (v + .5) * U;
    const broken = new Uint8Array(s.numQubits); let fix = null, wait = 0;
    const col = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const A = '#d9f3ff', B = '#ffe0ef', LIT = col('--m0'), BAD = col('--k1'), GOOD = col('--k2');
    function draw() {
      g.clearRect(0, 0, c.width, c.height); const syn = s.syndrome();
      s.stabs.forEach((t, i) => {
        const x = at(t.x), y = at(t.y), r = U; g.fillStyle = syn[i] ? LIT : t.type === 'X' ? A : B; g.beginPath();
        if (t.x === 0) g.arc(at(1), y, r, Math.PI / 2, Math.PI * 1.5); else if (t.x === 2 * D) g.arc(at(2 * D - 1), y, r, -Math.PI / 2, Math.PI / 2);
        else if (t.y === 0) g.arc(x, at(1), r, Math.PI, 0); else if (t.y === 2 * D) g.arc(x, at(2 * D - 1), r, 0, Math.PI);
        else g.rect(x - r, y - r, 2 * r, 2 * r);
        g.fill(); g.strokeStyle = '#111'; g.lineWidth = syn[i] ? 5 : 2.5; g.stroke();
      });
      s.qubits.forEach((q, i) => {
        const x = at(q.x), y = at(q.y), f = fix && (fix.cx[i] || fix.cz[i]);
        g.beginPath(); g.arc(x, y, broken[i] || f ? 15 : 8, 0, 7); g.fillStyle = f ? GOOD : broken[i] ? BAD : '#111'; g.fill();
        if (broken[i] || f) { g.lineWidth = 3; g.strokeStyle = '#111'; g.stroke(); }
      });
    }
    const n = () => broken.reduce((a, b) => a + b, 0);
    function breakIt(i) { if (fix) return; s.toggle(i, 'X'); broken[i] ^= 1; draw(); clearTimeout(wait); if (n()) { say(`${n()} broken`); wait = setTimeout(repair, 1500); } else say('nothing’s broken'); }
    function say(t) { says.replaceChildren(t); }
    function repair() {
      fix = s.decode(); draw();
      const lost = fix.logical;
      setTimeout(() => {
        s.clear(); broken.fill(0); fix = null; draw();
        say(lost ? 'you broke enough of them in a row to fool it, so it fixed the wrong ones and the qubit is gone, which is called a logical error, well done' : 'the green ones were its guess, and it guessed right');
        const b = document.createElement('button'); b.className = 'n'; b.type = 'button'; b.textContent = 'break a few more'; b.onclick = few; says.append(', ', b);
      }, 1500);
    }
    function few() { if (fix) return; const k = 3 + Math.floor(Math.random() * 3), row = Math.floor(Math.random() * D), from = Math.floor(Math.random() * 3); for (let i = 0; i < 2; i++) breakIt(row * D + from + i); for (let i = 2; i < k; i++) breakIt(Math.floor(Math.random() * s.numQubits)); }
    c.addEventListener('click', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.width, y = (e.clientY - r.top) / r.height * c.height; let best = -1, bd = (U * 1.5) ** 2; s.qubits.forEach((q, i) => { const d = (at(q.x) - x) ** 2 + (at(q.y) - y) ** 2; if (d < bd) { bd = d; best = i; } }); if (best >= 0) breakIt(best); });
    says.querySelector('button').onclick = few;
    draw();
  }

  /* a charge-stability map; the network marks the stripes it counts with a highlighter */
  async function mapToy() {
    for (const f of ['csm-gen.js', 'csm-decode.js', 'csm-client.js']) await load('csm/' + f);
    const csm = await CSM.create('csm/'), c = $('map'), g = c.getContext('2d'), says = $('map-says'), small = document.createElement('canvas'); small.width = small.height = 128;
    let map, job = 0;
    async function show(m) {
      map = m; const mine = ++job, im = new ImageData(128, 128);
      m.img.forEach((v, i) => { const w = 250 - Math.min(1, v * 1.05) * 235; im.data.set([w, w, w, 255], i * 4); });
      small.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, 512, 512);
      const q = await csm.screen(m); if (mine !== job) return;
      if (q.clean < .5) { says.textContent = q.unstable > q.unclear ? 'the network refuses to count this one, because a charge jumped halfway through and the bottom half is shifted' : 'the network refuses to count this one, and honestly I can’t blame it'; return; }
      const r = await csm.count(m); if (mine !== job) return;
      g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = 'butt'; g.lineWidth = 26; g.strokeStyle = '#ffe83d';
      r.lines.forEach(l => { g.beginPath(); g.moveTo(l.xs * 4, l.ys * 4); g.lineTo(l.xe * 4, l.ye * 4); g.stroke(); }); g.restore();
      says.textContent = r.n ? `the network counts ${r.n} ${r.n === 1 ? 'stripe, so there is 1 electron' : `stripes, so there are ${r.n} electrons`}` : 'the network counts no stripes, so nobody’s home';
    }
    $('map-new').onclick = () => show(csm.newMap());
    $('map-bump').onclick = () => show(csm.jump(map, 60, 9));
    let first = csm.newMap('clean'); for (let i = 0; i < 40 && !(first.label.n >= 3); i++) first = csm.newMap('clean');
    await show(first);
  }

  /* numbers in the sentence */
  const DIST = [[9, .6], [11, 29], [13, 70], [15, 78], [17, 79], [19, 79]], P = [[5, '1² + 2² = 5', 2], [7, '1² + 2² + 3² = 14', 3], [11, '1² + 1² + 3² = 11', 3], [13, '2² + 3² = 13', 2], [101, '1² + 10² = 101', 2], [3, '1² + 1² + 1² = 3', 3]];
  const cycle = (btn, list, i, show) => btn.addEventListener('click', () => { i = (i + 1) % list.length; show(list[i]); btn.textContent = list[i][0]; });
  cycle($('dist'), DIST, 2, ([d, v]) => { $('dist-pct').textContent = v + '%'; $('dist').setAttribute('aria-label', `distance ${d}, tap to change`); });
  cycle($('prime'), P, 0, ([p, eq, k]) => { $('ones').textContent = p; $('squares').innerHTML = eq.replace(/²/g, '<sup>2</sup>'); $('copies').textContent = k; $('prime').setAttribute('aria-label', `mod ${p}, tap to change`); });

  /* ---- start ---- */
  report(); size = fit(); text.style.fontSize = size + 'px'; margins();
  const refit = () => { size = fit(); text.style.fontSize = size + 'px'; margins(); };
  document.fonts && document.fonts.ready.then(refit);
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w || innerWidth > 900) { w = innerWidth; refit(); } });
  const fromHash = () => { if (location.hash.length > 1) goTo(location.hash.slice(1)); };
  addEventListener('hashchange', fromHash); if (location.hash) (document.fonts ? document.fonts.ready : Promise.resolve()).then(fromHash);
})();
