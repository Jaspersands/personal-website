// keyboard only, through the caption of Figure 4: ask, citation, fetch another map, and back
module.exports = async ({ page, log }) => {
  await page.evaluate(() => document.getElementById('figure-4').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.getElementById('map-count').focus());
  const at = async what => log(what.padEnd(34), await page.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a), c = document.getElementById('card'), b = a.getBoundingClientRect(); return `${a.tagName}#${a.id} "${a.textContent.trim().slice(0, 20)}" ring ${s.outlineStyle} ${s.outlineWidth} | card ${c.hidden ? 'closed' : c.textContent.trim().slice(0, 34)} | y ${Math.round(scrollY)} | ${document.getElementById('map-status').textContent.slice(0, 74)}`; }));
  await at('focus on ask');
  await page.keyboard.press('Enter'); await page.waitForTimeout(1800); await at('Enter');
  await page.keyboard.press('Tab'); await page.waitForTimeout(500); await at('Tab');
  await page.keyboard.press('Tab'); await page.waitForTimeout(500); await at('Tab');
  await page.keyboard.press('Enter'); await page.waitForTimeout(1500); await at('Enter');
  await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(500); await at('Shift+Tab');
  await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(500); await at('Shift+Tab');
  await page.keyboard.press(' '); await page.waitForTimeout(1800); await at('Space');
  await page.keyboard.press('Tab'); await page.waitForTimeout(400); await page.keyboard.press('Enter'); await page.waitForTimeout(900); await at('Tab, Enter on the citation');
  await page.keyboard.press('Tab'); await page.waitForTimeout(400); await at('Tab after the jump');
  await page.goBack(); await page.waitForTimeout(700); await at('back');
};
