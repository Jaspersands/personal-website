// What each {{template}} turns into.
import fs from 'node:fs';
import * as F from './figures.mjs';
import { esc, slugify } from './wikitext.mjs';
const SIZES = JSON.parse(fs.readFileSync(new URL('./sizes.json', import.meta.url)));
export const icon = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"></use></svg>`;
const CELL = '\uE004', CEND = '\uE005';

/* ---- pictures ---- */
export function img(page, name, alt, { zoom = null, eager = false } = {}) {
  const base = name.replace(/\.\w+$/, ''), special = { 'stone': ['img/stone.webp', 628, 521], 'sasper-jands': ['img/sasper-jands.svg', 440, 300], 'patch': ['img/patch.svg', 616, 616], 'number-143': ['img/number-143.svg', 560, 480], 'qwordle': ['img/qwordle.svg', 600, 300] }[base];
  const s = SIZES[base]; if (!s && !special) throw new Error('no picture ' + name);
  const [src, w, h] = special || [`img/${base}.webp`, s.w, s.h];
  const tag = `<img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  if (special) return tag;
  return `<a class="zoom" href="img/large/${base}.webp" target="_blank" rel="noopener">${tag}</a>`;
}
export function picture(page, name, o) {
  const base = name.replace(/\.\w+$/, '');
  if (!o.alt) page.warnings.push('no alt text for ' + name);
  if (o.cls.includes('border') || o.cls.includes('appeal')) {
    const s = SIZES[base], tag = `<img class="${o.cls.join(' ')}" src="img/${base}.webp" width="${s.w}" height="${s.h}" alt="${esc(o.alt)}" decoding="async">`;
    return o.link ? page.link(o.link, '\uE012').replace('\uE012', tag).replace('<a ', '<a class="float" ') : tag;
  }
  const cls = ['thumb', ...o.cls.filter(c => c !== 'thumb')].join(' ');
  return `<figure class="${cls}">${img(page, name, o.alt)}<figcaption>${page.inline(o.caption)}</figcaption></figure>`;
}

/* ---- message boxes ---- */
const DATE = d => d ? ` <small class="date"><i>(${esc(d)})</i></small>` : '';
const ICONS = { content: 'warn', notice: 'info', delete: 'delete', style: 'style', move: 'move' };
function ambox(page, type, ico, html, date) {
  if (page.inMultiple) return `<li>${html}${DATE(date)}</li>`;
  return page.blockTok(`<div class="ambox ${type}" role="note">${icon(ico || ICONS[type])}<div class="ambox-text">${html}${DATE(date)}</div></div>`);
}
const ISSUES = {
  'Close connection': ['content', 'people'], 'Primary sources': ['content', 'question'], 'More citations needed': ['content', 'question'], 'Single source': ['content', 'question'], 'Technical': ['style', 'style'], 'Empty section': ['notice', 'plus'],
};
const issueText = (page, name, t) => name === 'More citations needed' ? page.inline(t).replace(/^(This article needs additional citations for .*?)\./, '<b>$1.</b>') : page.inline(t).replace(/^(?!<b>)([^.]*\.)/, '<b>$1</b>');

/* ---- infoboxes ---- */
const LABELS = {
  doi: 'DOI', arxiv: 'arXiv', url: 'URL', best_703: 'Best 70.3', known_for: 'Known for', notable_works: 'Notable work', years_active: 'Years active', written_in: 'Written in', pdf: 'PDF',
  other_names: 'Also known as', preceded_by: 'Preceded by', followed_by: 'Followed by', previously_known: 'Previously known', best_result: 'Best result', written_at: 'Written at', open: 'Still open', also: 'Also won', chance: 'Chance of being right', largest: 'Largest number tried', package: 'Package', resume: 'Résumé',
};
const label = k => LABELS[k] || (k[0].toUpperCase() + k.slice(1)).replace(/_/g, ' ');
const HEADERS = /^header_/;
function infobox(page, kind, a) {
  const rows = []; let html = '';
  html += `<caption class="infobox-title">${page.inline(a.name)}</caption>\n<tbody>\n`;
  if (a.subtitle && kind !== 'essay') html += `<tr><td colspan="2" class="infobox-sub">${page.inline(a.subtitle)}</td></tr>\n`;
  if (a.image) html += `<tr><td colspan="2" class="infobox-image">${img(page, a.image, a.alt || '', { eager: true })}${a.image === 'none.jpg' ? '<span class="turn-slot"></span>' : ''}${a.caption ? `<div class="infobox-caption">${page.inline(a.caption)}</div>` : ''}</td></tr>\n`;
  for (const [k, v] of Object.entries(a)) {
    if (['_', 'name', 'image', 'alt', 'caption'].includes(k) || (k === 'subtitle' && kind !== 'essay')) continue;
    if (/^(alt|caption)\d$/.test(k)) continue;
    if (/^image\d$/.test(k)) { const n = k.slice(5); html += `<tr><td colspan="2" class="infobox-image">${img(page, v, a['alt' + n] || '')}${a['caption' + n] ? `<div class="infobox-caption">${page.inline(a['caption' + n])}</div>` : ''}</td></tr>\n`; continue; }
    if (HEADERS.test(k)) { html += `<tr><th colspan="2" class="infobox-header">${page.inline(v)}</th></tr>\n`; continue; }
    html += `<tr><th scope="row">${label(k)}</th><td>${page.inline(v).replace(/>([\w-]+(?:\.[\w-]+)+(?:\/[\w./-]+)?)<\/a>/g, (_, t) => `>${t.replace(/(\/|\.(?=jaspersands|substack))/g, '$1<wbr>')}</a>`).replace(/>([\w.]+)@([\w.]+)<\/a>/g, '>$1@<wbr>$2</a>')}</td></tr>\n`;
  }
  return page.blockTok(`<table class="infobox infobox-${kind}">${html}</tbody></table>`);
}

/* ---- navigation box ---- */
const NAV = [
  ['Quantum', ['Polynomial sequences and hidden subgroups in nilpotent groups', 'Surface code', 'Gross code', 'Charge-stability map', 'Noise-aware adiabatic ansatz']],
  ['Software', ['stabilizer-qec', 'ft-algorithms', 'Q-Search', 'WhatTheDuck', 'QWordle and other web applications']],
  ['Machine learning', ['Compression with a language model', 'HyperAMR', 'Charge-stability map#Thesis|Thesis']],
  ['Life', ['Career of Jasper Sands|Career', ['Career of Jasper Sands#Smack Technologies (2026)|Smack', 'Career of Jasper Sands#Highnote (2024)|Highnote', 'Career of Jasper Sands#Mindtrip (2023)|Mindtrip', 'Career of Jasper Sands#Bugcrowd (2020)|Bugcrowd', 'Career of Jasper Sands#Sparkiverse (2020)|Sparkiverse'], 'Jasper Sands#Education|Education', 'Quantum algorithms reading group|Reading group']],
  ['Outside', ['Cycling tours of Jasper Sands|Cycling tours', 'Gymnastics and triathlon', 'Sasper Jands|Essays']],
  ['Related', ['List of works by Jasper Sands|List of works', 'Jasper', '143 (number)|143', 'Breakthrough', 'Talk:Jasper Sands|Talk page']],
  ['Hiring', ['Jasperpedia:Personal appeal|Personal appeal', '@https://jaspersands.com/assets/jaspersands_resume.pdf Résumé', '@https://jaspersands.com/assets/jaspersands_cv.pdf CV', '@mailto:jaspersands02@gmail.com jaspersands02@gmail.com']],
];
function navbox(page) {
  const item = x => Array.isArray(x) ? `<span class="paren">(${x.map(item).join(' <span class="dot">·</span> ')})</span>` : x[0] === '@' ? page.ext(...x.slice(1).split(/ (.*)/s).slice(0, 2)) : page.link(...x.split('|').concat(x).slice(0, 2));
  const rows = NAV.map(([g, items]) => { let h = ''; items.forEach((x, i) => { h += Array.isArray(x) ? ' ' + item(x) : `</li><li>${item(x)}`; }); return `<tr><th scope="row">${g}</th><td><ul class="hlist">${h.replace(/^<\/li>/, '')}</li></ul></td></tr>`; }).join('\n');
  return page.blockTok(`<div class="navbox" role="navigation" aria-label="Jasper Sands"><div class="navbox-head"><span class="navbox-title">${page.link('Jasper Sands', 'Jasper Sands')}</span></div>\n<table><tbody>\n${rows}\n</tbody></table></div>`);
}

/* ---- sister projects, used on the main page ---- */
const SISTERS = [
  ['https://qcompiler.jaspersands.com/', 'stabilizer-qec', 'A simulated quantum computer that corrects itself'], ['https://ft.jaspersands.com/', 'ft-algorithms', "Shor's algorithm, one fault at a time"], ['https://qsearch.jaspersands.com/', 'Q-Search', '966 ideas that did not work'],
  ['https://qwordle.jaspersands.com', 'QWordle', 'Wordle with quantum circuits'], ['https://f1.jaspersands.com', 'F1 Fantasy Helper', 'Teams under the budget cap'],
  ['https://tdf.jaspersands.com', 'Tour de France Fantasy Helper', "The same, uphill, after Marek Šulik's"], ['https://crossplay.jaspersands.com', 'CrossplayAI', 'Moves from a screenshot'], ['https://github.com/Jaspersands', 'GitHub', 'Code, and some dirt'], ['https://sasperjands.substack.com', 'Substack', 'Essays'],
];

const MONTH = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`; };

/* ---- all of them ---- */
export function render(page, name, a) {
  const x = a._, I = t => page.inline(t ?? '');
  const lower = name.toLowerCase();
  if (/^infobox /i.test(name)) return infobox(page, name.slice(8), a);
  if (ISSUES[name]) return ambox(page, ...ISSUES[name], issueText(page, name, x[0]), a.date);
  switch (name) {
    case 'Short description': page.desc = x[0]; return '';
    case 'Use American English': case 'Use dmy dates': return '';
    case 'pp-semi': page.locked = a.text || 'This page is semi-protected so that only Jasper can edit it.'; return '';
    case 'Coord': page.coord = `${x[0]}°${x[1]}′${x[2]} ${x[3]}°${x[4]}′${x[5]}` + (a.note ? ` (${a.note})` : ''); return '';
    case 'Hatnote': return page.blockTok(`<div class="hatnote" role="note">${I(x[0])}</div>`);
    case 'Main': case 'See also': {
      const L = x.map(t => page.link(t, t.replace('#', ' § '))), many = L.length > 1;
      return page.blockTok(`<div class="hatnote" role="note">${name === 'Main' ? `Main article${many ? 's' : ''}:` : 'See also:'} ${many ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L[0]}</div>`);
    }
    case 'Multiple issues': {
      page.inMultiple = true; const items = page.expand(x[0]).trim(); page.inMultiple = false;
      return page.blockTok(`<div class="ambox content multiple" role="note">${icon('warn')}<div class="ambox-text"><b>This article has multiple issues.</b> <span class="more">Please help improve it, or discuss these issues on the ${page.link('Talk:Jasper Sands', 'talk page')}.</span>\n<ul class="issues">\n${items}\n</ul></div></div>`);
    }
    case 'Ambox': return ambox(page, a.type, a.icon, I(a.text), a.date);
    case 'Stub': return page.blockTok(`<div class="stub" role="note">${icon('stub')}<i>${I(x[0])}</i></div>`);
    case 'Disambiguation': return page.blockTok(`<div class="stub" role="note">${icon('fork')}<i>This disambiguation page lists articles associated with the title <b>Jasper</b>. If a link in a rock collection led you here, you may wish to put the rock down.</i></div>`);
    case 'efn': return page.note(x[0]);
    case 'notelist': return page.blockTok('%%NOTES%%');
    case 'reflist': return page.blockTok('%%REFS%%');
    case 'citation needed': return fix(page, 'citation needed', 'This claim needs a reference to a reliable source.', a.date);
    case 'who': return fix(page, 'who?', 'Which historians?', a.date);
    case 'when': return fix(page, 'when?', 'The photograph is not dated.', a.date);
    case 'sic': return `\u00a0[''sic'']`;
    case 'circular reference': return fix(page, 'circular reference', 'The source is the website of Jasper Sands. You may be on it.', a.date);
    case 'original research inline': return fix(page, 'original research?', 'Somebody added two numbers together to write this.', a.date);
    case 'self-published inline': return fix(page, 'self-published source', 'The source was written by the person it describes.', a.date);
    case 'convert': { const mi = +x[0], km = Math.round(mi * 1.609344 / 100) * 100; return `${mi.toLocaleString('en-US')} ${x[1] === 'mi' ? 'miles' : x[1]} (${km.toLocaleString('en-US')} km)`; }
    case 'math': return page.inlineTok(`<span class="math">${I(x.join('|')).replace(/ ([=+×<]) /g, '\u00a0$1 ')}</span>`);
    case 'Blockquote': return page.blockTok(`<blockquote><p>${I(x[0])}</p>${a.source ? `<footer>${I(a.source)}</footer>` : ''}</blockquote>`);
    case 'Yes': case 'No': case 'Partial': case 'Unknown': case 'Won': { const c = { Yes: 'yes', No: 'no', Partial: 'partial', Unknown: 'unknown', Won: 'won' }[name]; return CELL + c + CEND + page.expand(x[0] ?? name); }
    case 'Review scores': {
      let r = ''; for (let i = 0; i < x.length; i += 2) { const s = parseFloat(x[i + 1]); r += `<tr><th scope="row">${I(x[i])}</th><td>${stars(s)}<span class="score">${esc(x[i + 1])}</span></td></tr>`; }
      return page.blockTok(`<table class="reviews"><caption>Professional ratings</caption><thead><tr><th scope="col">Source</th><th scope="col">Rating</th></tr></thead><tbody>${r}</tbody></table>`);
    }
    case 'Living figure': return page.blockTok(living(page, x[0]));
    case 'Navbox Jasper Sands': return navbox(page);
    case 'Authority control': return page.blockTok(`<div class="navbox authority" role="navigation" aria-label="Authority control"><table><tbody><tr><th scope="row">Authority control</th><td><ul class="hlist">${[['https://arxiv.org/abs/2612.21838', 'arXiv'], ['https://github.com/Jaspersands', 'GitHub'], ['https://www.linkedin.com/in/jaspersands', 'LinkedIn'], ['https://pypi.org/project/stabilizer-qec/', 'PyPI'], ['https://sasperjands.substack.com', 'Substack'], ['https://doi.org/10.5281/zenodo.23212075', 'Zenodo']].map(([u, t]) => `<li>${page.ext(u, t)}</li>`).join('')}</ul></td></tr></tbody></table></div>`);
    case 'NUMBEROFARTICLES': return String(page.site.count);
    case 'Shortcut': return page.blockTok(`<div class="shortcut"><b>Shortcut</b><br>${esc(x[0])}</div>`);

    /* main page */
    case 'Main Page banner': return page.blockTok(`<div class="mp-banner"><div>${I(a.text)}</div><div class="mp-count">${page.link('Special:AllPages', page.site.count + ' articles')} in English <span class="dot">·</span> ${page.link('Jasper Sands (Simple English)', '1 article')} in Simple English</div></div>`);
    case 'Main Page column': return page.blockTok(`<div class="mp-col mp-${x[0]}">${page.block(x.slice(1).join('|'))}</div>`);
    case 'Main Page box': return page.blockTok(`<section class="mp-box mp-${x[0]}"><h2 id="main-page-${slugify(a.title)}">${I(a.title)}</h2><div class="mp-body">${page.block(x.slice(1).join('|'))}</div></section>`);
    case 'Main Page more': return page.blockTok(`<div class="mp-more">${I(x[0])}</div>`);
    case 'Featured picture': { const s = SIZES[x[0].replace(/\.\w+$/, '')]; return page.blockTok(`<div class="mp-picture"><div class="mp-picture-img">${img(page, x[0], a.alt)}</div><div class="mp-picture-text"><p>${I(x.slice(1).join('|'))}</p></div></div>`); }
    case 'Sister projects': return page.blockTok(`<ul class="sisters">${SISTERS.map(([u, t, d]) => `<li><b>${page.ext(u, t)}</b><br>${d}</li>`).join('\n')}</ul>`);

    /* talk page */
    case 'Talk header': return page.blockTok(`<div class="tmbox talk-head">${icon('talk')}<div><p>${I(x[0])}</p><ul><li>Be polite, and welcoming to the subject.</li><li>Sign your posts with a name that is not Jasper.</li><li>This page is semi-protected. New topics can be started by one person.</li></ul></div></div>`);
    case 'Tmbox': return page.blockTok(`<div class="tmbox">${icon(a.icon || 'info')}<div><p>${I(x[0])}</p></div></div>`);
    case 'Projects': return page.blockTok(`<div class="tmbox projects"><table><caption>This article is of interest to the following projects:</caption><tbody>${page.expand(x[0]).trim()}</tbody></table></div>`);
    case 'Project': return `<tr><th scope="row">Project ${esc(x[0])}</th><td class="imp imp-${slugify(x[1]).split('-')[0]}">${/since/.test(x[1]) ? esc(x[1]) : esc(x[1]) + '-importance'}</td></tr>`;
    case 'Closed': return page.blockTok(`<div class="closed"><p class="closed-note">The following is a closed discussion. <b>Please do not modify it.</b> (You can't.)</p><p class="closed-result">The result was: <b>${I(x[0]).replace(/^([^.(]*\.)/, '$1</b>').replace(/(<\/b>)?$/, (m) => m ? '' : '</b>')} ${signature(page, x[1], x[2])}</p>`);
    case 'Closed end': return page.blockTok(`</div>`);
    case 'sig': return page.inlineTok(`<span class="sig">${x[2] === 'minor' ? '<abbr title="This is a minor edit">m</abbr> ' : ''}${signature(page, x[0], x[1])} <span class="reply">[<a href="source/talk-jasper-sands.txt" data-act="reply">reply</a>]</span></span>`);
    case 'Not done': return page.inlineTok(`${icon('no')}<b>Not done:</b>`);

    /* user page */
    case 'Userboxes': return page.blockTok(`<div class="userboxes">${page.expand(x[0]).trim()}</div>`);
    case 'Userbox': return `<div class="userbox"><b>${esc(x[0])}</b><span>${I(x[1])}</span></div>`;

    /* appeal */
    case 'Appeal letter': return page.blockTok(`<div class="letter">${page.block(x.join('|'))}</div>`);
    case 'Appeal form': return page.blockTok(appealForm());
  }
  throw new Error(`${page.slug}: no template "${name}"`);
}
const fix = (page, text, title, date) => page.inlineTok(`<sup class="fix">[<i><a href="#about-policies" title="${esc(title)}${date ? ` (${date})` : ''}">${text}</a></i>]</sup>`);
const signature = (page, u, t) => `${page.link('User:' + u, u)} ${esc(t)}<span class="utc"> (UTC)</span>`;
const stars = s => `<span class="stars" role="img" aria-label="${s} out of 10">${'<i></i>'.repeat(5)}<span style="width:${s * 10}%">${'<i></i>'.repeat(5)}</span></span>`;

function living(page, id) {
  if (id === 'onthisday') return `<div class="onthisday" data-figure="onthisday"><ul>${F.EVENTS.map(([d, t]) => `<li data-date="${d}"><b>${MONTH(d)}</b>: ${page.inline(t)}</li>`).join('\n')}</ul></div>`;
  if (id === 'contribs') return `<div class="contribs" data-figure="contribs"><p>SyndromeBot has made no edits since this page was opened. It is waiting.</p></div>`;
  const fn = F[id]; if (!fn) throw new Error('no figure ' + id);
  return fn();
}
function appealForm() {
  const M = 'mailto:jaspersands02@gmail.com?subject=';
  const o = [['job', 'A job', 'A job from July 2027'], ['interview', 'An interview', 'An interview'], ['question', 'A question', 'A question'], ['correction', 'A correction', 'A correction']];
  return `<div class="appeal-form" data-figure="appeal"><h2 id="appeal-how-much-would-you-like-to-give">How much would you like to give?</h2>
  <ul class="amounts">${o.map(([k, t, s]) => `<li><a class="amount" data-give="${k}" href="${M}${encodeURIComponent(s)}">${t}</a></li>`).join('')}</ul>
  <p class="give-to">Each of these opens an email to <a href="mailto:jaspersands02@gmail.com">jaspersands02@gmail.com</a>, with the subject line filled in.</p></div>`;
}
