module.exports = async ({ page, crop, o }) => {
  await page.evaluate(() => scrollTo({ top: 2600, behavior: 'instant' })); await page.waitForTimeout(900);
  await page.hover('.toc a[href="#field-work"]'); await page.waitForTimeout(200);
  await crop('outline.png', { x: 0, y: 0, width: 420, height: 860 });
};
