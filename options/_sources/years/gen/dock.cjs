// looks at the dial: at rest, half way, during the change, contents open
module.exports = async ({page, shot, size, log}) => {
  await page.waitForTimeout(400); await shot('rest');
  const box = await page.locator('#dial').boundingBox(); const y = box.y + 50, x = box.x + box.width / 2;
  await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x - i * 5, y); await page.waitForTimeout(16); }
  await page.waitForTimeout(120); await shot('lean'); 
  for (let i = 9; i <= 16; i++) { await page.mouse.move(x - i * 5, y); await page.waitForTimeout(16); } await shot('between1'); await page.waitForTimeout(500); await shot('held');
  await page.mouse.up(); await page.waitForTimeout(700); log('year', await page.evaluate(() => SamePage.year + ' hash ' + location.hash + ' transform ' + document.getElementById('page').style.transform));
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(170); await shot('between2'); await page.waitForTimeout(700); log('year', await page.evaluate(() => SamePage.year));
  await page.locator('#open-contents').click(); await page.waitForTimeout(250); await shot('contents'); await page.keyboard.press('Escape');
};
