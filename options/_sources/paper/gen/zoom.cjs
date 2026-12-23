module.exports = async ({ page, crop, log, o }) => {
  for (const [id, n] of [['equation-2', 'a'], ['equation-1', 'b'], ['theorem-8', 'c'], ['figure-1', 'd']]) {
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), id); await page.waitForTimeout(900);
    const b = await (await page.$('#' + id)).boundingBox();
    await crop(`zoom/${n}.png`, { x: b.x - 10, y: b.y - (n === 'd' ? 0 : 40), width: b.width + 20, height: n === 'd' ? 300 : b.height + 80 });
  }
};
