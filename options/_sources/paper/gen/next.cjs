module.exports = async ({ page, log }) => {
  const text = q => page.evaluate(q => document.querySelector(q).textContent.replace(/\s+/g, ' ').trim(), q);
  const go = async () => { await page.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); scrollBy({ top: r.top - 60, behavior: 'instant' }); }); await page.waitForTimeout(400); };
  await go(); await page.waitForTimeout(2500); await page.tap('#map-count');
  await page.waitForFunction(() => /Score after 1 map:/.test(document.getElementById('map-status').textContent), null, { timeout: 60000 }); log(await text('#map-status')); await page.waitForTimeout(1500);
  for (const part of [0, 1]) {
    const r = await page.evaluate(part => { const l = [...document.getElementById('map-next').getClientRects()]; const b = l[Math.min(part, l.length - 1)]; return { x: b.x + b.width / 2, y: b.y + b.height / 2, n: l.length }; }, part);
    await page.touchscreen.tap(r.x, r.y); await page.waitForTimeout(1800); log(`tapped piece ${part + 1} of ${r.n}: ` + await text('#map-status'));
  }
};
