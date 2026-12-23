/* main.js: scrolling, the camera, the thermometer and the parts. The words live in index.html. */
import { LEVELS, kelvin, say, air, deep } from './scale.js';
import { Flat } from './flat.js';
import { World } from './world.js';
import { PLATES } from './fridge.js';
import './rack.js';

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const root = document.documentElement, main = $('main'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smoother = t => (t = clamp(t), t * t * t * (t * (t * 6 - 15) + 10)), wideQuery = matchMedia('(min-width: 1000px) and (min-aspect-ratio: 11/10)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/* ---------- extra furniture that only makes sense with a script ---------- */
document.body.prepend(el('div', { id: 'air' }));
const grip = el('div', { id: 'grip' }), flight = el('div', { id: 'flight', className: 'num' }), tell = el('p', { id: 'tell' }), dots = el('div', { id: 'dots' });
flight.ariaHidden = 'true'; tell.setAttribute('role', 'status'); $('#stage').after(grip, flight, tell); $('#toy .panel').before(dots); root.classList.add('live', 'flat'); const flat = new Flat($('#stage'));
const airEl = $('#air'), ladder = $('#ladder'), bead = $('.bead', ladder), now = $('.now', ladder), rungs = $$('#ladder li a');

const falls = $$('.fall').map(f => {
  const h = $('.num', f), label = h.textContent, live = el('span', { textContent: label }); live.ariaHidden = 'true';
  h.replaceChildren(el('span', { className: 'sr', textContent: label }), live); const passing = el('p', { className: 'passing' }); passing.ariaHidden = 'true'; $('.readout', f).append(passing);
  return { el: f, section: f.parentElement, readout: $('.readout', f), live, label, passing };
});
/* Things you fall past, each with the stretch of temperatures where it's true (nitrogen freezes solid at 63 K, hydrogen at 14 K). */
const uAt = K => Math.log(300 / K) / Math.log(3e4);
const PASSING = [[273, 200, 'Water is ice by now.'], [90, 78.5, 'It’s raining oxygen.'], [77.3, 64.5, 'Now it’s raining nitrogen.'], [63, 54, 'The air has started to snow.'], [20.2, 14.1, 'Hydrogen is liquid by now.'], [2.7, 2.22, 'You are now colder than outer space.'], [2.16, 1.5, 'And the bubbles have stopped.'], [1e-3, 2e-5, 'Even the helium has nothing left to do.']].map(([hot, cold, text]) => ({ from: uAt(hot), to: uAt(cold), text }));

/* ---------- layout: where the camera should be for every scroll position ---------- */
let W = 0, H = 0, wide = false, keys = [], stops = {}, zone = {}, col = {}, liquid = 0, liftAt = 1e9;
const far = $$('#far figure').map(e => ({ e, svg: $('svg', e), note: $('figcaption', e), K: +e.dataset.k, at: e.dataset.at, x: e.dataset.x, w: +e.dataset.w, s: 0 }));
function measure() {
  W = root.clientWidth; wide = wideQuery.matches; const probe = el('div', { style: 'position:fixed;top:0;height:calc(100*var(--vh));visibility:hidden' }); document.body.append(probe); H = wide ? innerHeight : probe.offsetHeight; probe.remove();
  const y = scrollY, top = n => n.getBoundingClientRect().top + y, bottom = n => n.getBoundingClientRect().bottom + y;
  root.classList.toggle('labels', wide && W >= 1240); root.classList.toggle('wide', wide);
  col = $('.column:not(.first)').getBoundingClientRect(); const edge = +getComputedStyle(root).getPropertyValue('--edge') || .52;
  if (wide) { const side = W >= 1240 ? clamp(W * .155, 196, 250) : 24, left = col.right + 34, half = (W - side - left) / 2; zone = { fx: (left + half) / W, half, px: left + half, right: W - side + 12, ch: H }; }
  else zone = { fx: .5, half: W / 2 - 4, px: W / 2, right: W, ch: Math.ceil(H * .64) };
  const S = (r, k = 1) => Math.min(zone.half / (r * 1.02) * k, zone.ch * .24), ch = zone.ch, fh = f => wide ? f : f * H / ch;     // fh: a fraction of the screen, as a fraction of the canvas
  const pose = (at, fy, eye, scale, yaw = 0, dist = 16, more) => ({ at, fy: wide ? fy : fh(fy), eye, scale, yaw, dist, fx: zone.fx, edge: 1, soft: .16, shell: 0, star: 0, ...more });
  keys = []; stops = {};
  const key = (s, u, p, name) => { keys.push({ s, u, ...p }); if (name) stops[name] = s; };
  const U = LEVELS.map(l => l.u), stick = wide ? .30 : edge, E = wide ? 1 : edge + .01, R = wide ? 1 : .32;       // E, R: stage height when arriving and when reading, on phones
  const arrive = i => { const f = falls[i - 1], b = f.el.getBoundingClientRect(); return b.bottom + y - stick * H - f.readout.offsetHeight - 4; };
  const leave = i => top(falls[i].el) - H * (wide ? .62 : .84);

  const THIRD = Math.PI * 2 / 3;                            // the rims are engraved three times, so a third of a turn still reads
  const whole = wide ? pose(-7.35, .5, -6.2, Math.min(H / 16.4, zone.half / 3.6), 0, 21, { fx: zone.fx + clamp((zone.half - 3.6 * H / 16.4) / W * .55, 0, .06) }) : null;
  /* 300 K */
  const near = top($('[data-stop=near]'));
  if (wide) {
    key(0, 0, whole, 'hello'); key(H * .12, 0, keys[0]);
    key(near - H * .25, 0, pose(-1.05, .46, -1.5, S(3.35), -.32, 17)); key(leave(0), 0, pose(-1.55, .5, -1.9, S(3.35), .3, 17));
    key(arrive(1), U[1], pose(-2.35, .55, -1.55, S(2.95), 0, 16), 'jobs'); key(leave(1), U[1], pose(-3.55, .5, -3.3, S(2.95), -.42, 16));
    key(arrive(2), U[2], pose(-4.85, .56, -4.05, S(2.74), .1, 16), 'columbia'); key(leave(2), U[2], pose(-6.05, .5, -5.8, S(2.7), .5, 16));
    key(arrive(3), U[3], pose(-7.15, .55, -6.45, S(2.4), THIRD, 16), 'thesis'); key(leave(3), U[3], pose(-8.0, .5, -7.8, S(2.36), THIRD - .4, 16));
    key(arrive(4), U[4], pose(-8.9, .5, -8.35, S(2.12), .08, 16), 'algorithms'); key(leave(4), U[4], pose(-9.85, .5, -9.7, S(2.08), .5, 16));
    key(arrive(5), U[5], pose(-12.0, .47, -11.2, S(1.86), 0, 15), 'qubits');
  } else {
    const s = r => S(r, 1.04);
    key(0, 0, pose(0, 100 / H, -2.2, Math.min(H * .063, zone.half / 3.35), 0, 19, { edge: .55 }), 'hello'); key(H * .1, 0, keys[0]);
    key(near - H * .5, 0, pose(-1.1, .24, -1.5, s(3.35), -.3, 17, { edge: R })); key(leave(0), 0, pose(-1.5, .24, -1.9, s(3.35), .3, 17, { edge: R }));
    const level = (i, name, a, d, yaw, r) => { const t = arrive(i); key(t, U[i], pose(a, .33, a + .85, s(r), yaw, 16, { edge: E }), name); key(t + H * .34, U[i], pose(a - .2, .2, a + .5, s(r), yaw + .06, 16, { edge: R })); key(leave(i), U[i], pose(a - d, .19, a - d + .2, s(r), yaw + .55, 16, { edge: R })); };
    level(1, 'jobs', -2.35, 1.2, -.25, 2.95); level(2, 'columbia', -4.85, 1.2, .1, 2.55); level(3, 'thesis', -7.15, .95, THIRD, 2.22); level(4, 'algorithms', -8.9, .95, .1, 2.0);
    key(arrive(5), U[5], pose(-11.85, .25, -11.1, s(1.86), 0, 15, { edge: E }), 'qubits');
  }
  /* 10 mK: the can slides off and the chip comes up */
  const toy = $('#toy'), chipOut = $('[data-stop=chip-end]'), tt = top(toy) + parseFloat(getComputedStyle(toy).paddingTop);
  const mid = (col.right + 26 + W - 20) / 2, room = W - 46 - col.right, tight = Math.min(room / 1.74, H * .84 / 1.34), big = wide ? (H / 2 / tight > 1.36 ? Math.min(tight, room / 2.12) : tight) : Math.min(W / .93, (H * .57 - 82) / .86), cy = wide ? .5 : (H * .57 + 26) / 2 / H, close = (more, k = 1) => pose(-13.5, cy, -13.32, big * k, 0, 12, { fx: wide ? mid / W : .5, edge: wide ? 1 : .545, soft: .07, shell: 1, ...more });
  const small = wide ? .62 : (H * .36 - 62) / 1.5 / big, after = (w, t) => close({ yaw: wide ? w : t, edge: wide ? 1 : .36, fy: wide ? .5 : fh((H * .36 + 46) / 2 / H), soft: .1 }, small);
  const chipIn = tt - H * (wide ? .42 : .66); key(chipIn - H * (wide ? .45 : .5), U[5], pose(-12.9, wide ? .5 : .27, -12.4, S(1.86, 1.15), .12, 14, { edge: E, shell: .02 }));
  key(chipIn, U[5], close(), 'chip'); const ce = top(chipOut); key(ce - H * (wide ? .5 : .75), U[5], close()); key(ce - H * (wide ? .1 : .3), U[5], after(.42, .34));
  key(leave(5), U[5], after(.62, .52));
  /* past the bottom */
  const radius = wide ? Math.min(zone.half, H * .40) : Math.min(W * .43, (H * .56 - 92) / 2), floor = H * .36 - .05 * zone.ch - 5;                             /* on a phone the small star fits whole between the header and the fade */
  const star = (more, r = radius) => pose(-24, wide ? .5 : (H * .56 + 34) / 2 / H, -24, r / 2.4, 0, 14, { star: 1, edge: wide ? 1 : .56, soft: .05, ...more });
  key(arrive(6), U[6], star(), 'paper'); const ps = arrive(6); const read = star({ edge: .36, fy: fh((61 + floor) / 2 / H) }, Math.min(radius * .66, (floor - 61) / 2)); if (!wide) key(ps + H * .3, U[6], read); key(leave(6), U[6], wide ? star() : read);
  /* and the lift back up */
  const l0 = leave(6), l1 = arrive(7), home = wide ? whole : pose(0, 84 / H, -6.2, (H * .555 - 100) / 15.1, 0, 21, { edge: .56, soft: .05 });
  key(mix(l0, l1, .30), .86, pose(-11.6, wide ? .5 : .27, -11, S(2.2), -.35, 16, { edge: E })); key(mix(l0, l1, .66), .22, pose(-3.6, wide ? .5 : .27, -3.4, S(2.95), .3, 16, { edge: E })); key(l1, 0, home, 'contact'); if (wide) key(1e7, 0, home); else { const end = root.scrollHeight - H; key(mix(l1, end, .45), 0, home); key(end, 0, keys[0]); key(1e7, 0, keys[0]); }
  for (let i = 1; i < keys.length; i++) keys[i].s = Math.max(keys[i].s, keys[i - 1].s + 1);
  for (const f of falls) f.arrive = stops[f.section.id];
  liquid = top($('#columbia .column')) - 14; liftAt = l0; placeFar();
  placeRungs();
}
/* Things you pass on the way: each one crosses the screen where the thermometer reads its temperature. */
function placeFar() {
  for (const o of far) {
    if (o.at) o.s = stops[o.at]; else { const u = uAt(o.K); let a = 0, b = stops.paper; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (poseAt(m).u < u) a = m; else b = m; } o.s = b + (!wide && o.K === 7.2 ? 110 : 0); }
    const k = wide ? clamp(W / 1440, .8, 1.25) : .62, w = o.w * k; o.k = k; o.h = o.svg ? w * o.svg.viewBox.baseVal.height / o.svg.viewBox.baseVal.width : 0; o.e.style.width = Math.max(w, wide ? 150 : 118) + 'px'; if (o.svg) o.svg.style.width = w + 'px';
    o.X = o.x === 'behind' ? (wide ? zone.px - w * (o.at === 'jobs' ? .84 : .5) : W - w * .74) : o.x === 'r' ? (wide ? W - w - 34 * k : W - w - 18) : (wide ? col.right - w * .9 : W - Math.max(w, 118) - 18); o.nx = wide ? o.X : W - 150; o.ny = o.h + 10; o.wideOnly = o.K === 184 || o.K < 1e-9; o.note.hidden = !wide && !!o.at; if (o.at === 'jobs') { o.nx = o.X + w * .1; o.ny = o.h * .93; } if (o.at === 'thesis') { o.nx = W - 200; o.ny = o.h * .02; } o.nw = o.note.offsetWidth; o.nh = o.note.offsetHeight; o.nx = Math.min(o.nx, W - o.nw - 24); o.f = o.x === 'behind' ? .5 : wide ? .8 : .66;
  }
}
const notes = el('div', { id: 'notes' }); notes.ariaHidden = 'true'; for (const o of far) notes.append(o.note);
/* a note fades out before it would touch the big number, the line under it or the next floor's text */
const inTheWay = [...$$('.readout > *'), ...$$('.column')];
function room(o, y) {
  const t = y + o.ny, b = t + o.nh; let a = 1;
  for (const e of inTheWay) { if (e.className === 'passing' || (e.className === 'feel' && !e.closest('.fall.here'))) continue; const q = e.getBoundingClientRect(); if (q.height && q.top < H && q.bottom > 0 && q.left < o.nx + o.nw + 6 && q.right > o.nx - 6) a = Math.min(a, Math.max(t - q.bottom, wide || e.className === 'column' ? q.top - b : -1) / 24); }
  return clamp(a);
}
function moveFar() { for (const o of far) { const y = (o.at ? (o.x === 'r' ? .15 : .5) : wide ? .66 : .84) * H - (s - o.s) * o.f - o.h / 2, on = y > -o.h - 200 && y < H + 60 && s < liftAt + H && (wide || !o.wideOnly); if (on !== o.on) { o.on = on; o.e.style.visibility = o.note.style.visibility = on ? 'visible' : 'hidden'; } if (on) { o.e.style.transform = `translate(${o.X.toFixed(1)}px, ${y.toFixed(1)}px)`; o.note.style.transform = `translate(${o.nx.toFixed(1)}px, ${(y + o.ny).toFixed(1)}px)`; o.note.style.opacity = o.nh ? room(o, y).toFixed(2) : 0; } } }
/* Everything the camera needs at scroll position s. ease = false gives an even speed for long flights. */
const BLEND = ['at', 'fx', 'fy', 'eye', 'yaw', 'dist', 'edge', 'soft', 'shell', 'star', 'u'];
function poseAt(s, ease = true) {
  let i = 0; while (i < keys.length - 2 && s > keys[i + 1].s) i++;
  const a = keys[i], b = keys[i + 1], raw = clamp((s - a.s) / (b.s - a.s)), t = ease ? smoother(raw) : raw, o = { i, scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), t)) };
  for (const k of BLEND) o[k] = mix(a[k], b[k], t); o.out = clamp((s - stops.contact) / (H * .25) + 1); return o;      /* out: 1 once you're back up at Contact */
}
const between = (p, q, t) => { const o = { ...p, scale: Math.exp(mix(Math.log(p.scale), Math.log(q.scale), t)), out: mix(p.out, q.out, t) }; for (const k of BLEND) o[k] = mix(p[k], q[k], t); return o; };

/* ---------- state ---------- */
let world = null, stage = null, chip = null, star = null, s = scrollY, vs = 0, yaw = 0, vyaw = 0, dragging = false, trip = null, last = 0, running = false, lastTouch = performance.now(), inkDeep = null, dirty = true, hidden = false;
const wake = () => { if (!running && !hidden) { running = true; last = 0; requestAnimationFrame(frame); } };
export const touch = () => { dirty = true; wake(); };

function frame(t) {
  const real = last ? Math.min(.6, (t - last) / 1000) : 1 / 60, dt = Math.min(.1, real); last = t; let busy = false;
  if (trip) {                                              // flying between floors: takes the same time on any machine
    trip.t += real / trip.time; const e = trip.t < .5 ? 4 * trip.t ** 3 : 1 - (2 - 2 * Math.min(1, trip.t)) ** 3 / 2; s = trip.path(e); vs = 0; busy = true;
    if (trip.t >= 1) { const done = trip.done; trip = null; s = scrollY; done(); }
  } else if (calm.matches) { const y = scrollY; let k = 0; const marks = Object.values(stops); marks.forEach((m, i) => { if (y > m - H * .55) k = i; }); s = marks[k]; }
  else {                                                   // follow the scroll like something heavy
    const w = wide ? 8.5 : 13, target = scrollY; for (let h = real; h > 0; h -= .012) { const d = Math.min(h, .012); vs += (w * w * (target - s) - 2 * w * vs) * d; s += vs * d; }
    if (Math.abs(target - s) > .3 || Math.abs(vs) > 2) busy = true; else { s = target; vs = 0; }
  }
  if (!dragging) { yaw += vyaw * dt; vyaw *= Math.exp(-2.6 * dt); if (Math.abs(vs) > 60) yaw *= Math.exp(-2.2 * dt); if (Math.abs(vyaw) > .004) busy = true; else vyaw = 0; } else busy = true;
  let p = poseAt(s, !trip); if (trip) p = between(trip.start, between(p, trip.end, smoother((trip.t - .7) / .3)), smoother(trip.t * 3.2)); if (trip && !wide) p.edge = mix(p.edge, Math.max(p.edge, .57), smoother(Math.min(1, trip.t * 5, (1 - trip.t) * 5)));      /* no words on the way down, so the machine can stay tall */
  show(p); moveFar(); if (world && calm.matches) world.wake(); if (swing(dt, p.u)) busy = true;
  const idle = (t - lastTouch) / 1000, sway = calm.matches || p.u > .9 ? 0 : (1 - p.u) * .05 * Math.sin(t / 2600) * clamp((26 - idle) / 8); if (sway && idle < 26 && stage) busy = true;
  if (!stage) { flat.draw(poseFlat(p), W, H, zone.ch, wide); pin(p, 0); if (chip && chip.step(dt)) busy = true; }
  else {
    const wire = star && star.step(dt, p.star, calm.matches), ticking = chip && chip.step(dt), changed = busy || dirty || wire || (chip && chip.moved);
    if (changed) draw(p, sway, wire || (chip && chip.moved) || (busy && (trip || dragging || Math.abs(vs) > 40 || vyaw)), dt), rest = 0; else if (blurry && (rest += dt) > .25) draw(p, sway, false);
    if (wire || ticking) busy = true;
  }
  dirty = false;
  if (busy && !hidden) requestAnimationFrame(frame); else { running = false; settle(); }
}

/* ---------- picture quality: lower the pixel count while things move if the graphics chip can't keep up, sharpen when still ---------- */
let quality = 1, slow = 0, timer = 0, blurry = false, rest = 0; const best = () => Math.min(2, devicePixelRatio || 1);
function draw(p, sway, moving, dt) {
  if (moving) { slow = mix(slow, dt * 1000, .25); if (slow > 26 && quality > .35) { quality *= .86; slow = 17; } else if (slow < 13 && quality < 1) quality = Math.min(1, quality * 1.03); }
  blurry = moving && quality < 1; const dpr = moving ? Math.max(.45, best() * quality) : best() * (quality < .5 ? .75 : 1); stage.size(W, zone.ch, dpr); const rgb = air(p.u); stage.clearing = wide; stage.air(rgb);
  stage.view({ yaw: p.yaw + yaw + sway, eye: p.eye, at: p.at, fx: p.fx, fy: p.fy, scale: p.scale, dist: p.dist }); stage.edge(wide ? 0 : p.edge * H / zone.ch, wide ? 0 : 54 / zone.ch, p.soft);
  stage.shell.position.y = -5.2 * p.shell; stage.shell.visible = p.shell < .98; if (star) star.group.visible = p.star > .001; stage.render(); pin(p, sway);
}
function settle() { clearTimeout(timer); timer = setTimeout(() => { if (!running && stage && !hidden) draw(poseAt(s), 0, false); }, 60); }

/* ---------- numbers, colours, ladder ---------- */
/* Without WebGL the picture can't zoom as far in, so it keeps a calmer distance. */
const poseFlat = p => p.star > .5 || p.shell > .5 ? p : { ...p, scale: Math.min(p.scale, wide ? 150 : 120) };
const COLOUR = c => `rgb(${c.map(Math.round).join(' ')})`; let lastText = '', lastAir = '', here = -1, tinting = 0, pose = null;
const tint = c => { $('meta[name=theme-color]').content = '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };      // the browser's own bars take the temperature too, once it settles
function show(p) {
  pose = p; const K = kelvin(p.u), text = say(K), a = COLOUR(air(p.u)), d = deep(p.u);
  if (a !== lastAir) { lastAir = a; airEl.style.backgroundColor = a; root.style.setProperty('--air', a); clearTimeout(tinting); tinting = setTimeout(tint, 140, air(p.u)); }
  if (d !== inkDeep) { inkDeep = d; root.style.setProperty('--ink', d ? 'var(--pale)' : 'var(--dark)'); }
  root.classList.toggle('past', s > H * .5 && s < stops.contact + H * 5);
  if (text !== lastText) { lastText = text; now.textContent = text; flight.textContent = text; }
  let k = 0; LEVELS.forEach((l, i) => { if (s >= stops[l.id] - 3) k = i; }); if (s >= stops.contact - 3) k = 7;
  falls.forEach((f, i) => { const at = s >= f.arrive - 3, show = at ? f.label : text; if (f.live.textContent !== show) f.live.textContent = show; f.el.classList.toggle('here', at); f.el.classList.toggle('near', Math.abs(s - f.arrive) < H * 2.5); if (!at && k === i) { let m = null; if (i < 6) for (const q of PASSING) if (p.u > q.from && p.u < q.to) m = q; if (m && f.passing.textContent !== m.text) f.passing.textContent = m.text; f.passing.classList.toggle('on', !!m); } else f.passing.classList.remove('on'); });
  if (k !== here) { here = k; rungs.forEach((r, i) => i === k ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current')); hush(); }
  grip.style.transform = wide ? '' : `scaleY(${(p.edge / .64).toFixed(4)})`;             // the part of the screen you can drag is exactly the part with machine in it
  moveBead(p);
}
let spots = [];
function placeRungs() { const b = ladder.getBoundingClientRect(); spots = rungs.map(r => { const q = r.getBoundingClientRect(); return wide ? q.top + q.height / 2 - b.top : q.left + q.width / 2 - b.left; }); }
function moveBead({ u, out }) {
  let x; { let i = 0; while (i < 5 && u > LEVELS[i + 1].u) i++; x = mix(spots[i], spots[i + 1], clamp((u - LEVELS[i].u) / (LEVELS[i + 1].u - LEVELS[i].u))); }
  x = mix(x, spots[7], smoother(out));
  bead.style.transform = wide ? `translateY(${x}px)` : `translateX(${x}px)`;
}

/* ---------- photos on wires ---------- */
const hung = $$('.hang').map(e => ({ e, a: 0, v: 0, on: false })); let lastY = scrollY;
const seen = new IntersectionObserver(l => l.forEach(x => { hung.find(o => o.e === x.target).on = x.isIntersecting; }), { rootMargin: '10%' }); hung.forEach(h => seen.observe(h.e));
function swing(dt, u) {
  const y = scrollY, push = clamp((y - lastY) / Math.max(dt, .008) / 2600, -1, 1) * (1 - clamp(u * 1.4)); lastY = y; if (calm.matches) return false; let moving = false;
  for (const h of hung) { if (!h.on) continue; h.v += (-26 * h.a - 1.7 * h.v + push * 34 * (h.e.classList.contains('wide') ? .5 : 1)) * dt; h.a += h.v * dt; h.a = clamp(h.a, -5, 5); if (Math.abs(h.a) > .02 || Math.abs(h.v) > .05) { moving = true; h.e.style.setProperty('--swing', h.a.toFixed(3) + 'deg'); } }
  return moving;
}

/* ---------- parts of the machine you can ask about ----------
   Each button moves next to its level's heading in the page, so Tab finds it there. */
const NS = 'http://www.w3.org/2000/svg', leads = document.createElementNS(NS, 'svg'); leads.id = 'leads'; leads.setAttribute('aria-hidden', 'true'); $('#stage').after(leads);
const parts = $$('.part').map(e => { const g = document.createElementNS(NS, 'g'); g.innerHTML = '<line/><circle r="5"/>'; leads.append(g); const b = $('button', e); $('#' + e.dataset.at + ' .fall, #' + e.dataset.at + ' .first').after(e); const o = { e, g, b, id: e.dataset.part, at: e.dataset.at, text: $('p', e) }; b.addEventListener('click', () => open === o ? hush() : ask(o)); return o; });
$('#parts').remove(); let open = null, ANCHOR = {};
/* The pulse tube chirps, and you can hear it if you ask. */
let noise = null; const hear = el('button', { type: 'button', className: 'hear', textContent: 'Hear it' }), quiet = () => { if (noise) noise.stop(); hear.textContent = 'Hear it'; hear.ariaPressed = 'false'; };
hear.ariaPressed = 'false'; hear.addEventListener('click', async e => { e.stopPropagation(); if (hear.ariaPressed === 'true') return quiet(); try { noise ??= new (await import('./chirp.js')).Chirp(); noise.start(); hear.textContent = 'Stop'; hear.ariaPressed = 'true'; } catch { hear.textContent = 'No sound here'; } });
function ask(o) { hush(); open = o; const pinned = root.classList.contains('labels'); o.e.classList.add('open'); if (o.id === 'pulse' && pinned) o.text.append(hear); o.g.classList.add('open'); o.b.setAttribute('aria-expanded', 'true'); if (!root.classList.contains('labels')) { hear.remove(); tell.replaceChildren(el('b', { textContent: o.b.textContent }), o.text.textContent, ...(o.id === 'pulse' ? [hear] : [])); tell.classList.add('on'); } touch(); }
function hush() { if (!open) return; quiet(); open.e.classList.remove('open'); open.g.classList.remove('open'); open.b.setAttribute('aria-expanded', 'false'); tell.classList.remove('on'); open = null; }
function pin(p, sway) {
  const labels = root.classList.contains('labels'), a = p.yaw + yaw + sway, sn = Math.sin(a), cs = Math.cos(a); let y0 = -1e9;
  const list = parts.map(o => { const A = ANCHOR[o.id], st = stops[o.at], nextStop = Object.values(stops).sort((x, y) => x - y).find(v => v > st + 2) ?? 1e9; if (!A) return null; const x = A[0] * cs + A[2] * sn, z = A[2] * cs - A[0] * sn, w = p.dist / (p.dist - z), X = p.fx * W + x * p.scale * w, Y = p.fy * zone.ch + ((p.at - p.eye) - (A[1] - p.eye) * w) * p.scale, limit = wide ? H - 60 : p.edge * H - 60;
    const on = !trip && s >= st - (o.at === 'hello' ? 0 : 40) && s < nextStop - H * (wide ? 1.3 : .5) && Y > 66 && Y < limit && z > -1.2 && X > 8 && X < W - 8 && p.shell < .01; return { o, X, Y, on }; }).filter(Boolean).sort((q, r) => q.Y - r.Y);
  for (const { o, X, Y, on } of list) {
    o.e.classList.toggle('show', on); o.g.classList.toggle('show', on && labels); if (!on) { if (open === o) hush(); continue; }
    if (!labels) { o.e.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)`; continue; }
    const LX = zone.right, LY = Math.max(Y - 30, y0 + (open && list[0] && list[0].o === open ? 190 : 84), 110); y0 = LY; o.e.style.transform = `translate(${LX}px, ${LY.toFixed(1)}px)`; o.e.style.setProperty('--tell', W - LX - 26 + 'px');
    const [ln, c] = o.g.children; ln.setAttribute('x1', X); ln.setAttribute('y1', Y); ln.setAttribute('x2', LX - 10); ln.setAttribute('y2', LY); c.setAttribute('cx', X); c.setAttribute('cy', Y);
  }
}

/* ---------- getting around ---------- */
const spot = e => e.getBoundingClientRect().top + scrollY - H * (wide ? .14 : .42);        // a heading partway down a floor
function flyTo(id, focus = true) {
  const sec = document.getElementById(id), goal = stops[id] ?? spot(sec), land = () => { scrollTo({ top: goal, behavior: 'instant' }); s = goal; vs = 0; try { if (location.hash !== '#' + id) { history.replaceState(null, '', '#' + id); } } catch {} if (focus && sec) { const h = $('h1, h2', sec) || sec; h.tabIndex = -1; h.focus({ preventScroll: true }); } touch(); };
  hush(); if (calm.matches || Math.abs(goal - s) < H * .4) return land();
  /* Contact is at room temperature, so the way there and back is through the top of the machine and never through zero. */
  const from = s >= stops.contact - H && goal < stops.paper - 5 ? 0 : s, to = id === 'contact' && s < stops.paper - H ? 0 : goal, start = poseAt(s), end = poseAt(goal);
  const dir = Math.sign(to - from), marks = [from, ...keys.map(k => k.s).filter(k => (k - from) * dir > 1 && (to - k) * dir > 1).sort((a, b) => (a - b) * dir), to], P = marks.map(m => poseAt(m)), len = [0];
  for (let i = 1; i < marks.length; i++) len.push(len[i - 1] + Math.abs(P[i].at - P[i - 1].at) + 1.6 * Math.abs(Math.log(P[i].scale / P[i - 1].scale)) + 5 * Math.abs(P[i].u - P[i - 1].u) + 1e-4);
  const total = len[len.length - 1]; root.classList.add('flying'); lastTouch = performance.now();
  trip = { t: 0, start, end, time: clamp(.9 + total * .085, 1.1, 4.2), path: e => { const d = e * total; let i = 1; while (i < len.length - 1 && len[i] < d) i++; return mix(marks[i - 1], marks[i], clamp((d - len[i - 1]) / (len[i] - len[i - 1]))); }, done: () => { land(); root.classList.remove('flying'); } };
  setTimeout(() => { if (trip) scrollTo({ top: goal, behavior: 'instant' }); }, 260); wake();
}
/* in a hurry: scroll or swipe during the flight and it lands */
for (const n of ['wheel', 'touchstart']) addEventListener(n, () => { if (trip && trip.t > .15) trip.t = 1; }, { passive: true });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.hash.slice(1); if (!(id in stops) && !document.getElementById(id)?.closest('.level')) return; e.preventDefault(); if (sheet.open) sheet.close();
  if (id === 'hello' && s >= stops.contact - 5) { scrollTo({ top: 0, behavior: 'instant' }); s = 0; vs = 0; touch(); } else flyTo(id);
});
const sheet = $('#index'); $('#open-index').addEventListener('click', () => { $$('ol a', sheet).forEach((a, i) => i === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); sheet.showModal(); });
function arrive() {
  const id = location.hash.slice(1); if (!id) return; if (id in stops) { scrollTo({ top: stops[id], behavior: 'instant' }); s = stops[id]; vs = 0; }
  else if ($('#' + CSS.escape(id))) { const e = document.getElementById(id); if (e.closest('.level')) { scrollTo({ top: spot(e), behavior: 'instant' }); s = scrollY; vs = 0; } } else { const n = $('.first .feel'); let what = id; try { what = decodeURIComponent(id); } catch {} n.id = 'lost'; n.textContent = `“${what.slice(0, 24)}” isn’t a temperature I know. Here’s room temperature.`; scrollTo({ top: 0, behavior: 'instant' }); s = 0; vs = 0; }
}
addEventListener('hashchange', () => { if (!trip) { arrive(); touch(); } });

/* ---------- turning it by hand ---------- */
let px = 0, pt = 0; const turn = dx => { yaw += dx; lastTouch = performance.now(); touch(); };
grip.addEventListener('pointerdown', e => { if (e.button) return; dragging = true; px = e.clientX; pt = e.timeStamp; vyaw = 0; grip.setPointerCapture(e.pointerId); lastTouch = performance.now(); wake(); });
grip.addEventListener('pointermove', e => { if (!dragging) return; const dx = (e.clientX - px) / (zone.half * 1.1), dtm = Math.max(4, e.timeStamp - pt) / 1000; yaw += dx; vyaw = mix(vyaw, dx / dtm, .4); px = e.clientX; pt = e.timeStamp; lastTouch = performance.now(); });
for (const n of ['pointerup', 'pointercancel']) grip.addEventListener(n, e => { if (!dragging) return; dragging = false; if (e.timeStamp - pt > 90 || calm.matches) vyaw = 0; touch(); });
addEventListener('keydown', e => { if (e.target.closest('input, dialog, #dots') || e.altKey || e.metaKey || e.ctrlKey) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const d = e.key === 'ArrowLeft' ? -1 : 1; calm.matches ? turn(d * .2) : (vyaw = d * .9, lastTouch = performance.now(), wake()); } if (e.key === 'Escape' && open) { const b = open.b; hush(); b.focus({ preventScroll: true }); } });

addEventListener('scroll', () => { if (!trip) lastTouch = performance.now(); if (open && !root.classList.contains('labels')) hush(); wake(); }, { passive: true });
const refit = () => { const w = W, h = H; measure(); if (!trip && (w !== W || h !== H)) s = scrollY; touch(); };
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(refit, 60); }); new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(refit, 60); }).observe(main);
document.addEventListener('visibilitychange', () => { hidden = document.hidden; hidden ? quiet() : touch(); }); calm.addEventListener('change', refit);

/* ---------- start ---------- */
try { history.scrollRestoration = 'manual'; } catch {}
measure(); arrive(); show(poseAt(s));
/* the air, the snow, the helium and the cables */
world = new World({
  calm, surface: () => liquid, lift: () => liftAt, view: () => ({ s, u: pose.u, W, H, wide, col, edge: pose.edge * H }),
  /* where the back of plate k is on the screen, so a cable can disappear behind it */
  plate: k => { const q = PLATES[k], z = -q.r * .45, w = pose.dist / (pose.dist - z); return pose.star > .3 ? null : [pose.fx * W - q.r * .5 * pose.scale * w, pose.fy * zone.ch + ((pose.at - pose.eye) - (q.y - .1 - pose.eye) * w) * pose.scale]; },
});
document.body.append(notes); world.settle($$('#jobs .rig, #jobs .hang.wide img')); world.wire($$('.rig .socket').map(e => ({ el: e, plate: +e.parentElement.dataset.plate })));
const duck = $('#afloat'); (function bob() { requestAnimationFrame(bob); if (!world.now || document.hidden) return; const y = world.level, on = y > -80 && y < H + 60 && s < liftAt; duck.classList.toggle('on', on); if (!on) return; const x = wide ? col.right - 34 : W - 66, a = world.ripple(x - 16), b = world.ripple(x + 16); duck.style.transform = `translate(${x}px, ${y + (a + b) / 2}px) rotate(${Math.atan2(b - a, 32).toFixed(3)}rad)`; })();
duck.addEventListener('click', async () => { world.splash(col.right - 34, 420); duck.classList.remove('hop'); void duck.offsetWidth; duck.classList.add('hop'); try { (await import('./quack.js')).quack(); } catch {} });
wake(); document.fonts?.ready.then(refit);
const NUMBER = ['', 'one', 'two', 'three', 'four', 'five']; let steps = 4; $('#star-next').addEventListener('click', () => { const k = steps = steps % 5 + 1; star ? star.next() : flat.string(k); $('#star-say').textContent = k === 1 ? 'Eleven dots, counted one after another. No star at all.' : `Eleven dots, counting in steps of ${NUMBER[k]}.`; touch(); });
/* For looking at one exact moment: cooldown.still(y) jumps there and draws it once, sharp. */
const still = y => { scrollTo({ top: y, behavior: 'instant' }); s = scrollY; vs = vyaw = yaw = 0; lastTouch = -1e9; lastY = s; const p = poseAt(s); show(p); if (star) { star.step(9, p.star, true); star.step(9, p.star, true); } if (chip) { chip.step(9); } stage ? draw(p, 0, false) : flat.draw(poseFlat(p), W, H, zone.ch, wide); };
window.cooldown = { still, at: y => poseAt(y).u, world: () => world, get state() { return { s, yaw, quality, trip: !!trip, ready: !!stage, pose: poseAt(s) }; }, stops: () => stops, trip: () => trip, flyTo, toy: () => chip };
export { stops, dots, poseAt, zone, $, $$, el, calm, clamp, mix };

const { PARTS } = await import('./fridge.js'); ANCHOR = PARTS; const { Toy } = await import('./toy.js');
const toy = face => new Toy({ face, dots, touch, calm, strike: (x, y, hit) => world.strike(x, y, hit), project: (x, y) => { const p = poseAt(s), w = stage ? p.dist / (p.dist - .1) : 1, k = p.scale * w; return [p.fx * W + x * k, p.fy * zone.ch + ((p.at - p.eye) - (y - p.eye) * w) * p.scale, k]; }, near: () => { const p = poseAt(s); return p.shell > .995 && Math.abs(p.yaw) < .01 && s >= stops.chip - 2 && !trip; } });
/* ao.txt is how much open air every corner of the machine can see, worked out ahead of time: one printable character each. Without it the shadows are just flatter. */
const shade = () => fetch('ao.txt').then(r => r.ok ? r.text() : null).then(t => t && Uint8Array.from(t, c => (c.charCodeAt(0) - 32) * 255 / 94)).catch(() => null);
try {
  const [{ Stage }, { Star }, { ChipFace }, ao] = await Promise.all([import('./stage.js'), import('./star.js'), import('./chip.js'), shade()]);
  const st = new Stage($('#gl')); await st.buildMachine(ao); star = new Star(st); if (steps !== 4) star.string(star.stepSize = steps); chip = toy(new ChipFace(st)); stage = st; draw(poseAt(s), 0, false);
  requestAnimationFrame(() => { root.classList.add('lit'); setTimeout(() => { root.classList.remove('flat'); flat.clear(); }, calm.matches ? 0 : 450); touch(); });
} catch (e) { console.warn('No 3D here, so the drawing stays.', e); flat.forever(); chip = toy(flat); }
touch();
import('./small.js');
