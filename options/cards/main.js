/* main.js: tearing the pack, the stack in your hand, and putting cards back in the binder.
   Every word on the cards is in index.html; this file only moves them about.                        */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const memory = {
    get(k, d) { try { const v = localStorage.getItem('cards-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cards-' + k, JSON.stringify(v)); } catch (e) { /* private window: forget it */ } }
  };
  const findable = 'onbeforematch' in document;   // lets find-in-page look at the backs of cards in the binder

  const cards = $$('.card').map((el, i) => ({ el, i, n: i + 1, id: el.dataset.id, name: el.dataset.name, foil: el.dataset.foil, finish: el.dataset.finish || '', pocket: el.parentNode, spin: $('.spin', el), front: $('.front', el), back: $('.back', el), glare: $('.glare', el) }));
  const N = cards.length, wrap = i => ((i % N) + N) % N;
  const table = $('#table'), hand = $('#hand'), topSlot = $('.slot.top'), underSlot = $('.slot.under'), stage = $('#hand-stage'), nameEl = $('#hand-name'), finishEl = $('#finish');

  /* ---------------------------------------------------------------- ticks on the checklist */
  let seen = new Set(memory.get('seen', [])), last18 = -1;
  function tick(c) { if (c && !seen.has(c.id)) { seen.add(c.id); memory.set('seen', [...seen]); if (seen.size === N) last18 = c.i; } $$('.tick').forEach(t => { const k = cards[t.classList[1].slice(5) - 1]; t.style.visibility = k && seen.has(k.id) ? 'visible' : ''; }); root.classList.toggle('complete', seen.size >= N); }

  /* ---------------------------------------------------------------- foil */
  let foil = null, foilTried = false; const later = window.requestIdleCallback || (f => setTimeout(f, 300));
  function readyFoil() { if (foilTried || calm.matches || !window.Foil) return; foilTried = true; foil = Foil.create(2); }
  /* cut all five foils while nobody is looking, so the first shiny card does not stutter */
  function warmFoil() { readyFoil(); if (!foil) return; const kinds = cards.filter(c => c.foil).map(c => c.foil); let k = 0; const one = () => { if (k < kinds.length) { foil.warm(kinds[k++]); later(one); } }; later(one); }
  function foilOn(c) {
    if (c && c.foil) readyFoil();
    if (!foil) return; if (!c || !c.foil || calm.matches) { foil.hide(); return; }
    foil.show(c.foil, $('.foil', c.el));
  }

  /* ---------------------------------------------------------------- the card in your hand */
  let cur = -1, under = -1, side = 'front', busy = null, lastFocus = null, quietHash = '';
  const S = { rot: 0, vrot: 0, goal: 0, tx: 0, ty: 0, vtx: 0, vty: 0, gx: 0, gy: 0, x: 0, vx: 0, held: false, swayT: 0, swayFor: 0 };
  let raf = 0, last = 0;
  const wake = () => { if (!raf && cur >= 0) { last = 0; raf = requestAnimationFrame(step); } };
  const spring = (p, v, goal, k, d, dt) => { S[v] += ((goal - S[p]) * k - S[v] * d) * dt; S[p] += S[v] * dt; };

  function step(t) {
    raf = 0; if (cur < 0) return; const dt = last ? Math.min(.034, (t - last) / 1000) : .016; last = t;
    let gx = S.gx, gy = S.gy;
    if (S.swayFor > 0 && !S.held) { S.swayT += dt; S.swayFor -= dt; const a = Math.min(1, S.swayFor / 1.2) * S.swayAmp; gx += Math.sin(S.swayT * 2.1) * a; gy += Math.cos(S.swayT * 1.55) * a * .7; }
    for (let k = 0; k < 2; k++) { spring('rot', 'vrot', S.goal, 120, 15, dt / 2); spring('tx', 'vtx', gx, 150, 14, dt / 2); spring('ty', 'vty', gy, 150, 14, dt / 2); if (!S.held && !busy) spring('x', 'vx', 0, 210, 22, dt / 2); }
    paint();
    const still = S.swayFor <= 0 && !S.held && Math.abs(S.rot - S.goal) < .05 && Math.abs(S.vrot) < .5 && Math.abs(S.tx - S.gx) + Math.abs(S.ty - S.gy) < .002 && Math.abs(S.vtx) + Math.abs(S.vty) < .01 && Math.abs(S.x) < .2 && Math.abs(S.vx) < 1;
    if (!still) raf = requestAnimationFrame(step);
  }
  function paint() {
    const c = cards[cur]; if (!c) return;
    if (!busy) c.el.style.transform = S.x ? `translate3d(${S.x.toFixed(1)}px,${(Math.abs(S.x) * .06).toFixed(1)}px,0) rotate(${(S.x * .022).toFixed(2)}deg)` : '';
    c.spin.style.transform = `rotateX(${(-S.ty * 11).toFixed(2)}deg) rotateY(${(S.rot + S.tx * 13).toFixed(2)}deg)`;
    c.glare.style.transform = `translate(${(S.tx * 26).toFixed(1)}%,${(S.ty * 14).toFixed(1)}%)`;
    if (foil && c.foil && foil.ok && Math.cos(S.rot * Math.PI / 180) > 0) foil.draw(clamp(S.tx, -1.3, 1.3), clamp(-S.ty, -1.3, 1.3));
  }
  function sway(seconds, amp) { if (calm.matches) return; S.swayT = 0; S.swayFor = seconds; S.swayAmp = amp; wake(); }

  function mount(c, slot) { c.back.removeAttribute('hidden'); $$('img[loading]', c.front).forEach(i => { i.loading = 'eager'; }); slot.appendChild(c.el); c.pocket.classList.add('out'); }
  function putAway(c) { if (!c) return; for (const e of [c.el, c.spin, c.glare]) e.style.transform = ''; c.front.inert = c.back.inert = false; c.front.removeAttribute('aria-hidden'); c.back.removeAttribute('aria-hidden'); c.back.setAttribute('hidden', findable ? 'until-found' : ''); c.pocket.insertBefore(c.el, c.pocket.firstChild); c.pocket.classList.remove('out'); }
  function setUnder(i) { if (under === i) return; if (under >= 0 && under !== cur) putAway(cards[under]); under = i; if (i >= 0) mount(cards[i], underSlot); }

  function faces() {
    const c = cards[cur], back = side === 'back'; c.front.inert = back; c.back.inert = !back; c.front.toggleAttribute('aria-hidden', false); c.back.toggleAttribute('aria-hidden', false);
    c.front.setAttribute('aria-hidden', String(back)); c.back.setAttribute('aria-hidden', String(!back)); stage.dataset.side = side;
    nameEl.innerHTML = ''; nameEl.append(`${c.n} of ${N}, ${c.name}`); const s = document.createElement('span'); s.className = 'sr'; s.textContent = back ? ', back' : ', front'; nameEl.append(s);
    $('#flip span').textContent = back ? 'See the front' : 'Flip it over'; caption();
  }
  /* "continued below", until you get to the bottom */
  function more(c) { const s = $('.stock', c.back); c.back.classList.toggle('more', s.scrollHeight - s.clientHeight - s.scrollTop > 14); }
  cards.forEach(c => $('.stock', c.back).addEventListener('scroll', () => more(c), { passive: true }));
  function caption() {
    const c = cards[cur]; finishEl.textContent = '';
    if (c.id === 'essays') { const fixed = c.el.classList.contains('fixed'), b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.innerHTML = `<span>${fixed ? 'Put the error back' : 'Correct the error'}</span>`; b.onclick = () => correct(c); finishEl.append(b); if (fixed) finishEl.append(' ', Object.assign(document.createElement('span'), { textContent: 'It was worth more before.' })); }
    else if (c.i === last18) finishEl.textContent = 'That was the last one. You have the whole set.';
    else if (side === 'front') { const live = foil && foil.ok && !calm.matches; finishEl.textContent = live ? c.finish : c.finish.replace(/ Tilt.*/, ''); if (c.foil && live && mustAsk) finishEl.append(' ', askButton()); }   // a printed foil cannot be tilted, so do not ask
  }
  function correct(c) { if (side === 'back') setSide('front'); c.el.classList.toggle('fixed'); caption(); const b = $('button', finishEl); if (b) b.focus({ preventScroll: true }); }

  function setSide(want, jump) {
    if (cur < 0) return; if (want !== side) { side = want; S.goal += 180 * (S.dir || 1); }
    if (jump || calm.matches) { S.rot = S.goal; S.vrot = 0; }
    if (side === 'back') $('.stock', cards[cur].back).scrollTop = 0; faces(); more(cards[cur]); setHash(); wake(); if (calm.matches) paint();
  }
  const flip = dir => { S.dir = dir || 1; setSide(side === 'front' ? 'back' : 'front'); };

  /* change the address without the page jumping to the pocket of the same name behind our back */
  function setUrl(h, replace) {
    if (location.hash === h) return; const el = document.getElementById(h.slice(1)), y = scrollY; quietHash = h; if (el) el.removeAttribute('id');
    if (replace) location.replace(h); else location.hash = h; if (el) el.id = h.slice(1); if (scrollY !== y) scrollTo(0, y);
  }
  const setHash = () => setUrl('#card-' + cards[cur].id + (side === 'back' ? '-back' : ''), true);

  function become(i, wanted) {                      // card i is now the one on top
    cur = i; under = -1; topSlot.appendChild(cards[i].el); Object.assign(S, { rot: 0, vrot: 0, goal: 0, x: 0, vx: 0, gx: 0, gy: 0 }); side = 'front';
    tick(cards[i]); if (wanted === 'back') { side = 'back'; S.rot = S.goal = 180; }
    foilOn(cards[i]); faces(); more(cards[i]); setHash(); paint(); sway(cards[i].foil ? 9 : 1.6, cards[i].foil ? .34 : .16);
    for (const d of [1, -1]) $$('img[loading]', cards[wrap(i + d)].front).forEach(im => { im.loading = 'eager'; });
  }

  /* throw the top card off to one side; the one you asked for is already underneath */
  function go(to, dir, wanted, v = 0) {
    if (busy) busy.finish(); if (cur < 0 || to === cur) return; setUnder(to);
    const old = cards[cur]; if (foil) { /* leave the shine on while it flies */ }
    const off = -dir * (innerWidth / 2 + topSlot.clientWidth * .75);
    const done = () => { busy = null; putAway(old); become(to, wanted); };
    if (calm.matches) return done();
    const a = old.el.animate([{ transform: old.el.style.transform || 'none' }, { transform: `translate3d(${off}px,${innerHeight * .05}px,0) rotate(${-dir * 16}deg)` }], { duration: clamp(330 - Math.abs(v) * 90, 170, 330), easing: 'cubic-bezier(.3,.1,.6,1)' });
    let ended = false; const end = () => { if (ended) return; ended = true; a.onfinish = null; a.cancel(); done(); };
    busy = { finish: end }; a.onfinish = end;
  }
  const along = d => { if (busy) busy.finish(); if (cur >= 0) go(wrap(cur + d), d); }, next = () => along(1), prev = () => along(-1);   // finish the last throw first, so quick taps all count

  const rectTo = (from, to) => `translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`;

  function open(i, wanted = 'front', path) {
    if (busy) busy.finish(); if (cur >= 0) { if (cur !== i) go(i, i > cur ? 1 : -1, wanted); else setSide(wanted); return; }
    lastFocus = document.activeElement; const c = cards[i], r = c.pocket.getBoundingClientRect(); spotlight(false);
    hand.hidden = false; root.classList.add('held'); mount(c, topSlot); become(i, wanted); table.inert = true; hand.focus({ preventScroll: true });
    if (calm.matches) return; const slot = topSlot.getBoundingClientRect(), inView = r.bottom > 0 && r.top < innerHeight && r.width;
    const frames = path ? path(slot) : inView ? [{ transform: rectTo({ left: r.left + 5, top: r.top + 5, width: r.width - 10, height: r.height - 10 }, slot) }, { transform: 'none' }] : [{ transform: `translateY(${innerHeight * .4}px) scale(.8)`, opacity: 0 }, { transform: 'none', opacity: 1 }];
    c.el.animate(frames, { duration: path ? 950 : 420, easing: path ? 'linear' : 'cubic-bezier(.25,1.15,.4,1)' });
    const clear = 'rgba(255,143,188,0)', pink = 'rgba(255,143,188,1)'; hand.animate(path ? [{ backgroundColor: clear }, { backgroundColor: clear, offset: .38 }, { backgroundColor: pink, offset: .72 }, { backgroundColor: pink }] : [{ backgroundColor: clear }, { backgroundColor: pink }], { duration: path ? 950 : 260 });
    const late = path ? 700 : 160; for (const e of [$('.pile'), $('.hand-top'), $('.hand-bar'), $('.litter'), finishEl, $('.sun', hand)]) e.animate([{ opacity: 0 }, { opacity: 0, offset: late / (late + 240) }, { opacity: 1 }], { duration: late + 240 });
  }

  function close() {
    if (cur < 0) return; if (busy) busy.finish(); const c = cards[cur], from = topSlot.getBoundingClientRect(); setUnder(-1); if (foil) foil.hide();
    setUrl('#binder', true); table.inert = false; root.classList.remove('held');
    let r = c.pocket.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) { c.pocket.scrollIntoView({ block: 'center' }); r = c.pocket.getBoundingClientRect(); }
    const done = () => { busy = null; cur = -1; hand.hidden = true; hand.classList.remove('leaving'); putAway(c); packWake(); const t = lastFocus && lastFocus.isConnected && lastFocus !== document.body && !hand.contains(lastFocus) ? lastFocus : $('.take', c.pocket); t.focus({ preventScroll: true }); };
    if (calm.matches) return done();
    hand.classList.add('leaving'); if (side === 'back') { S.goal = Math.round(S.goal / 360) * 360; wake(); }
    const a = c.el.animate([{ transform: 'none' }, { transform: rectTo({ left: r.left + 5, top: r.top + 5, width: r.width - 10, height: r.height - 10 }, from) }], { duration: 340, easing: 'cubic-bezier(.5,0,.3,1)' });
    let ended = false; const end = () => { if (ended) return; ended = true; a.onfinish = null; done(); a.cancel(); }; busy = { finish: end }; a.onfinish = end;
  }

  /* ---------------------------------------------------------------- fingers, mice, keys */
  const P = { down: false, id: 0, x0: 0, y0: 0, x: 0, t: 0, v: 0, mode: '', moved: false };
  const lean = e => { const r = topSlot.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * 2 - 1, -1.15, 1.15), clamp((e.clientY - r.top) / r.height * 2 - 1, -1.15, 1.15)]; };
  stage.addEventListener('pointerdown', e => { if (cur < 0 || e.button || e.target.closest('a,button')) return; Object.assign(P, { down: true, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, v: 0, mode: '', moved: false }); if (busy) busy.finish(); });
  stage.addEventListener('pointermove', e => {
    if (cur < 0) return; const onFront = side === 'front';
    if (!P.down) { if (e.pointerType === 'mouse') { [S.gx, S.gy] = lean(e); if (!onFront) { S.gx *= .25; S.gy *= .25; } S.swayFor = 0; wake(); } return; }
    if (e.pointerId !== P.id) return; const dx = e.clientX - P.x0, dy = e.clientY - P.y0;
    if (!P.mode && Math.hypot(dx, dy) > 8) { P.moved = true; P.mode = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'x' : 'y'; if (P.mode === 'x' || onFront) { try { stage.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } S.held = true; S.swayFor = 0; } }
    if (!P.mode) return; const dt = Math.max(1, e.timeStamp - P.t); P.v = P.v * .6 + (e.clientX - P.x) / dt * .4; P.x = e.clientX; P.t = e.timeStamp;
    if (onFront) [S.gx, S.gy] = lean(e);
    if (P.mode === 'x') { S.x = dx; setUnder(wrap(cur + (dx < 0 ? 1 : -1))); }
    wake();
  });
  const lift = e => {
    if (!P.down || e.pointerId !== P.id) return; P.down = false; S.held = false; if (cur < 0) return;
    if (e.pointerType !== 'mouse' || P.mode) S.gx = S.gy = 0;
    if (P.mode === 'x' && e.type === 'pointerup' && (Math.abs(S.x) > 90 || Math.abs(P.v) > .45) && S.x * P.v >= -.05) { const d = S.x < 0 ? 1 : -1; go(wrap(cur + d), d, 'front', P.v); }
    wake();
  };
  stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
  stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !P.down) { S.gx = S.gy = 0; wake(); } });
  stage.addEventListener('click', e => { if (cur < 0 || P.moved || e.target.closest('a,button')) return; const q = e.target.closest('.trivia'); if (q) { q.classList.toggle('up'); return; } if (!e.target.closest('.card')) return; const s = getSelection(); if (s && !s.isCollapsed) return; const r = topSlot.getBoundingClientRect(); flip(e.clientX < r.left + r.width / 2 ? -1 : 1); });
  $('#flip').onclick = () => flip(1); $('#next').onclick = next; $('#prev').onclick = prev; $('#put-back').onclick = close;
  hand.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const onControl = e.target.closest('a,button');
    if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'Escape') close();
    else if (e.key === 'f' || e.key === 'F' || ((e.key === ' ' || e.key === 'Enter') && !onControl)) flip(1); else return; e.preventDefault();
  });
  /* Tilting the phone itself. Some phones hand that over freely; iPhones want a tap and a yes first. */
  const Tilt = window.DeviceOrientationEvent, rules = document.featurePolicy;                         // a page shown inside another page may not be allowed to feel movement
  const tiltable = !!Tilt && matchMedia('(pointer: coarse)').matches && (!rules || ['accelerometer', 'gyroscope'].every(f => rules.allowsFeature(f)));
  let mustAsk = tiltable && typeof Tilt.requestPermission === 'function';
  function askButton() { const b = document.createElement('button'); b.type = 'button'; b.className = 'plain'; b.textContent = 'Use my phone’s tilt'; b.onclick = async () => { mustAsk = false; let said = ''; try { said = await Tilt.requestPermission(); } catch (e) { /* not allowed in this frame */ } if (cur < 0) return; caption(); if (said !== 'granted' && side === 'front') finishEl.textContent = 'Your phone said no. A finger works too.'; }; return b; }
  let rest = null;
  if (tiltable) addEventListener('deviceorientation', e => {
    if (e.gamma !== null && mustAsk) { mustAsk = false; if (cur >= 0) caption(); }                // it arrives without asking
    if (cur < 0 || e.gamma === null || S.held || calm.matches || side === 'back') return;
    const turn = (screen.orientation && screen.orientation.angle) || 0, x = turn === 90 ? e.beta : turn === 270 ? -e.beta : e.gamma, y = turn === 90 ? -e.gamma : turn === 270 ? e.gamma : e.beta;
    if (!rest) rest = [x, y]; rest[0] += (x - rest[0]) * .004; rest[1] += (y - rest[1]) * .004;   // however you hold it becomes level
    const gx = clamp((x - rest[0]) / 22, -1, 1), gy = clamp((y - rest[1]) / 22, -1, 1); if (Math.abs(gx - S.gx) + Math.abs(gy - S.gy) < .008) return;
    S.gx = gx; S.gy = gy; S.swayFor = 0; wake();
  });
  addEventListener('resize', () => { if (cur >= 0 && foil && cards[cur].foil) { foilOn(cards[cur]); paint(); } });
  /* find in page can land on the back of a card that is still in its pocket */
  cards.forEach(c => { c.back.setAttribute('hidden', findable ? 'until-found' : ''); c.back.addEventListener('beforematch', () => { if (c.pocket.contains(c.el)) open(c.i, 'back'); }); });

  /* ---------------------------------------------------------------- links to cards */
  const parse = h => { const m = /^#card-([a-z0-9-]+?)(-back)?$/.exec(h); return m ? { i: cards.findIndex(c => c.id === m[1]), side: m[2] ? 'back' : 'front' } : null; };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#card-"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; if (a.id === 'projects') { e.preventDefault(); spotlight(); return; }
    const p = parse(a.getAttribute('href')); if (!p || p.i < 0) return; e.preventDefault(); if (cur < 0) setUrl(a.hash); open(p.i, p.side);
  });
  addEventListener('hashchange', () => { if (location.hash === quietHash) { quietHash = ''; return; } quietHash = ''; route(); });
  function route() { const p = parse(location.hash); if (p && p.i >= 0) open(p.i, p.side); else if (p) nobody(); else if (cur >= 0) { close(); } }
  function nobody() { binder.classList.add('nobody'); binder.scrollIntoView(); }

  const binder = $('#binder'); $('#binder-note').setAttribute('aria-live', 'polite');
  function spotlight(on = !binder.classList.contains('spotlight')) { binder.classList.toggle('spotlight', on); if (on || cur >= 0) binder.classList.remove('nobody'); }

  /* ---------------------------------------------------------------- the pack */
  const counter = $('#pack'), box = $('#stage'), live = $('#live'); let pack = null, packRaf = 0, packLast = 0;
  const K = { f: 0, want: 0, state: 'sealed', auto: 0, t: 0, px: 0, py: 0, gx: 0, gy: 0, body: [0, 0, 0], strip: [0, 0, 0, 0], sv: null, fall: 0, onScreen: true };
  let fitted = ''; const place = () => [box.offsetLeft, box.offsetTop, box.offsetWidth, counter.clientWidth, counter.clientHeight].join();
  function fit() { if (!pack) return; fitted = place(); const a = counter.getBoundingClientRect(), b = box.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.8e6 / (a.width * a.height))); pack.size(a.width, a.height, { x: b.left - a.left, y: b.top - a.top, w: b.width }, dpr); }
  function drawPack() { const w = calm.matches ? 0 : 1, t = K.t; pack.frame({ rx: .03 + K.py * .16 + w * .022 * Math.sin(t * .9), ry: K.px * .22 + w * .05 * Math.sin(t * .7), rz: .052 + w * .014 * Math.sin(t * 1.3), lx: K.px * .5 + w * .10 * Math.sin(t * .55), ly: -K.py * .4 + w * .05 * Math.cos(t * .4), f: K.f, torn: K.state !== 'sealed', body: K.state === 'gone' ? null : K.body, strip: K.strip }); }
  function packStep(t) {
    packRaf = 0; if (!pack || !pack.ok || root.classList.contains('opened') || (cur >= 0 && K.state === 'sealed')) return;      // covered by a card: rest
    if (K.state === 'sealed' && !K.auto && !pull.on && K.want <= K.f + .001 && t - packLast < 30 && Math.abs(K.gx - K.px) + Math.abs(K.gy - K.py) < .02) { if (K.onScreen && !document.hidden) packRaf = requestAnimationFrame(packStep); return; }   // just breathing: 30 frames a second will do
    if (place() !== fitted) fit();                 // the lettering can arrive after the pack and push it along
    const dt = packLast ? Math.min(K.state === 'sealed' ? .05 : .1, (t - packLast) / 1000) : .016; packLast = t; K.t += dt;
    K.px += (K.gx - K.px) * (1 - Math.exp(-dt * 7)); K.py += (K.gy - K.py) * (1 - Math.exp(-dt * 7));
    if (K.state === 'sealed') {
      if (K.auto) { K.auto = Math.min(1, K.auto + dt * 1.5); K.want = Math.max(K.want, 1.06 * K.auto * K.auto * (3 - 2 * K.auto)); }
      K.f += Math.max(0, K.want - K.f) * (1 - Math.exp(-dt * 20)); box.classList.toggle('tearing', K.f > .12); if (K.f > .985) { K.state = 'torn'; K.sv = [.55, 1.5, -1.6, .5]; box.classList.add('torn'); reveal(); }
    } else { K.sv[1] -= 5.2 * dt; for (let i = 0; i < 4; i++) K.strip[i] += K.sv[i] * dt; K.f += dt * .5; if (K.fall) { K.fall += dt; const u = Math.max(0, K.fall - .34); K.body = [0, -5.5 * u * u, -.10 * u]; if (u > 0) box.classList.add('dropped'); } if (K.strip[1] < -4 && K.body[1] < -3) { finishPack(); return; } }
    drawPack(); if (K.onScreen && !document.hidden) packRaf = requestAnimationFrame(packStep);
  }
  const packWake = () => { if (!packRaf && pack && !root.classList.contains('opened')) { packLast = 0; packRaf = requestAnimationFrame(packStep); } };
  function reveal() {                               // the stack comes up out of the pack, the pack drops away
    root.classList.add('falling'); K.fall = 1e-6; const b = box.getBoundingClientRect(), w = b.width * .9, inPack = { left: b.left + b.width * .05, top: b.top + b.width * .215, width: w, height: w * 1.4 };
    setUrl('#card-jasper');
    open(1, 'front', slot => { const lifted = Object.assign({}, inPack, { top: inPack.top - b.width * .78 }); return [{ transform: rectTo(inPack, slot) + ' rotate(-3deg)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: rectTo(lifted, slot) + ' rotate(-1deg)', offset: .48, easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'none' }]; });
    memory.set('opened', true);
  }
  function finishPack() { root.classList.add('opened'); root.classList.remove('has-gl', 'falling'); packRaf = 0; }
  function tear() { if (calm.matches || !pack || !pack.ok) { memory.set('opened', true); root.classList.add('opened'); root.classList.remove('has-gl'); setUrl('#card-jasper'); open(1, 'front'); return; } if (!K.auto) K.auto = Math.max(1e-4, K.want * .5); packWake(); }
  async function sealed() {
    if (calm.matches || !window.Pack) return; try { if (!pack) pack = await Pack.create(live); } catch (e) { console.warn('pack:', e.message); pack = null; } if (!pack || root.classList.contains('opened')) return;
    box.classList.remove('torn', 'dropped', 'tearing'); Object.assign(K, { f: 0, want: 0, state: 'sealed', auto: 0, body: [0, 0, 0], strip: [0, 0, 0, 0], sv: null, fall: 0 }); root.classList.remove('falling'); root.classList.add('has-gl'); fit(); packWake();
  }
  $('#tear').onclick = tear;
  $('#again').onclick = () => { root.classList.remove('opened'); memory.set('opened', false); sealed(); $('#tear').focus({ preventScroll: true }); };
  const pull = { on: false, moved: false, x: 0 };
  box.addEventListener('pointerdown', e => { if (root.classList.contains('opened') || K.state !== 'sealed') return; pull.on = true; pull.moved = false; pull.x = e.clientX; try { box.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); K.gx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); K.gy = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); if (!pull.on) return; if (Math.abs(e.clientX - pull.x) > 8) pull.moved = true; if (pull.moved) K.want = Math.max(K.want, clamp((e.clientX - r.left) / r.width, 0, 1.06)); packWake(); });
  const letGo = e => { if (!pull.on) return; pull.on = false; if (e.type === 'pointerup' && (!pull.moved || K.want > .3 || e.clientX < pull.x - 30)) tear(); };
  box.addEventListener('pointerup', letGo); box.addEventListener('pointercancel', letGo);
  counter.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !box.contains(e.target)) { const r = counter.getBoundingClientRect(); K.gx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); K.gy = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); } });
  addEventListener('resize', () => { fit(); packWake(); }); document.addEventListener('visibilitychange', packWake);
  new IntersectionObserver(es => { K.onScreen = es[0].isIntersecting; if (K.onScreen) packWake(); }).observe(counter);

  /* ---------------------------------------------------------------- gum */
  const gum = $('#gum'), bubble = $('#bubble'), chew = $('#chew');
  gum.onclick = () => {
    const show = bubble.hidden; bubble.hidden = !show; chew.classList.toggle('chewing', show); gum.setAttribute('aria-expanded', String(show)); $('.btn span', gum).textContent = show ? 'Pop it' : 'Have another piece';
    if (calm.matches) return;
    if (show) bubble.animate([{ transform: 'scale(.03)' }, { transform: 'scale(.30,.27)', offset: .22 }, { transform: 'scale(.27,.30)', offset: .34 }, { transform: 'scale(.66,.62)', offset: .58 }, { transform: 'scale(.62,.65)', offset: .68 }, { transform: 'scale(1.03,1)', offset: .92 }, { transform: 'scale(1)' }], { duration: 1500, easing: 'ease-in-out' });
    else for (let i = 0; i < 11; i++) { const f = document.createElement('i'); f.className = 'fleck'; chew.append(f); const a = i / 11 * Math.PI * 2 + .3, R = 120 + 70 * ((i * 37) % 10) / 10, k = .5 + ((i * 53) % 10) / 9; f.animate([{ transform: `translate(${Math.cos(a) * 90}px,${Math.sin(a) * 90}px) scale(${k * 1.6}) rotate(0)` }, { transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R + 90}px) scale(${k * .5}) rotate(${i * 40}deg)`, opacity: 1, offset: .8 }, { transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R + 130}px) scale(0)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.1,.7,.6,1)' }).onfinish = () => f.remove(); }
  };
  bubble.onclick = () => gum.click();

  /* once the pack is up, fetch the binder's pictures so skipping straight there is not a page of blanks */
  addEventListener('load', () => later(() => { $$('img[loading]', binder).forEach(i => { i.loading = 'eager'; }); later(warmFoil); }));

  tick(); if (!root.classList.contains('opened')) sealed(); route();
})();
