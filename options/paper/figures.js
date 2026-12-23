/* figures.js
 *
 * The four live figures. Each draws into its .plate in points (the unit of the page), so line weights and type
 * match the text at any size, and each reports what happened by rewriting the last sentence of its caption:
 * say('patch', 'Two checks have noticed.'). The pictures in img/ stand in until this has run.
 */
const Figures = (() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) node.setAttribute(k, v);
    node.append(...kids.filter(k => k !== null && k !== undefined));
    return node;
  };
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const count = (n, one, many) => `${words[n] || n} ${n === 1 ? one : many}`;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const point = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 1.5582;
  const wide = host => host.getBoundingClientRect().width / point();       // width of a plate, in points

  let say = () => {};

  /** Arrow keys walk through a set of small targets; the set takes one tab stop. */
  function rove(nodes, move) {
    nodes.forEach((n, i) => n.setAttribute('tabindex', i ? -1 : 0));
    return event => {
      const i = nodes.indexOf(event.target.closest('[tabindex]'));
      if (i < 0) return;
      const j = move(i, event.key);
      if (j === null || j === undefined || !nodes[j]) return;
      event.preventDefault();
      nodes[i].setAttribute('tabindex', -1);
      nodes[j].setAttribute('tabindex', 0);
      nodes[j].focus();
    };
  }

  /* ---------------------------------------------------------------- Figure 1: the surface code */

  const patch = {
    host: null, session: null, busy: 0, timer: 0, bit: 0, flipped: new Set(), ring: new Set(), asked: '', lost: false,

    async start(host) {
      this.host = host;
      try {
        const engine = await QEC.load('qec/stabilizer_qec.wasm');
        this.session = QECSessions.create(engine.rawExports, 5);
      } catch (err) {
        this.lost = true;
        say('patch', 'The decoder could not be fetched, so this figure is only a picture.');
        throw err;
      }
      this.flip(12, true);
      this.draw();
      if (this.asked) this[this.asked]();
    },

    /** Somebody pressed a button before the decoder had arrived. The picture shows the same qubit flipped, so do it then. */
    later(what) {
      this.asked = what;
      say('patch', 'The decoder is still on its way.');
      if (this.lost) { this.lost = false; this.start(this.host).catch(() => {}); }
    },

    flip(q, quiet) {
      if (!this.session || performance.now() < this.busy) return;
      this.session.toggle(q, 'X');
      this.flipped.has(q) ? this.flipped.delete(q) : this.flipped.add(q);
      this.ring.clear();
      if (!quiet) { this.report(); this.paint(); }
    },

    lit() { return this.session.syndrome().reduce((s, v) => s + (v ? 1 : 0), 0); },

    /** While every check is satisfied the stored bit has a definite value, and the engine knows it. In between, the last one stands. */
    report() {
      const n = this.flipped.size, m = this.lit(), was = this.bit;
      if (!m) this.bit = this.session.decode().logical;
      if (!n) return say('patch', was ? 'All checks are satisfied, and the stored bit is right again.' : 'All checks are satisfied.');
      say('patch', `${count(n, 'qubit has', 'qubits have')} been flipped. ${count(m, 'check has', 'checks have')} noticed.`
        + (m ? '' : ` The stored bit is ${this.bit ? (was ? 'still 1' : 'now 1') : was ? 'right again' : 'still 0'}.`));
    },

    clear() {
      if (!this.session) return this.later('clear');
      clearTimeout(this.timer);
      this.session.clear(); this.flipped.clear(); this.ring.clear(); this.bit = 0; this.busy = 0;
      this.paint();
      say('patch', 'All checks are satisfied.');
    },

    decode() {
      if (!this.session) return this.later('decode');
      if (performance.now() < this.busy) return;
      if (!this.lit()) return say('patch', this.bit ? 'No check has noticed, so the decoder does nothing. The stored bit is still 1.' : 'The decoder found nothing to do, and did it.');
      const { logical, cx, cz } = this.session.decode(), was = this.bit;   // the verdict covers everything flipped since the last reset
      const fix = [...cx.keys()].filter(q => cx[q]);
      const same = fix.length === this.flipped.size && fix.every(q => this.flipped.has(q));
      this.ring = new Set(fix);
      this.paint();
      const finish = () => {
        // what is left over satisfies every check: nothing, a harmless loop, or a chain from edge to edge
        fix.forEach(q => this.flipped.has(q) ? this.flipped.delete(q) : this.flipped.add(q));
        this.session.applyCorrection(cx, cz);
        this.bit = logical;
        this.ring.clear();
        this.paint();
        say('patch', logical ? (was ? 'All checks are satisfied again. The stored bit is still 1.' : 'The decoder guessed wrong. The stored bit is now 1, and nobody will be told.')
          : (same ? `The decoder flipped the same ${fix.length === 1 ? 'qubit' : (words[fix.length] || fix.length + '').toLowerCase() + ' qubits'} back.` : 'The decoder blamed the wrong qubits and was right anyway.')
            + ` The stored bit is ${was ? 'right again' : 'intact'}.`);
      };
      if (calm()) finish(); else { this.busy = performance.now() + 900; this.timer = setTimeout(finish, 900); }
    },

    draw() {
      const { host, session: s } = this;
      if (!s) return;
      const W = wide(host), pad = 1, k = (W - 2 * pad) / 10, at = c => pad + c * k;
      const svg = el('svg', { viewBox: `0 0 ${W} ${W + 17}`, role: 'group', 'aria-label': 'Surface code. Use the arrow keys to move between qubits and Enter to flip one.' });
      const tiles = el('g', { stroke: '#000', 'stroke-width': .5 });
      this.tiles = s.stabs.map(t => {
        const grey = t.type === 'X', attrs = { fill: grey ? '#c9c9c9' : '#fff' };
        let shape, tx = at(t.x), ty = at(t.y);
        if (t.x > 0 && t.x < 10 && t.y > 0 && t.y < 10) shape = el('rect', { x: at(t.x - 1), y: at(t.y - 1), width: 2 * k, height: 2 * k, ...attrs });
        else {
          // a check on the boundary touches two qubits and is drawn as half a disc
          const [ax, ay, bx, by] = t.y === 0 ? [t.x - 1, 1, t.x + 1, 1] : t.y === 10 ? [t.x + 1, 9, t.x - 1, 9] : t.x === 0 ? [1, t.y + 1, 1, t.y - 1] : [9, t.y - 1, 9, t.y + 1];
          shape = el('path', { d: `M${at(ax)} ${at(ay)}A${k} ${k} 0 0 1 ${at(bx)} ${at(by)}Z`, ...attrs });
          tx += (t.x === 0 ? .56 : t.x === 10 ? -.56 : 0) * k; ty += (t.y === 0 ? .56 : t.y === 10 ? -.56 : 0) * k;
        }
        const sign = el('text', { x: tx, y: ty + 3.1, 'text-anchor': 'middle', 'font-size': 9.96, style: 'fill:#fff', stroke: 'none' }, '−1');
        tiles.append(shape);
        return { shape, sign, base: attrs.fill };
      });
      const signs = el('g', {}, ...this.tiles.map(t => t.sign));
      const dots = el('g');
      this.dots = s.qubits.map((q, i) => {
        const x = at(q.x), y = at(q.y), r = Math.min(8.6, k * .4);
        const g = el('g', { class: 'qubit', role: 'button', 'data-q': i, 'aria-label': `Qubit in row ${(q.y + 1) / 2}, column ${(q.x + 1) / 2}` });
        const halo = el('circle', { cx: x, cy: y, r: r + 1.7, fill: '#fff', stroke: 'none' });
        const ring = el('circle', { class: 'ring', cx: x, cy: y, r: r + 2.6, fill: 'none', stroke: 'none' });
        const disc = el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: '#000', 'stroke-width': .8 });
        const mark = el('text', { x, y: y + 3.3, 'text-anchor': 'middle', 'font-size': 9.96, class: 'mi', style: 'fill:#fff', stroke: 'none' }, 'X');
        g.append(halo, disc, mark, ring, el('rect', { class: 'hit', x: x - k * .95, y: y - k * .95, width: k * 1.9, height: k * 1.9 }));
        dots.append(g);
        return { g, halo, disc, mark, ring };
      });
      this.label = el('text', { x: W / 2, y: W + 13, 'text-anchor': 'middle', 'font-size': 9.96 });
      svg.append(tiles, signs, dots, this.label);
      const keys = rove(this.dots.map(d => d.g), (i, key) => ({
        ArrowRight: i % 5 < 4 ? i + 1 : null, ArrowLeft: i % 5 ? i - 1 : null, ArrowDown: i + 5, ArrowUp: i - 5
      })[key]);
      svg.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.qubit'); if (g) { e.preventDefault(); this.flip(+g.dataset.q); } } else keys(e);
      });
      svg.addEventListener('click', e => { const g = e.target.closest('.qubit'); if (g) this.flip(+g.dataset.q); });
      host.replaceChildren(svg);
      this.paint();
    },

    paint() {
      if (!this.dots) return;
      const syndrome = this.session.syndrome();
      this.tiles.forEach((t, i) => {
        t.shape.setAttribute('fill', syndrome[i] ? '#000' : t.base);
        t.sign.setAttribute('visibility', syndrome[i] ? 'visible' : 'hidden');
      });
      this.dots.forEach((d, i) => {
        const on = this.flipped.has(i), blamed = this.ring.has(i);
        d.disc.setAttribute('fill', on ? '#000' : '#fff');
        d.mark.setAttribute('visibility', on ? 'visible' : 'hidden');
        d.halo.setAttribute('visibility', on || blamed ? 'visible' : 'hidden');
        d.ring.setAttribute('stroke', blamed ? '#000' : 'none');
        d.ring.setAttribute('stroke-width', blamed ? 1.6 : 0);
        d.g.setAttribute('aria-pressed', on);
      });
      this.label.replaceChildren(`stored bit: ${this.bit}`);
    }
  };

  /* ---------------------------------------------------------------- Figure 2: zero out of ones */

  const stars = {
    host: null, p: 5,
    // θ for each copy, so that the squares of the θs add up to a multiple of p
    recipe: { 3: [1, 1, 1], 5: [1, 2], 7: [1, 2, 3], 11: [1, 1, 3], 13: [2, 3], 101: [1, 10] },

    start(host) { this.host = host; this.draw(); },

    choose(p) {
      this.p = p;
      this.draw(!calm());
      const saved = this.recipe[p].length;
      say('stars', p === 3 ? 'For <span class="m"><i>p</i> = 3</span>, three copies replace three. Nothing is gained.'
        : `For <span class="m"><i>p</i> = ${p}</span>, ${words[saved].toLowerCase()} copies replace ${(words[p] || String(p)).toLowerCase()}.`);
    },

    /** A star polygon: p points on a circle, joined in steps of θ. */
    star(cx, cy, r, p, theta, { line = .6, dot = 1.5, animate = false } = {}) {
      const at = i => { const a = 2 * Math.PI * i / p - Math.PI / 2; return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`; };
      let d = 'M' + at(0);
      for (let i = 1; i <= p; i++) d += 'L' + at(i * theta % p);
      const path = el('path', { d: d + 'Z', fill: 'none', stroke: '#000', 'stroke-width': line, 'stroke-linejoin': 'round', pathLength: 1 });
      const g = el('g', {}, path);
      if (dot) for (let i = 0; i < p; i++) { const [x, y] = at(i).split(' '); g.append(el('circle', { cx: x, cy: y, r: dot, fill: i ? '#000' : '#fff', stroke: '#000', 'stroke-width': i ? 0 : .7 })); }
      if (animate) path.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], { duration: 300 + 90 * Math.min(p, 13), easing: 'linear' });
      return g;
    },

    draw(animate) {
      const { host, p } = this, thetas = this.recipe[p];
      const W = wide(host), narrow = W < 340;
      const A = narrow ? { x: 0, y: 0, w: W, h: 52 } : { x: 0, y: 0, w: 178, h: 100 };
      const B = narrow ? { x: 0, y: 98, w: W, h: 98 } : { x: 206, y: 0, w: W - 206, h: 100 };
      const H = B.y + B.h + 34;
      const type = 9.96, text = (x, y, ...kids) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': type }, ...kids);
      const it = s => el('tspan', { class: 'mi' }, s);
      const up = s => [el('tspan', { dy: -3.6, 'font-size': 7.4 }, s), el('tspan', { dy: 3.6 }, '\u200b')];
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Left: ${p} copies, each with label 1. Right: ${thetas.length} copies stretched by ${thetas.join(', ')}, with labels ${thetas.map(t => t * t).join(', ')}, which add up to ${thetas.reduce((s, t) => s + t * t, 0)}, a multiple of ${p}.` });

      // (a) p copies, each used once
      let best = { size: 0 };
      for (let c = 1; c <= p; c++) { const size = Math.min(A.w / c, A.h / Math.ceil(p / c), 46); if (size > best.size + .01) best = { size, c }; }
      const rows = Math.ceil(p / best.c), y0 = A.y + (A.h - rows * best.size) / 2;
      for (let i = 0; i < p; i++) {
        const row = Math.floor(i / best.c), inRow = row === rows - 1 ? p - row * best.c : best.c;
        const cx = A.x + A.w / 2 + (i % best.c - (inRow - 1) / 2) * best.size, cy = y0 + (row + .5) * best.size, r = best.size * .4;
        svg.append(p > 20 ? el('circle', { cx, cy, r, fill: 'none', stroke: '#000', 'stroke-width': .4 }) : this.star(cx, cy, r, p, 1, { line: .5, dot: Math.min(1.5, best.size / 30) }));
        if (p < 20) svg.append(el('text', { x: cx, y: cy + 3, 'text-anchor': 'middle', 'font-size': 8.97 }, '1'));
      }
      const ones = p <= 7 ? Array(p).fill('1').join(' + ') : '1 + 1 + ⋯ + 1';
      svg.append(text(A.x + A.w / 2, A.y + A.h + 14, `${ones} = ${p}`), text(A.x + A.w / 2, A.y + A.h + 28, '(a)'));

      // (b) two or three copies, stretched
      const n = thetas.length, cell = B.w / n, r = Math.min(B.h / 2 - 3, cell / 2 - 10);
      thetas.forEach((t, i) => {
        const cx = B.x + (i + .5) * cell, cy = B.y + B.h / 2;
        svg.append(this.star(cx, cy, r, p, t, { line: p > 20 ? .45 : .6, dot: p > 20 ? .8 : 1.7, animate }));
        if (i) svg.append(text(B.x + i * cell, cy + 3, '+'));
      });
      const sum = thetas.reduce((s, t) => s + t * t, 0);
      const line = text(B.x + B.w / 2, B.y + B.h + 14);
      thetas.forEach((t, i) => line.append(...(i ? [' + '] : []), String(t), ...up('2')));
      line.append(` = ${sum} ≡ 0`);
      svg.append(line, text(B.x + B.w / 2, B.y + B.h + 28, '(b)'));

      const row = document.createElement('div');
      row.className = 'choose';
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-label', 'Prime p');
      row.innerHTML = '<span class="m" aria-hidden="true"><i>p</i> =</span>' + Object.keys(this.recipe).map(q =>
        `<a class="r" role="radio" data-p="${q}" aria-checked="${+q === p}" tabindex="${+q === p ? 0 : -1}">${q}</a>`).join('');
      const buttons = [...row.querySelectorAll('a')];
      row.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { this.choose(+a.dataset.p); this.host.querySelector('[aria-checked="true"]').focus({ preventScroll: true }); } });
      row.addEventListener('keydown', e => {
        const i = buttons.indexOf(e.target), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (step) { e.preventDefault(); buttons[(i + step + buttons.length) % buttons.length].click(); }
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.target.click(); }
      });
      host.replaceChildren(row, svg);
    }
  };

  /* ---------------------------------------------------------------- Figure 3: a plot, the way pgfplots draws one */

  const plot = {
    host: null, chosen: null,
    // distance, share of right answers, and the side of the point on which its value has room
    series: [
      { name: 'cultivated', long: 'cultivated magic states', stroke: '#00f', fill: '#00c', shape: 'disc', data: [[9, .006, 'right'], [11, .288, 'above'], [13, .703, 'above'], [15, .775, 'below'], [17, .794, 'below'], [19, .790, 'below']] },
      { name: 'injected', long: 'injected magic states', stroke: '#f00', fill: '#c00', shape: 'square', data: [[9, .003, 'right'], [11, .222, 'under'], [13, .549, 'under'], [15, .607, 'below'], [17, .612, 'below']] }
    ],

    start(host) { this.host = host; this.draw(); },

    draw() {
      const W = wide(this.host), H = Math.max(196, Math.min(226, W * .7)), L = 31, R = W - 1, T = 1, B = H - 29;
      const X = d => L + (d - 8) / 12 * (R - L), Y = v => B - (v + .045) / .93 * (B - T);
      this.scale = { X, Y, L, R, T, B, W, H };
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Line plot. Use the arrow keys to read the points.' });
      const ticks = el('g', { stroke: '#808080', 'stroke-width': .35 }), labels = el('g');
      for (let d = 9; d <= 19; d += 2) {
        ticks.append(el('path', { d: `M${X(d)} ${B}v-4.3M${X(d)} ${T}v4.3` }));
        labels.append(el('text', { x: X(d), y: B + 11.5, 'text-anchor': 'middle', 'font-size': 9.96 }, String(d)));
      }
      for (let v = 0; v <= 8; v += 2) {
        ticks.append(el('path', { d: `M${L} ${Y(v / 10)}h4.3M${R} ${Y(v / 10)}h-4.3` }));
        labels.append(el('text', { x: L - 4, y: Y(v / 10) + 3.3, 'text-anchor': 'end', 'font-size': 9.96 }, v ? '0.' + v : '0'));
      }
      labels.append(
        el('text', { x: (L + R) / 2, y: H - 3, 'text-anchor': 'middle', 'font-size': 9.96 }, 'code distance'),
        el('text', { transform: `translate(8.5 ${(T + B) / 2}) rotate(-90)`, 'text-anchor': 'middle', 'font-size': 9.96 }, 'share of right answers'));
      const box = el('rect', { x: L, y: T, width: R - L, height: B - T, fill: 'none', stroke: '#000', 'stroke-width': .5 });
      this.guide = el('path', { stroke: '#808080', 'stroke-width': .5, 'stroke-dasharray': '2 2', fill: 'none' });
      const noiseless = el('path', { d: `M${L} ${Y(.79)}H${R}`, stroke: '#000', 'stroke-width': .5, 'stroke-dasharray': '3 3' });
      svg.append(ticks, labels, box, noiseless, this.guide);

      const mark = (shape, x, y, fill, stroke) => shape === 'disc'
        ? el('circle', { cx: x, cy: y, r: 2.2, fill, stroke, 'stroke-width': .5 })
        : el('rect', { x: x - 2.1, y: y - 2.1, width: 4.2, height: 4.2, fill, stroke, 'stroke-width': .5 });
      this.points = [];
      for (const s of this.series) {
        svg.append(el('path', { d: 'M' + s.data.map(([d, v]) => `${X(d)} ${Y(v)}`).join('L'), fill: 'none', stroke: s.stroke, 'stroke-width': .6 }));
        for (const [d, v, side] of s.data) {
          const g = el('g', { class: 'dot', role: 'img', 'aria-label': `Distance ${d}, ${s.long}: ${v.toFixed(3)}` }, mark(s.shape, X(d), Y(v), s.fill, s.stroke), el('circle', { class: 'ring', cx: X(d), cy: Y(v), r: 5.4, fill: 'none' }));
          svg.append(g);
          this.points.push({ g, d, v, s, side, x: X(d), y: Y(v) });
        }
      }
      // the legend sits in a box, bottom right, where the data are not
      const lw = 84, lh = 41, lx = R - lw - 7, ly = B - lh - 8;
      svg.append(el('rect', { x: lx, y: ly, width: lw, height: lh, fill: '#fff', stroke: '#000', 'stroke-width': .5 }));
      [...this.series, { name: 'no noise' }].forEach((s, i) => {
        const y = ly + 9 + i * 12;
        svg.append(el('path', { d: `M${lx + 5} ${y}h18`, stroke: s.stroke || '#000', 'stroke-width': .6, 'stroke-dasharray': s.stroke ? undefined : '3 3' }));
        if (s.stroke) svg.append(mark(s.shape, lx + 14, y, s.fill, s.stroke));
        svg.append(el('text', { x: lx + 28, y: y + 3.1, 'font-size': 9.96 }, s.name));
      });
      this.tag = el('g', { visibility: 'hidden' });
      svg.append(this.tag);

      const near = e => {
        const r = svg.getBoundingClientRect(), k = W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
        let best = null, gap = 30;
        for (const p of this.points) { const g = Math.hypot(p.x - x, p.y - y); if (g < gap) { gap = g; best = p; } }
        return best;
      };
      svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const p = near(e); if (p) this.pick(p); } });
      svg.addEventListener('click', e => { const p = near(e); if (p) this.pick(p); });
      const nodes = this.points.map(p => p.g);
      svg.addEventListener('keydown', rove(nodes, (i, key) => ({ ArrowRight: i + 1, ArrowLeft: i - 1, ArrowUp: i - 6, ArrowDown: i + 6 })[key]));
      for (const p of this.points) p.g.addEventListener('focus', () => this.pick(p));
      this.host.replaceChildren(svg);
      if (this.chosen !== null) this.pick(this.points[this.chosen], true);
    },

    pick(p, quiet) {
      const i = this.points.indexOf(p);
      if (this.chosen === i && !quiet) return;
      this.chosen = i;
      const { L, B } = this.scale, w = 25, h = 12.5;
      this.guide.setAttribute('d', `M${L} ${p.y}H${p.x}V${B}`);
      const [x, y] = { above: [p.x - w - 4, p.y - h - 2], under: [p.x + 5, p.y + 4], below: [p.x - w / 2, p.y + 6], right: [p.x + 7, p.y - 8] }[p.side];
      this.tag.replaceChildren(
        el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: '#000', 'stroke-width': .5 }),
        el('text', { x: x + w / 2, y: y + 9.4, 'text-anchor': 'middle', 'font-size': 8.97 }, p.v.toFixed(3)));
      this.tag.setAttribute('visibility', 'visible');
      if (!quiet) say('plot', `Distance ${p.d}, ${p.s.long}: ${p.v.toFixed(3)}.`);
    }
  };

  /* ---------------------------------------------------------------- Figure 4: a charge-stability map */

  const map = {
    host: null, csm: null, current: null, lines: null, read: 0, right: 0, old: 0, busy: false, asked: false, lost: false,

    async start(host) {
      this.host = host;
      this.draw();
      try {
        for (const src of ['csm/csm-gen.js', 'csm/csm-decode.js', 'csm/csm-client.js']) {
          await new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
        }
        this.csm = await CSM.create('csm/');
      } catch (err) {
        this.lost = true;
        say('map', 'The network could not be fetched, so this figure is only a picture.');
        throw err;
      }
      this.take(CSMGen.generate(CSMGen.makeRng(462), 'clean'));              // the map in img/figure-4.svg: nothing moves when the figure wakes up
      if (this.asked) say('map', this.score('The network has arrived.'));
    },

    later() {
      this.asked = true;
      say('map', this.score('The network is still on its way.'));
      if (this.lost) { this.lost = false; this.start(this.host).catch(() => {}); }
    },

    take(map) {
      this.current = map;
      this.truth = map.label.n;
      this.lines = null;
      this.draw();
    },

    next() {
      if (!this.csm) return this.later();
      if (this.busy) return;
      this.take(this.csm.newMap('clean'));
      say('map', this.score('A new map.'));
    },

    /** The network's points first, then the old counter's. */
    score(lead) {
      const n = this.read;
      return `${lead} Score after ${n ? n : 'no'} ${n === 1 ? 'map' : 'maps'}: ${this.right}\u00a0to\u00a0${this.old}.`;
    },

    async count() {
      if (!this.current) return this.later();
      if (this.busy) return;
      if (this.lines) return say('map', this.score('This one has been counted.'));
      this.busy = true;
      const slow = setTimeout(() => say('map', this.score('The network is counting.')), 400), truth = this.truth;
      let r;
      try { r = await this.csm.count(this.current); } catch { return say('map', this.score('The network lost count.')); } finally { clearTimeout(slow); this.busy = false; }
      this.lines = r.lines;
      this.read++; if (r.n === truth) this.right++; if (r.classical === truth) this.old++;
      this.draw(!calm());
      say('map', this.score(`The network says ${r.n}, the old counter ${r.classical}. There ${truth === 1 ? 'is' : 'are'} ${truth}.`));
    },

    draw(animate) {
      const W = wide(this.host), L = 13, S = W - L - 1, H = S + 15;
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A synthetic charge-stability map' + (this.lines ? ` with ${this.lines.length} lines marked` : '') });
      let picture;
      if (this.current) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const c = canvas.getContext('2d'), data = c.createImageData(128, 128), img = this.current.img;
        for (let i = 0; i < img.length; i++) { const v = 255 * (1 - img[i]); data.data[4 * i] = data.data[4 * i + 1] = data.data[4 * i + 2] = v; data.data[4 * i + 3] = 255; }
        c.putImageData(data, 0, 0);
        picture = canvas.toDataURL();
      } else return;                                                       // the still picture is good enough until then
      svg.append(el('image', { href: picture, x: L, y: .5, width: S, height: S, preserveAspectRatio: 'none' }));
      if (this.lines) {
        const k = S / 128, order = [...this.lines].sort((a, b) => a.xs - b.xs);
        order.forEach((l, i) => {
          const path = el('path', { d: `M${L + l.xs * k} ${.5 + l.ys * k}L${L + l.xe * k} ${.5 + l.ye * k}`, stroke: '#f00', 'stroke-width': 1, fill: 'none', pathLength: 1 });
          svg.append(path);
          if (animate) path.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], { duration: 260, delay: i * 110, fill: 'backwards' });
        });
      }
      const box = el('rect', { x: L, y: .5, width: S, height: S, fill: 'none', stroke: '#000', 'stroke-width': .5 });
      const ticks = el('g', { stroke: '#808080', 'stroke-width': .35 });
      for (let i = 1; i < 5; i++) { const a = S * i / 5; ticks.append(el('path', { d: `M${L + a} ${S + .5}v-4M${L + a} .5v4M${L} ${a}h4M${L + S} ${a}h-4` })); }
      svg.append(ticks, box,
        el('text', { x: L + S / 2, y: H - 2.5, 'text-anchor': 'middle', 'font-size': 9.96 }, 'one gate voltage'),
        el('text', { transform: `translate(9 ${S / 2}) rotate(-90)`, 'text-anchor': 'middle', 'font-size': 9.96 }, 'another gate voltage'));
      this.host.replaceChildren(svg);
    }
  };

  return {
    patch, stars, plot, map,
    onCaption(f) { say = f; },
    redraw() { for (const f of [patch, stars, plot, map]) if (f.host) f.draw(); }
  };
})();
