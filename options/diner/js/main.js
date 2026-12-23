/* main.js: the live sign, getting around, the wall of photos, the price sticker, and the noise. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const setHash = id => { try { history.replaceState(null, '', '#' + id); } catch (e) { /* not allowed in here */ } };
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };

  /* ── what's going on in Sydney ── */
  const SAY = [ // [until hour, the sentence, the sign]
    [6, 'Kitchen’s closed, Jasper’s asleep.', 'KITCHEN’S CLOSED', 'JASPER’S ASLEEP'],
    [9, 'Breakfast. It’s oat bran again.', 'BREAKFAST', 'IT’S OAT BRAN AGAIN'],
    [12, 'The cook is counting stripes.', 'THE COOK IS', 'COUNTING STRIPES'],
    [14, 'Lunch. There won’t be leftovers.', 'LUNCH. THERE WON’T', 'BE ANY LEFTOVERS'],
    [18, 'The cook is teaching a computer to count.', 'COOK IS TEACHING A', 'COMPUTER TO COUNT'],
    [21, 'Dinner. One steak, hold everything.', 'DINNER. ONE STEAK,', 'HOLD EVERYTHING'],
    [24, 'Kitchen’s closing. The cook is excited to eat tomorrow.', 'KITCHEN’S CLOSING', 'MORE FOOD TOMORROW']
  ];
  function sydney() {
    const p = {}; for (const x of new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())) p[x.type] = +x.value;
    const h = p.hour % 24, m = p.minute; return { h, text: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}` };
  }
  let shown = [];
  function sign(first) {
    let now; try { now = sydney(); } catch (e) { return; }
    const s = SAY.find(r => now.h < r[0]), rows = [`${now.text.toUpperCase()} IN SYDNEY`, s[2], s[3]], box = $('letters');
    $('live-text').textContent = `It’s ${now.text} in Sydney. ${s[1]}`;
    rows.forEach((t, i) => {
      if (shown[i] === t) return; const old = shown[i] || ''; let row = box.children[i]; if (!row) { row = el('span', 'rb'); box.append(row); }
      const same = old.length === t.length && row.children.length === t.length;
      if (!same) row.replaceChildren(...[...t].map(() => el('span')));
      [...t].forEach((c, k) => {
        const b = row.children[k]; if (same && old[k] === c) return; b.textContent = c === ' ' ? '' : c; b.className = c === ' ' ? 'gap' : '';
        const q = (k * 7 + i * 5 + c.charCodeAt(0)) % 11; if (c !== ' ') { if (q === 3) b.classList.add('lean'); if (q === 6) b.classList.add('low'); }
        if (!first && c !== ' ' && b.animate && !calm.matches) b.animate([{ transform: 'translateY(-46px)' }, { transform: 'translateY(3px)', offset: .8 }, { transform: 'none' }], { duration: 300, delay: k * 18, easing: 'ease-in', fill: 'backwards' });
      });
      shown[i] = t;
    });
    // whoever put the letters up ran out of black Es, and one S went in the wrong way round
    box.querySelectorAll('.red,.turned').forEach(n => n.classList.remove('red', 'turned'));
    const E = [...box.children[2].children].filter(n => n.textContent === 'E' || n.textContent === 'O'); if (E[0]) E[E.length - 1].classList.add('red');
    const S = [...box.children[1].children, ...box.children[2].children].filter(n => /[SNHO]/.test(n.textContent) && !n.classList.contains('red')); if (S[0]) S[S.length - 1].classList.add('turned');
  }
  // the light outside the window: how high the sun is over Sydney, right now
  function sky() {
    const D = Math.PI / 180, d = Date.now() / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * D, q = 280.459 + .98564736 * d, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * D, e = 23.439 * D, ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
    const H = ((18.697374558 + 24.06570982441908 * d) % 24 * 15 + 151.21) * D - ra, lat = -33.87 * D, up = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) / D; $('view').dataset.sky = up > 7 ? 'day' : up > -6 ? 'edge' : 'night';
  }
  try { sky(); setInterval(() => { if (!document.hidden) sky(); }, 3e5); } catch (e) { /* daytime, then */ }
  sign(true); (function tick() { setTimeout(() => { if (!document.hidden) sign(); tick(); }, 60000 - Date.now() % 60000 + 60); })(); document.addEventListener('visibilitychange', () => { if (!document.hidden) sign(); });

  /* ── getting around ── */
  const jump = $('jump');
  $('menu-btn').addEventListener('click', () => jump.open ? jump.close() : jump.showModal());
  function goTo(id) { const t = document.getElementById(id); if (!t) return false; t.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'start' }); const h = t.matches('h1,h2,h3') ? t : t.querySelector('h1,h2,h3') || t; h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); h.style.outline = 'none'; h.style.boxShadow = 'none'; return true; }
  jump.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); jump.close(); const id = a.hash.slice(1); goTo(id); setHash(id); } });
  document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  const links = [...document.querySelectorAll('.counter__links a')], spots = links.map(a => document.getElementById(a.hash.slice(1)));
  if (window.IntersectionObserver) { const seen = new Set(), io = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); let hit = -1; spots.forEach((s, i) => { if (seen.has(s)) hit = i; }); links.forEach((a, i) => i === hit ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }, { rootMargin: '-30% 0px -65% 0px' }); spots.forEach(s => s && io.observe(s)); }

  /* the bell on the counter: rings, then takes you to the cook */
  $('ring').addEventListener('click', e => { e.preventDefault(); const r = $('ring'); Kitchen.bell(); const go = () => { goTo('hire'); setHash('hire'); }; if (calm.matches) return go(); r.classList.remove('rung'); void r.offsetWidth; r.classList.add('rung'); setTimeout(go, 480); });

  /* ── an air bubble under the plastic. It runs away from your finger. Get it to the edge and it's out ── */
  (function () {
    const b = $('bubble'), sheet = b.closest('.sheet'), R = 34; let x = 0, y = 0, vx = 0, vy = 0, raf = 0, px = 0, py = 0;
    function draw() {
      const v = Math.hypot(vx, vy), k = Math.min(.42, v * .035), a = Math.atan2(vy, vx); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(2)}rad) scale(${(1 + k).toFixed(3)},${(1 - k * .7).toFixed(3)}) rotate(${(-a).toFixed(2)}rad)`;
      const cx = b.offsetLeft + 30 + x, cy = b.offsetTop + 23 + y; if (cx < 24 || cy < 24 || cx > sheet.offsetWidth - 24 || cy > sheet.offsetHeight - 24) { b.classList.add('out'); Kitchen.rip(.25); setTimeout(() => b.remove(), 200); sheet.removeEventListener('pointermove', push); return; }
      if (v > .25) { vx *= .84; vy *= .84; x += vx; y += vy; raf = requestAnimationFrame(draw); } else { vx = vy = raf = 0; if (k) b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
    }
    function push(e) {
      const r = sheet.getBoundingClientRect(); let dx = r.left + b.offsetLeft + 30 + x - e.clientX, dy = r.top + b.offsetTop + 23 + y - e.clientY; const d = Math.hypot(dx, dy); if (d < R) {
        if (d < 5) { dx = e.clientX - px || 1; dy = e.clientY - py; } const n = Math.hypot(dx, dy) || 1, f = (R - d) * .5; x += dx / n * f; y += dy / n * f; vx = dx / n * Math.min(9, f * .6); vy = dy / n * Math.min(9, f * .6); if (!raf) raf = requestAnimationFrame(draw);
      } px = e.clientX; py = e.clientY;
    }
    // it starts at the end of the short line under the switch, where there is nothing to cover, whatever the screen
    function rest() { if (x || y || !b.isConnected) return; const n = $('picky-note').getBoundingClientRect(), w = $('switch-home').getBoundingClientRect(), s = sheet.getBoundingClientRect(); if (!b.offsetWidth || !n.height) return; b.style.left = Math.round(w.right - s.left - 64) + 'px'; b.style.top = Math.round(n.top + n.height / 2 - s.top - 21) + 'px'; }
    if (window.ResizeObserver) new ResizeObserver(rest).observe(sheet); rest();
    sheet.addEventListener('pointermove', push); b.addEventListener('pointerdown', e => { px = e.clientX - 1; py = e.clientY; if (e.pointerType !== 'mouse') { try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } } push(e); });
  })();

  /* a wrong turn */
  function lost() { const h = decodeURIComponent(location.hash.slice(1)); if (!h || h === 'picky' || document.getElementById(h)) { $('lost').hidden = true; return; } $('lost-what').textContent = h.replace(/[-_]+/g, ' ').slice(0, 40); $('lost').hidden = false; }
  addEventListener('hashchange', lost); lost(); $('lost-ok').addEventListener('click', () => { $('lost').hidden = true; setHash('top'); });

  /* ── the correction sticker ── */
  $('sticker').addEventListener('click', () => { $('sticker').classList.toggle('peeled'); if (window.Kitchen) Kitchen.rip(.3); });

  /* ── the regulars, closer up ── */
  const closer = $('closer'), regs = [...document.querySelectorAll('.fr')]; let at = 0;
  function show(i) { at = (i + regs.length) % regs.length; const im = regs[at].querySelector('img'), b = $('closer-img'); b.src = im.getAttribute('src'); b.alt = im.alt; b.width = im.getAttribute('width'); b.height = im.getAttribute('height'); $('closer-cap').textContent = regs[at].querySelector('p').textContent; const m = regs[at].dataset.more; $('closer-more').textContent = m || ''; $('closer-more').hidden = !m; }
  regs.forEach((f, i) => { const b = f.querySelector('button'); b.addEventListener('click', () => { show(i); closer.showModal(); }); });
  $('closer-prev').addEventListener('click', () => show(at - 1)); $('closer-next').addEventListener('click', () => show(at + 1));
  closer.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); }); closer.addEventListener('close', () => regs[at].querySelector('button').focus({ preventScroll: true }));

  /* ── kitchen noise, off until somebody asks for it ── */
  let ac = null, noise = null, pourNode = null; let loud = false; const switches = document.querySelectorAll('[data-noise]'), on = () => loud, flick = v => { loud = v; switches.forEach(b => b.setAttribute('aria-checked', v)); };
  function air() { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .92 + w * .08; d[i] = w * .4 + b * 2.4; } } const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s; }
  function hiss(f0, f1, q, vol, dur, flutter) { if (!ac) return; const t = ac.currentTime, s = air(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); if (flutter) for (let u = .03; u < dur; u += .021 + Math.random() * .03) g.gain.linearRampToValueAtTime(vol * (Math.random() < .5 ? .12 : 1), t + u); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t, Math.random()); s.stop(t + dur + .02); }
  window.Kitchen = {
    squirt(wet) { if (on()) wet ? hiss(420, 900, 1.6, .5, .42, true) : hiss(700, 260, 2.2, .42, .26, true); },
    pour(v) { if (!on() && v) return; if (v && ac && !pourNode) { const s = air(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 2; g.gain.value = .16; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); pourNode = { s, g }; } else if (!v && pourNode) { pourNode.g.gain.linearRampToValueAtTime(0, ac.currentTime + .08); pourNode.s.stop(ac.currentTime + .1); pourNode = null; } },
    wipe() { if (on()) hiss(1800, 2600, .8, .10, 1.2); }, rip(k) { if (on()) hiss(3200, 1500, .7, .3 * (k || 1), .34, true); }, scribble() { if (on()) hiss(4200, 5200, 2.5, .09, .5, true); },
    bell() { if (!on() || !ac) return; const t = ac.currentTime; for (const [f, v, d] of [[2093, .20, 1.9], [5274, .07, .9], [3951, .05, 1.2], [8372, .03, .4]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); } }
  };
  switches.forEach(b => b.addEventListener('click', () => { flick(!loud); if (!loud) return Kitchen.pour(false); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); Kitchen.bell(); } catch (e) { flick(false); } }));
})();
