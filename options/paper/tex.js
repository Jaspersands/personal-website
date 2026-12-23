/* tex.js
 *
 * A small TeX, in three parts:
 *
 *   1. hyphenate()     Frank Liang's algorithm, on the patterns in hyphen.js
 *   2. setParagraph()  Knuth and Plass's total-fit line breaking (The TeXbook, chapter 14)
 *   3. paginate()      sheets with floats, footnotes, widow control and page numbers
 *
 * The browser still draws all the text. This file only decides where lines and pages end and how wide the
 * spaces are, so the words stay selectable, searchable and readable by a screen reader. If it never runs,
 * style.css sets the same words as one plain justified column.
 */
const TeX = (() => {
  'use strict';

  /* ---------------------------------------------------------------- 1. hyphenation */

  const trie = {};
  for (const [size, run] of Object.entries(window.HYPHEN_PATTERNS || {})) {
    for (let i = 0; i < run.length; i += +size) {
      let node = trie, points = [], digit = 0;
      for (const ch of run.substr(i, +size)) {
        if (ch >= '0' && ch <= '9') { digit = +ch; continue; }
        points.push(digit); digit = 0;
        node = node[ch] || (node[ch] = {});
      }
      points.push(digit);
      node.points = points;
    }
  }

  // Plain TeX's exceptions, plus names that should stay in one piece.
  const known = new Map(Object.entries({
    associate: 'as-so-ciate', project: 'project', projects: 'projects', present: 'present', table: 'ta-ble',
    jasper: 'jasper', sands: 'sands', imran: 'imran', bonner: 'bonner', azure: 'azure', papciak: 'papciak',
    diraq: 'diraq', sydney: 'sydney', nutella: 'nutella', ketchup: 'ketchup', photograph: 'pho-to-graph',
    photographs: 'pho-to-graphs', unaided: 'un-aided', bicycle: 'bi-cy-cle', decoder: 'de-coder', decoders: 'de-coders',
    section: 'section', sections: 'sections', appendix: 'appendix', theorem: 'theorem', corollary: 'corollary',
    author: 'author', authors: 'authors', columbia: 'columbia', google: 'google'
  }).map(([word, cut]) => [word, cut.split('-').map(part => part.length)]));

  /** hyphenate('quantum') -> [4, 3]: the lengths of the pieces it may be cut into. */
  function hyphenate(word) {
    const key = word.toLowerCase();
    if (known.has(key)) return known.get(key);
    const w = '_' + key + '_', points = new Array(w.length + 1).fill(0);
    for (let i = 0; i < w.length; i++) {
      let node = trie;
      for (let j = i; j < w.length && (node = node[w[j]]); j++) {
        if (node.points) node.points.forEach((p, k) => { if (p > points[i + k]) points[i + k] = p; });
      }
    }
    const pieces = [];
    let from = 0;
    for (let i = 2; i <= key.length - 3; i++) {
      if (points[i + 1] % 2) { pieces.push(i - from); from = i; }
    }
    pieces.push(key.length - from);
    known.set(key, pieces);
    return pieces;
  }

  /* ---------------------------------------------------------------- 2. paragraphs */

  // Widths are measured at 1000px, where they come out in thousandths of an em and nothing is rounded.
  const ctx = document.createElement('canvas').getContext('2d');
  const widths = new Map();
  let currentFont = '';
  function measure(font, text) {
    const key = font + '|' + text;
    let w = widths.get(key);
    if (w === undefined) {
      if (font !== currentFont) { ctx.font = font; currentFont = font; }
      w = ctx.measureText(text).width / 1000;
      widths.set(key, w);
    }
    return w;
  }

  /** New letters have arrived, so every width has to be measured again. */
  function forget() { widths.clear(); currentFont = ctx.font = '10px serif'; }

  function fontOf(el) {
    const s = getComputedStyle(el);
    return {
      font: `${s.fontStyle} ${s.fontWeight} 1000px ${s.fontFamily}`,
      size: parseFloat(s.fontSize),
      whole: s.whiteSpace === 'nowrap' && !el.matches('.tt'),
      url: el.matches('.tt, .doi, .act')                                  // broken like an address: between words, never inside one
    };
  }

  const ATOM = 'sup, sub, img, .m, .latex, .qed, .whole';

  /**
   * Turn a paragraph into TeX's list of boxes, glue and penalties.
   *   box   {w}                 something that cannot be divided
   *   glue  {w, y, z}           a space that can stretch by y and shrink by z
   *   pen   {w, p, flag}        a place where the line may end, at a price; w is the width of the hyphen
   * Each one remembers the piece of the document it came from. `em` is the measure, in em.
   */
  function itemize(el, em) {
    const items = [];
    // TeX makes the space after a sentence a third wider and three times quicker to stretch. In a narrow column that would be a hole.
    const eager = em < 26 ? 1 : em < 38 ? 2 : 3;
    const indent = parseFloat(getComputedStyle(el).textIndent) || 0;
    if (indent) items.push({ t: 'box', w: indent });

    const walk = (parent, style) => {
      for (const node of parent.childNodes) {
        if (node.nodeType === 3) addText(node, style);
        else if (node.nodeType === 1) {
          if (node.matches('.qed')) {
            while (items[items.length - 1].t === 'glue') items.pop();
            // \qed: at the right edge, on a line of its own only if there is no room
            items.push({ t: 'pen', w: 0, p: 9999, before: node }, { t: 'box', w: 0 }, { t: 'pen', w: 0, p: 10000 },
              { t: 'glue', w: style.size, y: 1e6, z: 0, fil: true },
              { t: 'box', w: node.getBoundingClientRect().width, node, atom: true });
          } else if (node.matches(ATOM)) {
            const s = getComputedStyle(node);
            let w = node.getBoundingClientRect().width + parseFloat(s.marginLeft) + parseFloat(s.marginRight);
            if (node.matches('.rigid')) w -= overhang(el);
            items.push({ t: 'box', w, node, atom: true });
          } else walk(node, fontOf(node));
        }
      }
    };

    const addText = (node, { font, size, whole, url }) => {
      const text = node.data.replace(/[ \t\r\n]+/g, ' ');
      if (text !== node.data) node.data = text;
      const space = measure(font, ' ') * size;
      let at = 0;
      for (const token of text.split(/([ \u00a0])/)) {
        const a = at, b = at += token.length;
        if (!token) continue;
        if (token === ' ' || token === '\u00a0') {
          const last = items[items.length - 1];
          if (!last || (last.t === 'glue' && !last.fil)) continue;
          const before = sentenceEnd(node, a);
          const glue = { t: 'glue', w: space, y: space / 2, z: space / 3, node, a, b, size, extra: 0 };
          if (before === '.') { glue.w += space / 3; glue.y *= eager; glue.z /= 3; glue.extra = space / 3; }
          else if (before === ':') { glue.w += space / 3; glue.y *= Math.min(eager, 2); glue.z /= 2; glue.extra = space / 3; }
          else if (before === ',') { glue.y *= 1.25; glue.z /= 1.25; }
          if (token === '\u00a0' || whole) items.push({ t: 'pen', w: 0, p: 10000 });
          if (token === '\u00a0' && !whole) glue.tie = true;
          items.push(glue);
          continue;
        }
        if (whole) { items.push({ t: 'box', w: measure(font, token) * size, node, a, b, size }); continue; }
        // cut the token where it may be cut: after its own hyphens and dashes, or where the patterns say
        const cuts = [];
        // (an address may be cut after a stop or a slash, as \url does it, and is never hyphenated)
        const parts = token.match(url ? /.+?(?:\/|[a-z]\.)(?=\w)|.+$/g : /.+?[a-z0-9][-–](?=\w)|.+$/gi);
        let offset = 0;
        for (const part of parts) {
          const letters = !url && parts.length === 1 && /[A-Za-z]{5,}/.exec(part);
          if (letters && !/[/.@_\d]/.test(part.slice(0, letters.index + letters[0].length))) {
            let c = letters.index;
            const pieces = hyphenate(letters[0]);
            pieces.slice(0, -1).forEach(n => cuts.push({ at: c += n, hyphen: true, proper: /^[A-Z]/.test(letters[0]) }));
          }
          offset += part.length;
          if (offset < token.length) cuts.push({ at: offset, hyphen: false });
        }
        let from = 0, done = 0;
        for (const cut of [...cuts, { at: token.length, end: true }]) {
          const head = token.slice(0, cut.at), w = measure(font, head) * size;
          items.push({ t: 'box', w: w - done, node, a: a + from, b: a + cut.at, size });
          if (!cut.end) items.push({
            t: 'pen', p: cut.proper ? 1000 : 50, flag: true, hyphen: cut.hyphen, node, at: a + cut.at,
            w: cut.hyphen ? measure(font, head + '-') * size - w : 0
          });
          done = w; from = cut.at;
        }
      }
    };

    // What kind of stop comes before the space at position a? Looks back through ) ” ] and into neighbouring elements.
    const sentenceEnd = (node, a) => {
      let before = node.data.slice(0, a), n = node;
      while (before.length < 4 && n) {
        while (n && !n.previousSibling && n.parentNode !== el) n = n.parentNode;
        n = n && n.previousSibling;
        if (n && n.nodeType <= 3) before = n.textContent + before;
        if (n && n.nodeType === 1 && n.matches('sup')) before = before.slice(n.textContent.length);
      }
      const m = /([A-Za-z0-9%)\]”’])?([.?!:,])[)\]”’]*$/.exec(before);
      if (!m) return '';
      if (m[2] === ',' || m[2] === ':') return m[2];
      // "Dr." and initials are not the end of a sentence; TeX assumes a capital before the stop means an initial
      return /[A-Z]\.$/.test(before) || /\b(Dr|al|St|vs)\.$/.test(before) ? '' : '.';
    };

    walk(el, fontOf(el));
    while (items.length && items[items.length - 1].t === 'glue' && !items[items.length - 1].fil) items.pop();
    if (!items.some(i => i.fil)) items.push({ t: 'pen', w: 0, p: 10000 }, { t: 'glue', w: 0, y: 1e6, z: 0, fil: true });
    items.push({ t: 'pen', w: 0, p: -10000 });
    return items;
  }

  /** How far the overfull line sticks out: enough to notice, not enough to leave the paper. */
  const overhang = el => Math.min(15, Math.max(8, parseFloat(getComputedStyle(el).fontSize) * .75));

  /**
   * The best way to break a paragraph, taken as a whole. Returns the breakpoints as {i, r}: the item where the line
   * ends and how far its spaces must stretch (r > 0) or shrink (r < 0). Demerits are TeX's. With `ties` a line may
   * even end between "Section" and "5", which is still better than a hole.
   */
  function breakLines(items, widthOf, { tolerance, hyphens, ties = false, emergency = 0 }) {
    const plain = typeof widthOf === 'number', lineWidth = plain ? () => widthOf : widthOf;
    const start = { i: -1, line: 0, fit: 2, w: 0, y: 0, z: 0, cost: 0, prev: null, flag: false };
    let active = [start], w = 0, y = 0, z = 0;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const legal = it.t === 'pen' ? it.p < 10000 && (hyphens || !it.flag || !it.hyphen)
        : it.t === 'glue' && !it.fil && i > 0 && (items[i - 1].t === 'box' || (ties && it.tie));
      if (legal) {
        const price = it.t === 'pen' ? it.p : it.tie ? 1000 : 0, tail = it.t === 'pen' ? it.w : 0;
        const best = new Map();                                           // one per looseness, and per line while widths differ
        const still = [];
        let rescue = null;
        for (const a of active) {
          const natural = w - a.w + tail, slack = lineWidth(a.line) - natural;
          const stretch = y - a.y + emergency, shrink = z - a.z;
          let r = 0;
          if (slack > 0) r = stretch > 0 ? slack / stretch : 1e4;
          else if (slack < 0) r = shrink > 0 ? slack / shrink : -1e4;
          const forced = price === -10000;
          if (r < -1 || forced) { if (r < -1) rescue = a; } else still.push(a);
          if (r < -1.0001) continue;
          const true_r = r > 0 ? slack / Math.max(y - a.y, 1e-9) : r;       // the emergency stretch is only pretend
          const bad = Math.min(1e4, 100 * Math.abs(r) ** 3);
          if (bad > tolerance) { if (forced) rescue = rescue || a; continue; }
          let d = (10 + bad) ** 2;
          if (price >= 0) d = (10 + bad + price) ** 2; else if (price > -10000) d -= price * price;
          if (it.flag && a.flag) d += 10000;
          if (forced && a.flag) d += 5000;
          const fit = r < -.5 ? 3 : r <= .5 ? 2 : r <= 1 ? 1 : 0;
          if (Math.abs(fit - a.fit) > 1) d += 10000;
          d += a.cost;
          const key = plain ? fit : a.line * 4 + fit;
          if (!best.has(key) || d < best.get(key).cost) best.set(key, { cost: d, prev: a, r: true_r, fit });
        }
        if (!best.size && !still.length) {
          if (tolerance < 1e4) return null;                       // try again with more patience
          const a = rescue || active[active.length - 1];          // an overfull line, as TeX would
          best.set(2, { cost: a.cost + 1e8, prev: a, r: -1, fit: 2 });
        }
        active = still;
        // the next line starts after any glue that follows the break
        let nw = w, ny = y, nz = z;
        for (let j = i; j < items.length && items[j].t !== 'box' && !(j > i && items[j].t === 'pen' && items[j].p === -10000); j++) {
          if (items[j].t === 'glue') { if (items[j].fil) break; nw += items[j].w; ny += items[j].y; nz += items[j].z; }
        }
        for (const b of best.values()) {
          active.push({ i, line: b.prev.line + 1, fit: b.fit, w: nw, y: ny, z: nz, cost: b.cost, prev: b.prev, r: b.r, flag: !!it.flag });
        }
        if (price === -10000) {
          let end = null;
          for (const a of active) if (a.i === i && (!end || a.cost < end.cost)) end = a;
          const list = [];
          for (let a = end; a && a.prev; a = a.prev) list.unshift({ i: a.i, r: a.r });
          return list;
        }
      }
      if (it.t === 'box') w += it.w;
      else if (it.t === 'glue') { w += it.w; y += it.y; z += it.z; }
    }
    return null;
  }

  /** Patience grows with each pass, and grows faster in the narrow column of a phone. */
  function bestBreaks(items, width, em, size) {
    const ties = em < 38;
    return (em >= 26 && breakLines(items, width, { tolerance: 100, hyphens: false }))
      || breakLines(items, width, { tolerance: 200, hyphens: true })
      || breakLines(items, width, { tolerance: 800, hyphens: true })
      || breakLines(items, width, { tolerance: 2500, hyphens: true, ties, emergency: size })
      || breakLines(items, width, { tolerance: 1e4, hyphens: true, ties, emergency: size * 2 });
  }

  const span = (cls, text) => {
    const s = document.createElement('span');
    s.className = cls;
    if (text) s.textContent = text;
    return s;
  };

  /**
   * Write the chosen breaks back into the paragraph. Returns the number of lines. A line that would need spaces of
   * more than .7em is given ordinary ones and ends short; in a `ragged` paragraph they all do.
   */
  function apply(el, items, breaks, width, { centred, ragged }) {
    const actions = new Map();                                    // text node -> [{a, b, kind, space}]
    const push = (node, action) => { if (!actions.has(node)) actions.set(node, []); actions.get(node).push(action); };
    let from = 0;
    breaks.forEach(({ i: stop, r }, n) => {
      while (n > 0 && from < stop && (items[from].t === 'glue' || (items[from].t === 'pen' && items[from].p > -10000)) && !items[from].fil) from++;
      const one = centred && breaks.length === 1;
      // what microtype does for pdfTeX: once the spaces have stretched enough, the letters give a little too
      let letters = 0, stretch = 0, track = 0;
      if (r > 1 && !ragged && !one) {
        for (let j = from; j < stop; j++) { const it = items[j]; if (it.node && !it.atom && it.t !== 'pen') letters += (it.b - it.a) * it.size; if (it.t === 'glue') stretch += it.y; }
        track = Math.min((r - 1) * stretch / letters, .015);                  // in em
        r -= track * letters / stretch;
      }
      if (r > 0) r = ragged || one ? 0 : r > 2.2 ? 1 : r;
      for (let j = from; j <= stop; j++) {
        const it = items[j];
        if (j === stop) {
          if (it.t === 'glue') push(it.node, { a: it.a, b: it.b, kind: 'break' });
          else if (it.flag) push(it.node, { a: it.at, b: it.at, kind: it.hyphen ? 'hyphen' : 'cut' });
          else if (it.before) { const b = span('bk'); b.append(document.createElement('wbr')); it.before.before(b); }
          break;
        }
        if (it.t === 'box' && it.node && !it.atom) push(it.node, { a: it.a, b: it.b, kind: 'text', line: n, track });
        if (it.t === 'glue' && it.node) {
          const space = it.extra + r * (r < 0 ? it.z : it.y);
          push(it.node, { a: it.a, b: it.b, kind: 'space', line: n, track, space: +(space / it.size).toFixed(4) });
        }
        if (it.fil && items[j + 1] && items[j + 1].atom && !one) {
          // the filled space before the proof box
          let natural = 0;
          for (let k = from; k < stop; k++) natural += items[k].w && items[k].t !== 'pen' ? items[k].w : 0;
          items[j + 1].node.style.marginLeft = Math.max(0, width - natural + it.w) / it.w + 'em';
        }
      }
      from = stop + (items[stop].t === 'pen' ? 1 : 0);
    });

    for (const [node, list] of actions) {
      const out = document.createDocumentFragment();
      let run = null;
      const flush = () => {
        if (!run) return;
        const s = span('ln', run.text);
        if (run.space) s.style.wordSpacing = run.space + 'em';
        if (run.track) s.style.letterSpacing = run.track.toFixed(4) + 'em';
        out.append(s);
        run = null;
      };
      for (const act of list) {
        const text = node.data.slice(act.a, act.b);
        if (act.kind === 'break') { flush(); out.append(span('bk', ' ')); continue; }
        if (act.kind === 'hyphen' || act.kind === 'cut') {
          flush();
          if (act.kind === 'hyphen') out.append(span('hy'));
          const b = span('bk'); b.append(document.createElement('wbr')); out.append(b);
          continue;
        }
        if (run && (run.line !== act.line || (act.space !== undefined && run.space !== undefined && run.space !== act.space))) flush();
        if (!run) run = { text: '', line: act.line, space: act.space, track: act.track };
        run.text += act.kind === 'space' ? ' ' : text;                 // nothing breaks in a set line, so a tie is just a space
        if (act.space !== undefined) run.space = act.space;
      }
      flush();
      node.replaceWith(out);
    }
    el.classList.add('set');
    return breaks.length;
  }

  /** Remember the words as they were, so that a paragraph can be set again at another width. */
  const remember = el => { if (el._src === undefined) el._src = el.innerHTML; };
  function restore(el) {
    if (el._src === undefined || !el.classList.contains('set')) return;
    el.innerHTML = el._src;
    el.classList.remove('set');
  }

  /**
   * Set a group of paragraphs. All the measuring happens first and all the writing after it, so the
   * browser lays the page out once instead of once per paragraph.
   */
  function setParagraphs(list) {
    list.forEach(el => { remember(el); restore(el); });
    const jobs = list.map(el => {
      const s = getComputedStyle(el);
      const width = el.getBoundingClientRect().width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const size = parseFloat(s.fontSize), em = width / size, centred = el.matches('figcaption');
      return { el, width, size, em, beside: beside(el, width, parseFloat(s.lineHeight)), centred, ragged: centred && em < 18, skip: s.textAlign !== 'justify' && !centred };
    }).filter(job => job.width > 40 && !job.skip);
    for (const job of jobs) job.el.style.textAlign = 'left';           // or the browser has already stretched the formulas
    for (const job of jobs) job.items = itemize(job.el, job.em);
    for (const job of jobs) job.el.style.textAlign = '';
    for (const job of jobs) job.breaks = bestBreaks(job.items, job.beside || job.width, job.em, job.size);
    for (const job of jobs) {
      const { el, items, breaks, width } = job;
      if (!breaks) continue;
      const lines = apply(el, items, breaks, width, job);
      if (job.centred) el.classList.toggle('one', lines === 1);
      if (el.querySelector('.rigid')) markOverfull(el);
    }
  }

  /** Text beside a floated picture: the first few lines are shorter. */
  function beside(el, width, leading) {
    const pic = el.previousElementSibling;
    if (!pic || !pic.matches('img') || getComputedStyle(pic).float !== 'left' || getComputedStyle(el.parentNode).display === 'flex') return null;
    const p = pic.getBoundingClientRect(), gap = parseFloat(getComputedStyle(pic).marginRight);
    const lines = Math.ceil((p.bottom - el.getBoundingClientRect().top) / leading - .01);
    return line => line < lines ? width - p.width - gap : width;
  }

  /** TeX's black bar at the end of a line that would not fit. */
  function markOverfull(el) {
    const right = el.getBoundingClientRect().right;
    let last = null;
    for (const s of el.querySelectorAll('.ln, .m')) if (s.getBoundingClientRect().right > right + 3) last = s;
    if (last) { const bar = span('overfullrule'); bar.setAttribute('aria-hidden', 'true'); last.after(bar); }
  }

  /* ---------------------------------------------------------------- 3. pages */

  /**
   * Fill sheets with a galley. `blocks` are the paper's own blocks in reading order, already set to the measure and
   * lying in `galley`. Floats go to the top of the page that mentions them, or the next one; footnotes go to
   * the foot of the page that carries their mark. Returns the sheets.
   */
  function paginate(galley, blocks, u) {
    const H = 646.5 * u, GAP = 19.5 * u, NOTE_SKIP = 11 * u;                // the skip includes the rule
    const box = el => el.getBoundingClientRect();
    const zero = box(galley).top;

    // 3a. Read every size once.
    const flow = [];
    const float = f => ({ el: f, h: box(f).height, place: f.dataset.place || 't' });
    const noteOf = mark => { const el = document.getElementById(mark.hash.slice(1)); return { el, h: box(el).height, after: [...el.querySelectorAll('a.fm')].map(noteOf) }; };
    for (const el of blocks) {
      if (el.matches('.fn')) continue;
      if (el.matches('figure')) { flow.push({ float: float(el) }); continue; }
      const parts = el.matches('.bib, .gallery, .enum, .itemize') ? [...el.children] : [el];
      parts.forEach((part, nth) => {
        const r = box(part), item = { el: part, shell: part === el ? null : el, nth, top: r.top - zero, bottom: r.bottom - zero, h: r.height, marks: [] };
        if (part.matches('p, li')) {
          item.lines = Math.max(1, Math.round(r.height / parseFloat(getComputedStyle(part).lineHeight)));
          item.lh = r.height / item.lines;                                 // as set, not as asked for: Safari drops the fraction
        }
        for (const mark of part.querySelectorAll('a.fm')) item.marks.push({ line: item.lh ? Math.floor((box(mark).top - r.top) / item.lh + .3) : 0, note: noteOf(mark) });
        item.keep = part.matches('h2, h3, .keep, .thm:has(+ .proof)');     // never the last thing on a page
        item.glued = part.matches('.eq');
        item.brk = part.dataset.page === 'new';
        flow.push(item);
      });
    }
    const text = flow.filter(f => !f.float);
    text.forEach((it, i) => { it.gap = i ? it.top - text[i - 1].bottom : 0; it.next = text[i + 1]; });

    // 3b. Decide what goes where. Nothing moves yet.
    const pages = [];
    let page, waiting = [];
    const room = () => H - page.used - page.notes;
    const newPage = () => {
      page = { top: [], bottom: [], flow: [], fn: [], used: 0, notes: 0, floats: 0 };
      pages.push(page);
      while (waiting.length) {
        const f = waiting[0], cost = f.h + GAP;
        if (page.floats && (page.floats + cost > H * .72 || page.top.length >= 2)) break;
        page.top.push(waiting.shift().el); page.used += cost; page.floats += cost;
      }
    };
    const noteCost = (note, first) => note.h + (first ? NOTE_SKIP : 0) + note.after.reduce((s, n) => s + noteCost(n, false), 0);
    const addNote = note => { page.notes += noteCost(note, !page.fn.length); (function put(n) { page.fn.push(n.el); n.after.forEach(put); })(note); };
    const pending = (it, a, b) => it.marks.filter(m => m.line >= a && m.line < b);
    const cost = notes => notes.reduce((s, m, i) => s + noteCost(m.note, !page.fn.length && i === 0), 0);
    // the least that must stay with a heading: two lines, or the whole of a block that cannot be split, and their notes
    const least = it => {
      if (!it) return 0;
      const n = it.lines > 3 ? 2 : Infinity;
      return it.gap + (n === 2 ? 2 * it.lh : it.h) + cost(pending(it, 0, n)) + (it.keep ? least(it.next) : 0);
    };

    newPage();
    for (const it of flow) {
      if (it.float) {
        const f = it.float, need = f.h + GAP;
        if (f.place === 'h' && need + GAP <= room()) { page.flow.push({ el: f.el, here: true }); page.used += f.h + GAP * 1.6; continue; }
        if (f.place === 'b' && need <= room()) { page.bottom.push(f.el); page.used += need; continue; }
        if (f.place === 't' && !waiting.length && need <= room() && page.top.length < 2) { page.top.push(f.el); page.used += need; page.floats += need; continue; }
        waiting.push(f);
        continue;
      }
      if (it.brk && page.flow.length) newPage();
      const gap = page.flow.length ? it.gap : 0;
      const follow = it.next && it.next.glued ? it.next.gap + it.next.h : 0;
      if (it.lines && it.lines > 3) {
        // a paragraph: as many lines as fit, never one alone at the foot or the head of a page
        let done = 0;
        while (done < it.lines) {
          const lead = done || !page.flow.length ? 0 : it.gap;
          let n = it.lines - done;
          const fits = k => lead + k * it.lh + cost(pending(it, done, done + k)) + (done + k === it.lines ? follow : 0) <= room() + .5;
          while (n > 0 && !fits(n)) n--;
          const left = it.lines - done - n;
          if (left === 1) n--;
          if (n < 2 && it.lines - done > n) { if (page.flow.length || page.top.length) { newPage(); continue; } n = Math.max(n, 2); }
          pending(it, done, done + n).forEach(m => addNote(m.note));
          page.flow.push({ el: it.el, shell: it.shell, nth: it.nth, from: done, to: done + n, of: it.lines });
          page.used += lead + n * it.lh;
          done += n;
          if (done < it.lines) newPage();
        }
        continue;
      }
      const need = gap + it.h + cost(it.marks) + (it.keep ? least(it.next) : follow);
      if (need > room() + .5 && page.flow.length) newPage();
      page.used += (page.flow.length ? it.gap : 0) + it.h;
      it.marks.forEach(m => addNote(m.note));
      page.flow.push({ el: it.el, shell: it.shell, nth: it.nth });
    }
    while (waiting.length) newPage();

    // 3c. Cut the galley up.
    const sheets = pages.map((p, n) => {
      const sheet = document.createElement('section');
      sheet.className = 'sheet';
      sheet.setAttribute('aria-label', `Page ${n + 1} of ${pages.length}`);
      const body = document.createElement('div');
      body.className = 'text';
      if (p.top.length) { const t = document.createElement('div'); t.className = 'tops'; t.append(...p.top); body.append(t); }
      const column = document.createElement('div');
      column.className = 'flow';
      let shell = null;
      for (const piece of p.flow) {
        let el = piece.el;
        if (piece.from) { el = piece.el._rest; }
        if (piece.to && piece.to < piece.of) el._rest = splitAfter(el, piece.to - piece.from);
        if (piece.el !== el && piece.to < piece.of) piece.el._rest = el._rest;
        if (piece.here) el.classList.add('here');
        if (piece.shell) {
          if (!shell || shell._of !== piece.shell) {
            shell = piece.shell.cloneNode(false);
            shell.removeAttribute('id');
            shell.style.counterReset = 'item ' + (piece.nth + (piece.from ? 1 : 0));      // go on counting where the last page stopped
            shell._of = piece.shell;
            column.append(shell);
          }
          shell.append(el);
        } else { shell = null; column.append(el); }
      }
      body.append(column);
      const foot = document.createElement('div');
      foot.className = 'foot';
      foot.append(...p.bottom);
      if (p.fn.length) { const notes = document.createElement('div'); notes.className = 'notes'; notes.append(...p.fn); foot.append(notes); }
      if (foot.childNodes.length) body.append(foot);
      const folio = document.createElement('div');
      folio.className = 'folio';
      folio.textContent = n + 1;
      folio.setAttribute('aria-hidden', 'true');
      sheet.append(body, folio);
      return sheet;
    });
    return sheets;
  }

  /** Split a set paragraph after its nth line; returns the second half. */
  function splitAfter(el, n) {
    const mark = el.querySelectorAll('.bk')[n - 1];
    const range = document.createRange();
    range.setStartAfter(mark);
    range.setEnd(el, el.childNodes.length);
    const rest = el.cloneNode(false);
    rest.removeAttribute('id');
    rest.classList.add('cont');
    rest._of = el._of || el;
    rest.append(range.extractContents());
    return rest;
  }

  return { hyphenate, setParagraphs, restore, paginate, forget };
})();
