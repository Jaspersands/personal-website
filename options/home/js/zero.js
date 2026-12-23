/* zero.js
   "Make zero", the trick in the paper. Each copy of the state carries the number 1 and the numbers have to add up to
   zero mod p. Ones only: you need p copies. If a copy may be stretched by θ its number becomes θ², and the dots get
   visited in steps of θ, which draws a star polygon. Two or three copies are then enough. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const box = $('ring-box'), canvas = $('ring'); if (!box) return;
  const ctx = canvas.getContext('2d'), TAU = Math.PI * 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const css = getComputedStyle(document.documentElement), C = {}; ['white', 'blush', 'tomato', 'cobalt', 'ink'].forEach(k => { C[k] = css.getPropertyValue('--' + k).trim(); });
  // Ways to make zero: a² + b² + c² = 0 mod p. The simplest comes first, the prettiest stars come after.
  const ANSWERS = { 3: [[1, 1, 1]], 5: [[1, 2, 0]], 7: [[1, 2, 3]], 11: [[1, 1, 3], [4, 4, 1], [5, 5, 4], [3, 3, 2]], 13: [[2, 3, 0], [4, 6, 0], [1, 5, 0]], 101: [[1, 10, 0], [26, 43, 0], [17, 32, 0], [9, 11, 0], [15, 49, 0]] };
  const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
  const word = k => WORD[k] || String(k), Word = k => word(k)[0].toUpperCase() + word(k).slice(1);

  let p = 5, shown = -1, mode = 'ones', ones = 0, theta = [1, 0, 0], pen = [1, 1, 1], won = 0, walk = null, raf = 0, W = 0, dpr = 1, tick = 0;
  const sliders = [0, 1, 2].map(i => $('s' + i)), outs = [0, 1, 2].map(i => $('o' + i));
  const total = () => (mode === 'ones' ? ones : theta.reduce((a, t) => a + t * t, 0));

  /* ---------- drawing ---------- */
  const at = (k, R) => { const a = TAU * k / p - Math.PI / 2; return [W / 2 + R * Math.cos(a), W / 2 + R * Math.sin(a)]; };
  function draw(T) {
    raf = 0; let moving = false; const dt = Math.min(50, Math.max(0, T - tick)); tick = T;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W);
    const big = p > 20, dot = big ? W * 0.0085 : W * (p > 9 ? 0.042 : 0.052), R = W / 2 - W * 0.085; ctx.lineJoin = ctx.lineCap = 'round';
    const line = (hops, step, colour, width) => {
      if (hops <= 0) return;
      ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(...at(0, R));
      for (let k = 1; k <= Math.floor(hops); k++) ctx.lineTo(...at(k * step, R));
      const f = hops - Math.floor(hops); if (f > 0) { const a = at(Math.floor(hops) * step, R), b = at((Math.floor(hops) + 1) * step, R); ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); }
      if (hops >= p) ctx.closePath(); ctx.stroke();
    };
    const wide = big ? W * 0.0075 : W * 0.03;
    if (mode === 'ones') {
      line(ones, 1, C.blush, wide);
    } else {
      // Three ribbons of different widths, so that two copies with the same stretch still show.
      theta.forEach((t, i) => {
        if (!t) return;
        if (pen[i] < 1) { pen[i] = Math.min(1, pen[i] + dt / 570); moving = true; }
        line(p * pen[i], t, [C.blush, C.white, C.tomato][i], wide * [1, 0.62, 0.34][i]);
      });
    }
    const here = total() % p, live = total() > 0;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < p; k++) {
      let r = dot; const on = live && k === here;
      if (won) { const s = (T - won) / 700 - k / p * 0.8; if (s > 0 && s < 0.35) { r *= 1 + 0.7 * Math.sin(Math.PI * s / 0.35); moving = true; } else if (s <= 0) moving = true; }
      if (big && (k === 0 || on)) r = W * 0.036; else if (on) r *= 1.35;
      const [x, y] = at(k, R);
      ctx.fillStyle = C.cobalt; ctx.beginPath(); ctx.arc(x, y, r + W * (big ? 0.004 : 0.012), 0, TAU); ctx.fill();
      ctx.fillStyle = on ? C.tomato : C.white; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      if (!big || k === 0 || on) { ctx.fillStyle = on ? C.ink : C.cobalt; ctx.font = `900 ${Math.round(r * (k > 99 ? 0.9 : 1.15))}px Recursive, sans-serif`; ctx.fillText(k, x, y + r * 0.06); }
    }
    if (won && T - won > 1500) won = 0;
    if (moving) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function size() { W = box.clientWidth; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.height = Math.round(W * dpr); wake(); }

  /* ---------- words ---------- */
  function report() {
    const sum = total(), here = sum % p, laps = Math.floor(sum / p), used = mode === 'ones' ? ones : theta.filter(Boolean).length;
    if (mode === 'ones') $('zero-sum').textContent = ones === 0 ? '0' : ones <= 5 ? Array(ones).fill('1').join(' + ') + (ones > 1 ? ' = ' + ones : '') : `${ones} ones = ${ones}`;
    else $('zero-sum').innerHTML = used ? theta.filter(Boolean).map(t => `${t}<sup>2</sup>`).join(' + ') + ' = ' + sum : '0';
    const round = laps === 0 ? '' : laps === 1 ? 'Once round the ring' : laps === 2 ? 'Twice round the ring' : `${Word(laps)} times round the ring`;
    let s;
    if (!sum) s = mode === 'ones' ? 'Nothing collected yet.' : 'Nothing collected yet. Move a slider.';
    else if (here) s = mode === 'ones' ? `${p - here} more to go.` : (round ? `${round}, and it lands on ${here}.` : `That lands on ${here}.`) + ' It has to land on 0.';
    else s = mode === 'ones' ? `Once round the ring and back at zero. It took ${p > 13 ? 'all ' + p : word(p)} copies.` : `${round} and back at zero. ${Word(used)} copies instead of ${p > 13 ? p : word(p)}.`;
    $('zero-say').textContent = s;
    $('one-more').textContent = mode === 'ones' && ones >= p ? 'Start again' : 'Add a copy'; $('one-rest').hidden = ones >= p;
    if (sum && !here) { won = reduced.matches ? 0 : performance.now(); }
    wake();
  }

  /* ---------- controls ---------- */
  function setMode(m) {
    mode = m; clearInterval(walk); $('mode-ones').setAttribute('aria-pressed', String(m === 'ones')); $('mode-stretch').setAttribute('aria-pressed', String(m === 'stretch'));
    $('ones').hidden = $('ones-note').hidden = m !== 'ones'; $('stretch').hidden = $('stretch-note').hidden = m === 'ones'; report();
  }
  function setPrime(v) {
    p = v; ones = 0; theta = [1, 0, 0]; pen = [0, 1, 1]; shown = -1; $('zero-show').textContent = 'Show me one that works'; clearInterval(walk); $('zero-p').textContent = p;
    sliders.forEach((s, i) => { s.max = (p - 1) / 2; s.value = theta[i]; outs[i].textContent = theta[i]; }); report();
  }
  function stretch(i, v) { if (theta[i] === v) return; theta[i] = v; pen[i] = reduced.matches ? 1 : 0; sliders[i].value = v; outs[i].textContent = v; report(); }
  $('mode-ones').addEventListener('click', () => setMode('ones'));
  $('mode-stretch').addEventListener('click', () => setMode('stretch'));
  const on = (id, type, act, off) => $(id).addEventListener(type, e => Blanket.onView(box, $(id), () => act(e), off));
  on('one-more', 'click', () => { clearInterval(walk); ones = ones >= p ? 1 : ones + 1; report(); }, 0.4);        // pressed over and over, so it stays put if it can
  on('one-rest', 'click', () => {
    clearInterval(walk); if (reduced.matches) { ones = p; report(); return; }
    walk = setInterval(() => { ones++; report(); if (ones >= p) clearInterval(walk); }, Math.max(16, Math.min(150, 1300 / p)));
  });
  sliders.forEach((s, i) => s.addEventListener('input', () => stretch(i, +s.value)));
  on('zero-show', 'click', () => {
    shown = (shown + 1) % ANSWERS[p].length; won = 0; theta = [0, 0, 0]; ANSWERS[p][shown].forEach((v, i) => stretch(i, v));
    if (ANSWERS[p].length > 1) $('zero-show').textContent = 'Show me another';
  });
  on('primes', 'change', e => setPrime(+e.target.value));

  addEventListener('resize', () => { if (box.clientWidth !== W) size(); });
  if (document.fonts) document.fonts.ready.then(wake);
  size(); setPrime(5); ones = 2; setMode('ones');
})();
