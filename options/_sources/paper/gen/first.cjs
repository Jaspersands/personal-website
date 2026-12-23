module.exports = async ({ page, o, crop }) => { await page.waitForTimeout(700); await crop(`first-${o.w}.png`); };
