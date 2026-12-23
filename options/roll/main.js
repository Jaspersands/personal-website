/* The wall, the tabs, and opening one picture at a time. Addresses are plain #names, so the back button works. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, home = document.title;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(r => setTimeout(r, ms));
  const wall = document.querySelector('.wall'), hi = wall.querySelector('.hi'), items = all('.wall > li:not(.hi)'), views = $('views'), bar = document.querySelector('.tabs'), tabs = all('[data-f]', bar);
  const frame = document.querySelector('meta[name=theme-color]'), yellow = frame.content;      // the phone browser's own bar takes the colour of whatever is open
  const view = id => { const v = id && $(id); return v && v.classList.contains('view') ? v : null; }, tile = id => $('t-' + id);
  let now = null, filter = '';

  /* ---- toys run only while they can be seen. If toys.js never arrived, the words still work ---- */
  const kit = window.Toys, toys = new Map(), small = all('.wall canvas');
  function fit(c) { const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w || c.width === w && c.height === h) return false; c.width = w; c.height = h; return true; }
  function toy(c) {
    if (toys.has(c)) return toys.get(c);
    const v = c.closest('.view'), says = v && v.querySelector('.says');
    const t = kit[c.dataset.toy](c, 'big' in c.dataset, (text, quietly) => { if (says) { says.setAttribute('aria-live', quietly ? 'off' : 'polite'); says.textContent = text; } });
    if (t.buttons) { const p = document.createElement('p'); p.className = 'toys'; p.append(...t.buttons); says.before(p); }
    toys.set(c, t); return t;
  }
  const start = c => { fit(c); toy(c).resize(); toy(c).start(); };
  if (kit) {
    const seen = new IntersectionObserver(es => es.forEach(({ target: c, isIntersecting: on }) => { if (on && !now) { start(c); c.dataset.on = ''; } else if ('on' in c.dataset) { toy(c).stop(); delete c.dataset.on; } }), { rootMargin: '80px' });
    small.forEach(c => seen.observe(c));
    new ResizeObserver(() => all('canvas').forEach(c => { if (c.clientWidth && fit(c) && toys.has(c)) toy(c).resize(); })).observe(document.body);
    if (document.fonts) document.fonts.ready.then(() => toys.forEach(t => t.resize()));
  } else { root.classList.add('still'); all('.view.live').forEach(v => { v.classList.add('flat'); const s = v.querySelector('.says'); if (s) s.textContent = 'The part that moves didn’t load. The words still work.'; }); }
  const pause = on => small.forEach(c => { if ('on' in c.dataset) on ? toy(c).stop() : toy(c).start(); });

  /* ---- squares left over at the end of a wall are filled with lines from the essays ---- */
  const spares = all('#spares li'), paint = ['#1c2b55', '#8cc63f', '#d3202a', '#bfe0f7', '#ff9a2e', '#1e4a3a', '#ff9ec4', '#f3ef2b'], pale = c => /8c|bf|ff|f3/.test(c.slice(1, 3));
  const wide = matchMedia('(min-width: 1001px)'), phone = matchMedia('(max-width: 700px)');
  function fill() {
    spares.forEach(s => s.remove());
    const n = +getComputedStyle(root).getPropertyValue('--n'), on = [], down = phone.matches && !(filter && phone.matches) ? 1 : 0;
    const free = (x, y, w, h) => { if (x + w > n) return false; for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) if (on[y + j] && on[y + j][x + k]) return false; return true; };
    const put = (x, y, w, h) => { for (let j = 0; j < h; j++) { on[y + j] ||= []; for (let k = 0; k < w; k++) on[y + j][x + k] = true; } };
    if (!phone.matches) put(0, 0, wide.matches ? 4 : n, 2);
    for (const i of items) { if (i.hidden) continue; const s = i.style, w = +s.getPropertyValue(phone.matches ? '--pw' : '--w'), h = +s.getPropertyValue(phone.matches ? '--ph' : '--h'); for (let y = 0, x = 0; ; x + w < n ? x++ : (x = 0, y++)) if (free(x, y, w, h)) { put(x, y, w, h); break; } }
    const rows = on.length, left = spares.filter(s => s.dataset.k.split(' ').includes(filter)).concat(spares.filter(s => !s.dataset.k.split(' ').includes(filter))); let colour = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) {
      if (!free(x, y, 1, 1) || !left.length) continue; let w = 1, h = 1; while (w < 4 && free(x, y, w + 1, 1)) w++; while (h < 2 && y + h < rows && free(x, y + h, w, 1)) h++;
      put(x, y, w, h); const fits = s => s.textContent.trim().length <= w * h * 52 + 8, li = left.splice(Math.max(0, left.findIndex(fits)), 1)[0], c = paint[colour++ % 8], len = li.textContent.trim().length;
      li.className = 'spare'; li.style.cssText = `--c:${c};--i:${pale(c) ? '#111318' : '#fff'};--fs:${(100 * Math.sqrt(.8 * .84 * .86 * h / w / (.55 * len))).toFixed(1)}cqw;grid-area:${y + down + 1} / ${x + 1} / span ${h} / span ${w}`; wall.append(li);
    }
  }

  /* ---- shuffling the wall ---- */
  function shuffle(change) {
    if (calm.matches) { change(); return fill(); }
    const near = r => r.bottom > -innerHeight && r.top < innerHeight * 2, before = new Map(items.filter(i => !i.hidden).map(i => [i, i.getBoundingClientRect()]));
    change(); fill();
    for (const i of [...items, ...all('.spare', wall)]) {
      if (i.hidden) continue; const b = i.getBoundingClientRect(), a = before.get(i); if (!near(b)) continue;
      if (a && near(a)) i.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' });
      else i.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
    }
  }
  tabs.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f; tabs.forEach(t => t.setAttribute('aria-pressed', t === b)); scrollTo({ top: 0, behavior: 'instant' });
    shuffle(() => { wall.classList.toggle('only', !!filter); items.forEach(i => { i.hidden = !!filter && !i.dataset.k.split(' ').includes(filter); }); });
  }));
  const steps = [4, 6, 8, 11], size = () => steps.indexOf(+getComputedStyle(root).getPropertyValue('--n'));
  function ends() { $('smaller').disabled = size() === steps.length - 1; $('bigger').disabled = size() === 0; }
  const zoom = d => { const to = steps[size() + d]; if (to) shuffle(() => root.style.setProperty('--n', to)); ends(); };
  $('smaller').onclick = () => zoom(1); $('bigger').onclick = () => zoom(-1);
  fill(); ends(); [wide, phone].forEach(q => q.addEventListener('change', () => { root.style.removeProperty('--n'); fill(); ends(); }));

  /* ---- one picture ---- */
  const eager = v => { if (v && v.id !== 'film') all('img[loading=lazy]', v).forEach(m => { m.loading = 'eager'; }); };
  const loaded = v => { const m = v.id !== 'film' && v.querySelector('figure img'); return m && !m.complete ? Promise.race([m.decode().catch(() => {}), wait(300)]) : null; };
  function swap(v) {
    if (now) { const c = now.querySelector('canvas'); if (c && toys.has(c)) toy(c).stop(); if (now.id === 'film') film.stop(); now.classList.remove('on'); }
    now = v; views.classList.toggle('on', !!v); $('wall').inert = bar.inert = !!v; root.style.overflow = v ? 'hidden' : ''; frame.content = v ? v.style.getPropertyValue('--c') : yellow; if (kit) pause(!!v);
    if (!v) { document.title = home; return; }
    v.classList.add('on'); v.scrollTop = 0; for (const p of ['--c', '--i', '--ar']) views.style.setProperty(p, v.style.getPropertyValue(p));
    if (v.scrollHeight > v.clientHeight + 2 && !v.querySelector('a, button')) v.tabIndex = 0; else v.removeAttribute('tabindex');
    document.title = v.dataset.name; const c = v.querySelector('canvas'); if (c && kit) start(c); if (v.id === 'film') film.start();
  }
  let marked = [], last = null; const keys = views.querySelector('.keys'), mark = pairs => { marked.forEach(([el]) => { el.style.viewTransitionName = ''; }); marked = pairs.filter(([el]) => el); marked.forEach(([el, name]) => { el.style.viewTransitionName = name; }); };
  /* Safari sometimes doesn't paint the bar with the arrows again after an animation, and then there is no way back. Taking it out and putting it in again helps every time */
  const repaint = () => { if (keys.contains(document.activeElement)) return; keys.style.display = 'none'; keys.offsetWidth; keys.style.display = ''; };
  /* goal = where we are going. It differs from now only while a photo is still on its way (the page waits a moment for it before it moves), and somebody may well tap again in the meantime */
  let goal = null;
  async function show(id, way = 1, still = false) {
    const v = view(id); if (v === goal) return; goal = v;
    still ||= calm.matches || !document.startViewTransition; if (v) eager(v); const coming = v && !still && loaded(v); if (coming) { await coming; if (v !== goal) return; }
    if (v === now) return;
    const from = now, a = tile((v || from).id), li = a.parentElement, flies = !li.hidden, big = w => w.classList.contains('flat') ? w : w.querySelector('figure'), words = w => w.classList.contains('flat') ? [a.querySelector('.in b'), w.querySelector('h2')] : [];
    if (!v && flies) { const r = li.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) { root.style.overflow = ''; li.scrollIntoView({ block: 'center', behavior: 'instant' }); } }
    const change = () => { swap(v); if (v) v.querySelector('h2').focus({ preventScroll: true }); else (flies ? a : tabs.find(t => t.dataset.f === filter)).focus({ preventScroll: true }); };
    if (still || !(from && v) && !flies) { mark([]); change(); return; }
    const [b, h] = words(v || from), onWall = [[a, 'pic'], [b, 'head']], open = w => [[big(w), 'pic'], [h, 'head'], [keys, 'keys']], page = w => [[w, 'page'], [keys, 'keys']];
    mark(from && v ? page(from) : v ? onWall : open(from)); root.style.setProperty('--go', way);
    const t = document.startViewTransition(() => { mark([]); change(); mark(from && v ? page(v) : v ? open(v) : onWall); }), hush = () => {};
    last = t; t.ready.catch(hush); t.updateCallbackDone.catch(hush); t.finished.catch(hush).finally(() => { if (last === t) { mark([]); repaint(); setTimeout(repaint, 350); } });
  }
  const rename = id => { try { history.replaceState(null, '', '#' + id); } catch { location.replace('#' + id); } };
  /* leaving = on the way back to the wall, whatever the last address was · slid = the phone's own swipe has already moved the page, so don't move it again */
  let leaving = false, slid = false; const here = () => view(location.hash.slice(1));
  const read = () => { const v = here(); if (leaving && v) rename('wall'); show(v && !leaving ? v.id : null, 1, slid); leaving = slid = false; };
  addEventListener('hashchange', read); addEventListener('popstate', e => { slid = !!e.hasUAVisualTransition; if (leaving && here() === now) setTimeout(read); });
  const move = (id, way) => { rename(id); show(id, way); };
  /* a picture opened from the wall closes with "back", so the browser's own back button and this one agree */
  let opened = false, soon = 0; const ahead = e => { const a = e.target.closest('.wall li > a'); return a && view(a.hash.slice(1)); };
  wall.addEventListener('click', e => { if (ahead(e)) opened = true; });
  wall.addEventListener('pointerdown', e => eager(ahead(e))); wall.addEventListener('pointerover', e => { clearTimeout(soon); const v = ahead(e); if (v) soon = setTimeout(eager, 120, v); });
  function close() { leaving = opened && history.length > 1; opened = false; if (leaving) history.back(); else { rename('wall'); show(null); } }
  $('close').addEventListener('click', e => { e.preventDefault(); close(); });
  views.addEventListener('click', e => { const a = e.target.closest('.body a[href^="#"]'); if (a) { e.preventDefault(); move(a.hash.slice(1)); } });
  function go(d) { if (now.id === 'film' && film.step(d)) return; const ids = items.filter(i => !i.hidden).map(i => i.firstElementChild.hash.slice(1)), k = ids.indexOf((goal || now).id); move(ids[(k + d + ids.length) % ids.length], d); }
  $('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
  addEventListener('keydown', e => { if (!now || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  let sx = 0, sy = 0, st = 0; views.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = e.touches.length > 1 ? 0 : e.timeStamp; }, { passive: true });
  views.addEventListener('touchend', e => { if (!now || !st) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, toy = e.target.closest('canvas'); if (Math.abs(dx) > (toy ? 90 : 60) && Math.abs(dx) > Math.abs(dy) * (toy ? 2.5 : 1.6) && (!toy || e.timeStamp - st < 500)) go(dx < 0 ? 1 : -1); }, { passive: true });

  /* ---- the motion picture ---- */
  const film = (() => {
    const reel = document.querySelector('.reel'), shots = [...reel.children], bits = document.createElement('div'), knob = $('pause'), says = $('film').querySelector('.says'), last = shots.length - 1; let i = 0, timer = 0, rolling = false;
    bits.className = 'bits'; bits.append(...shots.map(() => document.createElement('i'))); reel.append(bits);
    function draw() {
      shots.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('by', Math.abs(k - i) === 1); }); [...bits.children].forEach((b, k) => b.classList.toggle('on', k <= i));
      const m = shots[i].querySelector('img'); says.textContent = [...shots[i].querySelectorAll('b, span')].map(n => n.textContent).concat(m ? m.alt : []).join('. '); if (m && !calm.matches) m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }], { duration: 5200, fill: 'forwards' });
      clearTimeout(timer); if (i === last) rolling = false; if (rolling) timer = setTimeout(step, i ? 3600 : 2000, 1); knob.textContent = rolling ? 'Pause' : i === last ? 'Again' : 'Play';
    }
    function step(d) { if (i + d < 0 || i + d > last) return false; i += d; draw(); return true; }
    knob.onclick = () => { rolling = !rolling; if (rolling) i = i === last ? 0 : i + 1; draw(); };
    reel.addEventListener('click', e => { if (!step(e.clientX < innerWidth * .3 ? -1 : 1) && i === last) { i = 0; rolling = !calm.matches; draw(); } });
    return { start() { i = 0; rolling = !calm.matches; knob.hidden = false; draw(); }, stop() { clearTimeout(timer); knob.hidden = true; }, step };
  })();

  slid = true; read();      // an address with a picture in it opens that picture straight away
  window.wallReady = true;
})();
