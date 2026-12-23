// which element holds the stray focus ring after a tap on the plot
module.exports = async ({ page, log }) => {
  const h = await page.$('#plot');
  await page.evaluate(e => { scrollBy(0, e.getBoundingClientRect().top - 100); }, h);
  await page.waitForTimeout(700);
  const b = await h.boundingBox();
  await page.touchscreen.tap(b.x + b.width * 0.62, b.y + b.height * 0.18);
  await page.waitForTimeout(400);
  log(await page.evaluate(() => {
    const a = document.activeElement;
    return a.outerHTML.slice(0, 200) + ' | outline ' + getComputedStyle(a).outline + ' | fv ' + a.matches(':focus-visible');
  }));
};
