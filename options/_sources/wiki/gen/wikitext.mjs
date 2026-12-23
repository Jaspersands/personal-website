// A small wikitext parser: enough of the real thing for these articles.
import { REFS } from './refs.mjs';
import * as T from './templates.mjs';

const OPEN = '\uE000', CLOSE = '\uE001', BOPEN = '\uE002', BCLOSE = '\uE003', CELL = '\uE004';
export const esc = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = s => s.replace(/<[^>]+>/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&\w+;/g, ' ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export class Page {
  constructor(article, site) {
    Object.assign(this, { article, site, slug: article.slug, tokens: [], refs: [], refKeys: new Map(), notes: [], cats: [], heads: [], desc: '', coord: null, locked: null, display: null, warnings: [] });
  }
  inlineTok(html) { this.tokens.push(html); return OPEN + (this.tokens.length - 1) + CLOSE; }
  blockTok(html) { this.tokens.push(html); return '\n' + BOPEN + (this.tokens.length - 1) + BCLOSE + '\n'; }
  fill(html) { let prev; do { prev = html; html = html.replace(/[\uE000\uE002](\d+)[\uE001\uE003]/g, (_, n) => this.tokens[+n]); } while (html !== prev); return html; }

  /* {{templates}}, outermost first; each template converts its own arguments */
  expand(text) {
    let out = '', i = 0;
    while (i < text.length) {
      if (text.startsWith('{{', i)) {
        let depth = 0, j = i;
        for (; j < text.length; j++) { if (text.startsWith('{{', j)) { depth++; j++; } else if (text.startsWith('}}', j)) { depth--; j++; if (!depth) break; } }
        if (depth) throw new Error(this.slug + ': unclosed template near ' + text.slice(i, i + 60));
        out += this.template(text.slice(i + 2, j - 1)); i = j + 1;
      } else out += text[i++];
    }
    return out;
  }
  splitArgs(s) {
    const parts = ['']; let c = 0, l = 0, t = 0;
    for (let i = 0; i < s.length; i++) {
      const two = s.substr(i, 2);
      if (two === '{{') { c++; parts[parts.length - 1] += two; i++; } else if (two === '}}') { c--; parts[parts.length - 1] += two; i++; }
      else if (two === '[[') { l++; parts[parts.length - 1] += two; i++; } else if (two === ']]') { l--; parts[parts.length - 1] += two; i++; }
      else if (two === '{|') { t++; parts[parts.length - 1] += two; i++; } else if (two === '|}' && t) { t--; parts[parts.length - 1] += two; i++; }
      else if (s[i] === '|' && !c && !l && !t) parts.push(''); else parts[parts.length - 1] += s[i];
    }
    return parts;
  }
  template(src) {
    const [head, ...rest] = this.splitArgs(src); const name = head.trim();
    if (name === '=') return '=';
    const magic = name.match(/^(DEFAULTSORT|DISPLAYTITLE):(.*)$/s); if (magic) { if (magic[1] === 'DISPLAYTITLE') this.display = magic[2].trim(); return ''; }
    const args = { _: [] };
    for (const r of rest) { const m = r.match(/^\s*([a-z][a-z0-9_ ]*?)\s*=\s*([\s\S]*)$/i); if (m && !/[<\[{]/.test(m[1])) args[m[1].trim()] = m[2].trim(); else args._.push(r.trim()); }
    return T.render(this, name, args);
  }

  /* inline markup to HTML (tokens stay in place) */
  inline(text) {
    text = this.refsIn(this.expand(text));
    const keep = []; const hold = h => { keep.push(h); return '\uE010' + (keep.length - 1) + '\uE011'; };
    text = text.replace(/<br\s*\/?>/g, () => hold('<br>')).replace(/<(\/?)(sup|sub|small)>/g, (_, a, b) => hold(`<${a}${b}>`));
    text = esc(text).replace(/&quot;/g, '"');
    text = text.replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]([a-z]*)/g, (_, target, label, tail) => hold(this.link(target.trim(), (label ?? target.replace(/^#/, '')) + tail)));
    text = text.replace(/\[((?:https?:|mailto:)[^\s\]]+)\s+([^\]]+)\]/g, (_, url, label) => hold(this.ext(url, label)));
    text = this.marks(text);
    let prev; do { prev = text; text = text.replace(/\uE010(\d+)\uE011/g, (_, n) => keep[+n]); } while (text !== prev);
    return text;
  }
  marks(t) { return t.replace(/'''''(.+?)'''''/gs, '<b><i>$1</i></b>').replace(/'''(.+?)'''/gs, '<b>$1</b>').replace(/''(.+?)''/gs, '<i>$1</i>'); }
  link(target, label) {
    const r = this.site.resolve(target, this); label = this.marks(label);
    if (r.self) return `<b>${label}</b>`;
    if (r.fallback) return `<a href="${r.fallback}" data-route="${r.route}">${label}</a>`;
    return `<a href="#${r.id}"${r.missing ? ` class="new" title="${esc(r.title)} (page does not exist)"` : ''}>${label}</a>`;
  }
  ext(url, label) { this.site.external(url, this); return url.startsWith('mailto:') ? `<a href="${esc(url)}">${this.marks(label)}</a>` : `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">${this.marks(label)}</a>`; }

  /* references: <ref:key> in the working files */
  refsIn(text) {
    return text.replace(/<ref:([\w-]+)>/g, (_, key) => {
      if (!REFS[key]) throw new Error(`${this.slug}: no reference "${key}"`);
      if (!this.refKeys.has(key)) { this.refKeys.set(key, this.refs.length); this.refs.push({ key, uses: 0, html: null }); }
      const n = this.refKeys.get(key), r = this.refs[n]; r.uses++;
      return this.inlineTok(`<sup class="ref" id="${this.slug}-ref-${n + 1}-${r.uses}"><a href="#${this.slug}-note-${n + 1}">[${n + 1}]</a></sup>`);
    });
  }
  note(text) { this.notes.push(this.inline(text)); const n = this.notes.length, l = String.fromCharCode(96 + n); return this.inlineTok(`<sup class="ref" id="${this.slug}-ref-${l}-1"><a href="#${this.slug}-note-${l}">[${l}]</a></sup>`); }

  /* blocks */
  block(text) {
    text = this.refsIn(this.expand(text));
    const lines = text.split('\n'), out = []; let para = [];
    const flush = () => { const t = para.join(' ').trim(); para = []; if (t) out.push(`<p>${this.inline(t)}</p>`); };
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i].trimEnd(), S = L.trim(); let m;
      if (!S) { flush(); continue; }
      if (m = S.match(/^(={2,4})\s*(.+?)\s*\1$/)) { flush(); out.push(this.heading(m[1].length, m[2])); continue; }
      if (S.startsWith('{|')) { flush(); const t = []; let depth = 0; for (; i < lines.length; i++) { const s = lines[i].trim(); if (s.startsWith('{|')) depth++; t.push(lines[i]); if (s === '|}') { depth--; if (!depth) break; } } out.push(this.table(t)); continue; }
      if (S === '<gallery>') { flush(); const t = []; for (i++; lines[i].trim() !== '</gallery>'; i++) if (lines[i].trim()) t.push(lines[i].trim()); out.push(this.gallery(t)); continue; }
      if (m = S.match(/^\[\[Category:([^\]]+)\]\]$/)) { flush(); this.cats.push(m[1]); continue; }
      if (/^\[\[File:/.test(S)) { flush(); out.push(this.file(S.slice(2, -2))); continue; }
      if (/^\uE002\d+\uE003$/.test(S)) { flush(); out.push(S); continue; }
      if (/^[*#:]/.test(S)) { flush(); const t = []; while (i < lines.length && /^[*#:]/.test(lines[i].trim())) t.push(lines[i++].trim()); i--; out.push(this.list(t)); continue; }
      para.push(S);
    }
    flush(); return out.join('\n');
  }
  heading(level, text) {
    const html = this.inline(text), id = this.slug + '-' + slugify(this.fill(html));
    if (this.heads.some(h => h.id === id)) throw new Error('duplicate heading ' + id);
    this.heads.push({ level, html, id });
    return `<h${level} id="${id}">${html}</h${level}>`;
  }
  list(items) {
    const build = (rows) => { // rows: [marker string, text]
      let html = '', i = 0;
      while (i < rows.length) {
        const type = rows[i][0][0], group = []; while (i < rows.length && rows[i][0][0] === type) group.push(rows[i++]);
        const tag = type === '*' ? 'ul' : type === '#' ? 'ol' : 'div'; html += tag === 'div' ? '<div class="indent">' : `<${tag}>`;
        for (let k = 0; k < group.length;) {
          const kids = []; const own = group[k][0].length === 1 ? group[k][1] : null; if (own === null) { while (k < group.length && group[k][0].length > 1) { kids.push([group[k][0].slice(1), group[k][1]]); k++; } html += build(kids); continue; }
          k++; while (k < group.length && group[k][0].length > 1) { kids.push([group[k][0].slice(1), group[k][1]]); k++; }
          html += (tag === 'div' ? '<p>' : '<li>') + this.inline(own) + (tag === 'div' ? '</p>' : '') + (kids.length ? build(kids) : '') + (tag === 'div' ? '' : '</li>\n');
        }
        html += tag === 'div' ? '</div>' : `</${tag}>`;
      }
      return html;
    };
    return build(items.map(s => { const m = s.match(/^([*#:]+)\s*(.*)$/); return [m[1], m[2]]; }));
  }
  table(lines) {
    const attrs = lines[0].slice(2).trim(), sortable = /sortable/.test(attrs), stack = /\bstack\b/.test(attrs), role = r => stack ? ` role="${r}"` : ''; let caption = '', rows = [], row = null;
    const cell = (tag, src) => {
      let a = '', body = src; const m = src.match(/^((?:\s*[\w-]+="[^"]*")+)\s*\|(?!\|)\s*([\s\S]*)$/); if (m) { a = ' ' + m[1].trim(); body = m[2]; }
      const c = body.match(/\uE004([\w-]+)\uE005/); if (c) { body = body.replace(c[0], ''); a += ` class="${c[1]}"`; }
      return { tag, a, body: body.trim() };
    };
    for (const raw of lines.slice(1)) {
      const s = raw.trim(); if (s === '|}') break;
      if (s.startsWith('|+')) { caption = this.inline(s.slice(2).trim()); continue; }
      if (s.startsWith('|-')) { row = []; rows.push(row); continue; }
      if (!row) { row = []; rows.push(row); }
      if (s.startsWith('!')) for (const c of s.slice(1).split('!!')) row.push(cell('th', c.trim()));
      else if (s.startsWith('|')) for (const c of s.slice(1).split('||')) row.push(cell('td', c.trim()));
      else if (row.length) row[row.length - 1].body += '\n' + s;
    }
    rows = rows.filter(r => r.length);
    const column = rows[0].map(c => (c.a.match(/class="([\w-]+)"/) || [])[1]);
    const tr = r => `<tr${role('row')}>` + r.map((c, i) => `<${c.tag}${c.a}${c.tag === 'td' && column[i] && !/class=/.test(c.a) ? ` class="${column[i]}"` : ''}${role(/col/.test(c.a) ? 'columnheader' : c.tag === 'th' ? 'rowheader' : 'cell')}>${this.inline(c.body)}</${c.tag}>`).join('') + '</tr>';
    const head = rows[0].every(c => c.tag === 'th' && /scope="col"/.test(c.a)) ? rows.shift() : null;
    return `<div class="table-wrap"><table class="wikitable${sortable ? ' sortable' : ''}${stack ? ' stack' : ''}"${role('table')}>${caption ? `<caption>${caption}</caption>` : ''}${head ? `\n<thead${role('rowgroup')}>${tr(head)}</thead>` : ''}\n<tbody${role('rowgroup')}>\n${rows.map(tr).join('\n')}\n</tbody></table></div>`;
  }
  /* [[File:name|thumb|upright|alt=...|caption]] */
  file(src) {
    const [name, ...opts] = this.splitArgs(src.replace(/^File:/, '')); const o = { alt: '', cls: [], caption: '', link: null };
    for (const x of opts) { if (/^alt=/.test(x)) o.alt = x.slice(4); else if (/^class=/.test(x)) o.cls.push(x.slice(6)); else if (/^link=/.test(x)) o.link = x.slice(5); else if (/^(thumb|upright|center|wide|border|appeal|left)$/.test(x)) o.cls.push(x); else o.caption = x; }
    return T.picture(this, name.trim(), o);
  }
  gallery(lines) {
    return `<ul class="gallery">\n` + lines.map(l => { const [name, cap, alt] = l.split('|'); return `<li><figure>${T.img(this, name, alt, { zoom: cap })}<figcaption>${this.inline(cap)}</figcaption></figure></li>`; }).join('\n') + `\n</ul>`;
  }

  /* the whole article */
  convert(src) {
    const text = src.replace(/<!--[\s\S]*?-->/g, '');
    let html = this.block(text);
    html = this.fill(html);
    return html;
  }
}
export { OPEN, CLOSE, CELL };

/* straight quotes to curly ones, outside tags */
export function smart(html) {
  let out = '', prev = ' ', skip = 0; const re = /<[^>]+>|[^<]+/g; let m;
  while (m = re.exec(html)) {
    const s = m[0];
    if (s[0] === '<') { out += s; if (/^<(svg|pre|code|script|style)\b/.test(s)) skip++; else if (/^<\/(svg|pre|code|script|style)>/.test(s)) skip--; else if (/^<\/?(p|li|td|th|h\d|div|figcaption|caption|br|dt|dd|table|tr|ul|ol|figure|summary|label|legend|button)\b/.test(s)) prev = ' '; continue; }
    if (skip) { out += s; continue; }
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '"') { const o = /[\s(\[“‘\u00a0]/.test(prev) || prev === '–'; out += o ? '“' : '”'; prev = o ? '“' : '”'; }
      else if (c === "'") { const o = /[\s(\[“\u00a0]/.test(prev) && /[a-z]/i.test(s[i + 1] || ''); out += o ? '‘' : '’'; prev = '’'; }
      else { out += c; prev = c; }
    }
  }
  return out;
}
