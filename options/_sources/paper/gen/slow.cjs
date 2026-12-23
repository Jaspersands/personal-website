// typefaces that arrive late: does the paper end up set with the right widths?
module.exports = async ({ page, ctx, base, crop, log, o }) => {
  const state = () => page.evaluate(() => {
    const paper = document.getElementById('paper'), br = [...paper.querySelectorAll('.bk')].map(b => { let t = '', n = b; while ((n = n.previousSibling) && t.length < 14) t = n.textContent + t; return t.slice(-14); });
    const over = []; const w = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT);
    const col = paper.classList.contains('flat') ? paper.getBoundingClientRect() : null;
    while (w.nextNode()) { const r = document.createRange(); r.selectNodeContents(w.currentNode); for (const b of r.getClientRects()) { const s = w.currentNode.parentElement.closest('.text') || w.currentNode.parentElement.closest('p, li, figcaption'); if (!s || w.currentNode.parentElement.closest('pre, table, .stamp, .overfull, .plate')) continue; const e = s.getBoundingClientRect(); if (b.right > e.right + 3) { over.push(w.currentNode.data.slice(0, 30)); break; } } }
    return { ready: document.documentElement.classList.contains('ready'), fonts: [...document.fonts].filter(f => f.status === 'loaded').length, lines: br.length, breaks: br.join('|'), over: over.length, height: document.documentElement.scrollHeight };
  });
  const show = (n, s, ref) => log(`${n}: ready ${s.ready}, ${s.fonts} faces, ${s.lines} line ends, ${s.over} pieces past the edge, height ${s.height}${ref ? ', same breaks as a normal load: ' + (s.breaks === ref.breaks) : ''}`);
  let last; const ref = await state(); show('normal', ref);
  await page.route('**/*.woff2', async r => { await new Promise(f => setTimeout(f, +(o.delay || 2600))); await r.continue(); });
  await page.goto('about:blank'); const t = Date.now(); await page.goto(base + (o.hash ? '#' + o.hash : ''), { waitUntil: 'commit' }); await page.waitForFunction(() => document.documentElement.classList.contains('ready'), null, { timeout: 20000 });
  await page.waitForTimeout(150); show(`at ${Date.now() - t} ms`, await state(), ref); await crop(`slow-${o.w}-a.png`);
  await page.waitForTimeout(3500); show(`at ${Date.now() - t} ms`, last = await state(), ref); { const A = ref.breaks.split('|'), B = last.breaks.split('|'); if (ref.breaks !== last.breaks) { const inB = new Map(); B.forEach(x => inB.set(x, (inB.get(x) || 0) + 1)); const miss = A.filter(x => { const n = inB.get(x) || 0; inB.set(x, n - 1); return n < 1; }); const extra = [...inB].filter(([, n]) => n > 0).map(([x]) => x); log('  only in normal: ' + miss.join(' | ')); log('  only in late: ' + extra.join(' | ')); } } await crop(`slow-${o.w}-b.png`);
};
