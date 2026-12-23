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
    [21, 'Dinner. Guard your plate.', 'DINNER', 'GUARD YOUR PLATE'],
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
  sign(true); (function tick() { setTimeout(() => { if (!document.hidden) sign(); tick(); }, 60000 - Date.now() % 60000 + 60); })(); document.addEventListener('visibilitychange', () => { if (!document.hidden) sign(); });

  /* ── getting around ── */
  const jump = $('jump');
  $('menu-btn').addEventListener('click', () => jump.open ? jump.close() : jump.showModal());
  function goTo(id) { const t = document.getElementById(id); if (!t) return false; t.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'start' }); const h = t.matches('h1,h2,h3') ? t : t.querySelector('h1,h2,h3') || t; h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); h.style.outline = 'none'; h.style.boxShadow = 'none'; return true; }
  jump.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); jump.close(); const id = a.hash.slice(1); goTo(id); setHash(id); } });
  document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  const links = [...document.querySelectorAll('.counter__links a')], spots = links.map(a => document.getElementById(a.hash.slice(1)));
  if (window.IntersectionObserver) { const seen = new Set(), io = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); let hit = -1; spots.forEach((s, i) => { if (seen.has(s)) hit = i; }); links.forEach((a, i) => i === hit ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }, { rootMargin: '-45% 0px -50% 0px' }); spots.forEach(s => s && io.observe(s)); }

  /* a wrong turn */
  function lost() { const h = decodeURIComponent(location.hash.slice(1)); if (!h || h === 'picky' || document.getElementById(h)) { $('lost').hidden = true; return; } $('lost-what').textContent = h.replace(/[-_]+/g, ' ').slice(0, 40); $('lost').hidden = false; }
  addEventListener('hashchange', lost); lost(); $('lost-ok').addEventListener('click', () => { $('lost').hidden = true; setHash('top'); });

  /* ── the correction sticker ── */
  $('sticker').addEventListener('click', () => { $('sticker').classList.toggle('peeled'); if (window.Kitchen) Kitchen.rip(.3); });

  /* ── the regulars, closer up ── */
  const closer = $('closer'), regs = [...document.querySelectorAll('.fr')]; let at = 0;
  function show(i) { at = (i + regs.length) % regs.length; const im = regs[at].querySelector('img'), b = $('closer-img'); b.src = im.getAttribute('src'); b.alt = im.alt; b.width = im.getAttribute('width'); b.height = im.getAttribute('height'); $('closer-cap').textContent = regs[at].querySelector('p').textContent; }
  regs.forEach((f, i) => { const b = f.querySelector('button'); b.addEventListener('click', () => { show(i); closer.showModal(); }); });
  $('closer-prev').addEventListener('click', () => show(at - 1)); $('closer-next').addEventListener('click', () => show(at + 1));
  closer.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); }); closer.addEventListener('close', () => regs[at].querySelector('button').focus({ preventScroll: true }));

  /* ── kitchen noise, off until somebody asks for it ── */
  let ac = null, noise = null, pourNode = null; const sw = $('sound'), on = () => sw.getAttribute('aria-checked') === 'true';
  function air() { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .92 + w * .08; d[i] = w * .4 + b * 2.4; } } const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s; }
  function hiss(f0, f1, q, vol, dur, flutter) { if (!ac) return; const t = ac.currentTime, s = air(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); if (flutter) for (let u = .03; u < dur; u += .021 + Math.random() * .03) g.gain.linearRampToValueAtTime(vol * (Math.random() < .5 ? .12 : 1), t + u); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t, Math.random()); s.stop(t + dur + .02); }
  window.Kitchen = {
    squirt(wet) { if (on()) wet ? hiss(420, 900, 1.6, .5, .42, true) : hiss(700, 260, 2.2, .42, .26, true); },
    pour(v) { if (!on() && v) return; if (v && ac && !pourNode) { const s = air(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 2; g.gain.value = .16; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); pourNode = { s, g }; } else if (!v && pourNode) { pourNode.g.gain.linearRampToValueAtTime(0, ac.currentTime + .08); pourNode.s.stop(ac.currentTime + .1); pourNode = null; } },
    wipe() { if (on()) hiss(1800, 2600, .8, .10, 1.2); }, rip(k) { if (on()) hiss(3200, 1500, .7, .3 * (k || 1), .34, true); }, scribble() { if (on()) hiss(4200, 5200, 2.5, .09, .5, true); },
    bell() { if (!on() || !ac) return; const t = ac.currentTime; for (const [f, v, d] of [[2093, .20, 1.9], [5274, .07, .9], [3951, .05, 1.2], [8372, .03, .4]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); } }
  };
  sw.addEventListener('click', () => { const v = !on(); sw.setAttribute('aria-checked', v); if (v) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); Kitchen.bell(); } catch (e) { sw.setAttribute('aria-checked', 'false'); } } });
})();
