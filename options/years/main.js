/* main.js: connects the dial to the page.
   The words stay where they are. A year is one stylesheet plus, sometimes, a few toys (eras/<year>.js). */
'use strict';
(() => {
  const root = document.documentElement, page = document.getElementById('page'), floats = document.getElementById('floats');
  const dock = document.getElementById('dock'), between = document.getElementById('between'), contents = document.getElementById('contents');
  const $ = id => document.getElementById(id);
  const sheets = [...document.querySelectorAll('link[data-year]')];
  const years = sheets.map(s => +s.dataset.year), eras = window.YEARS || {}, last = years.length - 1;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  let shown = Math.max(0, years.indexOf(+root.dataset.era)), stage = null, playing = false, turned = false;

  /* ================================================================ a year moves in, a year moves out */

  /* Everything a year adds to the page goes through here, so that it can all be taken away again. */
  function makeStage(year) {
    const undo = []; let alive = true;
    const s = {
      year, page, floats, store, get alive() { return alive; }, get still() { return still.matches; }, get playing() { return playing; },
      $: q => page.querySelector(q), $$: q => [...page.querySelectorAll(q)],
      add(html, where, how = 'append') {
        let el = html;
        if (typeof html === 'string') { const t = document.createElement('template'); t.innerHTML = html.trim(); el = t.content.firstElementChild; }
        where[how](el); undo.push(() => el.remove()); return el;
      },
      on(target, type, fn, opt) { target.addEventListener(type, fn, opt); undo.push(() => target.removeEventListener(type, fn, opt)); },
      after(ms, fn) { const id = setTimeout(() => alive && fn(), ms); undo.push(() => clearTimeout(id)); return id; },
      every(ms, fn) { const id = setInterval(() => { if (alive && !document.hidden) fn(); }, ms); undo.push(() => clearInterval(id)); return id; },
      /* an animation loop that sleeps while its element is off screen or the tab is hidden */
      loop(el, fn) {
        let raf = 0, seen = false, t0 = performance.now();
        const run = t => { raf = 0; if (!alive || !seen || document.hidden) return; fn(t, t - t0); raf = requestAnimationFrame(run); };
        const wake = () => { if (!raf && alive && seen && !document.hidden) raf = requestAnimationFrame(run); };
        const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '60px' });
        io.observe(el); document.addEventListener('visibilitychange', wake);
        undo.push(() => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', wake); });
      },
      seen(el, fn, opt) {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), opt || { threshold: .25 });
        (Array.isArray(el) ? el : [el]).forEach(x => io.observe(x)); undo.push(() => io.disconnect());
      },
      words(id, html) { const el = page.querySelector(`[data-w="${id}"]`); if (el) { const was = el.innerHTML; el.innerHTML = html; undo.push(() => { el.innerHTML = was; }); } },
      cls(el, name) { el.classList.add(name); undo.push(() => el.classList.remove(name)); },
      undo(fn) { undo.push(fn); },
      go(year) { dial.seek(years.indexOf(year)); },
      turn(k) { dial.nudgeBy(k); },
      leave() { alive = false; while (undo.length) { try { undo.pop()(); } catch (e) { console.error(e); } } floats.textContent = ''; }
    };
    return s;
  }

  /* Photos: the first two years get the files they could have had. */
  function photos(ending) {
    for (const img of page.querySelectorAll('img[data-photo]')) {
      const n = img.dataset.photo, src = n === 'map' ? 'img/map.png' : 'img/' + n + (ending || '.jpg');
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    }
  }

  function moveIn(i, first) {
    const y = years[i], era = eras[y] || {};
    if (stage) stage.leave();
    shown = i; root.dataset.era = y;
    for (const s of sheets) s.media = +s.dataset.year === y ? 'all' : 'not all';
    $('greeting').textContent = era.greeting || 'Welcome to my home page.';
    photos(era.photos);
    stage = makeStage(y);
    if (era.enter) try { era.enter(stage); } catch (e) { console.error(e); }
    if (!first) {
      store.set('same-page-year', y);
      if (location.hash !== '#y' + y) try { location.replace('#y' + y); } catch (e) {}
    }
    document.querySelectorAll('.year').forEach(b => b.setAttribute('aria-current', +b.dataset.year === y));
    soon(() => neighbours(i));
  }

  /* Which part of the page is being read, and how far into it. Only the sections every year has:
     1998's guestbook and 2023's prices are gone by the time we land. */
  const rooms = [...page.querySelectorAll('main > section')];
  function whereAmI() {
    if (scrollY < 60) return null;
    if (scrollY + innerHeight > root.scrollHeight - 4) return { end: true };
    const line = 130; let best = null;
    for (const s of rooms) { const r = s.getBoundingClientRect(); if (r.height && r.top <= line && (!best || r.top > best.top)) best = { room: s, top: r.top, part: Math.min(1, (line - r.top) / r.height) }; }
    return best;
  }
  function backTo(spot) {
    if (!spot) return scrollTo({ top: 0, behavior: 'instant' });
    if (spot.end) return scrollTo({ top: root.scrollHeight, behavior: 'instant' });
    const r = spot.room.getBoundingClientRect();
    scrollTo({ top: r.height ? Math.max(0, scrollY + r.top + r.height * spot.part - 130) : 0, behavior: 'instant' });
  }
  function change(i) { const spot = whereAmI(); moveIn(i); backTo(spot); }

  /* Fetch what the years on either side will need, when nothing else is going on. */
  const soon = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 700);
  const fetched = new Set();
  function neighbours(i) {
    for (const k of [i, i + 1, i - 1, i + 2]) {
      const era = eras[years[k]]; if (!era || fetched.has(k)) continue; fetched.add(k);
      (era.fonts || []).forEach(f => document.fonts && document.fonts.load(f).catch(() => {}));
      (era.pictures || []).forEach(p => { const im = new Image(); im.decoding = 'async'; im.src = p; });
      if (era.photos) page.querySelectorAll('img[data-photo]').forEach(p => { if (p.dataset.photo !== 'map') new Image().src = 'img/' + p.dataset.photo + era.photos; });
    }
  }

  /* ================================================================ between two years: the page leaves, the panel shows, the next page lands */
  const cards = [];
  for (let k = -1; k <= last + 1; k++) {
    const y = k < 0 ? years[0] - 1 : k > last ? years[last] + 1 : years[k], d = document.createElement('div');
    d.innerHTML = engravedSVG(String(y)) + (k < 0 ? '<p>1993 is closed for renovation.</p>' : k > last ? '<p>2028 isn’t in stock yet.</p>' : '');
    d.hidden = true; between.append(d); cards.push(d);
  }
  function placeCards(pos) {
    const w = innerWidth;
    cards.forEach((c, n) => { const off = n - 1 - pos, on = Math.abs(off) < 1; c.hidden = !on; if (on) c.style.transform = `translate3d(${(off * w * 1.02).toFixed(1)}px,0,0)`; });
  }

  let gate = 'open', slide = null, calm = 0;                 // open: a page is showing. shut: only the panel is.
  const moving = [page, floats];
  const shift = x => moving.forEach(el => { el.style.transform = x ? `translate3d(${x.toFixed(1)}px,0,0)` : ''; });
  const shiftNow = () => { const m = /translate3d\((-?[\d.]+)px/.exec(page.style.transform); return m ? +m[1] : 0; };

  function shut(dir) {
    if (gate === 'shut') return; gate = 'shut'; root.classList.add('turning', 'away');
    if (slide) { slide.cancel(); slide = null; }
    const from = shiftNow(), to = -dir * innerWidth * 1.05;
    moving.forEach((el, n) => { const a = el.animate([{ transform: `translate3d(${from}px,0,0)` }, { transform: `translate3d(${to}px,0,0)` }], { duration: 120, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }); if (!n) slide = a; });
    shift(to);
  }
  function open(dir) {
    gate = 'opening';
    page.getAnimations().concat(floats.getAnimations()).forEach(a => a.effect && (a.effect.target === page || a.effect.target === floats) && a.cancel());
    const from = dir * innerWidth * 1.05;
    shift(0);
    const key = [{ transform: `translate3d(${from}px,0,0)` }, { transform: `translate3d(${-dir * 7}px,0,0)`, offset: .8, easing: 'ease-out' }, { transform: 'translate3d(0,0,0)' }];
    moving.forEach((el, n) => { const a = el.animate(key, { duration: 270, easing: 'cubic-bezier(.22,.8,.3,1)' }); if (!n) { slide = a; a.onfinish = () => { if (gate === 'opening') { gate = 'open'; slide = null; root.classList.remove('turning', 'away'); DialSound.clunk(); landed(); } }; } });
  }

  /* The wheel moved. At rest on a year: that page. Between two years: no page. */
  function follow(pos, vel, mode) {
    if (still.matches) return;
    placeCards(Math.max(-1, Math.min(last + 1, pos)));
    const near = Math.max(-1, Math.min(last + 1, Math.round(pos)));
    if (gate !== 'shut') {
      const off = pos - shown;
      if (Math.abs(off) < .5) { if (gate === 'open') { const x = Math.abs(off) < .004 ? 0 : -off * innerWidth * .4; root.classList.toggle('turning', !!x); shift(x); } return; }
      shut(Math.sign(off)); calm = performance.now();
    }
    const now = performance.now(), quiet = Math.abs(pos - near) < (mode === 'drag' ? .24 : .035) && Math.abs(vel) < (mode === 'drag' ? 1.2 : .5);
    if (!quiet || near < 0 || near > last) { calm = now; return; }
    if (now - calm < (mode === 'drag' ? 130 : 24)) return;
    const dir = Math.sign(near - shown) || 1;
    if (near !== shown) { change(near); requestAnimationFrame(() => gate === 'shut' && open(dir)); } else open(dir);
  }
  function rest(i) {
    if (still.matches) { if (i !== shown) { change(i); landed(); } return; }
    if (gate === 'shut') { const wait = () => { if (gate === 'shut' && dial.mode === 'rest') { follow(dial.pos, 0, 'rest'); if (gate === 'shut') requestAnimationFrame(wait); } }; wait(); }
    else if (gate === 'open') { shift(0); root.classList.remove('turning'); }
  }

  /* Pushing against the end stop. Three pushes and the wheel gives, a little. */
  function wall(dir, over) {
    stopPlaying(); if (!over) { DialSound.thump && DialSound.on && DialSound.ctx && DialSound.thump(70, .5, .12); return; }
    const end = dir < 0 ? 0 : last;
    if (still.matches) { say(dir < 0 ? '1993' : '2028', dir < 0 ? 'Closed for renovation.' : 'Not in stock yet.'); return; }
    let t0 = 0; const f = t => { t0 = t0 || t; const u = (t - t0) / 1000, p = u < .3 ? u / .3 : u < 2 ? 1 : Math.max(0, 1 - (u - 2) / .25); dial.pos = end + dir * p; dial.draw(); follow(dial.pos, p % 1 ? 9 : 0, 'drag'); if (u < 2.25 && dial.mode === 'rest') requestAnimationFrame(f); else if (dial.mode === 'rest') { dial.set(end); follow(end, 0, 'rest'); rest(end); } };
    dial.mode = 'rest'; requestAnimationFrame(f);
  }

  /* ================================================================ the dial */
  const el = $('dial');
  const tell = i => { el.setAttribute('aria-valuenow', years[i]); el.setAttribute('aria-valuetext', years[i]); };
  function say(y, text) { $('label-year').textContent = y; $('label-text').textContent = text; }
  function label(i) {
    const era = eras[years[i]] || {}; say(years[i], era.label || '');
    if (!turned) { const b = document.createElement('b'); b.textContent = ' Turn the dial.'; $('label-text').append(b); }
  }
  const dial = new Dial(el, $('wheel'), years, {
    grab: stopPlaying, wall,
    tick(i) { turned = true; tell(i); label(i); },
    move: follow, rest
  });
  function landed() { if (playing) queueNext(); }

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'Escape' && !contents.hidden) { closeContents(); $('open-contents').focus(); return; }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = e.target; if (t.closest && t.closest('input, textarea, select, [data-arrows]')) return;
    e.preventDefault(); stopPlaying(); closeContents(); dial.nudgeBy(e.key === 'ArrowRight' ? 1 : -1);
  });
  addEventListener('hashchange', () => { const m = location.hash.match(/^#y(\d{4})$/), i = m ? years.indexOf(+m[1]) : -1; if (i >= 0 && i !== shown && dial.mode === 'rest') dial.seek(i); });

  /* ================================================================ play: the whole history, eleven slides */
  let timer = 0;
  function play() {
    playing = true; $('play').setAttribute('aria-pressed', 'true'); $('play').setAttribute('aria-label', 'Stop'); $('play').querySelector('span').textContent = 'Stop';
    closeContents(); scrollTo({ top: 0, behavior: 'instant' });
    if (shown === 0) queueNext(); else dial.seek(0);
  }
  function queueNext() { clearTimeout(timer); timer = setTimeout(() => { if (!playing) return; if (shown >= last) return stopPlaying(); dial.seek(shown + 1); }, still.matches ? 2600 : 1750); }
  function stopPlaying() { if (!playing) return; playing = false; clearTimeout(timer); $('play').setAttribute('aria-pressed', 'false'); $('play').setAttribute('aria-label', 'Play all the years'); $('play').querySelector('span').textContent = 'Play all the years'; }
  $('play').addEventListener('click', () => { DialSound.on && DialSound.wake(); playing ? stopPlaying() : play(); });

  /* ================================================================ contents */
  const names = { 1994: 'plain', 1998: 'homemade', 2004: 'the blog', 2007: 'shiny', 2010: 'leather', 2013: 'flat', 2016: 'one big photo', 2020: 'soft', 2023: 'lunchbox', 2026: 'made by AI', 2027: 'almost nothing' };
  $('year-list').innerHTML = years.map(y => `<li><button type="button" class="year" data-year="${y}" aria-current="${y === years[shown]}"><b>${y}</b><span>${names[y] || ''}</span></button></li>`).join('');
  $('year-list').addEventListener('click', e => { const b = e.target.closest('.year'); if (!b) return; stopPlaying(); closeContents(); dial.seek(years.indexOf(+b.dataset.year)); el.focus({ preventScroll: true }); });
  function openContents() { stopPlaying(); contents.hidden = false; root.classList.add('listing'); $('open-contents').setAttribute('aria-expanded', 'true'); contents.scrollTop = 0; contents.querySelector('a').focus({ preventScroll: true }); }
  function closeContents() { if (contents.hidden) return; contents.hidden = true; root.classList.remove('listing'); $('open-contents').setAttribute('aria-expanded', 'false'); }
  $('open-contents').addEventListener('click', () => { if (contents.hidden) openContents(); else { closeContents(); } });

  /* Links inside the page: let the year open the right drawer first, then jump. */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1), target = $(id); if (!target || !page.contains(target)) return;
    stopPlaying(); closeContents(); const era = eras[years[shown]]; if (era && era.reveal) era.reveal(id, stage);
  });

  /* ================================================================ small switches */
  $('label-close').addEventListener('click', () => labels(false));
  $('labels').addEventListener('click', () => labels(root.classList.contains('unlabelled')));
  function labels(on, quiet) { root.classList.toggle('unlabelled', !on); $('labels').setAttribute('aria-checked', on); if (!quiet) store.set('same-page-labels', on ? 'on' : 'off'); }
  $('sound').addEventListener('click', () => { DialSound.on = !DialSound.on; $('sound').setAttribute('aria-checked', DialSound.on); if (DialSound.on) { DialSound.wake(); DialSound.clunk(); } });
  if (store.get('same-page-labels') === 'off') labels(false, true);
  new ResizeObserver(() => root.style.setProperty('--dock', dock.offsetHeight + 'px')).observe(dock);

  /* ================================================================ off we go */
  window.SamePage = { go: y => dial.seek(years.indexOf(+y)), get year() { return years[shown]; }, dial };
  dial.set(shown); tell(shown); moveIn(shown, true); label(shown);
  const m = location.hash.slice(1); if (m && !/^y\d{4}$/.test(m) && $(m) && page.contains($(m))) { const era = eras[years[shown]]; if (era && era.reveal) era.reveal(m, stage); $(m).scrollIntoView(); }
  if (!still.matches) setTimeout(() => { if (!turned && contents.hidden) dial.lean(); }, 1500);
})();
