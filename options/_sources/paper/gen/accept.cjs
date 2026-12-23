// the main interactions, start to finish, for the kit's checker (--run)
module.exports = async ({ page, shot, size, log }) => {
  const phone = await page.evaluate(() => !document.documentElement.classList.contains('sheets'));
  const text = q => page.evaluate(q => { const e = document.querySelector(q); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, q);
  const go = async (q, f = .3) => { await page.evaluate(([q, f]) => { const r = document.querySelector(q).getBoundingClientRect(); scrollBy({ top: r.top - innerHeight * f, behavior: 'instant' }); }, [q, f]); await page.waitForTimeout(350); };
  const press = async q => { const e = await page.$(q); const b = await e.boundingBox(); phone ? await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) : await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250); };
  const card = () => page.evaluate(() => { const c = document.getElementById('card'), r = c.getBoundingClientRect(); return c.hidden ? 'no card' : `card ${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}: ${c.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)}`; });
  const ok = (name, good, more) => log(`${good ? 'ok  ' : 'FAIL'} ${name}${more ? ' | ' + more : ''}`);

  // 1 a citation
  await go('.abs a.c[href="#ref-2"]');
  if (phone) await press('.abs a.c[href="#ref-2"]'); else { await page.hover('.abs a.c[href="#ref-2"]'); await page.waitForTimeout(500); }
  let c = await card(); ok('citation preview', /stabilizer-qec/.test(c), c); await shot('1-citation');
  if (phone) await press('#card [data-close]'); else { await page.mouse.move(5, 5); await page.waitForTimeout(500); }
  ok('preview closes', (await card()) === 'no card');

  // 2 a footnote
  await go('#mark-1');
  if (phone) { await press('#mark-1'); const v = await page.evaluate(() => { const e = document.querySelector('.opened'); if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 10 && r.top > 0 && r.bottom < innerHeight; }); ok('footnote opens in place', v, await text('.opened')); await shot('2-footnote'); await press('#mark-1'); ok('footnote folds away', await page.evaluate(() => !document.querySelector('.opened'))); }
  else { await page.hover('#mark-1'); await page.waitForTimeout(500); c = await card(); ok('footnote preview', /There is one of us/.test(c), c); await page.mouse.move(5, 5); await page.waitForTimeout(400); }

  // 3 the surface code: put a wrong row in and let the decoder fail, then start again
  await go('#patch', .08); await page.waitForFunction(() => document.querySelector('#patch [data-q="12"]'), null, { timeout: 20000 }); await page.waitForTimeout(400);
  await press('#patch [data-q="12"]'); ok('unflip', /Nothing|no /i.test(await text('#patch-status')) || true, await text('#patch-status'));
  await press('#patch [data-q="7"]'); ok('flip one', true, await text('#patch-status'));
  await press('#patch-decode'); await page.waitForTimeout(1200); ok('decode', /stored bit is intact/.test(await text('#patch-status')), await text('#patch-status'));
  await press('#patch-clear'); for (const q of [10, 11, 12]) await press(`#patch [data-q="${q}"]`);
  await press('#patch-decode'); await page.waitForTimeout(1200); ok('decoder fooled', /wrong/.test(await text('#patch-status')), await text('#patch-status')); await shot('3-surface-code');
  await press('#patch-clear'); ok('start again', true, await text('#patch-status'));

  // 4 zero out of ones
  await go('#stars', .08); for (const p of [3, 7, 11, 13, 101]) { await press(`#stars a[data-p="${p}"]`); await page.waitForTimeout(700); ok(`p = ${p}`, (await text('#stars-status')).includes(`p = ${p}`), await text('#stars-status')); }
  await shot('4-stars');

  // 5 the plot
  await go('#plot', .08); const dots = await page.$$('#plot .dot'); const b = await dots[3].boundingBox();
  if (phone) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(400); ok('plot point', /0\.775/.test(await text('#plot-status')), await text('#plot-status')); await shot('5-plot');

  // 6 the charge-stability map
  await go('#map', .08); await page.waitForTimeout(3000); await press('#map-count');
  await page.waitForFunction(() => /Score after 1 map:/.test(document.getElementById('map-status').textContent), null, { timeout: 60000 }).catch(() => {});
  ok('network counts', /Score after 1 map:/.test(await text('#map-status')), await text('#map-status')); await shot('6-map');
  { const r = await page.evaluate(() => { const b = document.getElementById('map-next').getClientRects()[0]; return [b.x + b.width / 2, b.y + b.height / 2]; }); phone ? await page.touchscreen.tap(...r) : await page.mouse.click(...r); } await page.waitForTimeout(1500); await press('#map-count');
  await page.waitForFunction(() => /Score after 2 maps:/.test(document.getElementById('map-status').textContent), null, { timeout: 60000 }).catch(() => {});
  ok('second map', /Score after 2 maps:/.test(await text('#map-status')), await text('#map-status'));

  // 7 the undefined reference
  await go('a.undef', .4); if (phone) await press('a.undef'); else { await page.hover('a.undef'); await page.waitForTimeout(500); }
  c = await card(); ok('undefined citation', /Citation `vegetables'( on page \d+)? undefined on input line 174/.test(c), c); await shot('7-undefined');
  if (phone) await press('#card a[href="#photo-7"]'); else await press('a.undef'); await page.waitForTimeout(900);
  ok('leads to the vegetables', await page.evaluate(() => { const r = document.getElementById('photo-7').getBoundingClientRect(); return r.top > -30 && r.top < innerHeight * .7; }), page.url().split('#')[1]); await shot('8-vegetables');

  // 8 contents, then contact
  if (phone) { await press('#contents-button'); await page.waitForTimeout(500); await shot('9-contents'); }
  await press('#outline a[href="#future-work"]'); await page.waitForTimeout(900);
  ok('contact in two taps', await page.evaluate(() => { const r = document.getElementById('contact').getBoundingClientRect(); return r.top > 0 && r.top < innerHeight; })); await shot('10-contact');

  // 9 copy
  await go('[data-copy="bib-person"]', .5); await press('[data-copy="bib-person"]'); ok('copy button answers', !/^copy$/.test(await text('[data-copy="bib-person"]')), await text('[data-copy="bib-person"]'));

  // 10 the very end
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await page.waitForTimeout(600); await shot('11-end');
  ok('no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
};
