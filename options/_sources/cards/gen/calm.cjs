/* everything again for someone who has asked for less motion: nothing may slide, spin or drift */
module.exports = async ({ page, shot, log }) => {
  const w = ms => page.waitForTimeout(ms), ok = (c, m) => log((c ? 'ok    ' : 'WRONG ') + m); await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await page.reload(); await w(1800);
  const moving = () => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
  ok(await moving() === 0, 'nothing moving on arrival'); await page.locator('#tear').click(); await w(150);
  const s = async () => page.evaluate(() => ({ hash: location.hash, side: document.querySelector('#hand-stage').dataset.side, open: !document.querySelector('#hand').hidden, live: !!document.querySelector('canvas.foil-live'), home: [...document.querySelectorAll('.pocket')].filter(p => p.querySelector('.card')).length }));
  let t = await s(); ok(t.open && t.hash === '#card-jasper', 'tear goes straight to card 2 within 150 ms ' + t.hash); ok(await moving() === 0, 'still nothing moving'); await shot('card2');
  await page.locator('#next').click(); await w(150); t = await s(); ok(t.hash === '#card-paper' && !t.live, 'next, with a printed foil instead of a live one'); await shot('gold');
  await page.locator('#flip').click(); await w(150); t = await s(); ok(t.side === 'back', 'flip'); ok(await moving() === 0, 'still nothing moving'); await shot('back');
  await page.keyboard.press('Escape'); await w(150); t = await s(); ok(!t.open && t.home === 18, 'put away, ' + t.home + ' home ' + t.hash); await page.locator('#gum').click(); await w(200); ok(await page.locator('#bubble').isVisible() && await moving() === 0, 'bubble simply appears'); await shot('bubble'); await page.locator('#bubble').click(); await w(150); ok(!(await page.locator('#bubble').isVisible()), 'and simply goes');
};
