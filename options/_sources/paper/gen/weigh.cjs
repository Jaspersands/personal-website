module.exports = async ({ page, log, base, o }) => {
  const got = new Map(); page.on('response', async r => { try { const b = await r.body(); got.set(r.url().replace(base, '/'), b.length); } catch (e) { } });
  const sum = () => [...got.values()].reduce((a, b) => a + b, 0);
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2500);
  const t = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByName('first-contentful-paint')[0]; return { fcp: p && Math.round(p.startTime), load: Math.round(n.loadEventEnd) }; });
  log(`${o.w}px first view: ${(sum() / 1e6).toFixed(2)} MB in ${got.size} files; first paint ${t.fcp} ms, load ${t.load} ms`);
  const first = [...got.keys()]; log('  images in the first view: ' + first.filter(f => /jpg|svg/.test(f)).join(' '));
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += Math.round(o.h * .8)) { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(2500); log(`  after reading to the end: ${(sum() / 1e6).toFixed(2)} MB in ${got.size} files`);
};
