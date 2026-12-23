/* The wall, the tabs, and opening one picture at a time. Addresses are plain #names, so the back button works. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = Toys.calm, wall = document.querySelector('.wall'), items = all('.wall li'), views = $('views'), tabs = all('.tabs [data-f]');
  const view = id => { const v = id && $(id); return v && v.classList.contains('view') ? v : null; };
  const tile = id => $('t-' + id);
  let now = null, filter = '';

  /* ---- toys: run only while they can be seen ---- */
  const toys = new Map();
  function fitCanvas(c) { const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (!w || c.width === w && c.height === h) return false; c.width = w; c.height = h; return true; }
  function toy(c) {
    if (toys.has(c)) return toys.get(c);
    const v = c.closest('.view'), says = v && v.querySelector('.says'), t = Toys[c.dataset.toy](c, 'big' in c.dataset, says ? s => { says.textContent = s; } : undefined);
    if (t.buttons) { const p = document.createElement('p'); p.append(...t.buttons); v.querySelector('.ctl').append(p); }
    toys.set(c, t); return t;
  }
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !now) { fitCanvas(e.target) && toy(e.target).resize(); toy(e.target).start(); e.target.dataset.on = ''; } else if ('on' in e.target.dataset) { toy(e.target).stop(); delete e.target.dataset.on; } }), { rootMargin: '80px' });
  const small = all('.wall canvas'); small.forEach(c => seen.observe(c));
  const pause = on => small.forEach(c => { if ('on' in c.dataset) on ? toy(c).stop() : toy(c).start(); });
  new ResizeObserver(() => all('canvas').forEach(c => { if (c.clientWidth && fitCanvas(c) && toys.has(c)) toy(c).resize(); })).observe(document.body);
  document.fonts && document.fonts.ready.then(() => small.forEach(c => toys.has(c) && toy(c).resize()));

  /* ---- scraps: plain squares that fill whatever is left at the end of the quilt ---- */
  const scrapColours = ['#8cc63f', '#1c2b55', '#ff9a2e', '#ff9ec4', '#d3202a', '#bfe0f7', '#1e4a3a', '#f3ef2b'];
  function mend() {
    all('.scrap', wall).forEach(s => s.remove());
    const shown = items.filter(i => !i.hidden), n = +getComputedStyle(document.documentElement).getPropertyValue('--n'), one = getComputedStyle(wall).gridTemplateRows.split(' ').length;
    const used = shown.reduce((t, i) => { const c = getComputedStyle(i), span = v => +(v.match(/span (\d+)/) || [0, 1])[1]; return t + span(c.gridColumn) * span(c.gridRow); }, 0), holes = one * n - used;
    if (holes > 0 && holes < n * 3) for (let k = 0; k < holes; k++) { const s = document.createElement('li'); s.className = 'scrap'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--c', scrapColours[k % 8]); wall.append(s); }
  }
  mend(); ['(max-width: 1000px)', '(max-width: 700px)'].forEach(q => matchMedia(q).addEventListener('change', mend));

  /* ---- shuffling the wall ---- */
  function shuffle(change) {
    if (calm.matches) { change(); return mend(); }
    const near = r => r.bottom > -innerHeight && r.top < innerHeight * 2, before = new Map(items.filter(i => !i.hidden).map(i => [i, i.getBoundingClientRect()]));
    change(); mend();
    for (const i of items) {
      if (i.hidden) continue; const b = i.getBoundingClientRect(), a = before.get(i); if (!near(b)) continue;
      if (a && near(a)) i.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' });
      else i.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
    }
  }
  tabs.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f; tabs.forEach(t => t.setAttribute('aria-pressed', t === b)); scrollTo({ top: 0, behavior: 'instant' });
    shuffle(() => items.forEach(i => { i.hidden = !!filter && !i.dataset.k.split(' ').includes(filter); }));
  }));
  const steps = [4, 6, 8, 11, 16], zoom = d => { const n = +getComputedStyle(document.documentElement).getPropertyValue('--n'), i = steps.reduce((b, s, k) => Math.abs(s - n) < Math.abs(steps[b] - n) ? k : b, 0), to = steps[Math.min(steps.length - 1, Math.max(0, i + d))]; shuffle(() => document.documentElement.style.setProperty('--n', to)); };
  $('smaller').onclick = () => zoom(1); $('bigger').onclick = () => zoom(-1);

  /* ---- one picture ---- */
  const media = v => v.querySelector('figure img, figure canvas, figure .poster, figure .reel, figure svg');
  function paint(v) {
    if (now) { const c = now.querySelector('canvas'); if (c && toys.has(c)) toy(c).stop(); if (now.id === 'film') film.stop(); now.classList.remove('on'); }
    now = v; views.classList.toggle('on', !!v); $('wall').inert = !!v; document.querySelector('.tabs').inert = !!v; document.documentElement.style.overflow = v ? 'hidden' : '';
    pause(!!v);
    if (!v) { document.title = 'Jasper’s camera roll'; return; }
    v.classList.add('on'); v.scrollTop = 0; if (v.scrollHeight > v.clientHeight + 2) v.tabIndex = 0; else v.removeAttribute('tabindex'); views.style.setProperty('--c', v.style.getPropertyValue('--c')); views.style.setProperty('--i', v.style.getPropertyValue('--i'));
    document.title = v.querySelector('h2').textContent;
    const img = v.querySelector('img[data-src]'); if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    const c = v.querySelector('canvas'); if (c) { fitCanvas(c); const t = toy(c); t.resize(); t.start(); }
    if (v.id === 'film') film.start(v.querySelector('.reel'));
  }
  function show(id) {
    const v = view(id); if (v === now) return;
    const from = now, a = tile(id || (from && from.id)), li = a && a.parentElement;
    const done = () => { if (v) v.querySelector('h2').focus({ preventScroll: true }); else if (a && !li.hidden) a.focus({ preventScroll: true }); };
    if (!v && li && !li.hidden) { const r = li.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) { document.documentElement.style.overflow = ''; li.scrollIntoView({ block: 'center', behavior: 'instant' }); } }
    if (calm.matches || !document.startViewTransition || !li || li.hidden || from && v) { paint(v); done(); return; }
    const el = v ? null : media(from); (v ? a : el || a).style.viewTransitionName = 'pic';
    const t = document.startViewTransition(() => { paint(v); if (v) { a.style.viewTransitionName = ''; const m = media(v); if (m) m.style.viewTransitionName = 'pic'; } else { if (el) el.style.viewTransitionName = ''; a.style.viewTransitionName = 'pic'; } done(); });
    t.finished.finally(() => { a.style.viewTransitionName = ''; const m = v ? media(v) : el; if (m) m.style.viewTransitionName = ''; });
  }
  const read = () => show(view(location.hash.slice(1)) ? location.hash.slice(1) : null);
  addEventListener('hashchange', read);
  let opened = false;
  wall.addEventListener('click', e => { if (e.target.closest('a')) opened = true; });
  function close() { if (opened && history.length > 1) { opened = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search + '#wall'); show(null); } }
  $('close').addEventListener('click', e => { e.preventDefault(); close(); });
  function go(d) { const ids = items.filter(i => !i.hidden && i.querySelector('a')).map(i => i.querySelector('a').hash.slice(1)), k = ids.indexOf(now.id), id = ids[(k + d + ids.length) % ids.length]; history.replaceState(null, '', '#' + id); show(id); }
  $('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
  addEventListener('keydown', e => { if (!now) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  let sx = 0, sy = 0; views.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  views.addEventListener('touchend', e => { if (!now || e.target.closest('canvas')) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1); }, { passive: true });

  /* ---- the motion picture ---- */
  const film = (() => {
    const S = [['kid-bread', '“I’ve always loved bread”'], ['kid-yogurt', '“Yogurt my day 1 fr”'], ['kid-ketchup', '“I used to dip EVERYTHING in ketchup”'], ['kid-first-pizza', '“First photo I can find of me eating pizza”'], ['kid-carnivore', '“I was practically carnivorous until college”'], ['triple-steak', '“One might go as far as to say I was the pickiest eater of all time”'], ['first-lettuce', 'And then, one day, lettuce.'], ['five-food-groups', '“All five food groups”'], ['tomahawk', '“I became a vacuum.”'], ['cheesecake', '“I’m so proud of this cheesecake I made.”'], ['frozen-pizzas', '“I love food, I’m so excited to eat tomorrow.”']];
    let reel, i = 0, timer = 0;
    function build(r) {
      reel = r; const card = (b, s) => { const d = document.createElement('div'); d.className = 'card'; const x = document.createElement('b'), y = document.createElement('span'); x.textContent = b; y.textContent = s; d.append(x, y); return d; };
      const bits = document.createElement('div'); bits.className = 'bits'; for (let k = 0; k < S.length + 2; k++) bits.append(document.createElement('i'));
      const sub = document.createElement('div'); sub.className = 'sub';
      reel.append(card('EATING', 'the motion picture'), ...S.map(([n]) => { const m = new Image(); m.alt = ''; m.dataset.src = `img/f/${n}.jpg`; return m; }), card('The end', '“I rate being a picky eater 2.5/10, would not recommend.”'), sub, bits);
      reel.addEventListener('click', e => step(e.clientX < reel.getBoundingClientRect().width * .3 ? -1 : 1));
    }
    const frames = () => [...reel.children].filter(x => x.matches('img, .card'));
    function draw() {
      const f = frames(); f.forEach((x, k) => x.classList.toggle('on', k === i)); [i, i + 1].forEach(k => { const m = f[k]; if (m && m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; } });
      const line = S[i - 1], sub = reel.querySelector('.sub'); sub.replaceChildren(); if (line) { const s = document.createElement('span'); s.textContent = line[1]; sub.append(s); }
      [...reel.querySelectorAll('.bits i')].forEach((b, k) => b.classList.toggle('on', k <= i)); $('film').querySelector('.says').textContent = line ? line[1] : i ? 'The end.' : '';
      if (!calm.matches && f[i].animate && f[i].tagName === 'IMG') f[i].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }], { duration: 5200, fill: 'forwards' });
      clearTimeout(timer); if (!calm.matches && i < f.length - 1) timer = setTimeout(() => step(1), i ? 3600 : 2000);
    }
    const step = d => { const n = frames().length; i = Math.max(0, Math.min(n - 1, i === n - 1 && d > 0 ? 0 : i + d)); draw(); };
    return { start(r) { if (!reel) build(r); i = 0; draw(); }, stop() { clearTimeout(timer); } };
  })();

  read();
})();
