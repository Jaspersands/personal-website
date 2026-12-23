module.exports = async ({ page, crop, log, o }) => {
  await page.waitForTimeout(700);
  const h = +(await page.evaluate(() => document.documentElement.scrollHeight).catch(() => 0));
  log('height', h);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, i ? Math.round(h / 4.2) : 0); await page.waitForTimeout(500); await crop(`nojs/${o.name}${i}.png`); }
};
