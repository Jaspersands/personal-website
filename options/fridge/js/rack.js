/* rack.js: the instruments beside the machine. Each one starts as a plain table or list in index.html
   and gets its dials, lamps and drums here. */
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const comma = n => Math.round(n).toLocaleString('en-US');
const NAVY = '#17164A', PALE = '#F1F6FF', RED = '#E4312B', GOLD = '#FFC64A';

/* Calls draw(seconds) on every frame while the element is on screen. */
function whileSeen(node, draw) {
  let on = false, id = 0;
  const go = t => { id = 0; if (!on || document.hidden) return; draw(t / 1000); if (!calm.matches) id = requestAnimationFrame(go); };
  const start = () => { if (!id) id = requestAnimationFrame(go); };
  new IntersectionObserver(l => { on = l[l.length - 1].isIntersecting; if (on) start(); }).observe(node);
  document.addEventListener('visibilitychange', start);
  return start;
}
const firstSight = (node, fn) => new IntersectionObserver((l, me) => { if (l.some(x => x.isIntersecting)) { me.disconnect(); fn(); } }, { threshold: .6 }).observe(node);

/* A canvas that is sharp at any size: size(w, h) in CSS pixels gives back a context to draw on. */
function sharp(cv) {
  const g = cv.getContext('2d'); let w = 0, h = 0;
  return () => { const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (W !== w || H !== h) { w = W; h = H; cv.width = W * k; cv.height = H * k; } g.setTransform(k, 0, 0, k, 0, 0); return [g, W, H]; };
}

/* ---------- number drums, for the miles and for Google ---------- */
class Drums {
  constructor(digits, group) {
    this.node = el('div', { className: 'drums', role: 'img' }); this.d = [];
    for (let i = 0; i < digits; i++) {
      if (i && (digits - i) % 3 === 0) this.node.append(el('span', { className: 'comma', textContent: ',' }));
      const strip = el('i'); strip.innerHTML = Array.from({ length: 11 }, (_, k) => `<b>${k % 10}</b>`).join(''); const drum = el('span', { className: 'drum' }, strip); this.d.push(drum); this.node.append(drum);
    }
    this.at = 0; this.goal = 0; this.label = group || ''; this.node.setAttribute('aria-label', `0 ${this.label}`); this.show(0);
  }
  /* Like a real counter: every drum turns only while the one to its right goes from 9 to 0. */
  show(v) {
    const n = this.d.length; let carry = 1;
    for (let i = n - 1, p = 1; i >= 0; i--, p *= 10) { const whole = Math.floor(v / p) % 10, part = i === n - 1 ? v % 1 : carry; carry = whole === 9 ? part : 0; this.d[i].firstChild.style.transform = `translateY(${-(whole + part) / 11 * 100}%)`; this.d[i].classList.toggle('idle', v < p && i < n - 1); }
  }
  to(v, time = 1.5) {
    this.goal = v; this.node.setAttribute('aria-label', `${comma(v)} ${this.label}`); cancelAnimationFrame(this.id);
    if (calm.matches) { this.at = v; return this.show(v); }
    const from = this.at, t0 = performance.now(), step = t => { const x = Math.min(1, (t - t0) / 1000 / time), e = 1 - (1 - x) ** 4; this.at = x < 1 ? from + (v - from) * e : v; this.show(this.at); if (x < 1) this.id = requestAnimationFrame(step); }; this.id = requestAnimationFrame(step);
  }
}

function miles() {
  const box = $('#odo'); if (!box) return; const d = new Drums(4, 'miles'), rows = $$('tr[data-mi]', box); $('.rig-name', box).after(d.node);
  const pick = r => { rows.forEach(x => $('button', x).setAttribute('aria-pressed', x === r)); d.to(+r.dataset.mi); };
  rows.forEach(r => { const th = $('th', r), b = el('button', { type: 'button', textContent: th.textContent }); th.replaceChildren(b); b.addEventListener('click', () => pick(r)); r.addEventListener('click', e => { if (e.target !== b) pick(r); }); });
  firstSight(d.node, () => pick(rows[rows.length - 1]));
}

function google() {
  const box = $('#google'); if (!box) return; const d = new Drums(8, 'shots compared'), again = el('button', { type: 'button', textContent: 'Compare again' }), say = el('p', { className: 'score', textContent: 'Bits that differ: 0' }); say.setAttribute('role', 'status');
  $('.rig-name', box).after(d.node, say); box.append(el('p', { className: 'buttons' }, again));
  const go = () => { d.at = 0; d.to(27500000, 3.2); }; again.addEventListener('click', go); firstSight(d.node, go);
}

/* ---------- the patch bay: one red plug, five jobs, a screen of lamps ---------- */
const FONT = { '0': ['###', '# #', '# #', '# #', '###'], '1': [' # ', '## ', ' # ', ' # ', '###'], '2': ['###', '  #', '###', '#  ', '###'], '3': ['###', '  #', '###', '  #', '###'], '4': ['# #', '# #', '###', '  #', '  #'], '5': ['###', '#  ', '###', '  #', '###'], '6': ['###', '#  ', '###', '# #', '###'], '7': ['###', '  #', '  #', ' # ', ' # '], '8': ['###', '# #', '###', '# #', '###'], '9': ['###', '# #', '###', '  #', '###'], 'x': ['   ', '# #', ' # ', '# #', '   '], 'h': ['#  ', '#  ', '###', '# #', '# #'], '+': ['   ', ' # ', '###', ' # ', '   '] };
const BUG = ['# # #', ' ### ', '#####', ' ### ', '# # #'], HOUSE = ['      ##      ', '    ######    ', '  ##########  ', '##############', ' ############ ', ' ##oo####oo## ', ' ##oo####oo## ', ' ############ ', ' #####dd##### ', ' #####dd##### '];
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

const SHOWS = [
  /* Smack: the slow way crosses once while the fast way crosses 64 times */
  (t, dot, C, R, word) => { const lap = t % 9 / 9 * 66, slow = Math.min(1, lap / 64), y = 5; for (let x = 0; x < C - 4; x++) { dot(2 + x, y, x / (C - 4) < slow ? .95 : .16); dot(2 + x, y + 1, x / (C - 4) < slow ? .95 : .16); } const f = lap < 64 ? lap % 1 : 1; for (let x = 0; x < C - 4; x++) for (let k = 0; k < 2; k++) dot(2 + x, 12 + k, x / (C - 4) < f ? 1 : .16, 'gold'); word(`${Math.min(64, Math.floor(lap))}x`, C - 14, 18, 'gold'); },
  /* Highnote: logs stream past, and now and then one of them is the one */
  (t, dot, C, R, word) => { const off = Math.floor(t * 16), row = Math.floor(t * 16 / 1) % 1; let alarm = false; for (let y = 0; y < R; y += 2) { const id = off + y / 2 + row, bad = id % 47 === 0; if (bad && y > 5 && y < R - 4) alarm = true; let x = 1; for (let k = 0; k < 4; k++) { const w = 3 + Math.floor(hash(id * 5 + k) * 12); for (let i = 0; i < w && x + i < C - 13; i++) dot(x + i, y, bad ? 1 : .3 + .3 * hash(id + k), bad ? 'red' : ''); x += w + 2; } } const on = alarm && Math.floor(t * 8) % 2; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if ((x - 4) ** 2 + (y - 4) ** 2 < 18) dot(C - 11 + x, 8 + y, alarm ? (on ? 1 : .5) : .16, alarm ? 'red' : ''); },
  /* Mindtrip: hours handed back, a month at a time */
  (t, dot, C, R, word) => { const k = Math.min(1, t % 7 / 5), h = Math.floor(250 * k), cx = 14, cy = R / 2 - .5; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; dot(Math.round(cx + Math.sin(a) * 10), Math.round(cy - Math.cos(a) * 10), .75); } const a = h / 12 * 6.283, b = h / 2.4 * 6.283; for (let r = 0; r < 8; r++) dot(Math.round(cx + Math.sin(b) * r), Math.round(cy - Math.cos(b) * r), 1); for (let r = 0; r < 5; r++) dot(Math.round(cx + Math.sin(a) * r), Math.round(cy - Math.cos(a) * r), 1, 'gold'); word(`${h}h`, 32, 4, 'gold'); for (let i = 0; i < 125; i++) dot(32 + i % 25, 12 + Math.floor(i / 25) * 2, i < h / 2 ? .9 : .16); },
  /* Bugcrowd: some are bugs */
  (t, dot, C, R, word) => { const x0 = t * 9, gap = 15, look = 34; for (let k = Math.floor(x0 / gap) - 1; k < (x0 + C) / gap + 1; k++) { const x = Math.round(k * gap - x0 + 6), real = hash(k * 3.3) < .4, seen = x + 2 < look; BUG.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') dot(x + i, 6 + j + (Math.floor(t * 5 + k) % 2 && !seen ? 1 : 0), seen && !real ? .2 : .9, seen && real ? 'red' : ''); })); if (seen) (real ? [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]] : [[0, 0], [1, 1], [2, 2], [3, 1], [1, 3], [3, 3], [4, 4], [4, 0], [0, 4]]).forEach(([i, j]) => dot(x + i, 16 + j, real ? 1 : .5, real ? 'gold' : '')); } for (let y = 3; y < R - 3; y++) dot(look, y, y % 2 ? .55 : .16); },
  /* Sparkiverse: a house, one block at a time */
  (t, dot, C, R) => { const cells = []; for (let y = HOUSE.length - 1; y >= 0; y--) for (let x = 0; x < 14; x++) if (HOUSE[y][x] !== ' ') cells.push([x, y, HOUSE[y][x]]); const n = t % 9 * 22; cells.forEach(([x, y, c], i) => { if (i > n) return; const drop = Math.max(0, 1 - (n - i) / 5), Y = Math.round((y * 2 + 2) - drop * 14); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) dot(Math.floor(C / 2) - 14 + x * 2 + a, Y + b, c === '#' ? (y < 4 ? .95 : .55) : 1, c === 'o' ? 'gold' : c === 'd' ? 'red' : ''); }); for (let x = 2; x < C - 2; x++) dot(x, R - 2, .4); },
];

function patch() {
  const box = $('#patch'); if (!box) return; const list = $('.jobs', box), items = [...list.children], screen = el('canvas', { className: 'leds' }); screen.setAttribute('aria-hidden', 'true');
  const bay = el('div', { className: 'bay' }), NS = 'http://www.w3.org/2000/svg', cord = document.createElementNS(NS, 'svg'); cord.innerHTML = '<path class="dark"/><path class="red"/>'; cord.setAttribute('aria-hidden', 'true');
  const jacks = items.map((li, i) => { const b = el('button', { type: 'button' }, el('i'), el('span', { textContent: $('h4', li).textContent.replace(' Technologies', '') })); b.addEventListener('click', () => plug(i)); bay.append(b); return b; }), head = el('i', { className: 'plug' }); bay.append(cord, head); box.classList.add('works');
  list.before(screen, bay); list.setAttribute('aria-live', 'polite');
  let now = -1, P = { x: 0, y: 0, vx: 0, vy: 0 }, goal = null, drag = null, t0 = 0, moving = 0;
  const hole = i => { const r = $('i', jacks[i]).getBoundingClientRect(), b = bay.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }; };
  const lay = () => { const w = bay.clientWidth, h = bay.clientHeight; cord.setAttribute('viewBox', `0 0 ${w} ${h}`); const x0 = w - 6, y0 = -14, sag = Math.max(h - 6, P.y + 34); const d = `M${x0} ${y0}C${x0} ${sag} ${P.x + 30} ${sag + 16} ${P.x} ${P.y + 8}`; cord.children[0].setAttribute('d', d); cord.children[1].setAttribute('d', d); head.style.transform = `translate(${P.x}px, ${P.y}px)`; };
  const spring = () => { moving = 0; if (!goal && !drag) return; const g = drag || goal, k = drag ? .5 : 1; for (let i = 0; i < 4; i++) { P.vx += ((g.x - P.x) * 460 * k - P.vx * 26) / 240; P.vy += ((g.y - P.y) * 460 * k - P.vy * 26) / 240; P.x += P.vx / 240; P.y += P.vy / 240; } lay(); if (drag || Math.abs(P.vx) + Math.abs(P.vy) > 1 || Math.hypot(P.x - g.x, P.y - g.y) > .4) moving = requestAnimationFrame(spring); };
  const go = () => { if (calm.matches) { Object.assign(P, goal); lay(); } else if (!moving) moving = requestAnimationFrame(spring); };
  function plug(i) { goal = hole(i); if (now !== i) { now = i; t0 = performance.now() / 1000; items.forEach((li, k) => { li.hidden = k !== i; jacks[k].setAttribute('aria-pressed', k === i); }); paintNow(); } go(); }
  head.addEventListener('pointerdown', e => { const b = bay.getBoundingClientRect(); head.setPointerCapture(e.pointerId); drag = { x: e.clientX - b.left, y: e.clientY - b.top }; go(); });
  head.addEventListener('pointermove', e => { if (!drag) return; const b = bay.getBoundingClientRect(); drag.x = e.clientX - b.left; drag.y = e.clientY - b.top; });
  for (const n of ['pointerup', 'pointercancel']) head.addEventListener(n, () => { if (!drag) return; const at = drag; drag = null; let best = 0; jacks.forEach((_, i) => { const a = hole(i), b = hole(best); if (Math.hypot(a.x - at.x, a.y - at.y) < Math.hypot(b.x - at.x, b.y - at.y)) best = i; }); plug(best); });
  const size = sharp(screen);
  const paint = t => {
    const [g, W, H] = size(), pitch = 5, C = Math.floor((W - 12) / pitch), R = Math.floor((H - 10) / pitch), ox = (W - C * pitch) / 2, oy = (H - R * pitch) / 2, lit = new Map();
    const dot = (x, y, a, c = '') => { if (x >= 0 && x < C && y >= 0 && y < R) lit.set(y * C + x, [a, c]); }, word = (s, x, y, c) => [...s].forEach((ch, k) => (FONT[ch] || []).forEach((r, j) => [...r].forEach((q, i) => q === '#' && dot(x + k * 4 + i, y + j, 1, c))));
    if (now >= 0) SHOWS[now](calm.matches ? 4.4 : t - t0, dot, C, R, word);
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const q = lit.get(y * C + x); g.globalAlpha = q ? Math.max(.1, q[0]) : .1; g.fillStyle = q && q[1] ? (q[1] === 'red' ? '#FF5A4E' : GOLD) : PALE; g.beginPath(); g.arc(ox + (x + .5) * pitch, oy + (y + .5) * pitch, q && q[0] > .2 ? 2 : 1.4, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  };
  const paintNow = whileSeen(screen, paint);
  new ResizeObserver(() => { if (now >= 0 && !drag) { goal = hole(now); Object.assign(P, goal, { vx: 0, vy: 0 }); lay(); } }).observe(bay);
  P = { ...hole(4), vx: 0, vy: 0 }; plug(0);
}

/* ---------- WhatTheDuck: the square and its top row ---------- */
function square() {
  const box = $('#square'); if (!box) return; const cv = $('canvas', box), size = sharp(cv), dial = $('#fine'), out = $('output', box), all = $('[data-n=all]', box), row = $('[data-n=row]', box);
  const draw = () => { const [g, W] = size(), n = +dial.value, p = W / n, r = Math.max(.7, p * .34); out.textContent = `1 part in ${n}`; all.textContent = comma(n * n); row.textContent = n; g.clearRect(0, 0, W, W); for (let y = 0; y < n; y++) { g.fillStyle = y ? PALE : '#FF5A4E'; g.globalAlpha = y ? .78 : 1; g.beginPath(); for (let x = 0; x < n; x++) { const X = (x + .5) * p, Y = (y + .5) * p, q = y ? r : Math.max(r, 1.3); g.moveTo(X + q, Y); g.arc(X, Y, q, 0, 7); } g.fill(); } g.globalAlpha = 1; };
  dial.addEventListener('input', draw); new ResizeObserver(draw).observe(cv);
}

/* ---------- factoring 35 a hundred times. The rates are the measured ones. ---------- */
function shor() {
  const box = $('#chart'); if (!box) return; const CU = [.006, .288, .703, .775, .794, .790], IN = [.003, .222, .549, .607, .612, null], XS = [48, 106, 164, 222, 280, 338], panel = $('.shor', box), dial = $('#dist'), out = $('output', box), lamps = $('.lamps', box), say = $('.score', box), probe = $('.probe', box), go = $('#hundred');
  panel.hidden = false; box.classList.add('works'); const L = Array.from({ length: 100 }, () => { const i = el('i'); lamps.append(i); return i; }); let id = 0;
  const wipe = () => { clearInterval(id); id = 0; L.forEach(i => i.className = ''); };
  const set = () => { const k = +dial.value; wipe(); out.textContent = `distance ${9 + 2 * k}`; dial.setAttribute('aria-valuetext', out.textContent); probe.setAttribute('transform', `translate(${XS[k]} 0)`); say.textContent = `Right ${Math.round(CU[k] * 1000) / 10}% of the time with cultivated magic states${IN[k] ? `, ${Math.round(IN[k] * 1000) / 10}% with injected ones` : ''}.`; };
  const run = () => { wipe(); const p = CU[+dial.value], d = 9 + 2 * dial.value; let n = 0, right = 0; const one = () => { const ok = Math.random() < p; right += ok; L[n].className = ok ? 'ok' : 'no'; n++; if (n < 100) return; clearInterval(id); id = 0; say.textContent = `${right} right out of 100. ${right < 5 ? 'That is noise.' : right > 72 ? 'A machine with no noise at all would get about 79.' : 'More error correction would help.'}`; }; say.textContent = `Running at distance ${d}.`; if (calm.matches) { while (n < 100) one(); } else id = setInterval(one, 16); };
  dial.addEventListener('input', set); go.addEventListener('click', run); set(); firstSight(lamps, run);
}

/* ---------- 966 crosses ---------- */
function tally() {
  const box = $('#tally'); if (!box) return; const old = $('svg', box), cv = el('canvas'), size = sharp(cv), say = $('.score', box), again = $('#recheck'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', old.getAttribute('aria-label')); old.replaceWith(cv); say.hidden = false; $('.buttons', box).hidden = false;
  let at = -1, sweep = -1, t0 = 0; const cols = 42, rowsN = 23;
  const draw = () => { const [g, W, H] = size(), p = W / cols; g.clearRect(0, 0, W, H); g.lineCap = 'round'; for (let i = 0; i < 966; i++) { const x = (i % cols + .5) * p, y = (Math.floor(i / cols) + .5) * p, d = at < 0 ? 9 : Math.hypot(i % cols - at % cols, Math.floor(i / cols) - Math.floor(at / cols)), near = Math.max(0, 1 - d / 2.6), lag = sweep < 0 ? 0 : Math.max(0, 1 - Math.abs(sweep - i) / 60), s = p * (.24 + near * .3 + lag * .1); g.strokeStyle = i === at ? '#FF5A4E' : lag > 0 ? GOLD : PALE; g.globalAlpha = .5 + .5 * Math.max(near, lag); g.lineWidth = 1.1 + near * 1.3 + lag; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); } g.globalAlpha = 1; };
  const run = () => { at = -1; if (calm.matches) { say.textContent = '966 checked. Still no.'; return draw(); } t0 = performance.now(); say.textContent = 'Checking.'; const go = t => { sweep = (t - t0) / 2600 * 1030; draw(); if (sweep < 1030) requestAnimationFrame(go); else { sweep = -1; draw(); say.textContent = '966 checked. Still no.'; } }; requestAnimationFrame(go); };
  const point = e => { const r = cv.getBoundingClientRect(), p = r.width / cols, c = Math.floor((e.clientX - r.left) / p), q = Math.floor((e.clientY - r.top) / p); if (c < 0 || q < 0 || c >= cols || q >= rowsN || sweep >= 0) return; at = q * cols + c; say.textContent = `Number ${at + 1}. No.`; draw(); };
  cv.addEventListener('pointermove', point); cv.addEventListener('pointerdown', point); cv.addEventListener('pointerleave', () => { if (at >= 0) { at = -1; draw(); } }); again.addEventListener('click', run); new ResizeObserver(draw).observe(cv);
}

/* ---------- the text press: ratios and speeds from the write-up ---------- */
function press() {
  const box = $('#press'); if (!box) return; const rows = $$('tr[data-x]', box), TEXT = 'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, “and what is the use of a book,” thought Alice “without pictures or conversations?”';
  const slab = el('p', { textContent: TEXT }), top = el('i', { className: 'plate' }), bed = el('div', { className: 'bed' }, slab, top), say = el('p', { className: 'score' }); bed.setAttribute('aria-hidden', 'true'); say.setAttribute('role', 'status'); $('.rig-name', box).after(bed, say); let id = 0;
  const set = k => { const H = bed.clientHeight - 34; slab.style.transform = `scaleY(${k})`; top.style.transform = `translateY(${-(H * k)}px)`; };
  const pick = r => { cancelAnimationFrame(id); rows.forEach(x => $('button', x).setAttribute('aria-pressed', x === r)); const goal = 1 / r.dataset.x, time = +r.dataset.t, name = $('button', r).textContent, end = () => { say.textContent = `${name}: ${r.cells[1].textContent} smaller. A megabyte takes ${r.cells[2].textContent}.`; }; if (calm.matches) { set(goal); return end(); } say.textContent = 'Pressing.'; const t0 = performance.now(), go = t => { const q = Math.min(1, (t - t0) / 1000 / (time + .25)), lift = time / (time + .25), x = Math.min(1, q / lift); set(1 + (goal - 1) * (time < .5 ? x * x : x)); if (q < 1) id = requestAnimationFrame(go); else end(); }; id = requestAnimationFrame(go); };
  rows.forEach(r => { const th = $('th', r), b = el('button', { type: 'button', textContent: th.textContent }); th.replaceChildren(b); b.addEventListener('click', () => pick(r)); }); set(1); firstSight(bed, () => pick(rows[2])); new ResizeObserver(() => { const on = rows.find(r => $('button', r).ariaPressed === 'true'); set(on ? 1 / on.dataset.x : 1); }).observe(bed);
}

for (const f of [miles, patch, square, shor, tally, press, google]) try { f(); } catch (e) { console.warn(e); }
