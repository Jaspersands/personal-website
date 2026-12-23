// the four live captions at two phone widths, and what they look like with their longest messages
module.exports = async ({ page, crop, log, o }) => {
  for (const id of ['figure-1', 'figure-2', 'figure-3', 'figure-4']) {
    await page.evaluate(id => document.getElementById(id).querySelector('figcaption').scrollIntoView({ block: 'center', behavior: 'instant' }), id); await page.waitForTimeout(1200);
    const b = await (await page.$('#' + id + ' figcaption')).boundingBox();
    await crop(`caps/${o.w}-${id}.png`, { x: 0, y: Math.max(0, b.y - 14), width: o.w, height: b.height + 60 });
  }
  await page.waitForTimeout(1500);
  await page.tap('#map-count'); await page.waitForTimeout(1800);
  const b = await (await page.$('#figure-4 figcaption')).boundingBox();
  await crop(`caps/${o.w}-figure-5.png`, { x: 0, y: Math.max(0, b.y - 14), width: o.w, height: b.height + 60 });
};
