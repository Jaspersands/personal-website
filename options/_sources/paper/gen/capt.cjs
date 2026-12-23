// does any sentence the captions can say make the caption taller than the room kept for it?
module.exports = async ({ page, log, o }) => {
  await page.waitForTimeout(600);
  const src = require('fs').readFileSync('/home/user/personal-website/options/paper/figures.js', 'utf8');
  const n = 'the decoder can say';
  const patch = ['The decoder is still on its way.', 'The decoder could not be fetched, so this figure is only a picture.', 'All checks are satisfied, and the stored bit is right again.', 'Seventeen qubits have been flipped. Twelve checks have noticed.', 'Twenty-five qubits have been flipped. Eleven checks have noticed.', 'The decoder found nothing to do, and did it.', 'Those flips have been undone. The stored bit is still wrong from before.', 'No check has noticed, so the decoder does nothing. The stored bit is still wrong.', 'The decoder guessed wrong a second time, so the stored bit is right again.', 'No check noticed, and the stored bit is right again.', 'The decoder guessed wrong. The stored bit is now 1, and nobody will be told.', 'No check noticed, so the decoder did nothing. The stored bit is now 1.', 'No check noticed, and no harm was done. These flips cancel out.', 'The decoder flipped the same eleven qubits back. The stored bit is intact.', 'The decoder blamed the wrong qubits and was right anyway. The stored bit is intact.'];
  // every message in the source should be covered by the list above
  const inSrc = [...src.matchAll(/'((?:The decoder|No check|Those flips|All checks)[^']+)'/g)].map(m => m[1]);
  log('messages in the file that the list lacks:', JSON.stringify(inSrc.filter(m => !patch.includes(m))));
  const out = await page.evaluate(patch => {
    const cap = document.querySelector('#figure-1 figcaption'), st = document.getElementById('patch-status'), kept = parseFloat(getComputedStyle(cap).minHeight), was = st.innerHTML, src = cap._src, res = [];
    const lh = parseFloat(getComputedStyle(cap).lineHeight);
    for (const t of patch) {
      const c = document.createElement('template'); c.innerHTML = src; c.content.querySelector('.status').innerHTML = t; cap._src = c.innerHTML; cap.style.minHeight = ''; TeX.setParagraphs([cap]);
      res.push([Math.round(cap.getBoundingClientRect().height / lh), t]);
    }
    return { kept: Math.round(kept / lh), lines: res };
  }, patch);
  log(o.w, 'kept', out.kept, 'lines; needed at most', Math.max(...out.lines.map(l => l[0])), JSON.stringify(out.lines.filter(l => l[0] > out.kept)));
};
