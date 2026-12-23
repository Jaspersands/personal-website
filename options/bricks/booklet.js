/* booklet.js: turning pages, counting steps, the bar at the foot. */
(function () {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const doc = document.documentElement, bar = $('.bar'), next = $('.next'), back = $('.back'), track = $('.track'), tab = $('.tab');
  const wide = matchMedia('(min-width: 960px), (min-width: 640px) and (max-height: 520px)');

  const PAGES = $$('.spread').filter(s => !s.classList.contains('lost')), IDS = PAGES.map(s => s.id), lost = $('#lost');
  const SHORT = { cover: 'Cover', contents: 'Contents', leftovers: 'Leftovers', 'previous-builds': 'Jobs', notes: 'Essays', 'missing-a-piece': 'The end' };
  const short = id => SHORT[id] || 'Bag ' + $('#' + id).dataset.bag;
  const title = s => { const h = $('h1', s) || $('h2', s); return h ? h.textContent : ''; };

  /* what has been built, kept on this machine only */
  const memory = { built: [], sound: false };
  try { Object.assign(memory, JSON.parse(localStorage.getItem('bricks') || '{}')); } catch (_) {}
  const keep = () => { try { localStorage.setItem('bricks', JSON.stringify(memory)); } catch (_) {} };

  let stage = null, noGL = false, page = null, mode = 'flat', step = 0, N = 0, raining = false, turning = 0, job = 0;
  const loaded = {};
  const script = src => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = el('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); }));

  /* ---------- the furniture of a building page: one set, moved from bag to bag ---------- */
  const desk = el('div', 'desk'), parts = el('div', 'parts'), stepno = el('p', 'stepno'); stepno.setAttribute('aria-hidden', 'true'); parts.setAttribute('role', 'img'); desk.append(parts, stepno);
  const foot = el('div', 'foot'), say = el('p', 'say'), tools = el('div', 'tools'); say.setAttribute('aria-live', 'polite'); foot.append(say, tools);
  const sound = el('button', 'sound'); sound.type = 'button';
  const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); arrow.setAttribute('class', 'arrow'); arrow.setAttribute('aria-hidden', 'true');
  const spin = el('p', 'spin'); spin.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="#17130F" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 17C12 9 32 9 36 17M36 17l1-8M36 17l-8-1.500M36 27C32 35 12 35 8 27M8 27l-1 8M8 27l8 1.500"/></svg><span>Drag to<br>turn it</span><small class="sr">Or hold Shift and press the left and right arrow keys.</small>';
  const showSound = () => { sound.textContent = memory.sound ? 'Sound on' : 'Sound off'; sound.setAttribute('aria-pressed', memory.sound); };
  sound.addEventListener('click', () => { memory.sound = !memory.sound; Sound.set(memory.sound); keep(); showSound(); if (memory.sound) { Sound.click(2); setTimeout(() => Sound.click(1), 90); } });
  showSound();
  if (memory.sound) addEventListener('pointerdown', () => Sound.set(true), { once: true });   // browsers want a tap first

  const button = (text, go, cls = 'b') => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', go); return b; };

  /* ---------- the parts box ---------- */
  const OWN = ['tag', 'from', 'lift', 'late', 'group'], pics = new Map();
  function kinds(list) {
    const m = new Map();
    for (const b of list) {
      const o = { ...(b[5] || {}) }; for (const k of OWN) delete o[k]; const spun = { ...o }; delete spun.turn; delete spun.rot;
      const key = o.kind || b[0] + b[1] + JSON.stringify(spun, (k, v) => typeof v === 'function' ? undefined : v);
      if (m.has(key)) m.get(key).n++; else m.set(key, { key, n: 1, b: [b[0], b[1], 0, 0, 0, o] });
    }
    return [...m.values()];
  }
  const LOOK = { yaw: 32, pitch: 30 };
  function measure(b) { const f = Render.build([b]).info[0], y = LOOK.yaw * Math.PI / 180, p = LOOK.pitch * Math.PI / 180, w = f.hi[0] - f.lo[0], h = f.hi[1] - f.lo[1], d = f.hi[2] - f.lo[2]; return [w * Math.cos(y) + d * Math.sin(y), h * Math.cos(p) + (w * Math.sin(y) + d * Math.cos(y)) * Math.sin(p)]; }
  /* what a step uses. A step that only takes things away shows those, crossed out */
  function uses(model, n) { const s = model.steps[n - 1], off = !s.bricks.length && !!s.remove; return { off, bricks: off ? model.steps.slice(0, n - 1).flatMap(t => t.bricks).filter(b => b[5] && s.remove.includes(b[5].tag)) : s.bricks }; }
  function partsOf(model, n) {
    const roomy = wide.matches && innerHeight > 520, tight = wide.matches && !roomy, scale = roomy ? clamp(Math.min(innerWidth / 1440, innerHeight / 860), 0.7, 1.600) : 0, side = tight ? clamp(innerWidth / 16, 38, 52) : 0, most = tight ? innerHeight < 370 ? 3 : 4 : !roomy && innerHeight < 620 ? 4 : model.steps[n - 1].all ? 99 : 7, id = [model.title, n, side | 0, most, scale.toFixed(1)].join(); if (pics.has(id)) return pics.get(id);
    const { off, bricks } = uses(model, n); let list = kinds(bricks); const more = list.length > most ? list.length - most + 1 : 0; if (more) list = list.sort((a, b) => b.n - a.n).slice(0, most - 1);
    const W = roomy ? 150 * scale : tight ? side : 84, H = roomy ? 84 * scale : tight ? side * 0.6 : 50, top = roomy ? 26 * scale : tight ? 10 : 15;      // tight: a phone on its side
    for (const k of list) k.size = measure(k.b);
    const fits = list.map(k => Math.min(W / k.size[0], H / k.size[1])), common = clamp(Math.min(top, ...fits), top * 0.42, top);
    const figs = list.map((k, i) => { const u = Math.min(common, fits[i]), w = Math.ceil(k.size[0] * u) + 6, h = Math.ceil(k.size[1] * u) + 6; const f = el('figure', off ? 'off' : ''); f.append(stage.r.picture([k.b], w, h, Math.min(2, devicePixelRatio || 1) * 1.250, { ...LOOK, pad: 3, max: u, ink: clamp(u * 0.075, 0.8, 1.350), shadow: 0 }), el('figcaption', '', k.n + '×')); return f; });
    if (more) figs.push(el('figcaption', 'more', 'and ' + more + ' more'));
    pics.set(id, figs); return figs;
  }
  const soon = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 700 }) : setTimeout(f, 120));

  /* ---------- arrows, for pieces that do not come straight down ---------- */
  function point(n) {
    arrow.innerHTML = ''; if (still.matches || !stage) return; const seen = [];
    for (const b of stage.B) if (b.step === n && b.from && (b.from[1] < 0 || Math.hypot(b.from[0], b.from[2]) > Math.abs(b.from[1]))) { const k = b.from.map(x => Math.sign(Math.round(x))).join(); let g = seen.find(s => s.k === k); if (!g) seen.push(g = { k, from: b.from, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); const f = stage.set.info[b.i]; for (let j = 0; j < 3; j++) { g.lo[j] = Math.min(g.lo[j], f.lo[j]); g.hi[j] = Math.max(g.hi[j], f.hi[j]); } }
    if (!seen.length) return; const eye = stage.eye; stage.eye = stage.goal;
    for (const g of seen) {
      const c = g.lo.map((x, j) => (x + g.hi[j]) / 2), l = Math.hypot(...g.from), d = g.from.map(x => x / l), half = g.lo.map((x, j) => (g.hi[j] - x) / 2 * Math.abs(d[j])).reduce((a, b) => a + b, 0);
      const a = stage.project(c.map((x, j) => x + d[j] * (half + 1.100))), b = stage.project(c.map((x, j) => x + d[j] * (half + 1.100) + d[j] * 3)), ang = Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI, s = clamp(stage.goal.ppu / 15, 0.75, 1.700);
      arrow.insertAdjacentHTML('beforeend', `<g transform="translate(${a[0]} ${a[1]}) rotate(${ang}) scale(${s})"><path d="M0 0-20-17V-7.500H-52V7.500H-20V17z" fill="#F5005E" stroke="#17130F" stroke-width="2.400" stroke-linejoin="round"/></g>`);
    }
    stage.eye = eye; arrow.style.transition = 'none'; arrow.style.opacity = 1; clearTimeout(point.t); point.t = setTimeout(() => { arrow.style.transition = 'opacity .35s'; arrow.style.opacity = 0; }, 1500);
  }

  /* ---------- the bar ---------- */
  const reading = () => !wide.matches && page && $('.read', page) && scrollY > $('.build', page).offsetHeight * 0.45;
  const after = () => IDS[IDS.indexOf(page.id) + 1], before = () => IDS[IDS.indexOf(page.id) - 1];
  function label() {
    if (!page) return; let t = ''; const f = after();
    if (mode === 'show' && !reading()) t = 'Build it';
    else if (mode === 'build' && !reading()) t = 'Next';
    else if (mode === 'done' && !reading() && !wide.matches) t = 'Read about it';
    else t = f ? short(f) : 'Front cover';
    if (page === lost) t = 'Front cover';
    if (next.textContent !== t) next.textContent = t;
    const full = f && t === short(f) ? `Next: ${title($('#' + f))}` : ''; if (full) next.setAttribute('aria-label', `${t}. ${title($('#' + f))}`); else next.removeAttribute('aria-label');
    if (page.id === 'contents') tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
  }
  function count() {
    const n = mode === 'build' ? step : mode === 'done' ? N : 0; track.style.visibility = N ? '' : 'hidden';
    if (track.childElementCount !== N) { track.textContent = ''; for (let i = 0; i < N; i++) track.append(el('i')); }
    [...track.children].forEach((i, k) => { i.className = k < n ? (k === n - 1 && mode === 'build' ? 'on now' : 'on') : ''; });
    track.setAttribute('aria-valuemax', N || 1); track.setAttribute('aria-valuenow', n); track.setAttribute('aria-valuetext', `Step ${n} of ${N}`);
  }

  /* ---------- building ---------- */
  function put(n) {                                      // the words and pictures for step n
    const s = stage.model.steps[n - 1]; stepno.textContent = n; say.textContent = s.say; const list = partsOf(stage.model, n), use = uses(stage.model, n); parts.replaceChildren(...list); stepno.classList.toggle('two', n > 9);
    parts.setAttribute('aria-label', (use.off ? 'Pieces to take off again: ' : 'Pieces for this step: ') + use.bricks.length); page.classList.add('building');
  }
  function tidy() { tools.textContent = ''; if (stage) { if (stage.leave) stage.leave(); stage.leave = null; stage.toy = null; stage.tickers.clear(); stage.swap(null); stage.clean(); } say.setAttribute('aria-live', 'polite'); }
  function build(n) {
    job++; tidy(); raining = false; mode = 'build'; const was = step; step = n; put(n); if (n < N) tools.append(button('Build it all', all)); count(); label();
    stage.resize(); point(n); stage.go(n); if (was === 0) stage.eye = { ...stage.goal, centre: stage.goal.centre.slice() };
    if (n < N) soon(() => { if (mode === 'build' && step === n && stage.model) partsOf(stage.model, n + 1); });
  }
  function start() {                                     // take the finished one apart, then step 1
    tidy(); arrow.innerHTML = ''; const wait = stage.burst(), here = page, tk = ++job; mode = 'build'; step = 0; say.textContent = ''; count(); label();
    soon(() => { if (stage && here === page && N) partsOf(stage.model, 1); });
    setTimeout(() => { if (here !== page || tk !== job) return; stage.rest(0); build(1); }, wait);
  }
  function all() {
    tidy(); raining = true; arrow.innerHTML = ''; const here = page; say.textContent = 'Stand back.'; parts.replaceChildren(); page.classList.add('raining');
    const end = stage.rain(n => { if (here !== page || !raining) return; step = Math.max(step, n); stepno.textContent = step; count(); }); step = Math.max(step, 1);
    setTimeout(() => { if (here === page && raining) done(); }, end + 420);
  }
  function done(quiet) {
    job++; tidy(); raining = false; mode = quiet ? 'show' : 'done'; step = quiet ? 0 : N; page.classList.remove('building', 'raining'); arrow.innerHTML = '';
    if (stage) { if (!quiet) stage.finish(); stage.resize(); stage.rest(stage.N, false); }
    const news = !quiet && N && !memory.built.includes(page.id); if (news) { memory.built.push(page.id); keep(); mark(); }
    const toy = window.Toys && Toys[page.id]; say.textContent = '';
    if (stage && toy) { say.textContent = quiet ? [N ? pieces() : '', toy.hello].join(' ').trim() : toy.done || toy.hello; stage.leave = toy.play(stage, { tools, say, button, el, page, script, quiet, spare: allBuilt() }) || null; if (news && page.dataset.bag && allBuilt()) leftOver(); }
    else if (N) say.textContent = pieces();
    count(); label();
  }
  const pieces = () => `${stage.B.length} pieces, ${N} steps.`;
  const BAGS = PAGES.filter(s => s.dataset.bag).map(s => s.id), allBuilt = () => BAGS.every(id => memory.built.includes(id));
  const mark = () => { $$('.index a').forEach(a => a.classList.toggle('built', memory.built.includes(a.hash.slice(1)))); $('.yours').hidden = !allBuilt(); };
  /* finish the seventh bag and there is one piece left over. There always is. pile.js drops the same one on the heap */
  function leftOver() {
    say.textContent = 'That’s all seven bags, and there’s one piece left over. There always is.';
    const b = button('Put it with the others', () => to('leftovers')); b.classList.add('piece'); tools.append(b);
    b.prepend(stage.r.picture([['brick 2x1', 'red', 0, 0, 0]], 40, 32, Math.min(2, devicePixelRatio || 1) * 1.250, { ...LOOK, pad: 2, max: 14, ink: 1.200, shadow: 0 }));
  }

  /* ---------- pages ---------- */
  const readVar = (s, v) => getComputedStyle(s).getPropertyValue(v).trim() || '#55BFF2';
  async function open(id, first) {
    const to = id === '' ? $('#cover') : $('#' + CSS.escape(id)), s = to && to.classList.contains('spread') ? to : lost; if (s === page) return;
    const tk = ++turning, dir = page && IDS.indexOf(s.id) < IDS.indexOf(page.id) ? -1 : 1; raining = false;
    if (!first && !still.matches) await wipe(s, dir); if (tk !== turning) return;
    if (page) { tidy(); page.classList.remove('now', 'building', 'raining', 'live'); } if (stage) stage.close(); arrow.innerHTML = '';
    page = s; lost.hidden = s !== lost; $$('.spread.now').forEach(x => x.classList.remove('now')); s.classList.add('now'); document.body.className = 'on-' + s.id;
    doc.style.setProperty('--page', readVar(s, '--page')); doc.style.setProperty('--read', readVar(s, '--read')); doc.style.setProperty('--tab', s.dataset.tab || readVar(s, '--read')); doc.style.background = readVar(s, '--page'); $('meta[name=theme-color]').content = readVar(s, '--page');
    scrollTo(0, 0); step = 0; N = 0; mode = 'flat'; back.disabled = s.id === 'cover';
    if (s.dataset.model || s.dataset.heap) await furnish(s, tk); count(); label();
    if (!first) { const h = $('h1', s); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    if (window.Reading) Reading.open(s.id, { wide, script });
  }
  async function furnish(s, tk) {
    const b = $('.build', s); $('.top', b).after(desk); b.append(foot, arrow, sound, spin); $('span', spin).innerHTML = s.dataset.heap ? 'Give it<br>a stir' : 'Drag to<br>turn it'; say.textContent = ''; tools.textContent = '';
    if (!stage && !noGL) try { stage = new Stage(); stage.onflick = d => (d > 0 ? go : goBack)(); stage.onturn = () => { spin.classList.add('gone'); memory[page.dataset.heap ? 'stirred' : 'turned'] = 1; keep(); }; } catch (e) { noGL = true; }
    spin.classList.toggle('gone', !!memory.turned || !!s.dataset.heap || noGL); sound.hidden = noGL; if (stage) stage.oncalm = s.dataset.heap ? () => { if (!memory.stirred) spin.classList.remove('gone'); } : null;
    if (noGL) { doc.classList.add('no-bricks'); say.textContent = 'The building part needs WebGL, and your browser would rather not. Here’s one I made earlier.'; mode = 'flat'; return; }
    const name = s.dataset.model || 'heap'; await script('models/' + name + '.js'); if (s.dataset.heap) await script('pile.js'); if (tk !== turning) return;
    const model = Models[name]; s.style.setProperty('--digits', String(model.steps.length).length); N = s.dataset.heap ? 0 : model.steps.length; stage.again = () => { const n = mode === 'build' ? step : N; stage.set = null; stage.open(b, $('.room', b), model, n); if (mode !== 'build') done(true); };
    stage.open(b, $('.room', b), model, model.steps.length); s.classList.add('live'); done(true); if (s.dataset.heap) mode = 'flat';
  }
  let screen = null;
  function wipe(s, dir) {
    if (!screen) { screen = el('div', 'wipe'); screen.setAttribute('aria-hidden', 'true'); document.body.append(screen); }
    screen.textContent = s.dataset.bag || ''; screen.style.background = readVar(s, '--page');
    screen.getAnimations().forEach(a => a.cancel());
    const inn = screen.animate([{ transform: `translateX(${dir * 102}%)` }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'forwards' });
    return Promise.race([inn.finished.catch(() => {}), new Promise(r => setTimeout(r, 400))]).then(() => { setTimeout(() => screen.animate([{ transform: 'none' }, { transform: `translateX(${dir * -102}%)` }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }), 60); });
  }
  const hash = () => { const h = location.hash.slice(1); try { return decodeURIComponent(h); } catch (_) { return h; } };
  const to = id => { if (hash() === id || id === 'cover' && !hash()) open(id); else location.hash = id; };

  /* ---------- next, back ---------- */
  function go() {
    if (!page) return; if (page === lost) return to('cover');
    if (!reading()) {
      if (raining) return done();
      if (mode === 'show') return start();
      if (mode === 'build') return step < N ? build(step + 1) : done();
      if (mode === 'done' && !wide.matches) return $('.read', page).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
    }
    to(after() || 'cover');
  }
  function goBack() {
    if (!page || page === lost) return to('contents');
    if (reading()) return scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });
    if (raining) return;
    if (mode === 'done') { page.classList.add('building'); return build(N); }
    if (mode === 'build') return step > 1 ? build(step - 1) : done(true);
    if (before()) to(before());
  }
  next.addEventListener('click', go); back.addEventListener('click', goBack);
  addEventListener('hashchange', () => open(hash()));
  addEventListener('keydown', e => {
    if (e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && /^Arrow(Left|Right)$/.test(e.key) && page && page.classList.contains('live') && !/^(input|select|textarea)$/i.test(e.target.tagName) && getSelection().isCollapsed) { e.preventDefault(); return stage.nudge(e.key === 'ArrowLeft' ? 24 : -24); }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(input|select|textarea)$/i.test(e.target.tagName) || (e.target.closest && e.target.closest('[data-arrows], .toybox'))) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); goBack(); }
  });
  let was = false; addEventListener('scroll', () => { const r = reading(); if (r !== was) { was = r; label(); } }, { passive: true });
  wide.addEventListener('change', () => { pics.clear(); if (mode === 'build') put(step); label(); });

  /* swipe the paper to turn it. Dragging the model turns the model, unless it is a quick flick */
  let sw = null; const lens = window.visualViewport; if (lens) lens.addEventListener('resize', () => doc.classList.toggle('zoomed', lens.scale > 1.05));
  addEventListener('pointerdown', e => { sw = e.pointerType !== 'mouse' && !doc.classList.contains('zoomed') && !e.target.closest('canvas, input, .toybox, .touch') && e.clientX > 22 && e.clientX < innerWidth - 22 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }, { passive: true });
  addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && performance.now() - sw.t < 500) (dx < 0 ? go : goBack)(); sw = null; }, { passive: true });
  addEventListener('pointercancel', () => { sw = null; }, { passive: true });

  /* the foot of every reading page points at the next one */
  PAGES.forEach((s, i) => { const r = $('.read', s), n = PAGES[i + 1]; if (!r || !n) return; const a = el('a', 'onward'); a.href = '#' + n.id; a.style.setProperty('--c', getComputedStyle(n).getPropertyValue('--page')); if (n.dataset.bag) a.append(el('i', '', n.dataset.bag)); const t = el('span'); t.append(el('small', '', n.dataset.bag ? 'Next bag' : 'Next page'), title(n)); a.append(t); r.append(a); });

  try { history.scrollRestoration = 'manual'; } catch (_) {}
  if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(() => scrollTo(0, 0)));   // the browser went looking for the #name
  mark(); open(hash(), true);
  window.Booklet = { go, goBack, to, get state() { return { page: page && page.id, mode, step, N }; }, get stage() { return stage; } };
  console.log('You found the instructions for the instructions. Every brick here is made of arrays: try Booklet.stage.model.steps[0].bricks');
})();
