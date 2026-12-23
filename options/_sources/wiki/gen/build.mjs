// Turns articles/*.txt into the site's index.html, source/, data/ and the small drawings in img/.
// Run it with: node build.mjs      (style.css, main.js and figures.js are written by hand and are not touched)
//   articles/     the articles, in wikitext             articles.mjs   their titles, pictures, redirects and red links
//   refs.mjs      the footnotes                         wikitext.mjs   wikitext to HTML
//   templates.mjs infoboxes, message boxes, tables      figures.mjs    the figures before anybody touches them
//   special.mjs   history, all pages, log in and so on  shell.html     everything around the articles
//   notice.html   the appeal at the top of an article
//   commits.json  the real revision history             icons.mjs, wordmark.json   small pictures
// Not part of a normal build: drawings.mjs (four small pictures), images.py (photos), icons.py (tab and home screen), trials.cjs (failure rates), csmstatic.cjs (the still map).
import fs from 'node:fs';
import { ARTICLES, REDIRECTS, MISSING } from './articles.mjs';
import { REFS } from './refs.mjs';
import { Page, smart, slugify, esc } from './wikitext.mjs';
import { icon } from './templates.mjs';
import { symbols } from './icons.mjs';
import * as F from './figures.mjs';
import { SITE as OUT } from './where.mjs';
const HERE = new URL('.', import.meta.url).pathname;
// a list of known facts and addresses to check links against, if there is one: FACTS=some-file.md node build.mjs
const facts = (process.env.FACTS || '').split(',').filter(Boolean).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const commits = JSON.parse(fs.readFileSync(HERE + 'commits.json', 'utf8'));
const problems = [];

/* ---------- titles, links, red links ---------- */
const byTitle = new Map(ARTICLES.map(a => [a.title.toLowerCase(), a]));
const SPECIAL = {
  'special:random': { id: 'special-all-pages', fallback: '#special-all-pages', route: 'special-random' }, 'special:allpages': { id: 'special-all-pages' }, 'special:recentchanges': { id: 'special-recent-changes' },
  'special:history/jasper sands': { id: 'history-jasper-sands' }, 'special:userlogin': { id: 'special-login' },
};
const missingId = t => 'missing-' + slugify(t);
const wanted = [];   // section links to check once every page is built
const redirectMap = new Map(Object.entries(REDIRECTS).map(([k, v]) => [k.toLowerCase(), v]));
const site = {
  count: ARTICLES.filter(a => !a.kind && a.slug !== 'simple-jasper-sands').length,
  resolve(target, page) {
    let [title, section] = target.split('#'); title = title.trim();
    if (!title) { const id = page.slug + '-' + slugify(section); wanted.push([page.slug, target, id]); return { id }; }
    const t = title.toLowerCase();
    if (SPECIAL[t]) return { ...SPECIAL[t] };
    const a = byTitle.get(t);
    if (a) { if (a.slug === page.slug && !section) return { self: true, id: a.slug }; if (section) { const id = a.slug + '-' + slugify(section); wanted.push([page.slug, target, id]); return { id }; } return { id: a.slug }; }
    const m = Object.keys(MISSING).find(k => k.toLowerCase() === t);
    if (m) return { id: missingId(m), missing: true, title: m };
    if (redirectMap.has(t)) return this.resolve(redirectMap.get(t), page);
    throw new Error(`${page.slug}: link to nowhere: [[${target}]]`);
  },
  external(url, page) { if (!facts) return; if (!url.startsWith('mailto:') && !facts.includes(url.replace(/\/$/, ''))) problems.push(`${page.slug}: address not in FACTS.md: ${url}`); if (url.startsWith('mailto:') && !facts.includes(url.slice(7).split('?')[0])) problems.push('unknown email ' + url); },
};

/* ---------- citations ---------- */
function citation(key, page) {
  const src = REFS[key].replace(/^\{\{cite (\w+)\s*\|/, (_, k) => k + '|').replace(/\}\}$/, '');
  const [kind, ...rest] = src.split('|').map(s => s.trim()); const a = {}; for (const r of rest) { const i = r.indexOf('='); a[r.slice(0, i).trim()] = r.slice(i + 1).trim(); }
  const url = a.url || (a.eprint ? 'https://arxiv.org/abs/' + a.eprint : a.doi ? 'https://doi.org/' + a.doi : ''); site.external(url, page);
  let who = a.last ? a.last + (a.first ? ', ' + a.first : '') : ''; if (a.last2) who += `; ${a.last2}, ${a.first2}`; if (a['display-authors']) who += ' et al.';
  let s = who ? esc(who) + (a.date ? ` (${a.date})` : '') + '. ' : ''; s = s.replace('.. ', '. ').replace('al.. ', 'al. ');
  if (a.title) s += (kind === 'arXiv' ? `"${esc(a.title)}"` : `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">"${esc(a.title)}"</a>`) + (a.format ? ` (${a.format})` : '') + '. ';
  if (a.type) s = s.trimEnd() + ` (${a.type}). `.replace('. (', ' (');
  if (kind === 'arXiv') s += `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">arXiv:${a.eprint}</a>. `;
  if (a.website) s += `<i>${esc(a.website)}</i>` + (a.publisher ? '' : '. '); if (a.publisher) s += (a.website ? ' (' + a.publisher + '). ' : esc(a.publisher) + '. ');
  if (a.doi) s += `doi:<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">${a.doi}</a>. `;
  if (!a.last && a.date) s += a.date + '. ';
  if (a['access-date']) s += `<span class="access">Retrieved ${a['access-date']}.</span>`;
  return s.trim();
}
const letters = i => i < 26 ? String.fromCharCode(97 + i) : 'a' + String.fromCharCode(97 + i - 26);
function backlinks(slug, id, uses) {
  if (uses === 1) return `<a class="back" href="#${slug}-ref-${id}-1" aria-label="Back to the text">^</a>`;
  return `<span class="back">^ ${Array.from({ length: uses }, (_, i) => `<a href="#${slug}-ref-${id}-${i + 1}" aria-label="Back to use ${i + 1} in the text">${letters(i)}</a>`).join(' ')}</span>`;
}

/* ---------- one article ---------- */
// The appeal stands above the first article, so that it is there from the first moment. main.js moves it to whichever article is open.
const notice = fs.readFileSync(HERE + 'notice.html', 'utf8').trim() + '\n  ';
const lockTitle = 'This page is semi-protected so that only Jasper can edit it.';
const srcLink = (slug, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="source/${slug}.txt" data-route="source-${slug}">${label}</a>`;
function tabs(a, on = 'read') {
  const k = a.kind, talkOn = k === 'talk';
  const first = k === 'talk' ? ['#jasper-sands', 'Article'] : [`#${a.slug}`, k === 'main' ? 'Main Page' : k === 'project' ? 'Project page' : k === 'user' ? 'User page' : 'Article'];
  const talk = a.slug === 'jasper-sands' || talkOn ? `<a href="#talk-jasper-sands"${talkOn ? ' aria-current="page"' : ''}>Talk</a>` : `<a class="new" href="#missing-talk">Talk</a>`;
  const hist = a.slug === 'jasper-sands' ? '<a href="#history-jasper-sands"' : `<a href="#history-jasper-sands" data-route="history-${a.slug}"`;
  const T = (cur, html) => `<li${cur ? ' class="on"' : ''}>${html}</li>`;
  return `<nav class="tabs" aria-label="Page tools">
      <ul class="tabs-ns">${T(!talkOn, `<a href="${first[0]}"${talkOn ? '' : ' aria-current="page"'}>${first[1]}</a>`)}${T(talkOn, talk)}</ul>
      <ul class="tabs-views">${T(on === 'read', `<a href="#${a.slug}">${icon('list')}<span>Read</span></a>`)}${T(on === 'source', srcLink(a.slug, `${icon('pencil')}<span>View source</span>`))}${T(on === 'history', `${hist}>${icon('clock')}<span>View history</span></a>`)}</ul>
    </nav>`;
}
function build(a) {
  const src = fs.readFileSync(`${HERE}articles/${a.slug}.txt`, 'utf8'); const p = new Page(a, site);
  // give references their numbers in reading order before templates are opened up
  const text = p.refsIn(src.replace(/<!--[\s\S]*?-->\n?/g, ''));
  let html = p.block(text);
  // sections: everything after an h2 goes in a body that phones can close
  const parts = html.split(/\n(?=<h2 )/);
  const edit = id => `<span class="edit">${srcLink(a.slug, 'edit')}</span>`;
  const plain = a.kind === 'main' || a.kind === 'project' && false;
  const headings = h => h.replace(/<h([234]) id="([^"]+)">([\s\S]*?)<\/h\1>/g, (_, l, id, t) => `<div class="heading h${l}"><h${l} id="${id}">${t}</h${l}>${edit(id)}</div>`);
  const lead = `<div class="lead">\n${parts[0].startsWith('<h2 ') ? '' : parts[0]}\n</div>`;
  const secs = (parts[0].startsWith('<h2 ') ? parts : parts.slice(1)).map(s => { const i = s.indexOf('</h2>') + 5, id = s.match(/id="([^"]+)"/)[1]; return `<section class="sec">\n${headings(s.slice(0, i))}\n<div class="sec-body" id="${id}-body">\n${headings(s.slice(i)).trim()}\n</div>\n</section>`; });
  // boxes that belong at the foot of the page, outside the last section
  html = p.fill([plain ? parts[0] : lead, ...secs].join('\n'));
  if (p.coord) html = html.replace(/<tr><th colspan="2" class="infobox-header">/, m => `<tr class="phone-row"><th scope="row">Coordinates</th><td>${p.coord}</td></tr>\n${m}`);
  const foot = []; html = html.replace(/\n?<div class="navbox(?!-)[\s\S]*?<\/table><\/div>\n?/g, m => { foot.push(m.trim()); return '\n'; });
  html = html.replace('%%REFS%%', () => `<ol class="reflist${p.refs.length > 9 ? ' cols' : ''}">\n${p.refs.map((r, i) => `<li id="${a.slug}-note-${i + 1}">${backlinks(a.slug, i + 1, r.uses)} <span class="cite">${citation(r.key, p)}</span></li>`).join('\n')}\n</ol>`);
  html = html.replace('%%NOTES%%', () => `<ol class="reflist notes">\n${p.notes.map((n, i) => { const l = letters(i); return `<li id="${a.slug}-note-${l}">${backlinks(a.slug, l, 1)} <span class="cite">${p.fill(n)}</span></li>`; }).join('\n')}\n</ol>`);
  if (p.refs.length && !html.includes('class="reflist')) problems.push(a.slug + ' has references but no list');
  html = html.replace(/<p>\s*<\/p>\n?/g, '').replace(/\n{2,}/g, '\n');
  const toc = p.heads.filter(h => h.level < 4);
  const tocHtml = toc.length > 2 && !plain ? tocNav(a, toc.map(h => ({ ...h, html: p.fill(h.html).replace(/<\/?a\b[^>]*>/g, '') }))) : '';
  const [ns, bare] = /^(Talk|User|Jasperpedia):(.+)$/.test(a.title) ? [RegExp.$1, RegExp.$2] : ['', a.title];
  const shown = p.display ? p.display : a.title;
  const catHtml = p.cats.length ? `<div class="cats"><span class="cats-label">${p.cats.length > 1 ? 'Categories' : 'Category'}</span>: <ul class="hlist">${p.cats.map(c => `<li>${catLink(c)}</li>`).join('')}</ul></div>` : '';
  p.warnings.forEach(w => problems.push(a.slug + ': ' + w));
  const langs = a.slug === 'jasper-sands' || a.slug === 'simple-jasper-sands' ? `<details class="langs"><summary>${icon('lang')}<span>2 languages</span></summary><ul><li${a.slug === 'jasper-sands' ? ' class="on"' : ''}><a href="#jasper-sands">English</a></li><li${a.slug !== 'jasper-sands' ? ' class="on"' : ''}><a href="#simple-jasper-sands">Simple English</a></li></ul></details>` : '';
  const page = `<article class="article${a.slug === 'jasper-sands' ? ' current' : ''}${a.kind ? ' is-' + a.kind : ''}${tocHtml ? ' has-toc' : ''}" id="${a.slug}" data-title="${esc(shown)}" data-full="${esc(a.title)}"${a.open ? ` data-open="${a.open}"` : ''} data-desc="${esc(smart(p.desc))}" data-img="${a.img || ''}"${a.related ? ` data-related="${a.related}"` : ''}${a.preview ? ` data-preview="${esc(a.preview)}"` : ''}${a.edited ? ` data-edited="${a.edited}"` : ''} tabindex="-1">
${tocHtml}<div class="page">
  ${a.slug === 'jasper-sands' ? notice : ''}<header class="page-head">
    <div class="title-row"><h1>${ns && shown === a.title ? `<span class="ns">${ns}:</span>${esc(bare)}` : esc(shown)}</h1>${langs}</div>
    <p class="short-desc">${esc(p.desc)}</p>
    ${tabs(a)}
    <div class="sub-row"><p class="from">From ${a.slug === 'simple-jasper-sands' ? 'the Simple English Jasperpedia, in shorter sentences' : 'Jasperpedia, the encyclopedia of one person'}</p>${p.coord ? `<p class="coords">${icon('info')}Coordinates: ${p.coord}</p>` : ''}${p.locked ? `<a class="padlock" href="source/${a.slug}.txt" data-route="source-${a.slug}" title="${esc(p.locked)}">${icon('lock')}<span class="sr">${esc(p.locked)}</span></a>` : ''}</div>
  </header>
  <div class="body">
${html.trim()}
${foot.join('\n')}
${catHtml}
  </div>
</div>
</article>`;
  fs.writeFileSync(`${OUT}source/${a.slug}.txt`, sourceText(src));
  const joined = smart(page).replace(/([^\s>(])(<\/(?:i|b|a|span)>)?(<sup class="(?:ref|fix)")/g, '$1$2\u2060$3').replace(/(<\/sup>)(<sup class="(?:ref|fix)")/g, '$1\u2060$2');
  // short names with a hyphen stay in one piece
  const whole = joined.replace(/<a ([^>]*)>([A-Za-z]{1,10}-[A-Za-z]{2,10})<\/a>/g, (m, at, label) => /class="/.test(at) ? `<a ${at.replace('class="', 'class="whole ')}>${label}</a>` : `<a class="whole" ${at}>${label}</a>`)
    .split(/(<svg[\s\S]*?<\/svg>)/).map(part => part.startsWith('<svg') ? part : part.replace(/(<[^>]*>)([^<]+)/g, (m, tag, words) => /^<a [^>]*class="whole/.test(tag) ? m : tag + words.replace(/\b(Q-Search|stabilizer-qec|ft-algorithms|full-time)\b/g, '<span class="whole">$1</span>'))).join('');
  return { a, p, html: whole.replace(/0–966/g, '0\u2060–\u2060966') };
}
const catCount = new Map();
const catLink = c => { catCount.set(c, (catCount.get(c) || 0) + 1); return `<a href="#special-all-pages" data-route="category-${slugify(c)}">${esc(c)}</a>`; };
function tocNav(a, heads) {
  let html = `<nav class="toc" aria-label="Contents"><div class="toc-head"><p class="toc-title">Contents</p></div>\n<ul>\n<li class="toc-top on"><a href="#${a.slug}">(Top)</a></li>\n`; let open = false;
  heads.forEach((h, i) => {
    const next = heads[i + 1];
    if (h.level === 2) { if (open) { html += '</ul></li>\n'; open = false; } html += `<li><a href="#${h.id}">${h.html}</a>`; if (next && next.level === 3) { html += '\n<ul>\n'; open = true; } else html += '</li>\n'; }
    else html += `<li><a href="#${h.id}">${h.html}</a></li>\n`;
  });
  if (open) html += '</ul></li>\n';
  return html + '</ul>\n</nav>\n';
}
/* the source on show is the file the page is made from, with the references written out */
function sourceText(src) {
  const seen = new Set();
  return src.replace(/<ref:([\w-]+)>/g, (_, k) => { if (seen.has(k)) return `<ref name="${k}" />`; seen.add(k); return `<ref name="${k}">${REFS[k]}</ref>`; });
}

fs.mkdirSync(OUT + 'source', { recursive: true }); fs.mkdirSync(OUT + 'data', { recursive: true });
const pages = ARTICLES.map(build);
const ids = new Set(pages.flatMap(p => [...p.html.matchAll(/ id="([^"]+)"/g)].map(m => m[1])));
for (const [from, target, id] of wanted) if (!ids.has(id)) problems.push(`${from}: no such section: [[${target}]] (${id})`);
const known = Object.fromEntries(Object.entries(REDIRECTS).map(([k, v]) => { const r = site.resolve(v, { slug: '' }); if (!ids.has(r.id)) problems.push(`redirect ${k}: ${r.id} does not exist`); return [k, r.id]; }));

const { special, listed } = await import('./special.mjs');
const extra = special({ pages, commits, tabs, smart, site, MISSING, missingId, esc, Page, slugify, icon, F });
const shell = fs.readFileSync(HERE + 'shell.html', 'utf8');
const word = JSON.parse(fs.readFileSync(HERE + 'wordmark.json', 'utf8')).d;
let page = shell
  .replace('%%SYMBOLS%%', () => symbols() + `\n  <symbol id="wordmark" viewBox="-3 -45 309 62"><path d="${word.replace(/(\d+\.\d)\d+/g, '$1')}"/></symbol>`)
  .replace('%%ARTICLES%%', () => pages.map(p => `<!-- ===== ${p.a.title} ===== -->\n${p.html}`).join('\n\n') + '\n\n<!-- ===== Special pages: history, missing articles, all pages, recent changes, log in, search ===== -->\n' + extra.join('\n\n'))
  .replace('%%REDIRECTS%%', () => JSON.stringify(known, null, 1));
page = page.replace(/\{\{icon:([\w-]+)\}\}/g, (_, i) => icon(i));
fs.writeFileSync(OUT + 'index.html', page);
// every revision keeps its number and its date, so that counts and gaps are right; only the ones listed under View history keep their words
fs.writeFileSync(OUT + 'data/commits.json', JSON.stringify(commits.map(c => [c.id.slice(0, 7), c.date, listed(c) ? c.message.split('\n')[0] : '']), null, 0).replace(/\],\[/g, '],\n['));
fs.writeFileSync(OUT + 'data/pages.json', JSON.stringify(Object.fromEntries(ARTICLES.map(a => [a.slug, a.commits ? a.commits.source === '.' ? 'all' : a.commits.source : '']))));
const D = { 'patch.svg': F.patchSVG(), 'star.svg': F.starSVG(), 'ft.svg': F.ftSVG(), 'gross.svg': F.grossSVG(), 'disk.svg': F.diskSVG(), 'surprise.svg': F.surpriseSVG() }; for (const [n, s] of Object.entries(D)) fs.writeFileSync(OUT + 'img/' + n, s + '\n');
// every # link must land somewhere
const all = new Set([...page.matchAll(/ id="([^"]+)"/g)].map(m => m[1])); const dup = {}; for (const m of page.matchAll(/ id="([^"]+)"/g)) dup[m[1]] = (dup[m[1]] || 0) + 1;
for (const m of page.matchAll(/href="#([^"]+)"/g)) if (!all.has(m[1])) problems.push('dead link #' + m[1]);
for (const [k, n] of Object.entries(dup)) if (n > 1) problems.push(`id used ${n} times: ${k}`);
if (page.includes('\u2014')) problems.push('em dash in the page: ' + page.slice(page.indexOf('\u2014') - 60, page.indexOf('\u2014') + 20));
if (/[\uE000-\uE012]|%%/.test(page)) { const i = page.search(/[\uE000-\uE012]|%%/); problems.push('unfilled token near ' + JSON.stringify(page.slice(i - 120, i + 40))); }
console.log(`${pages.length} articles, ${Math.round(page.length / 1024)} KB, ${pages.reduce((n, p) => n + p.html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).length, 0)} words`);
console.log(problems.length ? 'PROBLEMS\n' + [...new Set(problems)].join('\n') : 'no problems');
