// the live figures when their files are slow, or do not come at all
module.exports = async ({ page, base, log, crop, o }) => {
  const text = q => page.evaluate(q => document.querySelector(q).textContent.replace(/\s+/g, ' ').trim(), q);
  const go = async q => { await page.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); scrollBy({ top: r.top - 60, behavior: 'instant' }); }, q); await page.waitForTimeout(500); };
  const tap = async q => { const r = await page.evaluate(q => { const b = document.querySelector(q).getClientRects()[0]; return [b.x + b.width / 2, b.y + b.height / 2]; }, q); o.mobile ? await page.touchscreen.tap(...r) : await page.mouse.click(...r); await page.waitForTimeout(250); };
  let mode = 'gone'; const gate = [];
  await page.route(/\.wasm|wasm-data|csm-client\.js|models\//, async r => { if (mode === 'gone') return r.abort(); if (mode === 'slow') await new Promise(f => gate.push(f)); await r.continue(); });
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200); await page.goto('about:blank'); await page.goto(base, { waitUntil: 'commit' }); await page.waitForFunction(() => document.documentElement.classList.contains('ready')); await page.waitForTimeout(500);
  log('--- files missing'); await go('#patch'); await page.waitForTimeout(600); log('patch: ' + await text('#patch-status')); await crop(`lost-${o.w}-a.png`);
  await go('#map'); await page.waitForTimeout(900); log('map:   ' + await text('#map-status')); await crop(`lost-${o.w}-b.png`);
  log('--- pressing again when they can be had'); mode = 'fine';
  await go('#patch'); await tap('#patch-decode'); log('patch: ' + await text('#patch-status')); await page.waitForTimeout(1800); log('patch: ' + await text('#patch-status'));
  await go('#map'); await tap('#map-count'); log('map:   ' + await text('#map-status')); await page.waitForTimeout(4000); log('map:   ' + await text('#map-status')); await tap('#map-count'); await page.waitForTimeout(2500); log('map:   ' + await text('#map-status'));
  log('--- slow files'); mode = 'slow'; await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200); await page.goto('about:blank'); await page.goto(base, { waitUntil: 'commit' }); await page.waitForFunction(() => document.documentElement.classList.contains('ready')); await page.waitForTimeout(500);
  await go('#patch'); await tap('#patch-decode'); log('patch: ' + await text('#patch-status')); await go('#map'); await tap('#map-count'); log('map:   ' + await text('#map-status')); await crop(`lost-${o.w}-c.png`);
  mode = 'fine'; gate.forEach(f => f()); await page.waitForTimeout(5000); log('patch: ' + await text('#patch-status')); log('map:   ' + await text('#map-status')); await go('#map'); await crop(`lost-${o.w}-d.png`);
};
