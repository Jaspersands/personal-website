/* Jasperpedia: turns one long page of articles into something that behaves like a wiki.
   Without this file every article is still on the page, one after another. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement,
    main = $('#content');
  const phone = matchMedia('(max-width: 719px)'),
    calm = matchMedia('(prefers-reduced-motion: reduce)'),
    hover = matchMedia('(hover: hover) and (pointer: fine)');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"></use></svg>`;
  const el = html => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  const slug = s =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const PROTECTED = 'This page is semi-protected so that only Jasper can edit it.';

  /* ---------- the articles ---------- */
  const articles = $$('.article:not(.is-special)').map(a => ({
    id: a.id,
    node: a,
    title: a.dataset.full,
    desc: a.dataset.desc,
    img: a.dataset.img
  }));
  const byId = new Map(articles.map(a => [a.id, a]));
  const redirects = JSON.parse($('#redirects').textContent);
  const real = articles.filter(a => !/^(talk-|user-|main-page|about|appeal)/.test(a.id));
  const kind = p => (p?.white ? ' on-white' : '') + (p?.drawing ? ' drawing' : '');
  const picture = (img, size = '') =>
    !img
      ? null
      : /^fig-/.test(img)
        ? {
            src: `img/${{ 'fig-star': 'star', 'fig-patch': 'patch', 'fig-ft': 'ft', 'fig-cross': 'crosses', 'fig-swap': 'sasper-jands', 'fig-qwordle': 'qwordle', 'fig-143': 'number-143', 'fig-gross': 'gross', 'fig-disk': 'disk', 'fig-surprise': 'surprise' }[img]}.svg`,
            white: true,
            drawing: true
          }
        : img === 'csm-map' && !size
          ? { src: 'img/csm-map.png' }
          : img === 'stare'
            ? { src: 'img/stare.webp' }
            : { src: `img/${size}${img}.webp`, white: img === 'stone' };
  // the words of an article, for searching and counting; captions and the summary table go last, so that sentences are quoted first
  const NOT_PROSE =
    '.ref, .fix, .edit, svg, .fig, .toc, .page-head, .navbox, .cats, .infobox-caption, .ambox, .banner, .hatnote, .shortcut, .open-all, .related, .sr';
  const textOf = node => {
    const copy = node.cloneNode(true);
    $$(NOT_PROSE, copy).forEach(n => n.remove());
    $$('.thumb, .infobox', copy).forEach(n => copy.append(n));
    // headings, list items and table cells have no full stop of their own
    const end = (which, mark) =>
      $$(which, copy).forEach(n => n.after(/([.,;:!?]”?|^)$/.test(n.textContent.trim()) ? ' ' : mark));
    end('h2, h3, h4, caption, figcaption, li:last-child, tr > :last-child', '. ');
    end('li:not(:last-child)', ', ');
    end('tr > :not(:last-child)', ' · ');
    $$('p, br', copy).forEach(n => n.after(' '));
    return copy.textContent
      .replace(/\u2060/g, '')
      .replace(/\s+/g, ' ')
      .replace(/ ([.,;:)])(?!\.)/g, '$1')
      .trim();
  };
  const wordCount = text => (text.match(/[\p{L}\p{N}][^\s·]*/gu) || []).length;

  /* a page that is written when it is asked for */
  const special = el(
    '<article class="article is-special is-made" id="made-page" data-title="" tabindex="-1"><div class="page"><header class="page-head"><div class="title-row"><h1></h1></div><nav class="tabs" aria-label="Page tools"></nav></header><div class="body"></div></div></article>'
  );
  main.append(special);
  function make(title, body, about) {
    special.dataset.title = special.dataset.full = title.replace(/<[^>]+>/g, '');
    $('h1', special).innerHTML = title.replace(/^(Special):/, '<span class="ns">$1:</span>');
    const t = $('.tabs', special);
    t.innerHTML = '';
    if (about) {
      const c = $('.tabs', about.node).cloneNode(true);
      $$('.tabs-views li', c).forEach(li => {
        const r = $('a', li)?.dataset.route || $('a', li)?.getAttribute('href').slice(1);
        li.classList.toggle('on', r === location.hash.slice(1));
      });
      $('.tools', c)?.remove();
      t.innerHTML = c.innerHTML;
      addTools(special, about.id);
    } else t.innerHTML = '<ul class="tabs-ns"><li class="on"><a aria-current="page">Special page</a></li></ul>';
    $('.body', special).innerHTML = body;
    return special;
  }

  /* ---------- getting from page to page ---------- */
  const PICTURE = /^#?(.+)-picture-(\d+)$/;
  let current = $('.article.current') || byId.get('jasper-sands').node,
    trail = [{ hash: location.hash, y: 0 }], // where the reader has been: address, height, the link that was followed
    at = 0,
    pressed = false,
    bounced = false,
    settle = null, // scrolls to where this page was opened, once more if need be
    lastY = 0;
  const bar = () => (phone.matches ? 62 : 10); // what the header covers, and a little air
  // does this element have the ring that people who use the keyboard see?
  const ringed = n => {
    try {
      return n.matches(':focus-visible');
    } catch (e) {
      return false;
    }
  };
  try {
    history.scrollRestoration = 'manual';
  } catch (e) {
    /* fine without */
  }
  addEventListener(
    'scroll',
    () => {
      lastY = scrollY;
    },
    { passive: true }
  );

  const go = hash => {
    hash = hash.replace(/^#/, '');
    bounced = false;
    if (location.hash.slice(1) === hash) {
      arrive(hash);
      return;
    }
    if (PICTURE.test(trail[at].hash) && location.hash === trail[at].hash) {
      // a link in the caption of an open picture: the new page takes the place of the picture
      trail[at] = { hash: '#' + hash, y: 0 };
      pressed = true;
      location.replace('#' + hash);
      return;
    }
    remember(hash);
    location.hash = hash;
    if (location.hash.slice(1) !== hash) {
      // some frames do not let a page change its own address
      pressed = false;
      arrive(hash);
    }
  };
  function remember(hash) {
    const link = document.activeElement;
    trail[at].y = scrollY;
    trail[at].link = link && current.contains(link) && ringed(link) ? link : null;
    trail = trail.slice(0, at + 1);
    trail.push({ hash: '#' + hash, y: 0 });
    at++;
    pressed = true;
  }
  addEventListener('hashchange', () => {
    const h = location.hash;
    if (pressed) {
      pressed = false;
      arrive(h.slice(1));
      return;
    }
    if (h === trail[at].hash) {
      // put back by this script: after the menu was closed there is nothing left to do, after a picture the article is still there
      if (!bounced) arrive(h.slice(1), trail[at].y);
      bounced = false;
      return;
    }
    // no link was pressed, so this is the back or forward button
    trail[at].y = lastY;
    if (at > 0 && trail[at - 1].hash === h && somethingOpen()) {
      // back closes a menu or a footnote and leaves the article alone
      closeAll();
      bounced = true;
      history.forward();
      return;
    }
    if (at > 0 && trail[at - 1].hash === h) {
      at--;
      arrive(h.slice(1), trail[at].y);
    } else if (trail[at + 1]?.hash === h) {
      at++;
      arrive(h.slice(1), trail[at].y);
    } else {
      trail = trail.slice(0, at + 1);
      trail.push({ hash: h, y: 0 });
      at++;
      arrive(h.slice(1));
    }
  });

  function arrive(hash, y = null) {
    try {
      hash = decodeURIComponent(hash);
    } catch (e) {
      /* keep it as it is */
    }
    closeAll();
    let node,
      target = null,
      shot = null,
      m;
    const wasOpen = viewer.open;
    if (!hash) hash = 'jasper-sands';
    if (hash === 'special-random') {
      const pool = real.filter(a => a.node !== current);
      const pick = pool[Math.floor(Math.random() * pool.length)].id;
      at = Math.max(0, at);
      location.replace('#' + pick);
      trail[at].hash = '#' + pick;
      pressed = true;
      return;
    }
    if ((m = hash.match(/^(source|history|links|info|cite)-(.+)$/)))
      node = $('#' + CSS.escape(hash)) || pages[m[1]](m[2]);
    else if ((m = hash.match(/^category-(.+)$/))) node = pages.category(m[1]);
    else if ((m = hash.match(/^search-(.+)$/))) node = pages.search(m[1].replace(/-/g, ' '));
    else if ((m = hash.match(PICTURE)) && byId.has(m[1])) {
      node = byId.get(m[1]).node;
      shot = $$('a.zoom', node)[m[2] - 1] || null;
    }
    if (!node) {
      const t = document.getElementById(hash);
      node = t?.closest('.article');
      if (node && t !== node) target = t;
      if (!node) {
        const r = Object.keys(redirects).find(k => slug(k) === slug(hash));
        if (r) {
          arrivedFrom = r;
          const id = redirects[r];
          location.replace('#' + id);
          trail[at].hash = '#' + id;
          pressed = true;
          return;
        }
        node = $('#missing-page');
        $('.asked', node).textContent = '“' + hash.replace(/-/g, ' ') + '”';
      }
    }
    const changed = node !== current;
    if (wasOpen && !shot) viewer.close();
    show(node);
    const spot = shot || target;
    settle = y !== null ? () => scrollTo(0, y) : spot ? () => reveal(spot, !shot) : () => scrollTo(0, 0);
    if (shot) {
      // the article stays where it is behind the picture
      if (changed) settle();
      openPicture(shot);
      return;
    }
    if (wasOpen && !changed && y !== null) {
      track();
      return;
    }
    settle();
    // the keyboard goes on from the place that was asked for, and after Back from the link that led away
    const link = y !== null ? trail[at].link : null;
    if (link && node.contains(link) && link.getClientRects().length) link.focus({ preventScroll: true });
    else if (changed || target) {
      const goal = !target ? node : target.matches('.ref') ? $('a', target) : target.matches('h2, h3, h4, li') ? target : node;
      if (!goal.matches('a, .article')) goal.tabIndex = -1;
      goal.focus({ preventScroll: true });
    }
    track();
  }
  let arrivedFrom = null;
  function show(node) {
    if (node !== current || !node.classList.contains('current')) {
      toast.classList.remove('on');
      current.classList.remove('current');
      node.classList.add('current');
      current = node;
    }
    root.classList.remove('booting');
    document.title = (node.dataset.title || 'Jasperpedia') + ' - Jasperpedia';
    const [day, time] = (node.dataset.edited || '14 December 2026, 07:48').split(', ');
    $('.last-edited span').textContent = `Last edited on ${day}`;
    $('.edited').textContent = `This page was last edited on ${day}, at ${time}.`;
    $$('.redirected', node).forEach(n => n.remove());
    if (arrivedFrom) {
      $('.sub-row', node)?.append(el(`<p class="redirected">(Redirected from ${esc(arrivedFrom)})</p>`));
      arrivedFrom = null;
    }
    if (byId.has(node.id)) addTools(node, node.id);
    foldFor(node);
    relate(node);
    placeNotice(node);
    listenTables(node);
    watchHeads(node);
    window.Figures?.start(node, api);
    room();
  }
  // on a phone, three more things to read at the foot of the page
  function relate(node) {
    if (!phone.matches || !node.dataset.related || $('.related', node)) return;
    const items = node.dataset.related.split(' ').map(id => {
      const a = byId.get(id);
      const p = picture(a.img, 'small/');
      const pic = p
        ? `<span class="pic${kind(p)}" style="background-image:url('${p.src}')"></span>`
        : `<span class="pic">${icon(id.startsWith('talk') ? 'talk' : 'stub')}</span>`;
      return `<li><a href="#${id}">${pic}<span class="words"><b>${esc(a.title)}</b><span>${esc(a.desc)}</span></span></a></li>`;
    });
    $('.body', node).append(el(`<nav class="related" aria-label="Related articles"><h2>Related articles</h2><ul>${items.join('')}</ul></nav>`));
  }
  function reveal(t, mark) {
    const sec = t.closest('.sec');
    if (sec) setFold(sec, true);
    const d = t.closest('details:not([open])');
    if (d) d.open = true;
    const box = (t.closest('.heading') || t).getBoundingClientRect();
    const mid = /-(ref|note)-/.test(t.id) || t.matches('.zoom') ? innerHeight * 0.3 : bar();
    scrollTo(0, box.top + scrollY - mid);
    $$('.target').forEach(n => n.classList.remove('target'));
    if (mark && /-(ref|note)-/.test(t.id)) t.classList.add('target');
  }

  addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.dataset.act === 'reply') {
      e.preventDefault();
      notify('This page is semi-protected so that only Jasper can reply.');
      return;
    }
    if (a.dataset.route) {
      e.preventDefault();
      if (a.dataset.route === 'special-random') {
        const pool = real.filter(x => x.node !== current);
        go(pool[Math.floor(Math.random() * pool.length)].id);
      } else go(a.dataset.route);
      return;
    }
    const h = a.getAttribute('href');
    if (!h || h[0] !== '#') return;
    if (a.matches('.skip')) {
      // "Jump to the article" means the one that is open
      e.preventDefault();
      scrollTo(0, $('.page-head', current).getBoundingClientRect().top + scrollY - bar());
      current.focus({ preventScroll: true });
      return;
    }
    const ref = a.closest('.ref');
    if (ref && !hover.matches) {
      e.preventDefault();
      drawer(ref);
      return;
    }
    e.preventDefault();
    go(h);
  });

  /* ---------- pages written on request ---------- */
  let commits = null;
  const loadCommits = () => (commits ||= fetch('data/commits.json').then(r => r.json()));
  let words = null;
  const loadWords = () => (words ||= fetch('data/pages.json').then(r => r.json()));
  const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  const stamp = d => {
    const [day, t] = d.split(' '),
      [y, m, dd] = day.split('-').map(Number);
    return `${t}, ${dd} ${MONTHS[m - 1]} ${y}`;
  };
  const inLinks = id =>
    articles.filter(
      a =>
        a.id !== id &&
        $$(`.body a[href^="#"]`, a.node).some(
          l => !l.closest('.navbox') && ownerOf(l.getAttribute('href').slice(1)) === id
        )
    );
  const ownerOf = id => document.getElementById(id)?.closest('.article')?.id;
  const ERRORS = /\b(errors?|mistakes?|wrong|fail(s|ed|ure)?|broken?)\b/gi;
  const pages = {
    source(id) {
      const a = byId.get(id);
      if (!a) return null;
      const n = make(
        `View source for ${esc(a.title)}`,
        `<div class="ambox notice nothing" role="note">${icon('lock')}<div class="ambox-text"><b>You do not have permission to edit this page, for the following reason:</b><br>${PROTECTED}</div></div>
        <p><label for="source-text">You can look at the source of this page and copy it:</label></p><textarea class="source-box" id="source-text" readonly spellcheck="false">Fetching the source…</textarea>
        <p class="compare"><button class="btn go" type="button" data-publish>Publish changes</button> <a href="#${id}">Return to ${esc(a.title)}</a></p>`,
        a
      );
      const box = $('textarea', n);
      fetch(`source/${id}.txt`)
        .then(r => {
          if (!r.ok) throw 0;
          return r.text();
        })
        .then(t => {
          box.value = t;
        })
        .catch(() => {
          box.value = 'The source could not be fetched.';
        });
      let tries = 0;
      box.addEventListener('keydown', e => {
        if ((e.key.length === 1 && !e.metaKey && !e.ctrlKey) || e.key === 'Backspace') {
          tries++;
          if (tries === 1 || tries % 12 === 0)
            notify(tries < 24 ? PROTECTED : `${PROTECTED} You have pressed ${tries} keys.`);
        }
      });
      $('[data-publish]', n).onclick = () =>
        notify('Your edit was not saved. Jasperpedia could not confirm that you are Jasper.');
      return n;
    },
    history(id) {
      const a = byId.get(id);
      if (!a) return null;
      const n = make(
        `${esc(a.title)}: Revision history`,
        '<div class="history"><p>Looking through the revisions…</p></div>',
        a
      );
      Promise.all([loadCommits(), loadWords()])
        .then(([c, w]) => {
          const all = w[id] === 'all' || !w[id],
            re = all ? null : new RegExp(w[id], 'i'),
            hits = all ? [] : c.filter(x => x[2] && re.test(x[2]));
          $('.history', n).innerHTML =
            (all
              ? `<p>This page has the same history as the rest of Jasperpedia. See <a href="#history-jasper-sands">Jasper Sands: Revision history</a>.</p>`
              : hits.length
                ? `<p>${['', 'One', 'Two', 'Three', 'Four'][hits.length] || hits.length} of the revisions listed on Jasperpedia ${hits.length === 1 ? 'concerns' : 'concern'} the subject of this article. ${hits.length === 1 ? 'It is' : 'They are'} given here word for word.</p><ol class="revs plain">${hits.map(x => `<li><time>${stamp(x[1])}</time> <code>${x[0]}</code> <span class="msg">(${esc(x[2])})</span></li>`).join('')}</ol>`
                : `<p>None of the revisions listed on Jasperpedia mentions the subject of this article.</p><p>Jasperpedia regards this as an oversight.</p>`) +
            (all ? '' : '<p><a href="#history-jasper-sands">Selected revisions of the whole website</a></p>');
        })
        .catch(() => {
          $('.history', n).innerHTML =
            '<p>The revisions could not be fetched. <a href="#history-jasper-sands">Some of them are here.</a></p>';
        });
      return n;
    },
    links(id) {
      const a = byId.get(id),
        title = a ? a.title : $('#' + CSS.escape(id))?.dataset.full;
      if (!title) return null;
      const L = inLinks(id),
        R = Object.entries(redirects)
          .filter(([, v]) => ownerOf(v) === id)
          .map(([k]) => k);
      return make(
        `Pages that link to “${esc(title)}”`,
        (L.length
          ? `<p>The following ${L.length === 1 ? 'page links' : L.length + ' pages link'} here.</p><ul class="all">${L.map(x => `<li><a href="#${x.id}">${esc(x.title)}</a></li>`).join('')}</ul>`
          : '<p>No pages link here. Jasperpedia will look into it.</p>') +
          (R.length ? `<h2>Redirects</h2><p>${R.map(esc).join(', ')}</p>` : ''),
        a
      );
    },
    info(id) {
      const a = byId.get(id);
      if (!a) return null;
      const t = textOf($('.body', a.node)),
        n = wordCount(t),
        errors = (t.match(ERRORS) || []).length;
      const row = (k, v) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`;
      return make(
        `Information for “${esc(a.title)}”`,
        `<table class="wikitable"><tbody>${row('Length', n.toLocaleString('en-US') + ' words')}${row('Reading time', n < 230 ? 'Under a minute' : `About ${Math.round(n / 230)} minute${Math.round(n / 230) > 1 ? 's' : ''}`)}${row('References', $$('.reflist:not(.notes) > li', a.node).length)}${row('Pictures', $$('.body img', a.node).length)}${row('Pages that link here', `<a href="#special-all-pages" data-route="links-${id}">${inLinks(id).length}</a>`)}${row('Redirects to this page', Object.values(redirects).filter(v => ownerOf(v) === id).length)}${row('Mentions of something going wrong', errors)}${row('Who can edit', 'Jasper')}${row('Number of page watchers', 'Not counted')}</tbody></table>`,
        a
      );
    },
    cite(id) {
      const a = byId.get(id);
      if (!a) return null;
      const d = new Date(),
        day = d.getDate(),
        mon = MONTHS[d.getMonth()],
        y = d.getFullYear(),
        t = esc(a.title),
        key = id.replace(/-/g, '');
      return make(
        `Cite “${t}”`,
        `<div class="ambox notice nothing" role="note">${icon('info')}<div class="ambox-text"><b>Please think before citing Jasperpedia.</b> Most teachers do not accept an encyclopedia as a source, and they are unlikely to make an exception for one written by its subject. The references at the foot of each article are better.</div></div>
        <h2>APA style</h2><p>${t}. (2026, December 14). In <i>Jasperpedia</i>. Retrieved ${mon} ${day}, ${y}.</p><h2>MLA style</h2><p>“${t}.” <i>Jasperpedia: The Encyclopedia of One Person</i>, 14 Dec. 2026. Accessed ${day} ${mon.slice(0, 3)}${mon.length > 4 ? '.' : ''} ${y}.</p>
        <h2>BibTeX</h2><pre class="source-box short">@misc{ jasperpedia:${key},
  author = "{Jasperpedia contributor}",
  title  = "${t}: {Jasperpedia}, The Encyclopedia of One Person",
  year   = "2026",
  note   = "[Online; accessed ${day}-${mon}-${y}]"
}</pre><p>The contributor is in the singular on purpose.</p>`,
        a
      );
    },
    category(c) {
      const L = articles.filter(a => $$('.cats a', a.node).some(l => l.dataset.route === 'category-' + c));
      if (!L.length) return null;
      const name = $$('.cats a', L[0].node).find(l => l.dataset.route === 'category-' + c).textContent;
      return make(
        `<span class="ns">Category:</span>${esc(name)}`,
        `<p>The following ${L.length === 1 ? 'page is' : L.length + ' pages are'} in this category, out of ${L.length} total.</p><ul class="all">${L.map(x => `<li><a href="#${x.id}">${esc(x.title)}</a> <span class="desc">${esc(x.desc)}</span></li>`).join('')}</ul>`
      );
    },
    search(q) {
      // the address has no room for a colon or an accent, so the words are shown the way they were typed
      return results(slug(typed) === slug(q) ? typed : q);
    }
  };
  function addTools(node, id) {
    const views = $('.tabs-views', node);
    if (!views || $('.tools', views)) return;
    views.append(
      el(
        `<li class="tools"><details><summary>${icon('tools')}<span>Tools</span></summary><ul><li><a href="#special-all-pages" data-route="links-${id}">What links here</a></li><li><a href="#special-all-pages" data-route="info-${id}">Page information</a></li><li><a href="#special-all-pages" data-route="cite-${id}">Cite this page</a></li><li><a href="#special-all-pages" data-route="special-random">Random article</a></li></ul></details></li>`
      )
    );
  }

  /* ---------- search ---------- */
  const form = $('#search'),
    input = $('#search-input'),
    listBox = $('#search-list'),
    goBtn = $('.search-close');
  let entries = null,
    marked = -1,
    shownItems = [],
    typed = '';
  function index() {
    if (entries) return entries;
    entries = articles.map(a => ({
      title: a.title,
      id: a.id,
      img: a.img,
      desc: a.desc,
      own: true,
      text: textOf($('.body', a.node))
    }));
    for (const [k, id] of Object.entries(redirects)) {
      const o = byId.get(ownerOf(id));
      entries.push({ title: k, id, img: o.img, desc: 'Redirects to ' + o.title, from: k });
    }
    for (const n of $$('.article.is-missing'))
      if (/^missing-(?!talk|page|user)/.test(n.id))
        entries.push({ title: n.dataset.full, id: n.id, desc: 'This page does not exist', missing: true });
    return entries;
  }
  const START = ['jasper-sands', 'polynomial-sequences', 'surface-code', 'ft-algorithms', 'career', 'appeal'];
  const clean = s =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[‘’]/g, "'")
      .toLowerCase()
      .trim();
  // finds a word by its beginning: "age" is in "ages" and not in "bagel"
  const starts = w => new RegExp(`(^|[^\\p{L}\\p{N}])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gu');
  function find(q) {
    // titles that start with it, then words that start with it, then anything that contains it
    const n = clean(q);
    if (!n) return [];
    return index()
      .map(e => {
        const t = clean(e.title);
        let s =
          t === n
            ? 0
            : t.startsWith(n)
              ? 1
              : t.split(/[\s:(#-]+/).some(w => w.startsWith(n))
                ? 2
                : n.length > 3 && t.includes(n)
                  ? 3
                  : 9;
        if (!e.own) s += 0.5;
        if (e.missing) s += 0.4;
        return { e, s };
      })
      .filter(x => x.s < 9)
      .sort((a, b) => a.s - b.s || a.e.title.length - b.e.title.length)
      .filter(
        (x, i, L) => L.findIndex(y => y.e.id === x.e.id && (y.e.own || (!x.e.own && y.e.title === x.e.title))) === i
      )
      .map(x => x.e);
  }
  function inText(q) {
    const terms = clean(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return index()
      .filter(e => e.own)
      .map(e => {
        const t = clean(e.text),
          title = clean(e.title);
        let score = 0;
        for (const w of terms) {
          const c = (t.match(starts(w)) || []).length,
            named = starts(w).test(title);
          if (!c && !named) return null;
          score += Math.min(c, 12) + (named ? 20 : 0);
        }
        return { e, score, terms };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
  }
  const boldRest = (t, q) => {
    const i = clean(t).indexOf(clean(q));
    return i < 0 || !q.trim()
      ? esc(t)
      : `<b>${esc(t.slice(0, i))}</b>${esc(t.slice(i, i + q.trim().length))}<b>${esc(t.slice(i + q.trim().length))}</b>`;
  };
  function suggest() {
    const q = input.value;
    marked = -1;
    input.removeAttribute('aria-activedescendant');
    const empty = !q.trim();
    // the search screen of a phone is a whole page, so it starts with something on it
    if (empty && !root.classList.contains('searching')) {
      listBox.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      return;
    }
    listBox.classList.toggle('start', empty);
    shownItems = empty ? START.map(id => index().find(e => e.id === id)) : find(q).slice(0, phone.matches ? 7 : 8);
    listBox.innerHTML =
      shownItems
        .map((e, i) => {
          const p = picture(e.img, 'small/');
          return `<div class="search-item" role="option" id="sug-${i}" aria-selected="false" data-i="${i}"><span class="pic${kind(p)}"${p ? ` style="background-image:url('${p.src}')"` : ''}>${p ? '' : icon(e.missing ? 'question' : 'stub')}</span><span><span class="t${e.missing ? ' missing' : ''}">${boldRest(e.title, q)}</span><span class="d">${esc(e.desc)}</span></span></div>`;
        })
        .join('') +
      (empty
        ? ''
        : `<div class="search-item all" role="option" id="sug-${shownItems.length}" aria-selected="false" data-i="${shownItems.length}">${icon('search')}<span>Search for pages containing <b>${esc(q.trim())}</b></span></div>`);
    listBox.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function choose(i) {
    const e = shownItems[i],
      q = input.value.trim();
    closeSearch();
    if (e) {
      if (e.from) arrivedFrom = e.from;
      go(e.id);
    } else if (q) lookUp(q);
  }
  function lookUp(q) {
    typed = q;
    go('search-' + (slug(q) || 'nothing'));
  }
  function markItem(i) {
    const all = $$('.search-item', listBox);
    if (!all.length) return;
    marked = (i + all.length) % all.length;
    all.forEach((n, k) => n.setAttribute('aria-selected', k === marked));
    input.setAttribute('aria-activedescendant', 'sug-' + marked);
  }
  input.addEventListener('input', suggest);
  input.addEventListener('focus', () => {
    if (input.value.trim()) suggest();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (listBox.hidden) suggest();
      markItem(marked + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      markItem(marked < 0 ? -1 : marked - 1);
    } else if (e.key === 'Escape') {
      if (!listBox.hidden) listBox.hidden = true;
      closeSearch();
    }
  });
  listBox.addEventListener('mousedown', e => e.preventDefault());
  listBox.addEventListener('click', e => {
    const n = e.target.closest('.search-item');
    if (n) choose(+n.dataset.i);
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (marked >= 0) {
      choose(marked);
      return;
    }
    const q = input.value.trim();
    if (!q) {
      input.focus();
      return;
    }
    const exact = index().find(x => clean(x.title) === clean(q));
    if (exact) {
      closeSearch();
      if (exact.from) arrivedFrom = exact.from;
      go(exact.id);
    } else {
      closeSearch();
      lookUp(q);
    }
  });
  function openSearch() {
    root.classList.add('searching');
    $('#search-btn').setAttribute('aria-expanded', 'true');
    goBtn.hidden = false;
    input.focus();
    suggest();
  }
  function closeSearch() {
    root.classList.remove('searching');
    $('#search-btn').setAttribute('aria-expanded', 'false');
    goBtn.hidden = true;
    listBox.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.value = '';
    input.blur();
  }
  $('#search-btn').onclick = $('.bar-search').onclick = openSearch;
  goBtn.onclick = closeSearch;
  function results(q) {
    const hits = inText(q),
      titles = find(q)
        .filter(e => !hits.some(h => h.e.id === e.id))
        .slice(0, 5);
    const near = suggestion(q),
      n = hits.length;
    const body =
      `<p>${n ? `<b>${esc(q)}</b> appears on ${n === 1 ? 'one page' : `${n} pages`}` : `No page contains <b>${esc(q)}</b>`}.${n === articles.length ? ' That is all of them.' : ''}</p>` +
      (titles.length
        ? `<p>${titles.length === 1 ? 'There is a page named' : 'There are pages named'} ${titles.map(e => `“<a${e.missing ? ' class="new"' : ''} href="#${e.id}">${esc(e.title)}</a>”`).join(', ')} on Jasperpedia.</p>`
        : '') +
      (n
        ? hits
            .map(
              h =>
                `<div class="hit"><h2><a href="#${h.e.id}">${esc(h.e.title)}</a></h2><p>${snippet(h.e.text, h.terms)}</p><p class="where">${wordCount(h.e.text).toLocaleString('en-US')} words</p></div>`
            )
            .join('')
        : `<p>Did you mean: <a href="#${redirects.Qubit}">qubit</a>?</p><p>${near ? `Or possibly <a href="#${near.id}">${esc(near.title)}</a>.` : 'Jasperpedia covers one person, and does so in full. If it is not here, it has not happened to Jasper Sands.'}</p>`);
    const page = make('Search results', `<div class="results">${body}</div>`);
    page.dataset.title = q + ' - Search results';
    return page;
  }
  function suggestion(q) {
    // closest title by letters, for typing mistakes
    const a = clean(q);
    let best = null,
      score = 3;
    for (const e of index()) {
      const b = clean(e.title);
      if (Math.abs(a.length - b.length) > 2) continue;
      const d = distance(a, b);
      if (d < score) {
        score = d;
        best = e;
      }
    }
    return best;
  }
  function distance(a, b) {
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      p = c;
    }
    return p[b.length];
  }
  function snippet(text, terms) {
    const first = starts(terms[0]).exec(clean(text)),
      i = first ? first.index + first[1].length : 0;
    const from = i < 80 ? 0 : text.indexOf(' ', i - 80) + 1;
    let s = text.slice(from, from + 240);
    s = s.slice(0, s.lastIndexOf(' '));
    // which letters to mark, found in the simplified text, which has the same length
    const lit = new Set(),
      low = clean(s);
    for (const t of terms)
      for (const m of low.matchAll(starts(t)))
        for (let k = 0; k < m[2].length; k++) lit.add(m.index + m[1].length + k);
    const out = [...Array(s.length).keys()]
      .map(k => (lit.has(k) && !lit.has(k - 1) ? '<mark>' : '') + esc(s[k]) + (lit.has(k) && !lit.has(k + 1) ? '</mark>' : ''))
      .join('');
    return (from ? '… ' : '') + out + ' …';
  }

  /* ---------- small windows: menus, footnotes, previews ---------- */
  const menu = $('#menu'),
    menuBtn = $('#menu-btn'),
    look = $('#look'),
    lookBtn = $('#look-btn');
  const scrim = el('<div class="scrim" hidden></div>');
  document.body.append(scrim);
  const card = el('<div class="card" role="dialog" aria-label="Preview" hidden></div>');
  document.body.append(card);
  const sheet = el('<div class="sheet" role="dialog" aria-modal="false" tabindex="-1" hidden></div>');
  document.body.append(sheet);
  let returnTo = null;
  function closeAll(except) {
    if (except !== menu && menu.classList.contains('open')) {
      menu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (except !== look) {
      look.classList.remove('open');
      if (!pinned()) lookBtn.setAttribute('aria-expanded', 'false');
    }
    $$('.toc.open').forEach(t => {
      if (t !== except) t.classList.remove('open');
    });
    $('#toc-btn').setAttribute('aria-expanded', 'false');
    if (except !== sheet) {
      sheet.hidden = true;
      if (returnTo && returnTo.isConnected && !except) returnTo.focus({ preventScroll: true });
      returnTo = null;
    }
    hideCard(true);
    $$('.tools details[open], .langs[open]').forEach(d => {
      d.open = false;
    });
    scrim.hidden = !except || (!phone.matches && except !== sheet);
    root.classList.toggle('locked', !scrim.hidden && phone.matches && except !== sheet);
  }
  scrim.onclick = () => closeAll();
  const somethingOpen = () =>
    menu.classList.contains('open') || look.classList.contains('open') || !sheet.hidden || !!$('.toc.open');
  menuBtn.onclick = () => {
    const o = !menu.classList.contains('open');
    closeAll(o ? menu : null);
    menu.classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', o);
    if (o) $('a', menu).focus({ preventScroll: true });
  };
  const pinned = () => innerWidth >= 1380 && !root.classList.contains('look-hidden');
  lookBtn.onclick = () => {
    if (innerWidth >= 1380) {
      root.classList.remove('look-hidden');
      keep('panel', 'shown');
      room();
      lookBtn.setAttribute('aria-expanded', 'true');
      $('input', look).focus({ preventScroll: true });
      return;
    }
    const o = !look.classList.contains('open');
    closeAll(o ? look : null);
    look.classList.toggle('open', o);
    lookBtn.setAttribute('aria-expanded', o);
  };
  $('.look-hide').onclick = () => {
    if (innerWidth >= 1380) {
      root.classList.add('look-hidden');
      keep('panel', 'hidden');
      room();
      lookBtn.setAttribute('aria-expanded', 'false');
    }
    closeAll();
    lookBtn.focus({ preventScroll: true });
  };
  const tocBtn = el(
    `<button class="icon-btn" id="toc-btn" type="button" aria-expanded="false">${icon('list')}<span class="sr">Contents</span></button>`
  );
  lookBtn.before(tocBtn);
  tocBtn.onclick = () => {
    const t = $('.toc', current);
    if (!t) return;
    const o = !t.classList.contains('open');
    closeAll(o ? t : null);
    t.classList.toggle('open', o);
    tocBtn.setAttribute('aria-expanded', o);
    if (o) ($('.on > a', t) || $('a', t)).focus({ preventScroll: true });
  };
  addEventListener('click', e => {
    if (
      e.target.closest(
        '.menu, .look, .toc, .sheet, .icon-btn, .scrim, .search, .tools, .langs, .ref, .card, .viewer, .toast, .look-hide'
      )
    )
      return;
    if (somethingOpen() || $('.tools details[open], .langs[open]')) closeAll();
    listBox.hidden = true;
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const was = menu.classList.contains('open')
        ? menuBtn
        : look.classList.contains('open')
          ? lookBtn
          : $('.toc.open')
            ? tocBtn
            : null;
      closeAll();
      was?.focus();
    } else if (
      e.key === '/' &&
      !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) &&
      !e.metaKey &&
      !e.ctrlKey
    ) {
      e.preventDefault();
      if (phone.matches || getComputedStyle(form).display === 'none') openSearch();
      else input.focus();
    }
  });

  /* footnotes: a little card beside the number on a computer, a sheet at the bottom on a phone */
  const noteFor = ref => {
    const n = document.getElementById($('a', ref).getAttribute('href').slice(1));
    return n && $('.cite', n);
  };
  function drawer(ref) {
    const c = noteFor(ref);
    if (!c) return;
    closeAll(sheet);
    returnTo = $('a', ref);
    const isNote = /[a-z]\]/.test(ref.textContent);
    sheet.setAttribute('aria-label', isNote ? 'Note' : 'Reference');
    sheet.innerHTML = `<div class="sheet-head"><b>${isNote ? 'Note' : 'Reference'} ${esc(ref.textContent)}</b><button type="button" class="icon-btn">${icon('close')}<span class="sr">Close</span></button></div><div class="sheet-body">${c.innerHTML}</div><p class="sheet-foot"><a href="${$('a', ref).getAttribute('href')}">See it in the list</a></p>`;
    sheet.hidden = false;
    $('button', sheet).onclick = () => closeAll();
    sheet.focus({ preventScroll: true });
  }
  let cardTimer = 0,
    cardFor = null,
    leaveTimer = 0;
  function hideCard(now) {
    clearTimeout(cardTimer);
    clearTimeout(leaveTimer);
    if (now) {
      card.hidden = true;
      cardFor = null;
    } else
      leaveTimer = setTimeout(() => {
        card.hidden = true;
        cardFor = null;
      }, 220);
  }
  function place(target) {
    // beside the pointer line of the link, inside the window
    const line = [...target.getClientRects()].find(r => r.bottom > 0) || target.getBoundingClientRect();
    card.style.left = card.style.top = '0px';
    const w = card.offsetWidth,
      h = card.offsetHeight;
    const x = Math.min(Math.max(12, line.left + line.width / 2 - 40), root.clientWidth - w - 12),
      below = line.bottom + 8 + h < innerHeight || line.top < h + 16;
    card.style.left = x + 'px';
    card.style.top = (below ? line.bottom + 8 : line.top - h - 8) + 'px';
    card.classList.toggle('above', !below);
    card.style.setProperty('--tip', Math.min(w - 24, Math.max(16, line.left + line.width / 2 - x)) + 'px');
  }
  function previewOf(link) {
    const h = link.getAttribute('href').slice(1),
      t = document.getElementById(h),
      art = t?.closest('.article');
    if (!art || art === current || art.classList.contains('is-special')) return null;
    let p = null;
    if (t !== art) {
      const sec = t.closest('.heading')?.nextElementSibling;
      p = sec && (sec.matches('p') ? sec : sec.matches('.sec-body') ? $('p', sec) : null);
    }
    p ||= $$('.lead > p, .letter > p', art).find(x => x.textContent.length > 20) || $('.lead p', art);
    // a sentence that only introduces a list says nothing by itself, so such a page brings its own
    if (art.dataset.preview) p = el(`<p>${art.dataset.preview}</p>`);
    const c = p ? p.cloneNode(true) : null;
    if (c) $$('.ref, .fix, a', c).forEach(n => (n.matches('a') ? n.replaceWith(...n.childNodes) : n.remove()));
    return {
      id: h,
      title: art.dataset.full,
      html: c ? c.innerHTML : esc(art.dataset.desc),
      pic: picture(art.dataset.img),
      wide: true
    };
  }
  function showPreview(link) {
    const p = previewOf(link);
    if (!p) return;
    card.className = 'card preview' + (p.pic ? '' : ' plain') + (p.pic?.white ? ' white' : '');
    card.innerHTML = `<a href="#${p.id}" tabindex="-1">${p.pic ? `<span class="card-pic${kind(p.pic)}" style="background-image:url('${p.pic.src}')"></span>` : ''}<span class="card-text">${p.html}</span></a>`;
    card.hidden = false;
    cardFor = link;
    place(link);
  }
  function showNote(ref) {
    const c = noteFor(ref);
    if (!c) return;
    card.className = 'card note';
    card.innerHTML = `<div class="card-text"><b class="card-kind">${/[a-z]\]/.test(ref.textContent) ? 'Note' : 'Reference'}</b>${c.innerHTML}</div>`;
    card.hidden = false;
    cardFor = ref;
    place(ref);
  }
  main.addEventListener('mouseover', e => {
    if (!hover.matches) return;
    const ref = e.target.closest('.ref'),
      a = ref ? null : e.target.closest('.body a[href^="#"]');
    const t = ref || a;
    if (!t || t === cardFor) {
      if (t) clearTimeout(leaveTimer);
      return;
    }
    if (a && (a.closest('.edit, .back, .tabs, .fix') || a.classList.contains('new'))) return;
    clearTimeout(cardTimer);
    cardTimer = setTimeout(
      () => {
        clearTimeout(leaveTimer);
        ref ? showNote(ref) : showPreview(a);
      },
      ref ? 140 : 420
    );
  });
  main.addEventListener('mouseout', e => {
    if (e.target.closest('.ref, a[href^="#"]')) hideCard();
  });
  card.addEventListener('mouseenter', () => clearTimeout(leaveTimer));
  card.addEventListener('mouseleave', () => hideCard());
  addEventListener(
    'scroll',
    () => {
      if (!card.hidden) hideCard(true);
    },
    { passive: true }
  );

  /* press and hold a link on a touch screen for the same preview */
  let held = 0,
    start = null,
    justHeld = false;
  main.addEventListener(
    'touchstart',
    e => {
      justHeld = false;
      const a = e.target.closest('.body a[href^="#"]');
      if (!a || a.closest('.ref, .edit') || a.classList.contains('new')) return;
      start = [e.touches[0].clientX, e.touches[0].clientY];
      held = setTimeout(() => {
        const p = previewOf(a);
        if (!p) return;
        justHeld = true;
        closeAll(sheet);
        returnTo = a;
        sheet.setAttribute('aria-label', 'Preview of ' + p.title);
        sheet.innerHTML = `<div class="sheet-head"><b>${esc(p.title)}</b><button type="button" class="icon-btn">${icon('close')}<span class="sr">Close</span></button></div><div class="sheet-body with-pic">${p.pic ? `<span class="sheet-pic${p.pic.white ? ' white' : ''}${kind(p.pic)}" style="background-image:url('${p.pic.src}')"></span>` : ''}<div>${p.html}</div></div><p class="sheet-foot"><a class="btn go" href="#${p.id}">Continue reading</a></p>`;
        sheet.hidden = false;
        $('button', sheet).onclick = () => closeAll();
      }, 430);
    },
    { passive: true }
  );
  main.addEventListener(
    'touchmove',
    e => {
      if (start && Math.hypot(e.touches[0].clientX - start[0], e.touches[0].clientY - start[1]) > 10)
        clearTimeout(held);
    },
    { passive: true }
  );
  main.addEventListener(
    'touchend',
    e => {
      clearTimeout(held);
      if (justHeld && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  main.addEventListener('contextmenu', e => {
    if (!hover.matches && e.target.closest('.body a[href^="#"]')) e.preventDefault();
  });

  let toastTimer = 0;
  const toast = el('<div class="toast" role="status" aria-live="polite"></div>');
  document.body.append(toast);
  function notify(text, picture = 'lock') {
    toast.innerHTML = `${icon(picture)}<span>${esc(text)}</span>`;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 5200);
  }
  toast.onclick = () => toast.classList.remove('on');

  /* ---------- sections that close on phones ---------- */
  const opened = new Map();
  function setFold(sec, open) {
    const b = $('.sec-body', sec),
      btn = $('.sec-btn', sec);
    if (!b || !btn) return;
    btn.setAttribute('aria-expanded', open);
    sec.classList.toggle('shut', !open);
    if (open) b.removeAttribute('hidden');
    else b.setAttribute('hidden', 'until-found');
    const s = opened.get(current.id);
    if (s) s.set(btn.id, open);
    allLabel(current);
    if (open) window.Figures?.start(sec, api);
  }
  function allLabel(a) {
    const b = $('.open-all button', a);
    if (b) b.textContent = $('.sec.shut', a) ? 'Open all sections' : 'Close all sections';
  }
  function foldFor(a) {
    const secs = $$('.sec', a);
    if (!phone.matches) {
      for (const s of secs) {
        const btn = $('.sec-btn', s);
        if (btn) {
          const h = $('h2', s);
          h.innerHTML = btn.innerHTML;
        }
        $('.sec-body', s).removeAttribute('hidden');
        s.classList.remove('shut');
      }
      $('.open-all', a)?.remove();
      $$('.ambox.folded', a).forEach(b => b.classList.remove('folded'));
      $$('.learn', a).forEach(b => b.remove());
      return;
    }
    $$('.ambox.multiple', a).forEach(box => {
      if ($('.learn', box)) return;
      box.classList.add('folded');
      const b = el('<button class="learn" type="button" aria-expanded="false">Learn more</button>');
      $('.issues', box).after(b);
      b.onclick = () => {
        const shut = box.classList.toggle('folded');
        b.textContent = shut ? 'Learn more' : 'Show less';
        b.setAttribute('aria-expanded', !shut);
      };
    });
    if ($('.sec-btn', a) || !secs.length) return;
    const mem = opened.get(a.id) || new Map(),
      first = a.dataset.open === 'first';
    opened.set(a.id, mem);
    secs.forEach((s, i) => {
      const h = $('h2', s),
        body = $('.sec-body', s),
        id = h.id + '-btn';
      h.innerHTML = `<button class="sec-btn" type="button" id="${id}" aria-controls="${body.id}">${h.innerHTML}</button>`;
      const o = mem.has(id) ? mem.get(id) : !first || i === 0;
      const was = current;
      current = a;
      setFold(s, o);
      current = was;
      $('.sec-btn', s).onclick = e => {
        const shut = s.classList.contains('shut');
        setFold(s, shut);
      };
      body.addEventListener('beforematch', () => setFold(s, true));
    });
    if (first && !$('.open-all', a)) {
      const p = el('<p class="open-all"><button type="button"></button></p>');
      secs[0].before(p);
      $('button', p).onclick = () => {
        const o = !!$('.sec.shut', a);
        secs.forEach(s => setFold(s, o));
      };
      allLabel(a);
    }
  }
  // A phone that is turned gets the other layout. What was at the top of the screen before is there afterwards too.
  let topmost = null,
    turnedTo = -1;
  function lookUpTop() {
    if (Math.abs(scrollY - turnedTo) < 3) return; // turned, and not moved since
    for (const dy of [6, 30, 60, 110]) {
      const n = document
        .elementFromPoint(innerWidth / 2, bar() + dy)
        ?.closest('.article.current :is(p, li, tr, h1, h2, h3, figure, blockquote, .ambox, .hatnote)');
      if (!n) continue;
      topmost = { n, top: n.getBoundingClientRect().top, y: scrollY };
      return;
    }
  }
  phone.addEventListener('change', () => {
    const was = topmost;
    closeAll();
    foldFor(current);
    placeNotice(current);
    if (was && was.y > 60 && current.contains(was.n)) {
      const sec = was.n.closest('.sec');
      if (sec) setFold(sec, true);
      const back = () => {
        scrollBy(0, was.n.getBoundingClientRect().top - Math.min(Math.max(was.top, bar()), innerHeight * 0.4));
        turnedTo = scrollY;
      };
      back();
      requestAnimationFrame(back);
    }
    track();
  });

  /* ---------- contents list that knows where you are ---------- */
  let heads = [];
  function watchHeads(a) {
    heads = $$('.toc a', a)
      .map(l => ({ l: l.parentElement, h: document.getElementById(l.getAttribute('href').slice(1)) }))
      .filter(x => x.h);
    tocBtn.classList.toggle('none', !heads.length);
  }
  function track() {
    root.classList.toggle('scrolled', scrollY > (phone.matches ? 90 : 160));
    if (!heads.length) return;
    let on = heads[0];
    for (const x of heads.slice(1)) {
      const r = (x.h.closest('.heading') || x.h).getBoundingClientRect();
      if (r.height && r.top < 120) on = x;
    }
    if (innerHeight + scrollY >= root.scrollHeight - 4 && heads.length > 1)
      on = heads.filter(x => (x.h.closest('.heading') || x.h).getBoundingClientRect().height).at(-1);
    for (const x of heads) {
      x.l.classList.toggle('on', x === on);
      x.l.classList.toggle('in', x !== on && x.l.contains(on.l));
      if (x === on && $('ul', x.l)) x.l.classList.add('in');
    }
    const box = $('.toc', current);
    if (box && !phone.matches && box.scrollHeight > box.clientHeight) {
      const r = on.l.getBoundingClientRect(),
        b = box.getBoundingClientRect();
      if (r.top < b.top + 30 || r.top > b.bottom - 40) box.scrollTop += r.top - b.top - b.height / 2;
    }
  }
  let due = false;
  addEventListener(
    'scroll',
    () => {
      if (due) return;
      due = true;
      requestAnimationFrame(() => {
        due = false;
        track();
        lookUpTop();
      });
    },
    { passive: true }
  );
  $$('.toc li').forEach(li => {
    if (!$(':scope > ul', li)) return;
    const b = el(
      `<button class="toc-tog" type="button" aria-expanded="false">${icon('chevron')}<span class="sr">Show the subsections of ${esc($('a', li).textContent)}</span></button>`
    );
    li.prepend(b);
    b.onclick = () => {
      const o = li.classList.toggle('open');
      b.setAttribute('aria-expanded', o);
    };
  });

  /* ---------- appearance ---------- */
  const store = {
    get() {
      try {
        return JSON.parse(localStorage.getItem('jasperpedia-look') || '{}');
      } catch (e) {
        return {};
      }
    },
    set(o) {
      try {
        localStorage.setItem('jasperpedia-look', JSON.stringify(o));
      } catch (e) {
        /* not kept */
      }
    }
  };
  const looks = store.get();
  function keep(k, v) {
    looks[k] = v;
    store.set(looks);
  }
  if (looks.panel === 'hidden') root.classList.add('look-hidden');
  for (const r of $$('input', look)) {
    if (looks[r.name] === r.value) r.checked = true;
    r.onchange = () => {
      root.dataset[r.name] = r.value;
      keep(r.name, r.value);
      room();
      track();
    };
  }
  for (const k of ['text', 'width', 'color']) if (looks[k]) root.dataset[k] = looks[k];
  // where the window has no room to spare, both widths are the same and there is nothing to choose
  function room() {
    if (phone.matches) return;
    const wide = root.dataset.width,
      measure = w => {
        root.dataset.width = w;
        return $('.page', current).offsetWidth;
      };
    $('.look-width').classList.toggle('full', measure('wide') - measure('standard') < 24);
    root.dataset.width = wide || 'standard';
  }
  addEventListener('resize', () => {
    clearTimeout(room.timer);
    room.timer = setTimeout(room, 150);
  });
  lookBtn.setAttribute('aria-expanded', pinned());

  /* ---------- the personal appeal ---------- */
  const notice = $('#notice');
  function placeNotice(a) {
    // above the title of whatever is open, except on the page it leads to and on pages that are not articles
    notice.hidden = a.id === 'appeal' || a.classList.contains('is-special');
    if (!notice.hidden && !looks.appeal && notice.parentElement !== $('.page', a)) $('.page', a).prepend(notice);
  }
  $('.notice-close').onclick = () => {
    keep('appeal', 'read');
    root.dataset.appeal = 'read';
    current.focus({ preventScroll: true });
    notify('The appeal has been hidden. It can still be found in the main menu.', 'info');
  };

  for (const box of $$('.navbox:not(.authority)')) {
    const b = el('<button class="navbox-btn" type="button"></button>');
    const set = shut => {
      box.classList.toggle('shut', shut);
      b.textContent = shut ? 'show' : 'hide';
      b.setAttribute('aria-expanded', !shut);
    };
    $('.navbox-head', box).append(b);
    b.onclick = () => set(!box.classList.contains('shut'));
    set(phone.matches);
  }

  /* ---------- tables that sort ---------- */
  function listenTables(a) {
    for (const t of $$('table.sortable:not(.ready)', a)) {
      t.classList.add('ready');
      const body = t.tBodies[0],
        order = [...body.rows];
      $$('thead th', t).forEach((th, i) => {
        th.innerHTML = `<button class="sort-btn" type="button">${th.innerHTML}</button>`;
        $('button', th).onclick = () => {
          const now = th.getAttribute('aria-sort'),
            next = !now ? 'ascending' : now === 'ascending' ? 'descending' : null;
          $$('th', t.tHead).forEach(x => x.removeAttribute('aria-sort'));
          if (!next) {
            order.forEach(r => body.append(r));
            return;
          }
          th.setAttribute('aria-sort', next);
          const val = r => {
            const s = r.cells[i].textContent.trim(),
              n = s.replace(/,/g, '');
            return n !== '' && !isNaN(n) ? +n : clean(s).replace(/^[“"]/, '');
          };
          const rows = [...order].sort((x, y) => {
            const p = val(x),
              q = val(y);
            return typeof p === 'number' && typeof q === 'number' ? p - q : String(p).localeCompare(String(q));
          });
          if (next === 'descending') rows.reverse();
          rows.forEach(r => body.append(r));
        };
      });
    }
  }

  /* ---------- pictures, large ---------- */
  const viewer = el(
    `<dialog class="viewer" aria-label="Picture"><button class="icon-btn v-close" type="button">${icon('close')}<span class="sr">Close</span></button><button class="icon-btn v-prev" type="button">${icon('chevron')}<span class="sr">Previous picture</span></button><button class="icon-btn v-next" type="button">${icon('chevron')}<span class="sr">Next picture</span></button><div class="v-stage"><img alt=""></div><div class="v-text"></div></dialog>`
  );
  document.body.append(viewer);
  let set = [],
    pos = 0;
  const caption = a => {
    const f = a.closest('figure, td, .mp-picture');
    const c = f && $('figcaption, .infobox-caption, .mp-picture-text', f);
    if (!c) return '';
    const k = c.cloneNode(true);
    $$('.ref, .fix', k).forEach(n => n.remove());
    return k.innerHTML;
  };
  function look3(i) {
    pos = (i + set.length) % set.length;
    const a = set[pos],
      im = $('img', a),
      big = $('.v-stage img', viewer);
    big.src = im.currentSrc || im.src;
    big.alt = im.alt;
    big.width = im.width;
    const full = new Image();
    full.onload = () => {
      if (set[pos] === a) big.src = full.src;
    };
    full.src = a.href;
    big.removeAttribute('width');
    $('.v-text', viewer).innerHTML =
      caption(a) + `<span class="v-count">${set.length > 1 ? `${pos + 1} of ${set.length}` : ''}</span>`;
    big.classList.toggle('turned', im.classList.contains('turned'));
    viewer.classList.toggle('single', set.length < 2);
  }
  // An open picture has an address, article-picture-3, so that Back puts the picture away and not the article.
  addEventListener(
    'click',
    e => {
      const a = e.target.closest('a.zoom');
      if (!a || e.metaKey || e.ctrlKey || e.button) return;
      e.preventDefault();
      e.stopPropagation();
      go(`${current.id}-picture-${$$('a.zoom', current).indexOf(a) + 1}`);
      trail[at].over = true;
    },
    true
  );
  function openPicture(a) {
    set = $$('a.zoom', current);
    look3(set.indexOf(a));
    hideCard(true);
    if (viewer.open) return;
    try {
      viewer.showModal();
    } catch (x) {
      viewer.setAttribute('open', '');
    }
  }
  viewer.addEventListener('close', () => {
    if (!PICTURE.test(trail[at].hash)) return; // the reader has gone somewhere else
    const own = location.hash === trail[at].hash;
    if (own && trail[at].over && at > 0) history.back();
    else if (own) {
      // somebody came straight to the picture, so there is nothing to go back to
      trail[at] = { hash: '#' + current.id, y: scrollY };
      location.replace(trail[at].hash);
    } else if (at > 0) trail.length = at--;
  });
  viewer.addEventListener('click', e => {
    if (e.target.closest('.v-close') || e.target.matches('.viewer, .v-stage')) viewer.close();
    else if (e.target.closest('.v-prev')) look3(pos - 1);
    else if (e.target.closest('.v-next')) look3(pos + 1);
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') look3(pos - 1);
    if (e.key === 'ArrowRight') look3(pos + 1);
  });
  let sx = null;
  viewer.addEventListener(
    'touchstart',
    e => {
      sx = e.touches[0].clientX;
    },
    { passive: true }
  );
  viewer.addEventListener('touchend', e => {
    if (sx === null) return;
    const d = e.changedTouches[0].clientX - sx;
    sx = null;
    if (Math.abs(d) > 50 && set.length > 1) look3(pos + (d < 0 ? 1 : -1));
  });

  /* ---------- shared with figures.js ---------- */
  const api = { $, $$, el, esc, icon, notify, calm, phone, loadCommits, stamp, MONTHS, go, setTurn() {} };

  /* ---------- loaded again: the same place, with the same sections open ---------- */
  const PLACE = 'jasperpedia-place';
  function leave() {
    trail[at].y = scrollY;
    try {
      sessionStorage.setItem(
        PLACE,
        JSON.stringify({
          at,
          trail: trail.map(({ hash, y, over }) => ({ hash, y, over })),
          opened: [...opened].map(([id, m]) => [id, [...m]])
        })
      );
    } catch (e) {
      /* then it starts at the top */
    }
  }
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') leave();
  });
  let kept = null;
  try {
    kept = JSON.parse(sessionStorage.getItem(PLACE));
    sessionStorage.removeItem(PLACE);
  } catch (e) {
    /* nothing kept */
  }
  const how = performance.getEntriesByType?.('navigation')[0]?.type;
  if (kept && /reload|back_forward/.test(how) && kept.trail[kept.at]?.hash === location.hash) {
    ({ trail, at } = kept);
    kept.opened.forEach(([id, m]) => opened.set(id, new Map(m)));
    arrive(location.hash.slice(1), trail[at].y);
  } else arrive(location.hash.slice(1));
  // When everything has loaded, the browser scrolls to the address in its own way, and the figures further up have found
  // their height. So this is done once more, unless the reader is already moving.
  let moved = false;
  for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
    addEventListener(e, () => (moved = true), { once: true, passive: true });
  addEventListener('load', () => {
    for (const ms of [0, 400]) setTimeout(() => moved || settle(), ms);
  });
  if (document.fonts?.ready) document.fonts.ready.then(track);
})();
