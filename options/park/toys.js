/* Things to do in the park: a field you can walk on, a coin viewer, rings of posts, one chart,
   a wildlife list and a passport stamp. Each one waits until somebody arrives. */
(function () {
  'use strict';
  const Park = window.Park, { el, calm } = Park, $ = id => document.getElementById(id);
  const make = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const button = (text, cls) => { const b = make('button', 'button ' + (cls || ''), text); b.type = 'button'; return b; };
  const once = {}; // place id -> what to do the first time it is opened
  function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); }); }

  /* ---------------------------------------------------------------- Mount Nilpotent: make zero out of ones */
  once['mount-nilpotent'] = () => {
    const box = $('loops'), SOL = { 3: [1, 1, 1], 5: [1, 2], 7: [1, 2, 3], 11: [1, 1, 3], 13: [2, 3], 101: [1, 10] };
    const pick = make('div', 'row picks'); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Posts on the ring');
    pick.appendChild(make('span', 'lab', 'Posts'));
    const fig = make('div', 'rings'), old = make('div', 'old'), say = make('p', 'say'); say.setAttribute('aria-live', 'polite');
    box.append(pick, fig, say, old);
    function star(p, a, big) {                                    // p posts on a ring, visited by counting in steps of a
      const s = el('svg', { viewBox: '-54 -54 108 108', 'aria-hidden': 'true' }), at = i => { const t = (i * a % p) / p * 2 * Math.PI - Math.PI / 2; return `${(46 * Math.cos(t)).toFixed(2)} ${(46 * Math.sin(t)).toFixed(2)}`; };
      let d = 'M' + at(0); for (let i = 1; i <= p; i++) d += 'L' + at(i);
      el('path', { d, class: 'way', pathLength: 1 }, s);
      if (big) for (let i = 0; i < p; i++) { const [cx, cy] = at(i).split(' '); el('circle', { cx, cy, r: p > 20 ? 1.3 : 3.6, class: i ? 'post' : 'post start' }, s); }
      return s;
    }
    function show(p) {
      for (const b of pick.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.p === p);
      const use = SOL[p], sum = use.reduce((t, a) => t + a * a, 0); fig.textContent = ''; old.textContent = '';
      use.forEach((a, i) => { if (i) fig.appendChild(make('b', '', '+')); const f = make('figure'); f.appendChild(star(p, a, true)); f.appendChild(make('figcaption', '', a === 1 ? '<b>1</b>as it comes' : `<b>${a}² = ${a * a}</b>stretched by ${a}`)); fig.appendChild(f); });
      const kind = p === 3 ? 'The same as before. Three is three.' : `The old way needs ${p}, all numbered 1:`;
      say.textContent = `${use.map(a => a * a).join(' + ')} = ${sum}, ${sum === p ? `all the way around ${p} posts` : `${sum / p} times around ${p} posts`}, so it counts as zero. ${use.length === 2 ? 'Two' : 'Three'} copies. ${kind}`;
      old.hidden = p === 3; for (let i = 0; i < p && p !== 3; i++) old.appendChild(star(p, 1, false)); old.className = 'old' + (p > 20 ? ' many' : '');
    }
    for (const p of Object.keys(SOL)) { const b = button(p, 'quiet pick'); b.dataset.p = p; b.onclick = () => show(+p); pick.appendChild(b); }
    show(7);
  };

  /* ---------------------------------------------------------------- Surface Code Flats: a distance-7 patch and its decoder */
  once['surface-code-flats'] = async () => {
    const box = $('patch'); box.innerHTML = '<p class="say">Finding the ranger.</p>';
    let s;
    try { await script('qec/engine.js'); await script('qec/sessions.js'); const eng = await window.QEC.load('qec/stabilizer_qec.wasm'); s = window.QECSessions.create(eng.rawExports, 7); }
    catch (err) { box.innerHTML = '<p class="say">The ranger is out. The field needs WebAssembly, and this browser wouldn’t start it.</p>'; return; }
    box.textContent = '';
    const views = [], near = q => s.stabs.map((t, i) => i).filter(i => s.stabs[i].type === 'Z' && Math.abs(s.stabs[i].x - q.x) === 1 && Math.abs(s.stabs[i].y - q.y) === 1);
    let kicked = new Set(), path = [], tile = null, walked = 0, fix = null;
    function field(parent, tappable) {                             // the same drawing is used in the panel and on the map
      const g = el('g', { class: 'field' }, parent), tiles = s.stabs.map(t => {
        const inside = t.x > 0 && t.x < 14 && t.y > 0 && t.y < 14, d = inside ? `M${t.x - 1} ${t.y - 1}h2v2h-2z`
          : t.y === 0 ? `M${t.x - 1} 1a1 1 0 0 1 2 0z` : t.y === 14 ? `M${t.x - 1} 13a1 1 0 0 0 2 0z` : t.x === 0 ? `M1 ${t.y - 1}a1 1 0 0 0 0 2z` : `M13 ${t.y - 1}a1 1 0 0 1 0 2z`;
        return el('path', { d, class: 'tile ' + t.type }, g);
      });
      const trail = el('path', { class: 'steps' }, g), back = el('path', { class: 'escort' }, g);
      const posts = s.qubits.map((q, i) => { const c = el('circle', { cx: q.x, cy: q.y, r: .17, class: 'qubit' }, g); if (tappable) { const h = el('circle', { cx: q.x, cy: q.y, r: .98, class: 'tap' }, g); h.addEventListener('click', () => kick(i)); } return c; });
      const walker = el('use', { href: '#i-hiker', width: 1.7, height: 1.7, class: 'walker' }, g);
      views.push({ tiles, trail, back, posts, walker });
    }
    function draw() {
      const lit = s.syndrome();
      for (const v of views) {
        v.tiles.forEach((t, i) => t.classList.toggle('lit', !!lit[i]));
        v.posts.forEach((c, i) => { c.setAttribute('class', 'qubit' + (kicked.has(i) ? ' kicked' : '') + (fix && fix.has(i) ? ' fixed' : '')); c.setAttribute('r', kicked.has(i) || (fix && fix.has(i)) ? .3 : .17); });
        v.trail.setAttribute('d', path.length ? 'M' + path.map(q => q.join(' ')).join('L') : 'M0 0');
        const w = tile ? [tile.x, tile.y] : walked >= 7 ? [14.6, path[path.length - 1][1]] : [-.55, 7];
        v.walker.setAttribute('x', w[0] - .85); v.walker.setAttribute('y', w[1] - .85);
        v.back.setAttribute('d', 'M0 0');
      }
      return lit.reduce((a, b) => a + b, 0);
    }
    const svg = el('svg', { viewBox: '-1.4 -.3 16.9 14.6', role: 'img', 'aria-label': 'The checkered field, seven posts by seven' });
    box.appendChild(svg); field(svg, true);
    field(el('g', { transform: 'translate(1952 568) scale(8)' }, Park.lines), false);
    const say = make('p', 'say'); say.setAttribute('aria-live', 'polite');
    const row = make('div', 'row'), east = button('Step east'), ranger = button('Call the ranger', 'quiet'), clear = button('Clear', 'quiet'); row.append(east, ranger, clear); box.append(row, say);
    const TALK = { quiet: 'The field is quiet. You can also press any post to kick it.' };
    function reset() { s.clear(); kicked = new Set(); path = []; tile = null; walked = 0; fix = null; }
    function flip(i) { s.toggle(i, 'X'); kicked.has(i) ? kicked.delete(i) : kicked.add(i); }
    function kick(i) {
      if (fix || path.length) reset(); flip(i); const n = draw();
      say.textContent = !kicked.size ? TALK.quiet : n === 0 ? 'Nothing is lit, and yet something happened. The field can’t tell.' : `${n === 1 ? 'One tile is' : n + ' tiles are'} lit. Each knows something next to it changed, and no more than that.`;
    }
    east.onclick = () => {
      if (fix || walked >= 7 || (kicked.size && !path.length)) reset();
      const col = walked * 2 + 1, options = s.qubits.map((q, i) => ({ q, i })).filter(o => o.q.x === col && (tile ? Math.abs(o.q.y - tile.y) === 1 : o.q.y >= 3 && o.q.y <= 11));
      const go = options[Math.floor(Math.random() * options.length)]; if (!tile) path.push([-.55, go.q.y]);
      flip(go.i); path.push([go.q.x, go.q.y]); walked++;
      tile = near(go.q).map(i => s.stabs[i]).find(t => t.x > go.q.x) || null; if (tile) path.push([tile.x, tile.y]); else path.push([14.6, go.q.y]);
      draw();
      say.textContent = walked >= 7 ? 'The hiker is out the far side and no tile is lit. As far as the field can tell, nothing happened. The bit it was keeping has flipped.'
        : `Step ${walked} of 7. The tile under the hiker is lit. ${walked === 1 ? 'It can’t say where they came from.' : 'The ones behind have gone quiet again.'}`;
      east.textContent = walked >= 7 ? 'Walk again' : 'Step east';
    };
    ranger.onclick = async () => {
      east.textContent = 'Step east';
      if (fix) { reset(); draw(); say.textContent = TALK.quiet; return; }
      const lit = s.syndrome().reduce((a, b) => a + b, 0);
      if (!lit) { say.textContent = 'No tile is lit, so the ranger stays in the hut. ' + (!kicked.size ? 'Correctly, this time.' : s.decode().logical ? 'The bit is wrong and nobody will ever know.' : 'No harm done: those kicks cancel out.'); return; }
      const r = s.decode(), flips = []; r.cx.forEach((v, i) => { if (v) flips.push(i); });
      const from = tile, hadWalk = path.length > 0; fix = new Set(flips); s.applyCorrection(r.cx, r.cz); tile = from; draw();
      const line = flips.map(i => s.qubits[i]).sort((a, b) => a.x - b.x);
      if (from && hadWalk) {
        const west = line[0].x < from.x, way = west ? [...line].reverse() : line, pts = [[from.x, from.y]]; let here = from;
        for (const q of way) { pts.push([q.x, q.y]); const nx = near(q).map(i => s.stabs[i]).find(t => t !== here); if (nx) { pts.push([nx.x, nx.y]); here = nx; } }
        pts.push([west ? -.55 : 14.6, way[way.length - 1].y]); const d = 'M' + pts.map(p => p.join(' ')).join('L'); for (const v of views) v.back.setAttribute('d', d);
        const end = pts[pts.length - 1];
        for (const v of views) { v.walker.setAttribute('x', end[0] - .85); v.walker.setAttribute('y', end[1] - .85); }
        say.textContent = r.logical ? 'The ranger saw one lit tile and assumed the shortest story: in from the east. So the hiker was walked out that way, which finished the crossing. The bit has flipped.'
          : 'The ranger saw one lit tile and assumed the shortest story: in from the west. So the hiker was walked back out. Correct, and the bit is safe. Past the middle this goes the other way.';
      } else say.textContent = (r.logical ? 'Every tile is quiet again and the bit is wrong. The ranger picked the likeliest story, and it wasn’t this one.' : 'Every tile is quiet again and the bit is safe. The ranger doesn’t need to know which posts you kicked, only what would undo it.');
    };
    clear.onclick = () => { reset(); draw(); east.textContent = 'Step east'; say.textContent = TALK.quiet; };
    draw(); say.textContent = TALK.quiet;
  };

  /* ---------------------------------------------------------------- Shor's Pass: one chart */
  once['shors-pass'] = () => {
    const fig = $('odds'), w = Math.max(280, fig.clientWidth), h = 226, L = 40, R = 14, T = 24, B = 36, X = d => L + (d - 9) / 10 * (w - L - R), Y = v => T + (1 - v / .85) * (h - T - B);
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img', 'aria-label': 'With cultivated magic states the share rises from under 1% at distance 9 to 79% at distance 19. With injected ones it levels off near 61%. A perfect machine gets 79%.' }, fig);
    const say = (x, y, s, a, c) => { el('text', { x, y, 'text-anchor': a || 'start', class: c || '' }, svg).textContent = s; };
    for (const v of [0, .2, .4, .6]) { el('path', { d: `M${L} ${Y(v)}H${w - R}`, class: v ? 'grid' : 'axis' }, svg); say(L - 6, Y(v) + 4, v * 100 + '%', 'end'); }
    el('path', { d: `M${L} ${Y(.79)}H${w - R}`, class: 'ideal' }, svg); say(L + 2, Y(.79) - 7, 'a perfect machine, 79%');
    for (const d of [9, 11, 13, 15, 17, 19]) say(X(d), h - 16, d, d === 9 ? 'start' : d === 19 ? 'end' : 'middle');
    say(w - R, h - 1, 'code distance', 'end');
    const series = [['injected', [.003, .222, .549, .607, .612]], ['cultivated', [.006, .288, .703, .775, .794, .790]]];
    for (const [name, v] of series) { const p = v.map((y, i) => [X(9 + 2 * i), Y(y)]); el('path', { d: 'M' + p.map(q => q.join(' ')).join('L'), class: 'series ' + name }, svg); for (const q of p) el('circle', { cx: q[0], cy: q[1], r: 4, class: 'pt ' + name }, svg); }
    say(X(17), Y(.612) + 20, 'injected', 'middle', 'name'); say(X(11.6), Y(.46), 'cultivated', 'end', 'name');
    fig.appendChild(make('p', 'fine', 'Cultivated and injected are two ways of supplying the machine with magic states, which it burns through quickly.'));
  };

  /* ---------------------------------------------------------------- Quantum Dot Overlook: the coin viewer */
  once['quantum-dot-overlook'] = () => {
    const box = $('viewer'), OPEN = 45;
    const scope = make('div', 'scope'), cv = make('canvas'), over = el('svg', { viewBox: '0 0 128 128', 'aria-hidden': 'true' }), lid = make('div', 'lid', '<i></i><i></i>'), clock = make('div', 'clock', '<i></i>');
    cv.width = cv.height = 128; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A synthetic charge-stability map: grainy, with slanted stripes'); scope.append(cv, over, lid);
    const say = make('p', 'say', 'Coins are free.'); say.setAttribute('aria-live', 'polite');
    const row = make('div', 'row'), coin = button('Insert coin'), guess = make('div', 'row guess'); row.append(coin); guess.hidden = true; guess.setAttribute('role', 'group'); guess.setAttribute('aria-label', 'How many stripes?');
    box.append(scope, clock, row, guess, say);
    let csm = null, map = null, timer = 0;
    for (let n = 0; n <= 7; n++) { const b = button(n, 'quiet pick'); b.onclick = () => answer(n); guess.appendChild(b); }
    const RAMP = [[30, 52, 78], [44, 92, 120], [104, 158, 164], [206, 214, 164], [250, 240, 202]];
    function paint(img) {
      const c = cv.getContext('2d'), im = c.createImageData(128, 128);
      for (let i = 0; i < img.length; i++) { const t = Math.min(3.999, Math.max(0, img[i]) * 4), j = t | 0, f = t - j; for (let q = 0; q < 3; q++) im.data[i * 4 + q] = RAMP[j][q] * (1 - f) + RAMP[j + 1][q] * f; im.data[i * 4 + 3] = 255; }
      c.putImageData(im, 0, 0);
    }
    const shut = () => { clearTimeout(timer); box.classList.remove('open'); guess.hidden = true; coin.hidden = false; coin.disabled = false; coin.textContent = 'Insert another coin'; };
    coin.onclick = async () => {
      coin.disabled = true;
      try {
        if (!csm) { say.textContent = 'The coin is dropping.'; await script('csm/csm-gen.js'); await script('csm/csm-decode.js'); await script('csm/csm-client.js'); csm = await window.CSM.create('csm/'); }
      } catch (err) { say.textContent = 'The viewer ate the coin. The network didn’t load, so there is nothing to race today.'; coin.disabled = false; return; }
      do { map = csm.newMap('clean'); } while (map.label.n === 0); paint(map.img); over.textContent = '';
      box.classList.remove('counting'); void clock.offsetWidth; box.classList.add('open', 'counting'); clock.style.setProperty('--t', OPEN + 's');
      coin.hidden = true; guess.hidden = false; say.textContent = 'How many stripes? One stripe is one electron.';
      clearTimeout(timer); if (!calm.matches) timer = setTimeout(late, OPEN * 1000);
      if (guess.contains(document.activeElement) || document.activeElement === document.body) guess.querySelector('button').focus({ preventScroll: true });
    };
    async function late() {
      const m = map; shut(); say.textContent = 'Time’s up.';
      const r = await csm.count(m); if (map === m && !box.classList.contains('open')) say.textContent = `Time’s up. The network read the same picture, on this device, in ${(r.ms / 1000).toFixed(2)} seconds.`;
    }
    async function answer(n) {
      clearTimeout(timer); box.classList.remove('counting'); guess.hidden = true; say.textContent = `You say ${n}. Asking the network.`;
      const r = await csm.count(map), t = map.label.n; over.textContent = '';
      for (const l of r.lines) { el('path', { d: `M${l.xs} ${l.ys}L${l.xe} ${l.ye}`, class: 'under' }, over); el('path', { d: `M${l.xs} ${l.ys}L${l.xe} ${l.ye}`, class: 'found', pathLength: 1 }, over); }
      const verdict = n === t && r.n === t ? 'You both got it.' : n === t ? 'You win this one.' : r.n === t ? 'The network wins.' : 'Nobody got it.';
      say.textContent = `You say ${n}, the network says ${r.n}, and the old-fashioned counter says ${r.classical}. The picture was made with ${t}. ${verdict}`;
      coin.hidden = false; coin.disabled = false; coin.textContent = 'Insert another coin';
    }
    document.addEventListener('place', e => { if (e.detail.id !== 'quantum-dot-overlook' && box.classList.contains('open')) { shut(); say.textContent = 'Coins are free.'; } });
  };

  /* ---------------------------------------------------------------- wildlife: ticks itself as you visit, or by hand */
  const boxes = [...document.querySelectorAll('.spotted input')], tally = document.querySelector('.tally');
  function count() {
    const n = boxes.filter(b => b.checked).length;
    tally.textContent = n === 0 ? 'None spotted yet.' : n < boxes.length ? `${n} of ${boxes.length} spotted.` : `All ${n} spotted. There is no prize, but the ranger is impressed.`;
  }
  for (const b of boxes) b.addEventListener('change', count);
  document.addEventListener('place', e => {
    const { id } = e.detail; if (!id) return;
    if (once[id]) { const f = once[id]; delete once[id]; f(); }
    for (const b of boxes) if (b.dataset.at === id) b.checked = true;
    count();
  });
  count();

  /* ---------------------------------------------------------------- passport stamp */
  const page = $('stamp'); page.innerHTML = '<span class="here">Press here</span>'; let inked = 0;
  page.addEventListener('click', e => {
    const r = page.getBoundingClientRect(), key = e.detail === 0, size = Math.min(r.width * .52, 190), x = key ? r.width * (.3 + .4 * Math.random()) : e.clientX - r.left, y = key ? r.height * (.35 + .3 * Math.random()) : e.clientY - r.top;
    const day = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase().replace(',', ''), n = ++inked, turn = Math.random() * 34 - 17;
    const s = el('svg', { viewBox: '-100 -100 200 200', class: 'ink ' + (n % 3 === 0 ? 'blue' : ''), 'aria-hidden': 'true', style: `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;--turn:${turn}deg` });
    s.innerHTML = `<defs><path id="up${n}" d="M-73 0a73 73 0 0 1 146 0"/><path id="dn${n}" d="M-84 0a84 84 0 0 0 168 0"/></defs><circle r="96"/><circle r="62" class="thin"/><text class="ring"><textPath href="#up${n}" startOffset="50%">JASPER SANDS</textPath></text><text class="ring small"><textPath href="#dn${n}" startOffset="50%">NOT A NATIONAL PARK</textPath></text><path d="M-47 26L-18-12-4 6 10-20 47 26Z" class="hill"/><text y="46" class="day">${day}</text>`;
    page.querySelector('.here').textContent = ''; page.appendChild(s); while (page.querySelectorAll('.ink').length > 14) page.querySelector('.ink').remove();
  });

  window.ParkToys = once;
  /* if the page opened straight at a place, map.js has already announced it */
  const on = document.querySelector('.place.on'); if (on && once[on.id]) { const f = once[on.id]; delete once[on.id]; f(); }
})();
