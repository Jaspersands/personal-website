/* One sentence: unfolding, fitting the type to the screen, and five small toys.
   Everything readable is already in index.html; without this file it is simply all unfolded. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, text = $('s'), main = text.parentElement;
  const bar = $('bar'), row = bar.querySelector('.row'), count = $('count'), allBtn = $('all'), index = $('index'), indexBtn = $('index-btn');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phrases = all('.o', text), figures = all('.fig', text);
  const box = o => $(o.hash.slice(1)), handle = u => u.previousElementSibling;
  const around = el => { const us = []; for (let u = el.closest('.u'); u; u = u.parentElement.closest('.u')) us.push(u); return us; };
  const isOpen = o => o.getAttribute('aria-expanded') === 'true';
  const shown = el => around(el).every(u => u.classList.contains('open')), depth = el => around(el).length;
  const top = el => { const r = el.getClientRects()[0]; return r ? r.top : null; };

  /* ---- counting: each parenthesis knows its own words, not its children's ---- */
  const own = new Map(), num = new Intl.NumberFormat('en-US').format;
  let pairs = 0;
  (() => {
    const walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (n.parentElement.closest('.crosses, .after, .still')) continue;
      const home = n.parentElement.closest('.u') || text, k = (n.data.match(/[\p{L}\p{N}][\p{L}\p{N}’'.,/@:-]*/gu) || []).length;
      own.set(home, (own.get(home) || 0) + k); pairs += n.data.split('(').length - 1;
    }
  })();
  const total = [...own.values()].reduce((a, b) => a + b, 0);

  let touched = false;
  function report() {
    const open = phrases.filter(o => isOpen(o) && shown(o)), deep = Math.max(0, ...open.map(o => depth(o) + 1));
    const n = own.get(text) + open.reduce((a, o) => a + (own.get(box(o)) || 0), 0), everything = open.length === phrases.length;
    document.title = 'Jasper Sands' + (deep ? ' ' + '('.repeat(deep) : '');
    allBtn.textContent = everything ? '(fold it up)' : '(unfold it all)';
    if (touched) count.innerHTML = everything ? `All ${num(total)} words,<span class="long"> ${pairs} pairs of parentheses,</span> still one sentence.`
      : deep ? `${num(n)} of ${num(total)} words, ${deep} ${deep > 1 ? 'parentheses' : 'parenthesis'} deep`.replace(/ (?=of|1,|words|paren|deep)/g, '\u00a0')
      : 'Back to one short sentence.';
    root.style.setProperty('--bar', row.offsetHeight + 'px');
  }

  /* ---- type size: as big as fits on one screen, until it would get hard to read ---- */
  let size = 0, photo = 0, beside = '', raf = 0;
  const smallest = () => innerWidth < 700 ? 20 : Math.min(28, Math.max(22, innerWidth / 72)), ratio = f => f.getAttribute('height') / f.getAttribute('width');
  const line = f => top(handle(f.closest('.u'))) - text.getBoundingClientRect().top;   // where in the text the phrase is that a photo belongs to
  const page = () => { const c = getComputedStyle(main); return [main.clientWidth - 2 * parseFloat(c.paddingLeft), innerHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)]; };   // what the padding and the bar leave
  function set(s, p) {
    size = s; photo = p; text.style.fontSize = s + 'px'; text.style.setProperty('--photo', p ? p + 'px' : '44%');
    if (document.body.classList.toggle('beside', !!beside)) return margin();
    text.style.width = text.style.minHeight = ''; figures.forEach(f => { f.style.cssText = ''; });
  }
  function fit() {   // sets the size, and how wide the photos are when the words wrap around them
    const [wide, high] = page();
    const here = figures.filter(shown), tall = here.reduce((a, f) => a + ratio(f), 0), phone = innerWidth < 700, least = smallest();
    const spare = here.some(f => f.matches('canvas')) ? 2.9 : 0, fills = () => text.offsetHeight + spare * size > high;   // a toy talks back, which can take two lines more
    const last = here[here.length - 1], end = el => el.getBoundingClientRect().bottom, room = here.length === 1 && !last.matches('img') ? 10.5 : 8;   // ems a figure is entitled to; a toy on its own needs elbow room
    beside = ''; text.style.maxWidth = here.length && !phone ? '52em' : '';   // up to the edge of the page when a photo is there
    set(least, 0); text.style.width = 'min-content'; const longest = text.offsetWidth / least; text.style.width = '';
    const even = (f, w, air) => (Math.round((w * ratio(f) / size + air) / 1.42) * 1.42 - air) * size / ratio(f) - .5;   // a photo stops where a line stops, so no line is left short under it
    const fits = tenths => {
      set(tenths / 10, 0);
      if (phone && here.length && here[0].matches('.portrait')) set(size, even(here[0], wide * .4, .55));
      if (!here.length || phone) return !fills();
      const one = here.length === 1, most = Math.min(wide * .44, size * 15, (high - line(here[0]) - size * here.length) / tall);
      for (let w = one ? even(last, most, .8) : most, over; w >= Math.max(180, size * (end(last) > end(stop) ? 6 : room)); w -= one ? 1.42 * size / tall : over / tall + 1) {
        set(size, w); if (!fills()) return true; over = text.offsetHeight + spare * size - high;
      }
      return false;
    };
    let lo = Math.round(least * 10), hi = Math.floor(Math.min(innerWidth * .155, 168, wide / longest) * 10) + 1;
    const biggest = ok => { while (hi - lo > 1) { const mid = lo + hi >> 1; if (ok(mid)) lo = mid; else hi = mid; } ok(lo); };
    const words = tenths => { set(tenths / 10, 0); const min = text.style.minHeight; text.style.minHeight = ''; const over = fills(); text.style.minHeight = min; return !over; };
    const fitted = fits(lo), aside = here.length > 0 && wide - least * 30 > 366;
    if (fitted) { biggest(fits); if (!aside || here.length < 2 || end(last) < end(stop) + 2 * size) return; }
    const s0 = size, p0 = fitted ? photo : 0;   // the photos are longer than the words, or it all takes more than a screen, so do they go next to it?
    if (aside) {
      beside = 'stack'; lo = Math.round(s0 * 10); hi = 2 * lo; if (words(lo)) return biggest(words);
      beside = fitted ? '' : 'rows';
    }
    set(s0, p0);
  }
  /* on a wide screen photos and toys can move out into a margin, next to the words they belong to: when it all fits on
     one screen, as a stack of the same height; when it doesn't, in rows, where photos whose words are close together share one */
  function margin() {
    const here = figures.filter(shown), [wide, high] = page(), gap = 20, tall = (f, w) => w * ratio(f), photo = f => f && f.matches('img');
    const stack = beside === 'stack' && Math.min(wide * .3, (high - size * .3 - gap * (here.length - 1)) / here.reduce((a, f) => a + ratio(f), 0));
    const column = stack ? wide - stack - 44 : Math.min(size * 35, wide - Math.max(366, wide * .32)), full = Math.min(560, wide - column - 44);
    text.style.width = column + 'px';
    const at = here.map(line), put = (f, x, y, w) => { f.style.cssText = `width:${w}px;height:${tall(f, w)}px;left:${column + 44 + x}px;top:${y}px`; };
    let low = 0;   // where the margin is free again
    for (let i = 0; i < here.length; i++) {
      const f = here[i], next = here[i + 1], rest = here.slice(i).reduce((a, g) => a + tall(g, stack) + gap, -gap);
      const y = Math.max(low, stack ? Math.min(at[i] + size * .3, high - rest) : at[i]), both = !stack && photo(f) && photo(next) ? (full - gap) / (1 / ratio(f) + 1 / ratio(next)) : 0;
      if (both && at[i + 1] < y + both) { put(f, 0, y, both / ratio(f)); put(next, both / ratio(f) + gap, y, both / ratio(next)); low = y + both + gap; i++; continue; }
      const free = (next ? at[i + 1] : 1e6) - y - gap;   // how tall it may be before it runs into the next one
      const w = stack || Math.min(full, Math.max(photo(f) ? 200 : 300, Math.min(photo(f) ? 420 : full, free) / ratio(f)));
      put(f, 0, y, w); low = y + tall(f, w) + gap;
    }
    text.style.minHeight = low - gap + 'px';
  }
  /* go to the size that fits, keeping one phrase where the reader left it */
  function settle(anchor, y, quick) {
    cancelAnimationFrame(raf);
    const s0 = size, p0 = photo, hold = () => { const t = anchor && top(anchor); if (typeof t === 'number') scrollBy({ top: t - y, behavior: 'instant' }); };
    fit(); const s1 = size, p1 = photo, from = p0 || p1;
    if (quick || calm.matches || Math.abs(s1 - s0) < .6) { hold(); return; }
    set(s0, p1 && from); hold();
    const t0 = performance.now(), T = 420;
    raf = requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, t - t0) / T), e = 1 - Math.pow(1 - k, 3);
      set(k < 1 ? s0 + (s1 - s0) * e : s1, p1 && from + (p1 - from) * e); hold();
      if (k < 1) raf = requestAnimationFrame(step);
    });
  }
  function change(anchor, work, quick, y = anchor ? top(anchor) : 0) {
    touched = true; root.classList.remove('first');
    work(); report(); settle(anchor, y, quick); spot = reading();
  }

  /* ---- open and close ---- */
  let last = null, moving = 0;
  function put(o, open, fresh) {
    const u = box(o);
    o.setAttribute('aria-expanded', open);
    u.classList.toggle('open', open); u.classList.toggle('fresh', open && !!fresh);
    if (open) { wake(u); if (fresh) setTimeout(() => u.classList.remove('fresh'), 1600); }
    else all('.o', u).forEach(c => { if (isOpen(c)) put(c, false); });   // folding a phrase folds what was inside it
  }
  function toggle(o) {
    closeIndex(); moving = performance.now() + 430; last = o;
    change(o, () => put(o, !isOpen(o), true));
    remember(isOpen(o) ? o : around(o)[0] && handle(around(o)[0]));
  }
  function goTo(id) {
    const u = $(id); if (!u || !u.classList.contains('u')) return;
    closeIndex(); last = handle(u);
    change(null, () => around(u).reverse().forEach(v => { if (!v.classList.contains('open')) put(handle(v), true); }), true);
    scrollTo({ top: Math.max(0, top(last) + scrollY - innerHeight * .22), behavior: calm.matches ? 'instant' : 'smooth' });
    u.classList.remove('fresh'); void u.offsetWidth; u.classList.add('fresh');
    last.focus({ preventScroll: true }); remember(last);
  }
  /* the address names the phrase you are in, so it can be sent to someone */
  function remember(o) { try { history.replaceState(null, '', o ? o.hash : location.pathname + location.search); } catch (e) { /* not in every frame */ } }

  for (const o of phrases) {
    o.setAttribute('role', 'button'); o.setAttribute('aria-expanded', 'false'); o.setAttribute('aria-controls', o.hash.slice(1));
  }
  /* a second tap that lands while the words are still moving was meant for whatever was there before */
  text.addEventListener('click', e => { if (e.detail && performance.now() < moving) { e.preventDefault(); e.stopPropagation(); } }, true);
  text.addEventListener('click', e => {
    const b = e.target.closest('[role="button"]'), p = e.target.closest('.l, .r');
    if (b) e.preventDefault();
    if (b && b.matches('.o')) toggle(b);
    else if (p) { const o = handle(p.parentElement); toggle(o); o.focus({ preventScroll: true }); }
  });
  text.addEventListener('keydown', e => { if (e.key === ' ' && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); } });
  text.addEventListener('pointerover', e => { all('.match', text).forEach(u => u.classList.remove('match')); const p = e.target.closest('.l, .r'); if (p) p.parentElement.classList.add('match'); });

  /* the whole thing at once, one layer of parentheses at a time */
  let run = 0;
  allBtn.addEventListener('click', () => {
    closeIndex(); remember(null);
    const opening = phrases.some(o => !isOpen(o)), layers = [0, 1, 2, 3, 4].map(d => phrases.filter(o => depth(o) === d)).filter(l => l.length);
    const mine = ++run, seq = opening ? layers : layers.reverse(), inView = o => o && shown(o) && top(o) >= 0 && top(o) < innerHeight;
    const keep = !opening ? null : last && isOpen(last) && inView(last) ? last : scrollY > 40 && spot ? spot[0] : null, y = keep ? top(keep) : 0;
    if (!opening) scrollTo({ top: 0, behavior: 'instant' });
    (function next() {
      if (mine !== run || !seq.length) return;
      const layer = seq.shift();
      change(keep, () => layer.forEach(o => { if (isOpen(o) !== opening) put(o, opening, !calm.matches); }), calm.matches, y);
      if (calm.matches) next(); else setTimeout(next, 430);
    })();
  });

  /* index */
  function closeIndex() { index.hidden = true; indexBtn.setAttribute('aria-expanded', 'false'); }
  indexBtn.addEventListener('click', () => { index.hidden = !index.hidden; indexBtn.setAttribute('aria-expanded', String(!index.hidden)); if (!index.hidden) index.querySelector('a').focus(); });
  index.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash) { e.preventDefault(); goTo(a.hash.slice(1)); } });
  addEventListener('pointerdown', e => { if (!index.hidden && !bar.contains(e.target)) closeIndex(); });

  /* typing "(" opens the next phrase, ")" closes the last one opened */
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !index.hidden) { closeIndex(); indexBtn.focus(); }
    const o = e.key === '(' ? phrases.find(o => shown(o) && !isOpen(o)) : e.key === ')' ? phrases.filter(o => shown(o) && isOpen(o)).pop() : null;
    if (o) { toggle(o); o.focus({ preventScroll: true }); }
  });

  /* the only period */
  const stop = text.querySelector('.stop'), after = text.querySelector('.after');
  stop.addEventListener('click', () => change(stop, () => { after.classList.toggle('open'); }) || (after.classList.contains('open') && (count.textContent = 'That was the only real period.')));

  /* ======================= toys ======================= */
  const woken = new Set(), got = {};
  const tell = (el, words) => { const [o, y] = reading() || []; el.textContent = words; if (o && scrollY > 0) scrollBy({ top: top(o) - y, behavior: 'instant' }); };   // without pushing what you are reading
  const load = src => got[src] || (got[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete got[src]; no(new Error(src)); }; document.head.append(s); }));
  function wake(u) {
    const start = { grid: patchToy, stripes: mapToy }[u.id]; if (!start || woken.has(u.id)) return;
    woken.add(u.id); u.classList.remove('lost');
    start().catch(() => { woken.delete(u.id); u.classList.add('lost'); tell(u.querySelector('.still'), 'there’s a working one here, but it didn’t load'); refit(); });
  }

  /* a surface code patch, decoded by the real simulator */
  async function patchToy() {
    await load('qec/engine.js'); await load('qec/sessions.js');
    const eng = await QEC.load('qec/stabilizer_qec.wasm'), D = 7, s = QECSessions.create(eng.rawExports, D);
    const c = $('patch'), g = c.getContext('2d'), says = $('patch-says'), btn = $('patch-break'), U = c.width / (2 * D + 1), px = c.width / 640, at = v => (v + .5) * U;
    const col = v => getComputedStyle(root).getPropertyValue(v).trim(), LIT = col('--m0'), BAD = col('--k1'), GOOD = col('--k2');
    const broken = new Uint8Array(s.numQubits); let fix = null, wait = 0, cursor = -1;
    const disc = (x, y, r, fill, line) => { g.beginPath(); g.arc(x, y, r * px, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line * px; g.strokeStyle = '#111'; g.stroke(); } };
    function draw() {
      g.clearRect(0, 0, c.width, c.height); const lit = s.syndrome();
      s.stabs.forEach((t, i) => {
        const x = at(t.x), y = at(t.y); g.fillStyle = lit[i] ? LIT : t.type === 'X' ? '#d9f3ff' : '#ffe0ef'; g.beginPath();
        if (t.x === 0) g.arc(at(1), y, U, Math.PI / 2, Math.PI * 1.5); else if (t.x === 2 * D) g.arc(at(2 * D - 1), y, U, -Math.PI / 2, Math.PI / 2);
        else if (t.y === 0) g.arc(x, at(1), U, Math.PI, 0); else if (t.y === 2 * D) g.arc(x, at(2 * D - 1), U, 0, Math.PI);
        else g.rect(x - U, y - U, 2 * U, 2 * U);
        g.fill(); g.strokeStyle = '#111'; g.lineWidth = (lit[i] ? 5 : 2.5) * px; g.stroke();
      });
      s.qubits.forEach((q, i) => {
        const x = at(q.x), y = at(q.y), fixed = fix && (fix.cx[i] || fix.cz[i]);
        if (fixed && broken[i]) { disc(x, y, 19, GOOD, 3); disc(x, y, 9, BAD, 2); } else if (fixed) disc(x, y, 16, GOOD, 3); else if (broken[i]) disc(x, y, 16, BAD, 3); else disc(x, y, 8, '#111');
        if (i === cursor) { g.beginPath(); g.arc(x, y, 26 * px, 0, 7); g.lineWidth = 6 * px; g.strokeStyle = col('--pen'); g.stroke(); }
      });
    }
    const say = (t, b) => { btn.textContent = b; tell(says, t); };
    const wipe = () => { clearTimeout(wait); s.clear(); broken.fill(0); fix = null; };
    function breakIt(i) {
      if (fix) wipe();
      s.toggle(i, 'X'); broken[i] ^= 1; draw(); clearTimeout(wait);
      const n = broken.reduce((a, b) => a + b, 0);
      if (!n) return say('nothing’s broken any more, so ', 'break a few for me');
      say(`that’s ${n} broken, and the decoder is thinking, so quick, `, 'break a few more');
      wait = setTimeout(repair, 1500);
    }
    function repair() {
      const seen = s.syndrome().some(Boolean); fix = s.decode(); draw();
      if (fix.logical) return seen ? say('the decoder’s guess is in green, and you fooled it, so the qubit is gone, which is called a logical error, well done; ', 'start over')
        : say('you broke a whole row, so not one check noticed, and the qubit is gone; ', 'start over');
      if (!seen) return say('not one check noticed, but those cancel each other out, so nothing really happened; ', 'break a few more');
      say(broken.every((b, i) => b === (fix.cx[i] | fix.cz[i])) ? 'the decoder’s guess is in green, and it guessed right, so ' : 'the decoder’s guess is in green, and it went a different way round, which works just as well, so ', 'break a few more');
    }
    btn.addEventListener('click', () => {
      if (fix) wipe();
      if (btn.textContent === 'start over') { draw(); return say('nothing’s broken yet, so ', 'break a few for me'); }
      const line = Math.floor(Math.random() * D) * D + Math.floor(Math.random() * 4), more = 1 + Math.floor(Math.random() * 3), picks = new Set([line, line + 1]);
      while (picks.size < 2 + more) picks.add(Math.floor(Math.random() * s.numQubits));
      picks.forEach(i => { if (!broken[i]) breakIt(i); });
    });
    c.addEventListener('click', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * (2 * D + 1) - .5, y = (e.clientY - r.top) / r.height * (2 * D + 1) - .5;
      const near = s.qubits.map((q, i) => [Math.hypot(q.x - x, q.y - y), i]).sort((a, b) => a[0] - b[0])[0]; cursor = -1; if (near[0] < 1.5) breakIt(near[1]);
    });
    c.addEventListener('keydown', e => {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -D, ArrowDown: D }[e.key], to = cursor + by;
      if (by) { e.preventDefault(); if (cursor < 0) cursor = 24; else if (to >= 0 && to < s.numQubits && (Math.abs(by) > 1 || Math.floor(to / D) === Math.floor(cursor / D))) cursor = to; draw(); }
      if ((e.key === ' ' || e.key === 'Enter') && cursor >= 0) { e.preventDefault(); breakIt(cursor); }
    });
    c.addEventListener('blur', () => { cursor = -1; draw(); });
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
      if (q.clean < .5) return tell(says, 'refuses to count this one, ' + (q.unstable > q.unclear ? 'because it thinks a charge jumped' : 'and honestly I can’t blame it'));
      const r = await csm.count(m); if (mine !== job) return;
      g.save(); g.globalCompositeOperation = 'multiply'; g.lineWidth = 26; g.strokeStyle = '#ffe83d';
      r.lines.forEach(l => { g.beginPath(); g.moveTo(l.xs * 4, l.ys * 4); g.lineTo(l.xe * 4, l.ye * 4); g.stroke(); }); g.restore();
      tell(says, 'counts ' + (r.n ? r.n === 1 ? '1\u00a0stripe, so there is 1\u00a0electron' : `${r.n}\u00a0stripes, so there are ${r.n}\u00a0electrons` : 'no stripes, so nobody’s home'));
    }
    const good = () => { let m, i = 0; do m = csm.newMap('clean'); while (m.label.n < 3 && i++ < 40); return m; };
    $('map-new').addEventListener('click', () => show(csm.newMap()));
    $('map-bump').addEventListener('click', async () => {   // a bump it notices; an almost empty picture has nothing to shift, so then it is a new one
      for (let m = map, i = 0; i < 9; i++, m = good()) for (const [row, dx] of [[60, 9], [50, -10], [64, 14]]) { const b = csm.jump(m, row, dx); if ((await csm.screen(b)).clean < .5) return show(b); }
    });
    await show(good());
  }

  /* numbers in the sentence */
  const cycle = (btn, list, i, show) => btn.addEventListener('click', () => { i = (i + 1) % list.length; btn.textContent = list[i][0]; show(list[i]); });
  cycle($('dist'), [[9, .6], [11, 29], [13, 70], [15, 78], [17, 79], [19, 79]], 2, ([d, v]) => { $('dist-pct').textContent = v + '%'; $('dist').setAttribute('aria-label', `distance ${d}, tap to change`); });
  /* p dots on a circle, joined by counting in steps: every copy visits the same dots, in its own order */
  function star(p, steps) {
    const at = k => [150 + 126 * Math.sin(2 * Math.PI * k / p), 150 - 126 * Math.cos(2 * Math.PI * k / p)].map(v => v.toFixed(1)), dots = Array.from({ length: p }, (_, k) => k), el = $('star'), [thick, r] = p > 50 ? [.8, 2] : p > 10 ? [5, 6.5] : [11, 8];
    el.innerHTML = steps.map(s => `<path pathLength="1" d="M${dots.map(k => at(k * s).join(' ')).join('L')}Z"/>`).join('') + dots.map(k => `<circle cx="${at(k)[0]}" cy="${at(k)[1]}" r="${r}"/>`).join('');
    el.setAttribute('viewBox', `0 ${(63 * Math.cos(Math.PI / p) - 52).toFixed(1)} 300 278`);   // an odd star has no dot at the bottom, so its middle is a bit higher
    el.style.setProperty('--thick', thick); el.setAttribute('aria-label', `${p} dots in a circle, joined up in steps of ${steps.join(', ')}`);
    el.classList.remove('draw'); void el.getBoundingClientRect(); el.classList.add('draw');
  }
  cycle($('prime'), [[5, [1, 2]], [7, [1, 2, 3]], [13, [2, 3]], [101, [1, 10]]], 0, ([p, steps]) => {
    $('ones').textContent = p; $('copies').textContent = steps.length; $('prime').setAttribute('aria-label', `mod ${p}, tap to change`);
    $('squares').innerHTML = steps.map(s => s + '<sup>2</sup>').join(' + ') + ' = ' + steps.reduce((a, s) => a + s * s, 0); star(p, steps);
  });

  /* ---- start ---- */
  let spot = null;   // the phrase being read, and how far down the screen it is
  const reading = () => { let r = null; for (const o of phrases) { const y = shown(o) ? top(o) : null; if (y === null) continue; if (r && y > innerHeight * .4) break; r = [o, y]; } return r; };
  const refit = () => { cancelAnimationFrame(raf); fit(); };
  const ready = () => { refit(); spot = reading(); root.classList.add('ready'); };
  report(); refit();
  const fonts = document.fonts ? Promise.race([document.fonts.load('1em Concrete'), new Promise(r => setTimeout(r, 3000))]) : Promise.resolve();
  fonts.then(ready, ready); if (document.fonts) document.fonts.ready.then(() => { report(); refit(); });
  addEventListener('scroll', () => { spot = reading(); }, { passive: true });
  let wide = innerWidth;
  addEventListener('resize', () => {   // a phone's address bar sliding away is not a reason to move the words
    if (innerWidth === wide && innerWidth < 900) return;
    const [o, y] = spot || [], was = scrollY; wide = innerWidth; report(); refit();
    if (o && was > 0) scrollBy({ top: top(o) - Math.min(y, innerHeight * .6), behavior: 'instant' });
  });
  const fromHash = () => { if (location.hash.length > 1) goTo(location.hash.slice(1)); };
  addEventListener('hashchange', fromHash); fonts.then(fromHash, fromHash);
})();
