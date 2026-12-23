// jumps, flashes, and changing the size of the window while reading
module.exports = async ({ page, crop, log, o }) => {
  const words = () => page.evaluate(() => { const t = document.createElement('div'); t.append(...[...document.querySelectorAll('#paper')].map(p => p.cloneNode(true))); t.querySelectorAll('.folio, .pg, .status').forEach(e => e.remove()); return t.textContent.replace(/[\s\u200b]+/g, '').length; });
  const state = () => page.evaluate(() => ({ cls: document.documentElement.className, y: scrollY, h: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, sheets: document.querySelectorAll('.sheet').length, ids: [...document.querySelectorAll('[id]')].map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i) }));
  log('words', await words(), JSON.stringify(await state()));
  let h = await page.$('.enum a.r[href="#theorem-5"]'); await h.scrollIntoViewIfNeeded(); await h.click(); await page.waitForTimeout(260); await crop('jump/a.png'); log('theorem 5 at', await page.evaluate(() => document.getElementById('theorem-5').getBoundingClientRect().top), await page.evaluate(() => document.getElementById('theorem-5').className)); await page.waitForTimeout(1600);
  log('after', await page.evaluate(() => document.getElementById('theorem-5').className));
  await page.goBack(); await page.waitForTimeout(400); log('back: y', (await state()).y);
  h = await page.$('.abs a.c[href="#ref-3"]'); await h.scrollIntoViewIfNeeded(); await h.click(); await page.waitForTimeout(260); await crop('jump/b.png'); log('ref 3 at', await page.evaluate(() => document.getElementById('ref-3').getBoundingClientRect().top));
  h = await page.$('#ref-3 a.r'); log('back-reference', await h.textContent(), await h.getAttribute('href')); await h.click(); await page.waitForTimeout(400); log('y', (await state()).y);
  h = await page.$('.toc a[href="#thesis"], .toc a[href="#diet"]'); await h.click(); await page.waitForTimeout(400); await crop('jump/c.png');
  for (const [w, hh] of [[800, 900], [1440, 900], [390, 844], [1100, 800], [2560, 1300], [1440, 900]]) {
    const before = await page.evaluate(() => { const e = [...document.querySelectorAll('h2[id], h3[id], figure[id], .thm[id]')].find(e => e.getBoundingClientRect().bottom > 0); return e && e.id; });
    await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(900);
    log(w + 'x' + hh, 'words', await words(), 'was at', before, 'now', await page.evaluate(id => id && Math.round(document.getElementById(id).getBoundingClientRect().top), before), JSON.stringify(await state()));
  }
  await crop('jump/d.png');
};
