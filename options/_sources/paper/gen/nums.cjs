// do the hand-written numbers agree with the things they point at?
module.exports = async ({ page, log }) => {
  const out = await page.evaluate(() => {
    const bad = [], seen = {};
    const labelOf = el => {
      if (el.matches('h2, h3')) { const n = el.querySelector('.no'); return n ? (/^[A-Z]/.test(n.textContent) ? 'Appendix ' : 'Section ') + n.textContent : el.textContent; }
      if (el.matches('figure')) return el.querySelector('.lab').textContent.replace(':', '');
      if (el.matches('.thm')) return el.querySelector('b').textContent.replace(/\.$/, '');
      if (el.matches('.rem')) return el.textContent.trim().split(' ').slice(0, 2).join(' ');
      if (el.matches('.eq')) return 'Equation ' + el.querySelector('.eqno').textContent;
      if (el.matches('.bib li')) return 'ref ' + ([...document.querySelectorAll('.bib li[id]')].indexOf(el) + 1);
      return el.id;
    };
    for (const a of document.querySelectorAll('#paper a[href^="#"], #outline a[href^="#"]')) {
      const el = document.getElementById(a.hash.slice(1)); if (!el) { bad.push('DEAD ' + a.outerHTML.slice(0, 90)); continue; }
      const text = a.textContent.replace(/\u00a0/g, ' ').trim(), label = labelOf(el).replace(/\u00a0/g, ' ');
      if (a.closest('#outline')) { const want = a.querySelector('b'); const t = a.querySelector('.t').firstChild.data.trim(); const h = el.matches('h2') ? el.cloneNode(true) : null; if (h) { const no = h.querySelector('.no'); if ((no ? no.textContent : '') !== (want ? want.textContent : '') || h.textContent.replace(no ? no.textContent : '', '') !== t) bad.push('OUTLINE ' + t + ' vs ' + h.textContent); } continue; }
      if (a.matches('.fm')) { const n = el.textContent.trim()[0]; if (n !== text) bad.push('NOTE ' + text + ' -> ' + n); continue; }
      if (a.matches('.undef')) continue;
      if (a.closest('.bib') && !a.matches('.c')) continue;                       // page numbers, made by the script
      if (a.matches('.c')) { if ('ref ' + text !== label) bad.push(`CITE [${text}] -> ${label}`); (seen.refs = seen.refs || {})[text] = 1; continue; }
      const ok = text === label || text.replace(/^Sections /, 'Section ') === label || (/^\d+$/.test(text) && label === 'Section ' + text);
      if (!ok) bad.push(`"${text}" -> ${label}`);
      (seen.labels = seen.labels || {})[label] = (seen.labels[label] || 0) + 1;
    }
    // consecutive numbering, in reading order
    const seq = q => [...document.querySelectorAll(q)].map(e => labelOf(e));
    return { bad, refs: Object.keys(seen.refs || {}).length + ' of ' + document.querySelectorAll('.bib li[id]').length, heads: seq('h2[id], h3[id]').join(' | '), thms: seq('.thm, .rem').join(' | '), figs: [...document.querySelectorAll('figure .lab')].map(e => e.textContent).sort().join(' '), unmentioned: [...document.querySelectorAll('figure[id]')].filter(f => !document.querySelector(`#paper a[href="#${f.id}"]`)).map(f => f.id) };
  });
  log(JSON.stringify(out, null, 1));
};
