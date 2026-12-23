/* wall.js
   Q-Search's wall: exactly 966 crossed-out squares, one per idea that was ruled out, and one empty square after them.
   Some are stitched in blue. Brush across them and the stitches turn. */
(function () {
  'use strict';
  const N = 966, $ = id => document.getElementById(id);
  const wall = $('wall'), canvas = $('wall-canvas'), say = $('wall-say'), next = $('next-idea'); if (!wall) return;
  const ctx = canvas.getContext('2d'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const css = getComputedStyle(document.documentElement), colour = k => css.getPropertyValue('--' + k).trim();
  const HELLO = say.textContent;
  let cols = 0, rows = 0, s = 0, dpr = 1, blue = null, spin = null, raf = 0, sewn = reduced.matches ? N : 0, start = 0, last = 0, met = false;

  // Block capitals, made to measure: w by h squares with strokes of s.
  function inLetter(ch, x, y, w, h, k) {
    const L = x < k, R = x >= w - k, T = y < k, B = y >= h - k, mid = (w - 1) / 2;
    if (ch === 'N') return L || R || Math.abs(x - (0.5 + (w - 2) * (y - 1) / (h - 3))) <= k * 0.5;
    if (ch === 'O') return (L || R || T || B) && !((x === 0 || x === w - 1) && (y === 0 || y === h - 1));
    if (ch === 'T') return T || Math.abs(x - mid) < k / 2;
    if (ch === 'E') return L || T || B || (y >= Math.floor((h - k) / 2) && y < Math.floor((h - k) / 2) + k && x < w - 1);
    if (ch === 'Y') { const j = Math.floor(h * 0.52); return y >= j ? Math.abs(x - mid) < k / 2 : L && y < j - 1 || R && y < j - 1 || y >= j - k && x > 0 && x < w - 1; }
    return false;
  }
  function letter(words, w, h, k, gap, lead) {
    const set = new Set(), H = words.length * h + (words.length - 1) * lead; let y0 = Math.floor((rows - H) / 2);
    words.forEach(word => {
      const W = [...word].reduce((a, c) => a + (c === ' ' ? gap + 2 : w + gap), -gap); let x0 = Math.floor((cols - W) / 2);
      [...word].forEach(ch => { if (ch === ' ') { x0 += gap + 2; return; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inLetter(ch, x, y, w, h, k)) set.add((y0 + y) * cols + x0 + x); x0 += w + gap; });
      y0 += h + lead;
    });
    return set;
  }

  function lay() {
    const W = wall.clientWidth; dpr = Math.min(2, devicePixelRatio || 1);
    cols = W < 600 ? 23 : W < 1000 ? 46 : 69; rows = N / cols; s = W / cols;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(rows * s * dpr); canvas.style.height = rows * s + 'px';
    blue = cols === 69 ? letter(['NOT YET'], 8, 10, 2, 2, 0) : cols === 46 ? letter(['NOT', 'YET'], 8, 8, 2, 2, 1) : letter(['NOT', 'YET'], 6, 14, 2, 1, 4);
    spin = new Float32Array(N); wake();
  }

  function frame(T) {
    raf = 0; let moving = false; const dt = Math.min(0.05, Math.max(0, (T - last) / 1000)); last = T;
    if (sewn < N && start) { sewn = Math.min(N, Math.max(0, (T - start) / 2300 * N)); moving = true; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, s * cols, s * rows);
    ctx.fillStyle = colour('white'); ctx.beginPath();
    for (let i = 0; i < N; i++) ctx.rect((i % cols) * s + s * 0.05, Math.floor(i / cols) * s + s * 0.05, s * 0.9, s * 0.9);
    ctx.fill();
    ctx.lineCap = 'round';
    for (const which of [0, 1]) {
      ctx.strokeStyle = colour(which ? 'cobalt' : 'tomato'); ctx.lineWidth = s * (which ? 0.25 : 0.19); ctx.beginPath();
      for (let i = 0; i < Math.floor(sewn); i++) {
        if (blue.has(i) !== !!which) continue;
        const v = spin[i]; if (v > 0) { spin[i] = Math.max(0, v - dt * 2.4); moving = true; }
        const e = 1 - Math.pow(1 - v, 2), a = Math.PI / 4 + e * Math.PI / 2, r = s * (0.3 + 0.16 * Math.sin(Math.PI * e));
        const x = (i % cols + 0.5) * s, y = (Math.floor(i / cols) + 0.5) * s, c = Math.cos(a) * r, d = Math.sin(a) * r;
        ctx.moveTo(x - c, y - d); ctx.lineTo(x + c, y + d); ctx.moveTo(x + d, y - c); ctx.lineTo(x - d, y + c);
      }
      ctx.stroke();
    }
    if (moving) wake();
  }
  const wake = () => { if (!raf) { if (performance.now() - last > 80) last = performance.now() - 16; raf = requestAnimationFrame(frame); } };

  const NO = ['No.', 'Also no.', 'Still no.', 'Sadly, no.', 'Nope.', 'Close. No.', 'Absolutely not.'];
  let was = -1;
  function brush(e, poke) {
    const b = canvas.getBoundingClientRect(), c = Math.floor((e.clientX - b.left) / s), r = Math.floor((e.clientY - b.top) / s), i = r * cols + c;
    if (c < 0 || r < 0 || c >= cols || i >= N || (i === was && !poke)) return; was = i;
    if (!reduced.matches) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const k = (r + y) * cols + c + x; if (c + x < 0 || c + x >= cols || k < 0 || k >= N) continue; if (!x && !y) spin[k] = 1; else if (poke && !spin[k]) spin[k] = 0.6; }
    say.textContent = `Idea ${i + 1}. ${i + 1 === N ? 'The latest no.' : NO[(i * 7) % NO.length]}`; wake();
  }
  canvas.addEventListener('pointermove', e => brush(e, false));
  canvas.addEventListener('pointerdown', e => brush(e, true));
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { was = -1; say.textContent = HELLO; } });
  next.addEventListener('click', () => { say.textContent = `Idea ${N + 1}. Ask me later.`; });

  lay(); let W0 = wall.clientWidth;
  addEventListener('resize', () => { if (wall.clientWidth !== W0) { W0 = wall.clientWidth; lay(); } });
  new IntersectionObserver((en, ob) => { if (en[0].isIntersecting && !met) { met = true; ob.disconnect(); start = performance.now(); wake(); } }, { threshold: 0.25 }).observe(canvas);
  document.addEventListener('logical', wake);
})();
