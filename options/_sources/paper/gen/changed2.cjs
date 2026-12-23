module.exports = async ({ page, o, log }) => {
  const tidyIn = `const tidy = s => s.replace(/\\u00a0/g, ' ').replace(/\\u00ad/g, '').replace(/\\s+/g, ' ');`;
  let k = 0;
  const shoot = async (t, sel, pad = 14) => {
    const find = `(([t, sel]) => { ${tidyIn} const a = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length && tidy(e.textContent).includes(t)); return a[a.length - 1]; })`;
    await page.evaluate(`{ const e = ${find}(${JSON.stringify([t, sel])}); if (e) e.scrollIntoView({ block: 'center', behavior: 'instant' }); }`);
    await page.waitForTimeout(600);
    const r = await page.evaluate(`(() => { const e = ${find}(${JSON.stringify([t, sel])}); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })()`);
    if (!r) return log('NOT FOUND', t);
    const vw = page.viewportSize().width, vh = page.viewportSize().height, y = Math.max(0, r.y - pad), x = Math.max(0, r.x - pad);
    await page.screenshot({ path: `${__dirname}/../shots/ch2-${o.w}-${k++}.png`, clip: { x, y, width: Math.min(vw - x, r.w + 2 * pad), height: Math.min(vh - y, r.h + 2 * pad) } });
  };
  await shoot('small copy of a network', 'ul.itemize');
  await shoot('matching decoder agrees', 'p');
  await shoot('small copy of theirs', 'p');
  await page.evaluate(() => document.getElementById('figure-4').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.getElementById('map-count').click()); await page.waitForTimeout(2500);
  await shoot('Synthetic charge-stability', 'figure');
  await shoot('This includes vegetables', 'p', 40);
  await shoot('Correspondence concerning', 'p');
  log(await page.evaluate(() => document.getElementById('map-status').textContent), '|', await page.evaluate(() => document.querySelector('#ref-5').textContent));
};
