// the whole paper with no mouse
module.exports = async ({ page, crop, log, o }) => {
  const where = () => page.evaluate(() => {
    const e = document.activeElement, r = e.getBoundingClientRect(), s = getComputedStyle(e), c = document.getElementById('card');
    return `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className && e.className.baseVal === undefined ? '.' + e.className : ''} "${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 34)}" ${r.top > -2 && r.bottom < innerHeight + 2 ? '' : 'OFF SCREEN'} ring ${s.outlineStyle} ${s.outlineWidth} ${c.hidden ? '' : '| card: ' + c.textContent.trim().slice(0, 40)}`;
  });
  const status = id => page.evaluate(id => document.getElementById(id).textContent.trim(), id);
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(80); log(i, await where()); }
  // jump from the skip link into the text, then on through the links of the first page
  await page.evaluate(() => document.querySelector('.skip').focus()); await page.waitForTimeout(100); await crop('keys/skip.png', { x: 0, y: 0, width: 700, height: 200 });
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(260); log('after skip', i, await where()); if (i === 1 || i === 4) await crop(`keys/tab${i}.png`); }
  // figure 1
  await page.evaluate(() => { document.getElementById('figure-1').scrollIntoView(); }); await page.waitForTimeout(1500);
  await page.focus('#patch .qubit[tabindex="0"]'); log('fig 1', await where());
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(200); log(await where(), '|', await status('patch-status'));
  await crop('keys/patch.png');
  await page.keyboard.press('Tab'); log('then', await where()); await page.keyboard.press('Enter'); await page.waitForTimeout(1200); log(await status('patch-status'), '|', await where());
  await page.keyboard.press('Tab'); log('then', await where()); await page.keyboard.press(' '); await page.waitForTimeout(200); log(await status('patch-status'), '|', await where());
  // figure 2
  await page.focus('#stars a[tabindex="0"]'); log('fig 2', await where()); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); log(await where(), await status('stars-status'));
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(150); log(await where(), await status('stars-status'));
  // figure 3
  await page.focus('#plot .dot[tabindex="0"]'); await page.waitForTimeout(150); log('fig 3', await where(), await status('plot-status')); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); log(await status('plot-status')); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150); log(await status('plot-status'));
  await page.waitForTimeout(300); await page.evaluate(() => document.getElementById('figure-3').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(300); await crop('keys/plot.png');
  // figure 4
  await page.evaluate(() => document.getElementById('figure-4').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(3500);
  await page.focus('#map-count'); await page.keyboard.press('Enter'); await page.waitForTimeout(1800); log('fig 4', await status('map-status'), '|', await where());
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(300); log(await status('map-status'), '|', await where());
  // copy, and [?]
  await page.focus('[data-copy="bib-person"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(200); log('copy', await where()); await page.waitForTimeout(1900); log('copy', await where());
  await page.focus('a.undef'); await page.waitForTimeout(300); log('[?]', await where()); await page.keyboard.press('Escape'); await page.waitForTimeout(100); log('[?] esc', await where());
  await page.keyboard.press('Enter'); await page.waitForTimeout(500); log('[?] enter: scroll', await page.evaluate(() => [scrollY, document.getElementById('photo-7').getBoundingClientRect().top]));
};
