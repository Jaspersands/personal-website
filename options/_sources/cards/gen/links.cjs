/* every link and button on every face, at five tilts: is it really the thing under the finger? */
module.exports = async ({ page, log }) => {
  const w = ms => page.waitForTimeout(ms), W = page.viewportSize(); const ids = await page.evaluate(() => [...document.querySelectorAll('.card')].map(c => c.dataset.id)); let n = 0, bad = 0, small = 0;
  for (const id of ids) for (const side of ['', '-back']) {
    await page.evaluate(h => { location.hash = h; }, '#card-' + id + side); await w(700);
    const c = await page.locator('.slot.top').boundingBox(); const spots = [[.5, .5], [.02, .02], [.98, .02], [.02, .98], [.98, .98]];
    for (const [u, v] of spots) { await page.mouse.move(c.x + c.width * u, c.y + c.height * v); await w(420);
      const r = await page.evaluate(() => { const face = document.querySelector('#hand-stage').dataset.side, f = document.querySelector('.slot.top .' + face), box = f.querySelector('.stock'), out = []; for (const a of f.querySelectorAll('a')) { if (box) { const br = box.getBoundingClientRect(), ar = a.getBoundingClientRect(); if (ar.top < br.top + 70 || ar.bottom > br.bottom - 40) box.scrollTop += ar.top - br.top - br.height / 2; } const q = a.getBoundingClientRect(); if (!q.width) continue; const e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); out.push([a.textContent.slice(0, 30), !!e && (e === a || a.contains(e)), Math.round(q.height), e ? e.tagName + '.' + (e.className.baseVal || e.className) : 'none']); } return out; });
      for (const [t, hit, h, e] of r) { n++; if (!hit) { bad++; if (bad < 12) log('MISS', id + side, u, v, t, '->', e); } if (h < 37) { small++; if (small < 8) log('small', id, t, h); } } } }
  log(`${n} link checks, ${bad} misses, ${small} under 37px tall while tilted`);
};
