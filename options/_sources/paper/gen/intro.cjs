module.exports = async ({ page, crop, log, o }) => {
  await page.evaluate(() => { document.getElementById('mark-1').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await page.waitForTimeout(600);
  if (o.mobile) { await page.tap('#mark-1'); await page.waitForTimeout(400); }
  await crop(`intro-${o.w}.png`);
};
