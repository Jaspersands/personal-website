// undocked sheets: top, middle, the very end, the contents open
module.exports = async ({ page, crop, log, o }) => {
  const n = o.name || 'mid';
  await crop(n + '0.png');
  await page.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' })); await page.waitForTimeout(700); await crop(n + '1.png');
  await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); await page.waitForTimeout(700); await crop(n + '2.png');
  if (await page.isVisible('#contents-button')) { await page.click('#contents-button'); await page.waitForTimeout(400); await crop(n + '3.png'); }
};
