/* The map: moving around it, the lettering that gets out of its own way, the panel with the trail signs,
   966 closed trails and one cyclist. The drawn terrain is an image; every line on top of it comes from mapdata.js. */
(function () {
  'use strict';
  const D = window.PARK, W = D.W, H = D.H;
  const $ = id => document.getElementById(id);
  const map = $('map'), view = $('view'), sheet = $('sheet'), labels = $('labels'), panel = $('panel');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const desk = matchMedia('(min-width: 1000px)');
  const num = n => Math.round(n).toLocaleString('en-US');
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  /* ---------------------------------------------------------------- line work */
  const lines = $('lines');
  function el(tag, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const a in attrs) e.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const contours = el('g', {}, lines);
  for (const [w, d] of D.rivers) el('path', { d, class: 'river', style: `stroke-width:calc(var(--s) * ${w}px)` }, lines);
  el('path', { d: D.sea, class: 'shore' }, lines);
  el('path', { d: D.lakes, class: 'shore' }, lines);
  el('path', { class: 'fracture', d: 'M1246 430L1246.8 432.6 1249.3 436.2 1249.5 441.2 1249.9 445.7 1251.6 451.7 1256.2 457.6 1259.5 462.7 1262 466 1263.9 467 1265.8 469.9 1269 470.5 1272.6 473.6 1273.5 478.9 1274.6 483.3 1275.8 485.8 1279 488 1279.7 491.7 1281.3 494.4 1280.9 500.1 1281.6 503.9 1279.5 506.7 1279.4 510 1280.6 514.2 1284 520 1286.2 524 1287.5 526.6 1292.9 529.9 1295.4 533.4 1298.3 536.8 1300.3 541.3 1302.5 544.8 1306 548 1306.8 550.7 1307.1 555 1310 557.9 1311.4 560.3 1310.4 564.2 1312.6 569.7 1313 574.2 1311 578 1315.3 580.5 1317.9 584.3 1321.4 589.4 1328.7 594.9 1333.4 599.8 1337 604.3 1337.3 608.2 1338 612 1339 616.5 1337.6 621.2 1337.7 625.5 1338.9 628.5 1341 630.1 1343.1 632.2 1344.7 636.3 1346 640 1346.9 646.9 1351.3 653.2 1354.4 659.7 1354.4 664.2 1357 666.3 1361.8 667.8 1366.7 671.1 1370 672' }, lines);
  const hot = el('path', { class: 'hot', d: 'M0 0' }, lines);
  const order = Object.keys(D.trails).filter(id => id !== 'long-way-loop');
  for (const id of order) if (D.trails[id].grade !== 'closed' && D.trails[id].grade !== 'faint') el('path', { d: D.trails[id].d, class: 'trail-case' }, lines);
  for (const id of order) el('path', { d: D.trails[id].d, class: 'trail ' + D.trails[id].grade + ' ' + id }, lines);
  el('path', { d: D.trails['long-way-loop'].d, class: 'case' }, lines);
  const road = el('path', { d: D.trails['long-way-loop'].d, class: 'road' }, lines);

  /* which trail belongs to which place, when the names differ */
  const TRAIL = { 'adiabatic-shortcut': 'adiabatic', 'croissant-island': 'croissant', 'childs-switchbacks': 'childs' };
  const trailOf = id => D.trails[TRAIL[id] || id];

  /* ground height, for the readout: 201 by 126 samples, 12 units apart */
  const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz()*+-.:;<=>?@[]^_{|}~!#$%/';
  const code = {}; for (let i = 0; i < AB.length; i++) code[AB[i]] = i;
  function height(x, y) {
    const gx = clamp(x / 12, 0, 199.99), gy = clamp(y / 12, 0, 124.99), i = gx | 0, j = gy | 0, u = gx - i, v = gy - j;
    const h = (a, b) => code[D.heights[b * 201 + a]] * 30;
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  }

  /* ---------------------------------------------------------------- the camera: k pixels per map unit, sheet corner at x, y */
  const cam = { k: 1, x: 0, y: 0 };
  let vw = 1, vh = 1, laid = 0, insetR = 0, insetB = 0, frame = 0, settleTimer = 0, kept = null;      // kept: the view to come back to while a paper copy is made
  const KMAX = 4.4, KHAND = 3;      // flights may go closer than hands, because the field on the Flats is drawn that small
  const isOpen = () => map.classList.contains('open');
  const freeW = () => vw - insetR, freeH = () => vh - insetB;
  function kMin() { const a = freeW() / W, b = freeH() / H; return isOpen() ? Math.min(a, b, vw / W) : Math.max(vw / W, vh / H); }
  function hold(c) {
    c.k = clamp(c.k, kMin(), KMAX);
    const w = W * c.k, h = H * c.k, fw = freeW(), fh = freeH();
    c.x = w <= fw ? (fw - w) / 2 : clamp(c.x, fw - w, 0);
    c.y = h <= fh ? (fh - h) / 2 : clamp(c.y, fh - h, 0);
    return c;
  }
  const edgeX = $('edge-x'), edgeY = $('edge-y'); let tidied = 0;
  function apply() {
    frame = 0;
    const { k, x, y } = cam, t = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    sheet.style.transform = t + (Math.abs(k / laid - 1) > 1e-4 ? ` scale(${k / laid})` : '');
    labels.style.width = W * k + 'px'; labels.style.height = H * k + 'px'; labels.style.transform = t;
    edgeX.style.width = W * k + 'px'; edgeX.style.transform = `translate(${x}px,${Math.max(0, y - 18)}px)`;
    edgeY.style.height = H * k + 'px'; edgeY.style.transform = `translate(${Math.max(0, x - 18)}px,${y}px)`;
    sit();
    if (closed.on) closed.draw();
    if (performance.now() - tidied > 130) declutter();      // names keep out of each other's way while things move
  }
  function moved(settleSoon = true) {
    if (!frame) frame = requestAnimationFrame(apply);
    if (settleSoon) { clearTimeout(settleTimer); settleTimer = setTimeout(settle, 130); }
  }
  /* once things stop moving, lay the sheet out at its true size so every line is sharp again */
  function settle() {
    clearTimeout(settleTimer);
    const k = cam.k;
    if (Math.abs(k - laid) > 1e-6) {
      laid = k;
      sheet.style.width = W * k + 'px'; sheet.style.height = H * k + 'px';
      view.style.setProperty('--k', k.toFixed(4));
      view.style.setProperty('--s', clamp(.52 + .62 * k, .74, 1.9).toFixed(3));
      view.style.setProperty('--n', clamp(Math.pow(.62 / k, .6), .3, 1.1).toFixed(3));      // big names shrink a little as you go in
      view.classList.toggle('z2', k >= .56); view.classList.toggle('z3', k >= 1.15); view.classList.toggle('z4', k >= 2);
      if (k >= 1.15) loadContours();
      scaleBar();
    }
    cam.x = Math.round(cam.x); cam.y = Math.round(cam.y);
    declutter();
    apply();
    tiles();
  }

  /* close-up tiles, fetched only where someone is looking closely */
  const have = {};
  function tiles() {
    if (cam.k * Math.min(devicePixelRatio || 1, 2) < 1.3) return;      // the plain sheet is still sharp enough
    const x0 = -cam.x / cam.k - 60, y0 = -cam.y / cam.k - 60, x1 = x0 + vw / cam.k + 120, y1 = y0 + vh / cam.k + 120;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      if (have[r + '' + c] || c * 600 > x1 || c * 600 + 600 < x0 || r * 500 > y1 || r * 500 + 500 < y0) continue;
      have[r + '' + c] = true;
      const im = new Image(), w = c === 3 ? 1200 : 1204, h = r === 2 ? 1000 : 1004;
      im.alt = ''; im.decoding = 'async'; im.draggable = false;
      im.style.cssText = `left:${c * 25}%;top:${r * 100 / 3}%;width:${w / 48}%;height:${h / 30}%`;
      im.src = `img/map-${r}${c}.webp`;
      $('tiles').appendChild(im);
    }
  }
  let contoursAsked = false;
  function loadContours() {
    if (contoursAsked) return; contoursAsked = true;
    const s = document.createElement('script'); s.src = 'contours.js';
    s.onload = () => { for (const m in window.PARK_CONTOURS) el('path', { d: window.PARK_CONTOURS[m], class: 'contour' + (m % 1000 ? '' : ' index') }, contours);
      for (const n of window.PARK_NUMBERS.split(' ')) { const [x, y, a, h] = n.split(','); el('text', { transform: `translate(${x} ${y}) rotate(${a})`, dy: '.36em' }, $('numbers')).textContent = h; }
    };
    document.head.appendChild(s);
  }

  /* a smooth flight between two views (van Wijk and Nuij, 2003: zoom out, travel, zoom in) */
  let flight = 0;
  function fly(cx, cy, k, ms) {
    cancelAnimationFrame(flight); flight = 0; k = clamp(k, kMin(), KMAX);
    const end = hold({ k, x: freeW() / 2 - cx * k, y: freeH() / 2 - cy * k });
    if (calm.matches || ms === 0) { Object.assign(cam, end); settle(); return Promise.resolve(); }
    const mid = c => [(freeW() / 2 - c.x) / c.k, (freeH() / 2 - c.y) / c.k];
    const [ax, ay] = mid(cam), [bx, by] = mid(end), w0 = freeW() / cam.k, w1 = freeW() / end.k, u1 = Math.hypot(bx - ax, by - ay), rho = 1.25, r2 = rho * rho;
    let S, at;
    if (u1 < 1) { S = Math.abs(Math.log(w1 / w0)) / rho || .001; const g = Math.sign(w1 - w0); at = s => [0, w0 * Math.exp(g * rho * s)]; }
    else {
      const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * u1 * u1) / (2 * w0 * r2 * u1), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * u1 * u1) / (2 * w1 * r2 * u1);
      const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1); S = (r1 - r0) / rho;
      at = s => { const c = Math.cosh(r0); return [w0 / (r2 * u1) * (c * Math.tanh(rho * s + r0) - Math.sinh(r0)), w0 * c / Math.cosh(rho * s + r0)]; };
    }
    const T = ms || clamp(S * 620, 380, 1900), t0 = performance.now();
    return new Promise(done => {
      const step = now => {
        const t = clamp((now - t0) / T, 0, 1), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, [u, w] = at(e * S), f = u1 < 1 ? e : u;
        const kk = freeW() / w, mx = ax + (bx - ax) * f, my = ay + (by - ay) * f;
        cam.k = kk; cam.x = freeW() / 2 - mx * kk; cam.y = freeH() / 2 - my * kk;
        if (t < 1) { apply(); flight = requestAnimationFrame(step); } else { flight = 0; Object.assign(cam, end); settle(); done(); }
      };
      flight = requestAnimationFrame(step);
    });
  }
  const stop = () => { cancelAnimationFrame(flight); flight = 0; cancelAnimationFrame(glide); glide = 0; };
  function zoomAt(px, py, f) {
    const k = clamp(cam.k * f, kMin(), Math.max(KHAND, cam.k)), g = k / cam.k;
    cam.x = px - (px - cam.x) * g; cam.y = py - (py - cam.y) * g; cam.k = k; hold(cam); moved();
  }
  function zoomBy(f) { stop(); const cx = (freeW() / 2 - cam.x) / cam.k, cy = (freeH() / 2 - cam.y) / cam.k; fly(cx, cy, clamp(cam.k * f, kMin(), Math.max(KHAND, cam.k)), 320); }

  /* ---------------------------------------------------------------- hands: drag, pinch, wheel, keys */
  const fingers = new Map(); let dragged = 0, glide = 0, vx = 0, vy = 0, lastT = 0, gap = 0, active = false;
  view.addEventListener('pointerdown', e => {
    if (!fingers.size) { dragged = 0; vx = vy = 0; }
    if (e.target.closest('.tools, .notice') || e.button > 0) return;
    stop(); active = true; follow(false);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gap = 0;
  });
  addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; dragged += Math.hypot(dx, dy);
    if (dragged > 4 && !view.classList.contains('dragging')) view.classList.add('dragging');
    if (dragged <= 4) return;
    const r = view.getBoundingClientRect(), all = [...fingers.values()];
    if (all.length >= 2) {
      const [a, b] = all, d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      cam.x += dx / 2; cam.y += dy / 2; if (gap) zoomAt(mx, my, d / gap); gap = d;
    } else {
      cam.x += dx; cam.y += dy; const now = performance.now(), dt = Math.max(8, now - lastT); lastT = now;
      vx = .7 * vx + .3 * dx / dt; vy = .7 * vy + .3 * dy / dt;
    }
    hold(cam); moved();
  }, { passive: true });
  function lift(e) {
    if (!fingers.delete(e.pointerId)) return; gap = 0;
    if (fingers.size) return;
    view.classList.remove('dragging');
    if (dragged > 4 && !calm.matches && performance.now() - lastT < 60 && Math.hypot(vx, vy) > .12 && e.type === 'pointerup') {
      let t = performance.now();
      const slide = now => { const dt = Math.min(32, now - t); t = now; cam.x += vx * dt; cam.y += vy * dt; hold(cam); const q = Math.pow(.9955, dt); vx *= q; vy *= q; apply(); if (Math.hypot(vx, vy) > .02) glide = requestAnimationFrame(slide); else { glide = 0; settle(); } };
      glide = requestAnimationFrame(slide);
    } else if (dragged > 4) settle();
  }
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  view.addEventListener('click', e => { if (dragged > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  view.addEventListener('pointerleave', () => { active = false; tell(null); });
  view.addEventListener('dblclick', e => { if (e.target.closest('.tools, .pin')) return; const r = view.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; fly((px - cam.x) / cam.k + (freeW() / 2 - px) / cam.k / 1.9, (py - cam.y) / cam.k + (freeH() / 2 - py) / cam.k / 1.9, Math.min(cam.k * 1.9, Math.max(KHAND, cam.k)), 360); });
  view.addEventListener('wheel', e => {
    if (!isOpen() && !active && !e.ctrlKey && !e.metaKey) return;       // the page keeps its scroll until you take hold of the map
    e.preventDefault(); stop(); follow(false);
    const r = view.getBoundingClientRect(), d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-clamp(d, -160, 160) * (e.ctrlKey ? .009 : .0022)));
  }, { passive: false });
  /* a trackpad pinch in Safari comes as its own kind of event */
  let pinch = 1;
  view.addEventListener('gesturestart', e => { e.preventDefault(); pinch = 1; });
  view.addEventListener('gesturechange', e => { e.preventDefault(); if (fingers.size) return; stop(); follow(false); const r = view.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.scale / pinch); pinch = e.scale; });
  view.addEventListener('dragstart', e => e.preventDefault());
  view.tabIndex = 0;
  view.addEventListener('keydown', e => {
    if (e.target !== view) return;
    const s = 90, m = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
    if (m) { stop(); follow(false); cam.x += m[0]; cam.y += m[1]; hold(cam); moved(); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') zoomBy(1.5); else if (e.key === '-') zoomBy(1 / 1.5); else if (e.key === '0') home();
  });
  $('zoom-in').onclick = () => zoomBy(1.7); $('zoom-out').onclick = () => zoomBy(1 / 1.7);

  /* the square you are over, and how high it is */
  const furniture = $('scale'); let bar = '', spot = '';
  function scaleBar() {
    const km = [20, 10, 5, 2, 1, .5].find(v => v * 40 * cam.k <= 150) || .5;
    bar = `${km} km, or ${(km * .6214).toFixed(km < 5 ? 1 : 0)} mi<span class="joke">. The red road is not to scale.</span><i style="width:${(km * 40 * cam.k).toFixed(1)}px"></i>`;
    furniture.innerHTML = spot + bar;
  }
  function tell(p) {
    const s = p ? `<b>${'ABCDEFGH'[Math.min(7, p.x / 300 | 0)]}${Math.min(4, p.y / 300 | 0) + 1}</b> ${height(p.x, p.y) < 4 ? 'sea level' : num(height(p.x, p.y)) + ' m'}<br>` : '';
    if (s !== spot) { spot = s; furniture.innerHTML = spot + bar; }
  }
  view.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = view.getBoundingClientRect(), p = { x: clamp((e.clientX - r.left - cam.x) / cam.k, 0, W - 1), y: clamp((e.clientY - r.top - cam.y) / cam.k, 0, H - 1) };
    tell(p); if (closed.on) closed.hover(p);
  });

  /* ---------------------------------------------------------------- lettering that gets out of its own way */
  const pins = [...labels.querySelectorAll('.pin')].map(node => {
    const s = node.querySelector('span'), rank = +node.className.match(/r(\d)/)[1], side = node.className.match(/ (r|l|b)$/)[1];
    return { node, s, id: node.hash.slice(1), x: +node.style.getPropertyValue('--x'), y: +node.style.getPropertyValue('--y'), rank, side, w: 0, h: 0 };
  }).sort((a, b) => a.rank - b.rank);
  const sea = labels.querySelector('.onsea');
  function measure() { for (const p of pins) { p.node.className = p.node.className.replace(/ (off|bare)/g, ''); p.w = p.s.offsetWidth; p.h = p.s.offsetHeight; } }
  function declutter() {
    tidied = performance.now();
    const k = cam.k, most = kept ? 4 : k < .56 ? 1 : k < .98 ? 2 : 4, taken = [], x0 = 18 - cam.x, y0 = 24 - cam.y, x1 = freeW() - 3 - cam.x, y1 = freeH() - 3 - cam.y;
    const hits = b => taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
    const near = closed.on || !kept && (k > vw / W * 1.25 || sea.offsetHeight > (H - 1252) * k); sea.classList.toggle('gone', near);       // the words on the sea are for arriving, and have to fit on it
    if (sea.offsetWidth && !near) taken.push([552 * k, 1252 * k, 552 * k + sea.offsetWidth, 1252 * k + sea.offsetHeight]);
    const box = view.getBoundingClientRect(), walls = kept ? [[1215, 668, 1280, 770], [1000, 765, 1280, 800]] : [...view.querySelectorAll('.corner, .tools, .notice:not([hidden])')].map(n => n.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - box.left - cam.x - 4, r.top - box.top - cam.y - 4, r.right - box.left - cam.x + 4, r.bottom - box.top - cam.y + 4]);
    const icons = pins.filter(p => p.rank <= most || p.id === current).map(p => [p.x * k - 12, p.y * k - 12, p.x * k + 12, p.y * k + 12, p]);
    for (const p of [...pins].sort((a, b) => (b.id === current) - (a.id === current))) {
      const X = p.x * k, Y = p.y * k, on = p.id === current, c = p.node.classList;
      c.toggle('on', on);
      const icon = [X - 12, Y - 12, X + 12, Y + 12];
      const behind = b => walls.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
      if (!on && (p.rank > most || hits(icon) || behind(icon))) { c.add('off'); continue; }
      c.remove('off');
      const at = { r: [X + 15, Y - p.h / 2, X + 18 + p.w, Y + p.h / 2], l: [X - 18 - p.w, Y - p.h / 2, X - 15, Y + p.h / 2], b: [X - p.w / 2 - 2, Y + 13, X + p.w / 2 + 2, Y + 16 + p.h] };
      const clear = b => b[0] > 2 && b[2] < W * k - 2 && !hits(b) && !icons.some(i => i[4] !== p && b[0] < i[2] && b[2] > i[0] && b[1] < i[3] && b[3] > i[1]);
      const seen = b => b[0] > x0 && b[2] < x1 && b[1] > y0 && b[3] < y1 && !behind(b), order = [p.side, 'r', 'l', 'b'];
      const here = X + cam.x > -6 && X + cam.x < freeW() + 6 && Y + cam.y > -6 && Y + cam.y < freeH() + 6;             // no names for places outside the window
      const side = here && (order.find(s => clear(at[s]) && seen(at[s])) || order.find(s => clear(at[s])));      // whole words in the window if that can be done
      c.remove('r', 'l', 'b'); c.add(side || p.side); c.toggle('bare', !side);
      taken.push(icon); if (side) taken.push(at[side]);
    }
  }

  /* ---------------------------------------------------------------- unfold, fold */
  const unfoldBtn = $('unfold'); let unfoldedFor = false;
  const others = () => [...document.querySelectorAll('.band, .bar, .foot, main > :not(#map)')];
  function measureView() { const r = view.getBoundingClientRect(); vw = r.width; vh = r.height; }
  function sizeInsets() { const on = panel.classList.contains('shown'); insetR = on && desk.matches ? panel.offsetWidth : 0; insetB = on && !desk.matches ? panel.offsetHeight : 0; view.style.setProperty('--inset', insetR + 'px'); }
  function label() { unfoldBtn.textContent = isOpen() ? (desk.matches ? 'Fold the map' : 'Done') : (desk.matches ? 'Unfold the map' : 'Explore map'); unfoldBtn.setAttribute('aria-pressed', isOpen()); }
  function setOpen(on, auto) {
    if (on === isOpen()) return;
    stop(); const cx = (freeW() / 2 - cam.x) / cam.k, cy = (freeH() / 2 - cam.y) / cam.k;
    map.classList.toggle('open', on); document.documentElement.classList.toggle('locked', on);
    for (const o of others()) o.inert = on;
    unfoldedFor = on && !!auto; measureView(); sizeInsets(); label();
    if (on && !auto) cam.k = Math.max(cam.k, vh / H, vw / W);       // an unfolded sheet fills the window to begin with
    cam.x = freeW() / 2 - cx * cam.k; cam.y = freeH() / 2 - cy * cam.k; hold(cam); laid = 0; settle();
  }
  unfoldBtn.onclick = () => { if (isOpen() && !desk.matches) closePlace(true); setOpen(!isOpen()); view.focus({ preventScroll: true }); };

  /* the folded sheet as it is first seen: the whole width on a desk, and the summit always in the window */
  function front() {
    const k = desk.matches ? kMin() : Math.max(vh / H, .44);
    return hold({ k, x: vw / 2 - (desk.matches ? W / 2 : 1070) * k, y: desk.matches ? Math.max(vh - H * k, 34 - 309.5 * k) : vh / 2 - 760 * k });
  }
  function home() { if (isOpen()) return fly(W / 2, H / 2, kMin()); const c = front(); return fly((vw / 2 - c.x) / c.k, (vh / 2 - c.y) / c.k, c.k); }

  /* ---------------------------------------------------------------- places */
  let current = null, opener = null;
  const seen = new Set();
  function openPlace(id) {
    const art = $(id);
    if (!panel.classList.contains('shown')) opener = document.activeElement;
    for (const a of panel.querySelectorAll('.place.on')) a.classList.remove('on');
    if (closed.on && id !== 'q-search-junction' && id !== 'off-trail') closed.show(false);
    art.classList.add('on'); panel.classList.add('shown'); panel.scrollTop = 0; current = id;
    const r = view.getBoundingClientRect(), shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (!isOpen() && (!desk.matches || shown < r.height * .55)) setOpen(true, true);
    else if (!isOpen() && (r.top < 40 || r.bottom > innerHeight + 40)) scrollTo({ top: scrollY + r.top - 46, behavior: calm.matches ? 'auto' : 'smooth' });
    measureView(); sizeInsets();
    for (const f of art.querySelectorAll('.profile:empty')) profile(f);
    const t = trailOf(id), p = pins.find(q => q.id === id); hot.setAttribute('d', t && id !== 'long-way-loop' ? t.d : 'M0 0');
    if (id === 'long-way-loop') fly(W / 2, H / 2, Math.min(freeW() / W, freeH() / H) * 1.02);
    else if (id === 'surface-code-flats') fly(2008, 632, Math.min(freeW() / 138, freeH() / 150));
    else if (id === 'q-search-junction') fly(1235, 745, clamp(freeW() / 640, .7, 1.7));
    else if (t && p) {
      const xs = t.pts.map(q => q[0]).concat(p.x), ys = t.pts.map(q => q[1]).concat(p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      fly((x0 + x1) / 2, (y0 + y1) / 2, clamp(Math.min(freeW() / (x1 - x0 + 150), freeH() / (y1 - y0 + 120)), .7, 2.1));
    } else if (p) fly(p.x, p.y, Math.max(1.35, Math.min(cam.k, 2)));
    declutter();
    seen.add(id); document.dispatchEvent(new CustomEvent('place', { detail: { id, seen } }));
    art.querySelector('h3').focus({ preventScroll: true });
  }
  function closePlace(keepMap) {
    if (!panel.classList.contains('shown')) return;
    panel.classList.remove('shown'); current = null; hot.setAttribute('d', 'M0 0'); dot(null); insetR = insetB = 0; sizeInsets(); follow(false);
    document.dispatchEvent(new CustomEvent('place', { detail: { id: null, seen } }));
    try { if (location.hash) history.replaceState(null, '', '#'); } catch (err) { /* a framed page may not be allowed to */ }
    if (unfoldedFor && !keepMap) setOpen(false);
    hold(cam); declutter(); settle();
    const at = document.activeElement; if (at !== document.body && !panel.contains(at) && !view.contains(at)) return;      // focus is elsewhere on the page: leave it there
    const back = !isOpen() && opener && opener.isConnected && opener !== document.body && opener.getClientRects().length && getComputedStyle(opener).visibility !== 'hidden' ? opener : view;
    back.focus({ preventScroll: true });
  }
  $('close').onclick = () => closePlace();
  function route() {
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (err) { id = '-'; }
    if (!id) { closePlace(); return; }
    const target = $(id);
    if (!target) openPlace('off-trail');
    else if (target.classList.contains('place')) openPlace(id);
    else { closePlace(true); setOpen(false); if (target.closest('main, body')) target.scrollIntoView(); }
  }
  addEventListener('hashchange', route); addEventListener('popstate', route);
  /* links to places open the panel without moving the page; links to sections are ordinary links */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.hash.slice(1), t = id && $(id);
    if (t && t.classList.contains('place')) { e.preventDefault(); try { history.pushState(null, '', '#' + id); } catch (err) { /* framed */ } openPlace(id); }
    else if (t && (isOpen() || a.hash === location.hash)) { e.preventDefault(); closePlace(true); setOpen(false); t.scrollIntoView(); }
  });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (panel.classList.contains('shown')) closePlace(); else if (isOpen()) { setOpen(false); view.focus({ preventScroll: true }); } });
  labels.addEventListener('focusin', e => {
    const p = pins.find(q => q.node === e.target); if (!p || !p.node.matches(':focus-visible')) return;
    const x = p.x * cam.k + cam.x, y = p.y * cam.k + cam.y; view.scrollTop = view.scrollLeft = 0;
    if (x < 60 || x > freeW() - 60 || y < 60 || y > freeH() - 60) fly(p.x, p.y, cam.k);
  });

  /* a marker that profiles and toys can put on the map */
  let marker = null;
  function dot(x, y) {
    if (x === null) { if (marker) marker.remove(); marker = null; return; }
    if (!marker) { marker = document.createElement('div'); marker.className = 'dot'; labels.appendChild(marker); }
    marker.style.left = x / W * 100 + '%'; marker.style.top = y / H * 100 + '%';
  }

  /* ---------------------------------------------------------------- elevation profiles, from the ground under the trail */
  let clip = 0;
  function profile(fig) {
    const t = D.trails[fig.dataset.trail], loop = fig.dataset.trail === 'long-way-loop', w = Math.max(280, fig.clientWidth || 340), h = 118, top = 20, base = 96;
    const lo = Math.min(t.lo, ...t.prof), hi = Math.max(t.hi, lo + 40), n = t.prof.length, X = i => i / (n - 1) * w, Y = m => base - 6 - (m - lo) / (hi - lo) * (base - top - 6);
    const ridge = t.prof.map((m, i) => `${X(i).toFixed(1)} ${Y(m).toFixed(1)}`).join('L'), id = 'cut' + (++clip);
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img', 'aria-label': `Elevation profile, from ${num(t.lo)} to ${num(t.hi)} metres` }, fig);
    el('path', { d: `M0 ${base}L${ridge}L${w} ${base}Z` }, el('clipPath', { id }, el('defs', {}, svg)));
    const g = el('g', { 'clip-path': `url(#${id})` }, svg), band = (a, b, c) => { const y0 = clamp(Y(b), 0, base), y1 = clamp(Y(a), 0, base); if (y1 > y0) el('rect', { x: 0, y: y0, width: w, height: y1 - y0, class: c }, g); };
    band(-500, 620, 'low'); band(620, 1950, 'ground'); band(1950, 9000, 'snow');
    el('path', { d: 'M' + ridge, class: 'skyline' }, svg); el('path', { d: `M0 ${base}H${w}`, class: 'axis' }, svg);
    const peak = t.prof.indexOf(Math.max(...t.prof)), say = (x, y, s, a) => { el('text', { x, y, 'text-anchor': a }, svg).textContent = s; };
    say(clamp(X(peak), 26, w - 26), Y(t.prof[peak]) - 6, num(t.hi) + ' m', 'middle');
    say(0, h - 6, loop ? 'Amsterdam' : '0', 'start'); say(w, h - 6, loop ? 'Banff' : t.km + ' km', 'end');
    const cap = document.createElement('figcaption'); fig.appendChild(cap);
    const rest = loop ? 'The ground as drawn. The real road was longer.' : t.up > 40 ? `Climbs ${num(t.up)} m. Run along the line to see where you are.` : 'Flat.';
    cap.textContent = rest;
    const pin = el('path', { d: 'M0 0', stroke: '#111', 'stroke-width': 1.5 }, svg);
    const at = e => {
      const r = svg.getBoundingClientRect(), f = clamp((e.clientX - r.left) / r.width, 0, 1), i = Math.round(f * (n - 1));
      pin.setAttribute('d', `M${X(i)} ${Y(t.prof[i])}V${base}`); dot(...t.pts[i]);
      cap.textContent = loop ? `About mile ${num(f * 6200)}, ${num(t.prof[i])} m on this map.` : `${(f * t.km).toFixed(1)} km along, ${num(t.prof[i])} m up.`;
    };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
    svg.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; pin.setAttribute('d', 'M0 0'); dot(null); cap.textContent = rest; });      // a finger leaves its mark behind
  }

  /* ---------------------------------------------------------------- 966 closed trails */
  const closed = (() => {
    const cv = $('dead'), ctx = cv.getContext('2d'), notice = $('notice'), text = $('notice-text');
    let list = null, front = 0, far = 0, run = 0, tip = null, tagEl = null;
    function unpack() {
      let i = 0; const s = D.closed;
      const next = () => { let v = 0, m = 1; for (;;) { const c = code[s[i++]]; if (c >= 44) { v += (c - 44) * m; m *= 44; } else { v += c * m; break; } } return v & 1 ? -(v + 1) / 2 : v / 2; };
      list = [];
      while (i < s.length) {
        const d0 = next(), len = next(), n = next(); let x = next(), y = next(); const p = [x / 2, y / 2];
        for (let j = 1; j < n; j++) { x += next(); y += next(); p.push(x / 2, y / 2); }
        const at = [0]; for (let j = 2; j < p.length; j += 2) at.push(at[at.length - 1] + Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]));
        list.push({ d0, len, p, at, total: at[at.length - 1] || 1 }); far = Math.max(far, d0 + len);
      }
      list.forEach((b, j) => { b.no = j + 1; });
    }
    function draw() {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(vw * dpr), h = Math.round(vh * dpr);
      if (kept || cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; }
      const { k, x, y } = cam, z = clamp(.6 + .5 * k, .75, 1.7); ctx.setTransform(1, 0, 0, 1, 0, 0); if (!kept) ctx.clearRect(0, 0, w, h); ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y);
      const a = -x / k - 40, b = -y / k - 40, c = a + vw / k + 80, d = b + vh / k + 80, ends = [];
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); let n = 0;
      for (const t of list) {
        const f = (front - t.d0) / t.len; if (f <= 0) continue;
        const p = t.p; if (f >= 1) { n++; ends.push(p[p.length - 2], p[p.length - 1]); }
        ctx.moveTo(p[0], p[1]);
        if (f >= 1) for (let j = 2; j < p.length; j += 2) ctx.lineTo(p[j], p[j + 1]);
        else { const s = f * t.total; for (let j = 1; j < t.at.length; j++) { if (t.at[j] < s) ctx.lineTo(p[2 * j], p[2 * j + 1]); else { const u = (s - t.at[j - 1]) / (t.at[j] - t.at[j - 1] || 1); ctx.lineTo(p[2 * j - 2] + (p[2 * j] - p[2 * j - 2]) * u, p[2 * j - 1] + (p[2 * j + 1] - p[2 * j - 1]) * u); break; } } }
      }
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.6 * z / k; ctx.stroke();
      ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 1.05 * z / k; ctx.stroke();
      const q = 2.7 * z / k; ctx.beginPath(); ctx.lineCap = 'butt';
      for (let j = 0; j < ends.length; j += 2) { const X = ends[j], Y = ends[j + 1]; if (X < a || X > c || Y < b || Y > d) continue; ctx.moveTo(X - q, Y - q); ctx.lineTo(X + q, Y + q); ctx.moveTo(X + q, Y - q); ctx.lineTo(X - q, Y + q); }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4 * z / k; ctx.stroke(); ctx.strokeStyle = '#8f1510'; ctx.lineWidth = 1.7 * z / k; ctx.stroke();
      if (tip) { ctx.beginPath(); for (const line of tip.lines) line.forEach((v, j) => j % 2 || (j ? ctx.lineTo(v, line[j + 1]) : ctx.moveTo(v, line[j + 1]))); ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = 5 * z / k; ctx.stroke(); ctx.strokeStyle = '#ffd83d'; ctx.lineWidth = 2.6 * z / k; ctx.stroke(); }
      return n;
    }
    /* point at the end of a trail and it lights up all the way back to the signpost */
    function hover(p) {
      let best = null, bd = 12 / cam.k; for (const t of list) { const n = t.p.length, d = Math.hypot(t.p[n - 2] - p.x, t.p[n - 1] - p.y); if (d < bd) { bd = d; best = t; } }
      if ((best && tip && tip.t === best) || (!best && !tip)) return;
      if (tagEl) { tagEl.remove(); tagEl = null; } tip = null;
      if (best) {
        const lines = [best.p]; let sx = best.p[0], sy = best.p[1], from = best;
        for (let guard = 0; guard < 80 && from.d0 > 1; guard++) {
          let hit = null, hd = 3;
          for (const t of list) { if (t === from || t.d0 >= from.d0) continue; const q = t.p; for (let j = 2; j < q.length; j += 2) { const ax = q[j - 2], ay = q[j - 1], ex = q[j] - ax, ey = q[j + 1] - ay, u = clamp(((sx - ax) * ex + (sy - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1), d = Math.hypot(ax + ex * u - sx, ay + ey * u - sy); if (d < hd) { hd = d; hit = { t, j }; } } }
          if (!hit) break; lines.push(hit.t.p.slice(0, hit.j).concat(sx, sy)); from = hit.t; sx = from.p[0]; sy = from.p[1];
        }
        tip = { t: best, lines }; tagEl = document.createElement('div'); tagEl.className = 'tag'; tagEl.textContent = `Closed trail ${best.no} of 966`;
        const n = best.p.length; tagEl.style.cssText = `left:${best.p[n - 2] / W * 100}%;top:${best.p[n - 1] / H * 100}%;transform:translate(10px,10px)`; labels.appendChild(tagEl);
      }
      draw();
    }
    const say = n => { text.textContent = n < 966 ? `${n} trails closed` : 'All 966 trails, closed'; };
    function show(on) {
      cancelAnimationFrame(run); self.on = on; notice.hidden = !on; cv.style.visibility = on ? 'visible' : 'hidden'; tip = null; if (tagEl) { tagEl.remove(); tagEl = null; }
      for (const b of document.querySelectorAll('[data-closed]')) { b.setAttribute('aria-pressed', on); b.textContent = on ? 'Hide the closed trails' : 'Show all 966 closed trails'; }
      declutter();
      if (!on) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); return; }
      if (!list) unpack();
      if (!desk.matches) closePlace(true);
      const wide = desk.matches ? [W / 2, H / 2, Math.min(freeW() / W, freeH() / H)] : [1240, H / 2, vh / H];      // a phone shows the thick of it, edge to edge
      if (calm.matches) { front = far + 1; draw(); say(966); fly(...wide); return; }
      front = 0; const t0 = performance.now(), T = 9000; let shown = -1; text.setAttribute('aria-live', 'off');
      fly(...wide, desk.matches ? 4200 : 6000);
      const grow = now => {
        const t = clamp((now - t0) / T, 0, 1); front = (far + 2) * (.18 * t + .82 * Math.pow(t, 1.7)); const n = draw(); if (n !== shown) { shown = n; say(n); }
        if (t < 1) run = requestAnimationFrame(grow); else { text.setAttribute('aria-live', 'polite'); say(966); }
      };
      run = requestAnimationFrame(grow);
    }
    const self = { on: false, draw, hover, show };
    document.addEventListener('click', e => { if (e.target.closest('[data-closed]')) show(!self.on); if (e.target.closest('[data-closed-off]')) show(false); });
    return self;
  })();

  /* ---------------------------------------------------------------- the cyclist, who is always on the loop somewhere */
  const LEGS = [['Amsterdam to Barcelona', 1500], ['Savannah to Los Angeles', 3200], ['Montana Rockies', 1000], ['Jasper to Banff', 500]];
  const rider = document.createElement('div'); rider.className = 'rider'; rider.innerHTML = '<svg aria-hidden="true"><use href="#i-bike"/></svg>'; labels.appendChild(rider);
  const roadLength = road.getTotalLength(); let mile = 60, riding = false, lastRide = 0, onScreen = true;
  const rideBtn = document.querySelector('[data-ride]');
  let seat = { x: 0, y: 0 };
  function sit() { rider.style.transform = `translate(${(seat.x * cam.k).toFixed(1)}px, ${(seat.y * cam.k).toFixed(1)}px)`; }
  function place(m) { seat = road.getPointAtLength(m / 6200 * roadLength); sit(); return seat; }
  function follow(on) { if (riding === on) return; riding = on; rideBtn.setAttribute('aria-pressed', on); if (!on) rideBtn.textContent = 'Follow the cyclist'; }
  rideBtn.onclick = () => {
    follow(!riding); if (!riding) return;
    const p = place(mile);
    if (calm.matches) { mile = (mile + 620) % 6200; const q = place(mile); fly(q.x, q.y, 1.3); caption(); riding = false; return; }
    const wait = fly(p.x, p.y, 1.3); wait.then(() => { lastRide = 0; });
  };
  function caption() { let m = mile, i = 0; while (m > LEGS[i][1]) m -= LEGS[i++][1]; rideBtn.textContent = `Mile ${num(mile)}: ${LEGS[i][0]}`; }
  place(mile);
  function ride(now) {
    requestAnimationFrame(ride);
    if (kept || (!riding && now - lastRide < 48)) return;                      // twenty steps a second is plenty at this speed
    const dt = lastRide ? Math.min(90, now - lastRide) : 0; lastRide = now;
    if (dt && !document.hidden && onScreen) {
      mile = (mile + dt * (riding ? .034 : .011)) % 6200; const p = place(mile);
      if (riding && !flight) { cam.x += (freeW() / 2 - p.x * cam.k - cam.x) * .08; cam.y += (freeH() / 2 - p.y * cam.k - cam.y) * .08; hold(cam); apply(); if (now % 400 < dt) { caption(); tiles(); } }
    }
  }
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(view);
  if (!calm.matches) requestAnimationFrame(ride);

  /* ---------------------------------------------------------------- start */
  function resize(first) {
    document.documentElement.style.setProperty('--head', (document.querySelector('.band').offsetHeight + document.querySelector('.bar').offsetHeight) + 'px');
    const cx = (freeW() / 2 - cam.x) / cam.k, cy = (freeH() / 2 - cam.y) / cam.k, ow = vw; measureView(); sizeInsets(); label();
    if (first) return;
    if (vw !== ow) measure();
    cam.x = freeW() / 2 - cx * cam.k; cam.y = freeH() / 2 - cy * cam.k; hold(cam); laid = 0; settle();
  }
  resize(true); measure();
  Object.assign(cam, front());
  settle();
  /* on paper the whole sheet is laid flat, 1280 wide, and goes back to where it was afterwards */
  addEventListener('beforeprint', () => { if (kept) return; stop(); kept = { ...cam }; place(4400); map.classList.add('paper'); measure(); insetR = insetB = 0; view.style.setProperty('--inset', '0px'); vw = 1280; vh = 800; Object.assign(cam, { k: vw / W, x: 0, y: 0 }); laid = 0; settle(); for (const im of document.images) im.loading = 'eager'; });
  addEventListener('afterprint', () => { if (!kept) return; const { k, x, y } = kept; kept = null; map.classList.remove('paper'); measure(); measureView(); sizeInsets(); Object.assign(cam, { k, x, y }); hold(cam); laid = 0; settle(); place(mile); });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => kept || resize(), 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); declutter(); });

  window.Park = { el, lines, labels, fly, dot, cam, calm, desk, view, height };
  if (location.hash.length > 1) route();
})();
