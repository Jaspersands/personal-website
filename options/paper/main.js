/* main.js
 *
 * Decides between sheets and a single column, runs the typesetter, and looks after everything a printed paper
 * cannot do: the outline, previews of whatever a link points to, footnotes that open in place on a phone,
 * the BibTeX buttons and the captions of the live figures.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (q, from = document) => from.querySelector(q);
  const $$ = (q, from = document) => [...from.querySelectorAll(q)];
  const paper = $('#paper'), stamp = $('.stamp'), outline = $('#outline'), button = $('#contents-button'), now = $('.now'), card = $('#card');
  const blocks = [...paper.children].filter(el => el !== stamp);          // the paper in reading order
  const PARAGRAPHS = 'p:not(.stamp):not(.tnote):not(.copy), figcaption, .itemize li, .enum li, .bib li';
  const BODY = 10.91, LEAD = 13.55;                                        // body type and leading in points

  /* ---------------------------------------------------------------- the shape of the page */

  /** One point in pixels, such that the lines of the text are a whole number of pixels apart. Safari cuts off the
   *  fraction, and on an ordinary screen the other browsers have to space such lines unevenly. */
  const unit = pixels => Math.ceil(pixels / LEAD * 1e5) / 1e5;

  function shapeOf(w, h) {
    if (w < 1000) return { sheets: false, u: 17 / BODY };
    const gap = 14, outlineWidth = 262, bar = 47;
    const make = (u, spread) => ({ sheets: true, spread, u, docked: w >= (spread ? 2 * 612 * u + gap : 612 * u) + outlineWidth + 36 });
    // two sheets side by side, but only if both fit whole: nobody wants to scroll back up to start the second one
    const whole = Math.min((h - 2 * gap) / 792, unit(23)), tight = Math.min(whole, (h - 2 * gap - bar) / 792);
    for (const most of [whole, tight]) {
      const u = unit(Math.floor(LEAD * most)), two = make(u, true);
      if (u * BODY >= 15.5 && w >= 2 * 612 * u + 3 * gap && (two.docked || most === tight)) return two;
    }
    return make(unit(w < 1400 ? 21 : w < 1600 ? 22 : 23), false);
  }

  let shape = { sheets: false, u: 17 / BODY }, sheets = [];                // before the first setting: the browser's own column
  const ready = () => root.classList.contains('ready');

  function layout(next = shapeOf(root.clientWidth, innerHeight), afresh = false) {
    closeCard();
    const from = keepPlace();
    const same = !afresh && shape.sheets && next.sheets;
    if (afresh) TeX.forget();
    shape = next;
    root.style.setProperty('--u', shape.u.toFixed(5) + 'px');
    root.classList.toggle('sheets', shape.sheets);
    root.classList.toggle('docked', !!shape.docked);
    paper.classList.toggle('flat', !shape.sheets);
    paper.classList.toggle('spread', !!shape.spread);
    // sheets are all the same shape at any size, so once they are cut only --u has to change
    if (!same) {
      try { if (shape.sheets) cutSheets(); else setColumn(); } catch (err) { console.warn('Typesetter:', err); plain(); }
      afterLayout();
    }
    root.classList.add('ready');
    width = root.clientWidth;
    if (from) returnTo(from);
    spy();
  }

  /** Put the paper back the way it came. */
  function gather() {
    for (const el of $$('.set', paper)) TeX.restore(el);
    for (const el of blocks) {
      el.classList.remove('here');
      if (el._parts) el.append(...el._parts);
    }
    paper.replaceChildren(stamp, ...blocks);
  }

  /** If the typesetter trips, the browser sets the same words in one ordinary column. */
  function plain() {
    gather();
    paper.classList.remove('galley', 'spread');
    paper.classList.add('flat');
    root.classList.remove('sheets', 'docked');
    shape = { sheets: false, u: 17 / BODY };
    root.style.setProperty('--u', shape.u.toFixed(5) + 'px');
    Figures.redraw();
  }

  function setColumn() {
    gather();
    paper.classList.remove('galley');
    cite(a => sectionOf(a));
    TeX.setParagraphs($$(PARAGRAPHS, paper));
    reserve();
    Figures.redraw();
  }

  function cutSheets() {
    let labels = null;
    // like LaTeX, run again until the page numbers in the references stop moving
    for (let run = 0; run < 4; run++) {
      gather();
      paper.classList.add('galley');
      if (labels === null) cite(() => null);
      TeX.setParagraphs($$(PARAGRAPHS, paper));
      if (!run) { Figures.redraw(); reserve(); }
      sheets = TeX.paginate(paper, blocks, shape.u);
      paper.classList.remove('galley');
      paper.replaceChildren(...sheets);
      sheets.forEach((s, i) => { s.id = 'page-' + (i + 1); });
      sheets[0].prepend(stamp);
      const now = cite(a => { const n = pageOf(a); return n && { key: n, text: n, href: '#page-' + n }; });
      if (now === labels) break;
      labels = now;
    }
  }

  const pageOf = el => { const s = el && el.closest('.sheet'); return s ? sheets.indexOf(s) + 1 : 0; };
  function sectionOf(el) {
    let block = el;
    while (block.parentNode !== paper) block = block.parentNode;
    for (; block; block = block.previousElementSibling) if (block.matches('h2')) {
      const no = $('.no', block);
      return no ? { key: no.textContent, text: no.textContent, href: '#' + block.id } : { key: block.id, text: block.textContent.toLowerCase(), href: '#' + block.id, plain: true };
    }
    return null;
  }

  /** "(Cited on pages 1 and 4.)" after every reference. Returns all of it as a string, to see whether it changed. */
  function cite(where) {
    let all = '';
    for (const li of $$('.bib li', paper)) {
      if (li._plain === undefined) li._plain = li._src === undefined ? li.innerHTML : li._src;
      const seen = new Map();
      for (const a of $$(`a.c[href="#${li.id}"]`, paper)) {
        const at = a.closest('.bib') ? null : where(a);
        if (at && !seen.has(at.key)) seen.set(at.key, at);
      }
      const link = at => `<a class="r" href="${at.href}">${at.text}</a>`;
      const join = list => list.length < 3 ? list.join(' and ') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
      const list = [...seen.values()];
      let text = '';
      if (list.length && shape.sheets) text = `Cited on page${list.length > 1 ? 's' : ''} ${join(list.map(link))}`;
      else if (list.length) {
        const plain = list.filter(at => at.plain && at.key === 'abstract').map(at => `the ${link(at)}`);
        const main = list.filter(at => /^\d/.test(at.key)), app = list.filter(at => /^[A-Z]$/.test(at.key));
        const parts = [...plain];
        if (main.length) parts.push(`Section${main.length > 1 ? 's' : ''}\u00a0${join(main.map(link))}`);
        if (app.length) parts.push(`${app.length > 1 ? 'Appendices' : 'Appendix'}\u00a0${join(app.map(link))}`);
        if (parts.length) text = 'Cited in ' + parts.join(' and in ');
      }
      li._src = li._plain + (text ? ` (${text}.)` : '');
      if (!li.classList.contains('set')) li.innerHTML = li._src;
      all += li._src;
    }
    return all;
  }

  function afterLayout() {
    for (const a of $$('.toc a')) {
      let pg = $('.pg', a);
      if (!pg) { pg = document.createElement('span'); pg.className = 'pg'; a.append(pg); }
      pg.textContent = shape.sheets ? pageOf($(a.hash)) || '' : '';
    }
    for (const fn of $$('.fn', paper)) fn.classList.add('js-fn');
    marks = null;
  }

  /* ---------------------------------------------------------------- captions that change */

  const live = document.createElement('div');
  live.className = 'sr';
  live.setAttribute('role', 'status');
  document.body.append(live);

  function rewrite(caption, html) {
    const t = document.createElement('template');
    t.innerHTML = caption._src === undefined ? caption.innerHTML : caption._src;
    $('.status', t.content).innerHTML = html;
    caption._src = t.innerHTML;
    const focus = document.activeElement && caption.contains(document.activeElement) ? document.activeElement.id : '';
    if (!caption.classList.contains('set')) caption.innerHTML = caption._src;
    if (root.classList.contains('ready')) TeX.setParagraphs([caption]);
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  Figures.onCaption((id, html) => {
    const caption = $('figcaption', document.getElementById(id).closest('figure'));
    rewrite(caption, html);
    live.textContent = html.replace(/<[^>]+>/g, '');
  });

  /** Leave room for the longest thing each caption can say, so that nothing below it ever moves. */
  const LONGEST = {
    patch: 'The decoder blamed the wrong qubits and was right anyway. The stored bit is right again.',
    stars: 'For <span class="m"><i>p</i> = 101</span>, two copies replace 101. Nothing is gained.',
    plot: 'Distance 15, cultivated magic states: 0.775.',
    map: 'The network says 4, the old counter 7. There are 4. Score after 12 maps: 11 to 7.'
  };
  function reserve() {
    for (const [id, text] of Object.entries(LONGEST)) {
      const caption = $('figcaption', document.getElementById(id).closest('figure')), now = caption._src;
      caption.style.minHeight = '';
      rewriteQuietly(caption, text);
      const h = caption.getBoundingClientRect().height;
      caption._src = now;
      TeX.setParagraphs([caption]);
      caption.style.minHeight = `calc(var(--u) * ${(h / shape.u).toFixed(2)})`;
    }
  }
  function rewriteQuietly(caption, html) {
    const t = document.createElement('template');
    t.innerHTML = caption._src;
    $('.status', t.content).innerHTML = html;
    caption._src = t.innerHTML;
    caption.classList.add('set');
    TeX.setParagraphs([caption]);
  }

  /* ---------------------------------------------------------------- words that are buttons */

  const ACTIONS = {
    'patch-decode': () => Figures.patch.decode(),
    'patch-clear': () => Figures.patch.clear(),
    'map-count': () => Figures.map.count(),
    'map-next': () => Figures.map.next()
  };
  document.addEventListener('click', e => {
    const act = e.target.closest('.act');
    if (!act) return;
    if (ACTIONS[act.id]) ACTIONS[act.id]();
    if (act.dataset.copy) copy(act);
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.act')) { e.preventDefault(); e.target.click(); }
  });

  async function copy(act) {
    const pre = $('pre', document.getElementById(act.dataset.copy));
    try { await navigator.clipboard.writeText(pre.textContent); act.textContent = 'copied'; live.textContent = 'Copied.'; } catch {
      const r = document.createRange(); r.selectNodeContents(pre);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      act.textContent = 'selected';
    }
    setTimeout(() => { act.textContent = 'copy'; }, 1800);
  }

  /* ---------------------------------------------------------------- previews */

  let owner = null, timer = 0, pointer = 'mouse';

  /** A copy of the thing a link points to, without ids or working parts. Null if there is nothing worth showing. */
  function preview(link) {
    if (link.matches('.undef')) {
      const box = document.createElement('div');
      const page = pageOf(link);
      box.innerHTML = `<p class="warn">LaTeX Warning: Citation \`vegetables' ${page ? `on page ${page} ` : ''}undefined on input line ${link.dataset.line}.</p><p class="but">There is, however, a photograph: <a class="r" href="#photo-7">Figure&nbsp;A.7</a>.</p>`;
      return box;
    }
    const target = link.hash && document.getElementById(link.hash.slice(1));
    if (!target || target.matches('h2, h3, .sheet, .bio') || !target.closest('#paper')) return null;
    const copy = target.cloneNode(true);
    if (target._src) { copy.innerHTML = target._plain || target._src; copy.classList.remove('set'); }
    for (const el of [copy, ...$$('*', copy)]) {
      const from = el === copy ? target : null;
      if (el.id) el.removeAttribute('id');
      el.removeAttribute('tabindex');
      if (el.matches('.set')) el.classList.remove('set');
      if (from) el.style.minHeight = '';
    }
    // paragraphs inside a theorem, note or caption go back to unset text
    $$('p, figcaption', target).forEach((p, i) => { if (p._src !== undefined) { const q = $$('p, figcaption', copy)[i]; q.innerHTML = p._src; q.style.minHeight = ''; } });
    $$('[id]', copy).forEach(el => el.removeAttribute('id'));
    $$('.status, .choose', copy).forEach(el => el.remove());
    $$('.act', copy).forEach(el => el.replaceWith(...el.childNodes));
    const box = document.createElement('div');
    if (target.matches('li')) {
      const p = document.createElement('p');
      p.className = 'ni';
      p.append(`[${link.hash.replace(/\D/g, '')}] `, ...copy.childNodes);
      box.append(p);
    } else if (target.matches('.fn')) { copy.classList.remove('js-fn', 'fn'); box.append(...copy.childNodes); }
    else { copy.classList.remove('here'); box.append(copy); }
    box._kind = target.matches('.wide') ? 'wide' : target.matches('figure') ? 'pic' : '';
    return box;
  }

  function openCard(link, touch) {
    const content = ready() && preview(link);
    if (!content) { closeCard(); return false; }
    clearTimeout(timer);
    owner = link;
    card.className = [content._kind, touch ? 'low' : ''].join(' ').trim();
    card.setAttribute('aria-label', 'Preview' + (link.matches('.c:not(.undef)') ? `: reference ${link.textContent}` : ''));
    card.replaceChildren(...content.childNodes);
    if (touch) {
      // whatever is too long scrolls, and the way out stays where it is
      const scroll = document.createElement('div'), go = document.createElement('p');
      scroll.className = 'scroll';
      scroll.append(...card.childNodes);
      go.className = 'go';
      go.innerHTML = `<a class="r" href="${link.hash}">Go there</a><a class="r" role="button" tabindex="0" data-close>Close</a>`;
      card.append(scroll, go);
    }
    card.style.left = card.style.top = card.style.width = card.style.maxHeight = '';
    card.hidden = false;
    const r = link.getBoundingClientRect(), over = r.top - 21, under = innerHeight - r.bottom - 21;
    const picture = content._kind === 'pic' && !touch && $('img, svg', card);
    if (picture) {
      // no taller than the space above or below the link
      const p = picture.getBoundingClientRect(), pad = card.clientWidth - p.width;
      card.style.width = Math.max(190, Math.min(p.width, (Math.max(over, under) - 96) * p.width / p.height)) + pad + 2 + 'px';
    }
    TeX.setParagraphs($$('p:not(.go):not(.warn):not(.but):not(.tnote), figcaption', card));
    if (touch) card.focus({ preventScroll: true });
    else {
      const c = card.getBoundingClientRect(), edge = root.classList.contains('docked') ? 268 : 8;
      const below = c.height <= under || under >= over, h = Math.min(c.height, below ? under : over);
      card.style.maxHeight = h + 1 + 'px';
      card.style.left = Math.max(edge, Math.min(r.left - 14, root.clientWidth - c.width - 12)) + scrollX + 'px';
      card.style.top = (below ? r.bottom + 9 : r.top - h - 9) + scrollY + 'px';
    }
    return true;
  }
  function closeCard() { clearTimeout(timer); if (!card.hidden) { card.hidden = true; card.replaceChildren(); } owner = null; }

  const LINK = '#paper a.c, #paper a.r:not(.act):not([role="radio"]), #card a.fm';
  document.addEventListener('pointerdown', e => {
    pointer = e.pointerType;
    if (!card.hidden && !e.target.closest('#card') && e.target.closest('a') !== owner) closeCard();
  });
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const link = e.target.closest(LINK);
    if (link && !link.closest('#card')) {
      if (link === owner) { clearTimeout(timer); return; }
      if (!shape.sheets && link.matches('.fm')) return;                    // those open in place
      clearTimeout(timer);
      timer = setTimeout(() => openCard(link, false), card.hidden ? 160 : 60);
    } else if (e.target.closest('#card')) clearTimeout(timer);
    else if (owner || timer) { clearTimeout(timer); timer = setTimeout(closeCard, 220); }
  });
  document.addEventListener('focusin', e => {
    const link = e.target.closest && e.target.closest(LINK);
    if (link && link.matches(':focus-visible') && !link.closest('#card') && (shape.sheets || !link.matches('.fm'))) openCard(link, false);
    else if (!e.target.closest('#card')) closeCard();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!card.hidden) closeCard();
    else if (root.classList.contains('open')) toggleOutline(false);
  });

  const visible = el => { const r = el.getBoundingClientRect(); return r.top > 0 && r.top + Math.min(r.height, innerHeight * .5) < innerHeight; };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { const back = owner; closeCard(); back?.focus({ preventScroll: true }); return; }
    const link = e.target.closest('a[href^="#"]');
    if (!link || !ready()) return;
    // a footnote in the single column opens under the line that carries its mark
    if (link.matches('.fm') && !shape.sheets) { e.preventDefault(); toggleNote(link); return; }
    const target = document.getElementById(link.hash.slice(1));
    // the first tap shows, the second one goes
    if (pointer !== 'mouse' && e.detail && link.matches(LINK) && link !== owner && target && !visible(target) && openCard(link, true)) { e.preventDefault(); return; }
    closeCard();
    toggleOutline(false);
    if (target) flash(target);
  });

  function flash(target) {
    if (target.matches('.sheet, h2, h3, header, figure, .bio')) return;
    target.classList.remove('flash');
    requestAnimationFrame(() => target.classList.add('flash'));
    setTimeout(() => target.classList.remove('flash'), 1500);
  }

  /* ---------------------------------------------------------------- footnotes in place */

  function toggleNote(mark) {
    const host = mark.closest('.opened, p, li, figcaption');
    const old = mark._note;
    if (old && old.isConnected) { old.remove(); mark.setAttribute('aria-expanded', 'false'); return; }
    const source = $('p', document.getElementById(mark.hash.slice(1)));
    const note = document.createElement('span'), text = document.createElement('span');
    note.className = 'opened';
    note.setAttribute('role', 'note');
    text.className = 'fnp';
    text.innerHTML = source._src === undefined ? source.innerHTML : source._src;
    $$('[id]', text).forEach(el => el.removeAttribute('id'));
    note.append(text);
    // each set line ends in a .bk; the first one after the mark closes the mark's own line
    const end = $$('.bk', host).find(b => mark.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING && !b.closest('.opened, a'));
    if (end) end.after(note); else host.append(note);
    TeX.setParagraphs([text]);
    mark._note = note;
    mark.setAttribute('aria-expanded', 'true');
  }

  /* ---------------------------------------------------------------- contents, and where the reader is */

  function toggleOutline(open = !root.classList.contains('open')) {
    if (open === root.classList.contains('open')) return;
    root.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.firstChild.textContent = open ? 'Close' : 'Contents';
    if (open) { closeCard(); outline.scrollTop = 0; $('a', outline).focus({ preventScroll: true }); }
    else if (outline.contains(document.activeElement)) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => toggleOutline());
  for (const moved of ['popstate', 'hashchange']) addEventListener(moved, () => toggleOutline(false));       // the Back button puts it away too

  const at = document.createElement('span');
  at.className = 'at';
  $('#toc-title').append(at);

  let marks = null, ticking = false;
  function spy() {
    ticking = false;
    if (!marks) marks = $$('.toc a').map(a => ({ a, el: document.getElementById(a.hash.slice(1)) })).filter(m => m.el);
    let current = null;
    const end = scrollY + innerHeight > root.scrollHeight - 4, line = innerHeight * (end ? 1 : .4);
    // two sheets side by side: whichever heading comes last in reading order and is above the line
    for (const m of marks) if (m.el.getBoundingClientRect().top < line) current = m;
    for (const m of marks) if (m === current) m.a.setAttribute('aria-current', 'true'); else m.a.removeAttribute('aria-current');
    // the running foot of the single column
    const no = current && $('b', current.a), title = current && marks.indexOf(current) ? $('.t', current.a).firstChild.data.trim() : paper.querySelector('h1').textContent;
    if (now.dataset.of !== title) { now.dataset.of = title; now.replaceChildren(...(no ? [no.cloneNode(true)] : []), title); }
    if (shape.sheets && shape.docked) {
      const n = sheets.findIndex(s => s.getBoundingClientRect().bottom > innerHeight * .4);
      at.textContent = `${(n < 0 ? sheets.length : n + 1)} / ${sheets.length}`;
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });

  /* ---------------------------------------------------------------- the reader's place */

  // Turning a phone or widening a window sets every line again. So remember which letter stands at the top of the
  // window (or how much of a picture has gone by) and put it back where it was.
  const UNITS = 'h1, h2, h3, p, figcaption, li, .eq, pre, tr, .plate, figure > img, .bio > img';
  const letters = node => node.data.replace(/\s+/g, '').length;
  const range = document.createRange(), boxOf = node => { range.selectNodeContents(node); return range.getBoundingClientRect(); };
  let width = root.clientWidth, place = null, idle = 0;

  /** The text of a block in order, also when the sheets have cut it in two. */
  function textOf(el) {
    const nodes = [];
    for (const part of [el, ...$$('.cont', paper).filter(c => c._of === el)]) {
      const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) if (!walk.currentNode.parentNode.closest('.opened')) nodes.push(walk.currentNode);
    }
    return nodes;
  }

  function keepPlace() {
    if (!ready() || root.clientWidth !== width) return place;              // the window has changed and the lines have not, so it is too late to look
    place = null;
    if (scrollY < 40) return place;
    const unit = $$(UNITS, paper).find(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.height; });
    if (!unit) return place;
    const el = unit._of || unit, r = unit.getBoundingClientRect();
    place = { el, y: r.top, gone: Math.max(0, -r.top / r.height) };
    if (unit.matches('img, .plate')) return place;
    let count = 0;
    for (const node of textOf(el)) {
      const b = boxOf(node);
      if (unit.contains(node) && b.height && b.bottom > 0) return place = { el, y: b.top, letter: count };
      count += letters(node);
    }
    return place;
  }

  function returnTo({ el, y, gone, letter }) {
    let r = el.getBoundingClientRect();
    if (letter === undefined) y = gone ? -gone * r.height : y;
    else for (const node of textOf(el)) {
      letter -= letters(node);
      if (letter < 0) { r = boxOf(node); break; }
    }
    scrollBy({ top: r.top - y, behavior: 'instant' });
  }
  addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(keepPlace, 150); }, { passive: true });

  /* ---------------------------------------------------------------- start */

  let wait = 0;
  addEventListener('resize', () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (!ready()) return;
      const next = shapeOf(root.clientWidth, innerHeight);
      // a phone's address bar changes the height all the time; only the width matters to a column
      if (!next.sheets && !shape.sheets && root.clientWidth === width) return;
      layout(next);
    }, 120);
  });

  // Printing always uses sheets. Ordinary paper is 612 by 792 points, and a point is 4/3 of a pixel.
  let before = null;
  addEventListener('beforeprint', () => { if (!shape.sheets) { before = shape; layout({ sheets: true, u: 4 / 3 }); } });
  addEventListener('afterprint', () => { if (before) { before = null; layout(); } });

  $$('.gallery, .bib, .enum, .itemize', paper).forEach(el => { el._parts = [...el.children]; });
  $$('a.c:not(.undef)', paper).forEach(a => a.setAttribute('aria-label', 'Reference ' + a.textContent));
  Figures.stars.host = $('#stars');
  Figures.plot.host = $('#plot');
  function start() {
    layout();
    const visit = performance.getEntriesByType('navigation')[0];
    if (location.hash && (!visit || visit.type === 'navigate')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    // the decoder and the networks are fetched when their figures are nearly on screen
    const jobs = { patch: Figures.patch, map: Figures.map };
    const near = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        near.unobserve(e.target);
        Promise.resolve(jobs[e.target.id].start(e.target)).catch(err => console.warn('Figure not started:', err));
      }
    }, { rootMargin: '700px 0px' });
    Object.keys(jobs).forEach(id => near.observe(document.getElementById(id)));
  }

  const faces = ['400 17px "LM 10"', 'italic 400 17px "LM 10"', '700 17px "LM 10"', '400 17px "LM 9"', 'italic 400 17px "LM 9"', '700 17px "LM 9"', '400 17px "LM 8"', '400 17px "LM 12"', '700 17px "LM 12"', '400 17px "LM 17"', '400 17px "LM Math"', '400 17px "LM Symbols"', '400 17px "LM Mono"'];
  const arrived = Promise.allSettled(faces.map(f => document.fonts.load(f)));
  Promise.race([arrived, new Promise(r => setTimeout(r, 1500))]).then(start);
  // on a slow line the paper is first set in a stand-in, and again when the real letters come
  arrived.then(() => { if (ready()) layout(undefined, true); });
})();
