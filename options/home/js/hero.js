/* hero.js
   The blanket at the top of the page. It opens with my name written across it in errors, mends it with the real
   decoder, and then belongs to whoever is reading: tap or drag to break knots, wait a moment, watch it get stitched. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const hero = $('top'), holder = $('cloth'), canvas = $('blanket'), say = $('hero-say'), again = $('hero-again'), breaker = $('hero-break');
  if (!hero || !canvas || !window.Blanket) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches;
  const cloth = Blanket.create(canvas, { still });
  const HELLO = say.textContent;

  // state: 'name' (written, waiting), 'mending', 'play'
  let plan = null, state = 'name', ready = false, lastWidth = 0, handsOn = 0, ambientLeft = 6;
  let nameTimer = 0, mendTimer = 0, ambientTimer = 0, waiting = 0, eager = false;
  const now = () => performance.now();
  const tell = text => { if (say.textContent !== text) say.textContent = text; };

  /* ---------- how big is a tile ---------- */
  // My name is 23 knots wide and 11 tall, so it always opens on a cloth of at least 27. Phones then zoom in to nine
  // big tiles you can hit with a thumb, tablets to fifteen. Wide windows see the cloth edge to edge, cropped at the
  // top by the window, with the real hem hanging over the white band.
  let seen = { W: 0, H: 0 };                                                    // a phone's window grows when its bars slide away; the cloth shouldn't
  function measure() {
    const W = hero.clientWidth, moon = 0.52; if (seen.W !== W || W >= 1000) seen = { W, H: window.innerHeight };
    const H = seen.H, name = (c, r) => [['JASPER', c, r], ['SANDS', c, r + 6]];
    const zoomed = (vis, d) => { const t = W / 27; return { W, hem: vis, h: vis + W / d * moon, intro: { d: 27, t, ox: 0, oy: vis - W }, play: { d, t: W / d, ox: 0, oy: vis - W }, name: name(2, Math.round(27 - vis / t / 2 - 5.5)) }; };
    if (W < 600) {
      // The whole square, if there's room. With its bars showing a phone is hardly taller than it is wide, so there the
      // window cuts off the top of the cloth, a row at a time, until my name and the line under it are clear of the menu button.
      const box = hero.querySelector('.band').getBoundingClientRect(), words = hero.querySelector('h1').getBoundingClientRect().bottom - box.top;
      const most = H - words - (W < 424 ? 127 : 96); let vis = W;
      if (vis > most) for (vis = W / 9 * 8.5; vis > most && vis > W / 2 + 1;) vis -= W / 9;
      hero.classList.toggle('snug', vis + words + 173 > H - 72);                // the small print would run under the button, so it's set narrower
      return zoomed(vis, 9);
    }
    const band = hero.querySelector('.band').offsetHeight;                      // whatever the words need, the blanket gets the rest
    if (W < 1000) return zoomed(Math.min(W, Math.max(W * 0.5, H - band)), 15);
    const room = Math.max(320, H - band);
    let d = 27; while (d < 47 && W / d * 12.45 > room) d += 2;
    const t = W / d, vis = Math.max(room, t * 12.45), L = { d, t, ox: 0, oy: vis - W };
    return { W, hem: vis, h: vis + t * moon, intro: L, play: L, name: name((d - 23) >> 1, Math.round(d - vis / t / 2 - 5.55)) };
  }
  function lay(which) {
    plan = measure(); lastWidth = plan.W;
    cloth.size(plan.W, Math.round(plan.h)); cloth.place(plan[which]); cloth.clipAt = plan.hem;
    hero.style.setProperty('--hem', Math.round(plan.hem) + 'px');
  }
  const zooms = () => plan.play.d !== plan.intro.d;

  /* ---------- the opening ---------- */
  function writeName(animated) {
    clearTimeout(nameTimer); clearTimeout(mendTimer); clearTimeout(ambientTimer);
    state = 'name'; lay('intro'); cloth.clear();
    cloth.write(plan.name, animated ? 900 : 0, animated ? 1300 : 900);
    again.textContent = 'Mend it';
    tell(HELLO);
  }
  function mendName() {
    if (state !== 'name') return;
    if (!ready) { eager = true; return; }                                      // asked before the decoder has arrived
    clearTimeout(nameTimer); state = 'mending';
    cloth.mend({ draw: 640, hold: 280, pull: 950, sweep: true }).then(() => {
      if (state !== 'mending') return;
      const go = () => { state = 'play'; again.textContent = 'Write it again'; ambient(3200); };
      zooms() ? cloth.zoomTo(plan.play, 950).then(go) : go();
    });
  }
  // On a phone the buttons sit well below the blanket, so pressing one brings the blanket back into view.
  function bringBack(margin) {
    const room = innerHeight - (say.getBoundingClientRect().bottom + scrollY), y = Math.max(0, Math.min(scrollY, margin === undefined ? 0 : -room + margin));
    if (scrollY - y < 8) return 0;
    window.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' }); return still() ? 0 : 420;
  }
  again.addEventListener('click', () => {
    bringBack();
    if (state === 'name') mendName();
    else if (state === 'play') whenFree(() => { writeName(true); if (!still()) nameTimer = setTimeout(mendName, 3400); });
  });
  // Presses that land while the blanket is busy are kept until it isn't.
  function whenFree(then) {
    clearInterval(waiting); if (free()) { then(); return; }
    waiting = setInterval(() => { if (free()) { clearInterval(waiting); then(); } }, 90);
  }

  /* ---------- play ---------- */
  const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const count = k => `${WORDS[k] || k} tile${k === 1 ? '' : 's'}`;
  function report() {
    const k = cloth.awake();
    if (!k) return;
    tell(k === 1 ? 'One tile noticed something.' : count(k) + ' noticed something. None of them can say what.');
  }
  const LOGICAL = 'You did it. Every check says things are fine, and the answer is wrong. That’s a logical error.';
  let mends = 0;
  function mendNow(ambientOne) {
    clearTimeout(mendTimer);
    if (!ready || state !== 'play' || cloth.busy) return;
    const drawn = Array.from(cloth.err), hadAwake = cloth.awake();
    if (!drawn.some(Boolean)) { if (!ambientOne) tell(HELLO); return; }
    const answer = cloth.session().decode(), same = drawn.every((e, q) => (e & 1) === answer.cx[q]);
    cloth.mend({ draw: 420, hold: 300, pull: 420 }).then(r => {
      if (!r) return;
      if (r.logical) { document.dispatchEvent(new CustomEvent('logical', { detail: { silent: false } })); return; }
      if (ambientOne) return;
      mends++;
      tell(!hadAwake ? 'Nobody noticed, and no harm done. Those cancel out.' : same ? (mends % 2 ? 'Mended. That is exactly what you broke.' : 'Mended, stitch for stitch.')
        : 'Mended, by a different route from yours. That still counts.');
      ambient(9000);
    });
    if (!hadAwake) tell('Nobody noticed a thing.');
  }
  function soon(ms) { clearTimeout(mendTimer); mendTimer = setTimeout(() => mendNow(false), ms); }

  // A logical error: the two colours of the blanket change places, here and on the rest of the page.
  document.addEventListener('logical', () => {
    const out = root.classList.toggle('swapped');
    cloth.swap();
    tell(out ? LOGICAL + ' Do it again and the two cancel out.' : 'That’s two. They cancel, and everything is back where it was.');
    breaker.textContent = out ? 'Put it back' : 'Break it properly';
    ambient(12000);
  });

  // The honest way to break it: a line of errors from one side to the other. No tile has an odd number of them.
  breaker.addEventListener('click', () => { const wait = bringBack(10); if (state === 'name') mendName(); whenFree(() => breakIt(wait)); });
  function breakIt(wait) {
    clearTimeout(mendTimer); clearTimeout(ambientTimer); cloth.clear();
    const d = cloth.d, rows = Math.min(d, Math.floor(plan.hem / cloth.t)); let r = d - 1 - Math.floor(rows / (plan.W < 600 ? 3 : 2));
    let last = -1; const at = now() + wait, step = still() ? 0 : 620 / d;
    for (let c = 0; c < d; c++) {
      const q = r * d + c; cloth.toggle(q, 'X', still() ? undefined : at + c * step); if (last >= 0) cloth.link(last, q); last = q;
      const turn = r + ((c + r) % 2 === 0 ? 1 : -1);                             // the only diagonal that stays quiet
      if (c % 5 > 2 && turn > d - rows && turn < d - 1) r = turn;
    }
    soon(still() ? 1200 : 1500 + wait);
  }

  /* ---------- hands ---------- */
  // A stroke that starts on a clean knot breaks knots; one that starts on a broken knot puts them back.
  let stroke = null;
  const point = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const free = () => ready && state === 'play' && !cloth.busy;
  function touch(q, mode) {
    const broken = !!cloth.err[q];
    if (mode === 'break' && !broken) { cloth.toggle(q, 'X'); cloth.kick(q, 0, 3.2); }
    if (mode === 'fix' && broken) cloth.toggle(q, 'X');
    if (stroke && stroke.last !== null && mode === 'break') cloth.link(stroke.last, q);
  }
  function beginStroke(q) {
    stroke.mode = cloth.err[q] ? 'fix' : 'break'; stroke.live = true; touch(q, stroke.mode); stroke.last = q; report();
  }
  function poke(q) {
    const d = cloth.d, c = q % d, r = Math.floor(q / d);
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (c + x >= 0 && c + x < d && r + y >= 0 && r + y < d) cloth.kick(q + y * d + x, x * 3, 1.5 + y * 3);
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return;
    handsOn = now(); clearTimeout(ambientTimer);
    const [x, y] = point(e), q = cloth.nearest(x, y);
    if (!free()) { poke(q); if (state === 'name') mendName(); return; }        // busy, but it still gives under a finger
    clearTimeout(mendTimer);
    stroke = { id: e.pointerId, start: q, last: null, live: false, x, y };
    cloth.cursor = null;
    if (e.pointerType === 'mouse') { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} beginStroke(q); }
    else cloth.press = { x, y, r: 1.5, a: 0.5 };
  });
  canvas.addEventListener('pointermove', e => {
    const [x, y] = point(e);
    if (!stroke) {
      if (e.pointerType === 'mouse') { handsOn = now(); cloth.press = { x, y, r: 1.7, a: 0.2 }; cloth.hover = free() ? cloth.nearest(x, y) : null; }
      return;
    }
    if (stroke.id !== e.pointerId || !free()) return;
    if (!stroke.live) { if (Math.hypot(x - stroke.x, y - stroke.y) < 8) return; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} beginStroke(stroke.start); }
    cloth.press = { x, y, r: 1.5, a: 0.42 }; cloth.hover = null;
    const q = cloth.nearest(x, y); if (q === stroke.last) return;
    for (const k of cloth.between(stroke.last, q)) { touch(k, stroke.mode); stroke.last = k; }
    report();
  });
  function lift(e, cancelled) {
    if (!stroke || (e && e.pointerId !== stroke.id)) return;
    if (!stroke.live && !cancelled && free()) beginStroke(stroke.start);       // a plain tap
    const used = stroke.live; stroke = null; cloth.press = null;
    if (used) soon(cloth.awake() ? 1000 : 700);
  }
  canvas.addEventListener('pointerup', e => lift(e, false));
  canvas.addEventListener('pointercancel', e => lift(e, true));
  canvas.addEventListener('pointerleave', e => { if (!stroke) { cloth.press = null; cloth.hover = null; } });

  // The same thing with a keyboard: arrows move, space breaks, shift and an arrow drags.
  holder.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], d = cloth.d;
    if (state === 'name' && (step || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); mendName(); return; }
    if (!step && e.key !== ' ' && e.key !== 'Enter' && e.key !== 'Escape') return;
    e.preventDefault(); clearTimeout(ambientTimer); handsOn = now();
    if (!free()) return;
    if (cloth.cursor === null) { const rows = Math.min(d, Math.floor(plan.hem / cloth.t)); cloth.cursor = (d - Math.ceil(rows / 2)) * d + (d >> 1); if (step) return; }
    let q = cloth.cursor;
    if (step) {
      const c = Math.min(d - 1, Math.max(0, q % d + step[0])), top = d - Math.floor(plan.hem / cloth.t), r = Math.min(d - 1, Math.max(Math.max(0, top), Math.floor(q / d) + step[1])), next = r * d + c;
      if (e.shiftKey && next !== q) { if (!cloth.err[q]) cloth.toggle(q, 'X'); if (!cloth.err[next]) cloth.toggle(next, 'X'); cloth.link(q, next); report(); soon(1700); }
      cloth.cursor = next;
    } else if (e.key === 'Escape') { cloth.cursor = null; mendNow(false); }
    else { cloth.toggle(q, 'X'); report(); soon(1900); }
  });
  holder.addEventListener('blur', () => { cloth.cursor = null; });

  /* ---------- a mistake now and then ---------- */
  // Left alone, the blanket makes the odd mistake of its own and mends it. After a few it settles down.
  function ambient(ms) {
    clearTimeout(ambientTimer);
    if (still() || !ready) return;
    ambientTimer = setTimeout(() => {
      if (state !== 'play' || cloth.busy || stroke || document.hidden || !visible || now() - handsOn < 3500 || cloth.cursor !== null) { ambient(2500); return; }
      if (ambientLeft-- <= 0) return;
      const d = cloth.d, rows = Math.min(d, Math.floor(plan.hem / cloth.t));
      let c = 1 + Math.floor(Math.random() * (d - 2)), r = d - rows + 1 + Math.floor(Math.random() * (rows - 2)), last = -1;
      const length = 1 + Math.floor(Math.random() * 3), turn = Math.random() < 0.5;
      for (let i = 0; i < length; i++) {
        const q = r * d + c; if (cloth.err[q]) break;
        cloth.toggle(q, 'X', now() + i * 90); if (last >= 0) cloth.link(last, q); last = q;
        if (i % 2 === (turn ? 0 : 1)) c = Math.min(d - 1, c + 1); else r = Math.min(d - 1, r + 1);
      }
      setTimeout(() => { if (state === 'play' && !stroke && cloth.cursor === null) mendNow(true); }, 1500);
      ambient(5200 + Math.random() * 2600);
    }, ms);
  }

  /* ---------- coming, going, changing size ---------- */
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(list => { visible = list[0].isIntersecting; cloth.onscreen = visible; }).observe(canvas);
  let resizing = 0;
  window.addEventListener('resize', () => {
    if (hero.clientWidth === lastWidth && (lastWidth < 1000)) return;           // the address bar of a phone sliding away
    clearTimeout(resizing);
    resizing = setTimeout(() => {
      if (state === 'play') { cloth.clear(); lay('play'); cloth.paint(); }
      else { const mid = state === 'mending'; writeName(false); cloth.paint(); if (mid || !still()) nameTimer = setTimeout(mendName, 1200); }
    }, 160);
  });

  writeName(false);
  cloth.gust({ kind: 'land', amp: 0.42, len: 7.5, angle: 0.5, life: 2.4 });
  cloth.gust({ kind: 'land', amp: 0.2, len: 4.6, angle: -0.9, life: 2.0 });
  cloth.paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => cloth.wake());

  window.decoder = QEC.load('qec/stabilizer_qec.wasm').then(eng => {
    cloth.useEngine(eng); ready = true;
    if (eager) mendName(); else if (!still()) nameTimer = setTimeout(mendName, 2600);
    return eng;
  });
  window.decoder.catch(() => { clearInterval(waiting); root.classList.add('no-decoder'); again.hidden = breaker.hidden = true; tell('The blanket is a real error-correcting code. Its decoder didn’t load this time, so for now it’s just a blanket.'); });
  window.heroCloth = cloth;
})();
