/* what happens in each clip */
module.exports = {
  roll: { wait: 4500, run: async r => { await r.hold(.8); await r.scroll(560, 1.6); await r.hold(.2); await r.tap('a[href="#banff"]', 1.8); await r.scroll(300, .9); await r.hold(1); } },
  sentence: { wait: 1500, run: async r => { await r.hold(.8); const t = s => r.page.evaluate(s => { const e = [...document.querySelectorAll('main a.o')].find(a => a.textContent.replace(/\s+/g, ' ').trim() === s && a.getClientRects().length), b = [...e.getClientRects()].pop(); return [b.x + b.width / 2, b.y + b.height / 2]; }, s); await r.tap(await t('ride bicycles too far'), 1); await r.tap(await t('four trips'), 1.1); await r.scroll(260, .9); await r.hold(1); } },
  current: { wait: 4200, run: async r => { await r.hold(1); await r.drag([[60, 420], [200, 480], [330, 410], [220, 330], [90, 390]], 1.6); await r.hold(.8); await r.scroll(620, 1.5); await r.hold(1.1); await r.scroll(1330, 1.3); await r.hold(1); } },
  cards: { wait: 4000, crf: 28, run: async r => {
    await r.hold(.9); await r.drag([[52, 152], [200, 148], [350, 132]], .9); await r.hold(2.2);
    await r.tap('#next', 1.5); await r.tap('#flip', 1.4); await r.tap('#next', 1.3); await r.tap('#next', 1.1); await r.tap('#next', 1.1); await r.hold(.4); } },
  bricks: { wait: 3000, run: async r => {
    await r.hold(1); await r.page.evaluate(() => Booklet.to('surface-code')); await r.hold(.9);
    for (let i = 0; i < 9; i++) { await r.tap('.bar .next', i ? .35 : .5); if (await r.page.evaluate(() => Booklet.state.mode === 'done')) break; }
    await r.hold(.5); await r.drag([[127, 230], [240, 262]], .7); await r.hold(1.2); await r.tap(r.page.locator('button:visible', { hasText: 'Fix it' }).first(), 1.4); } },
  ride: { wait: 4500, crf: 31, run: async r => { await r.hold(.6); const H = await r.page.evaluate(() => document.documentElement.scrollHeight - innerHeight); await r.scroll(H * .985, 13, t => t); await r.hold(.8); } },
  fridge: { wait: 6000, run: async r => { await r.hold(.7); await r.drag([[90, 260], [310, 250]], 1.1); await r.hold(.3); const H = await r.page.evaluate(() => document.documentElement.scrollHeight - innerHeight); await r.scroll(H * .955, 13, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); await r.hold(.8); } },
  diner: { wait: 3500, run: async r => {
    await r.hold(.8); await r.tap('#picky', 1.5); await r.tap('#picky', .7); await r.tap('#bottle', .5); await r.drag([[90, 420], [300, 440], [110, 500], [310, 540]], 1.4); await r.hold(.6); await r.scroll(2600, 2.2); await r.hold(.7); } },
  park: { wait: 4000, crf: 29, run: async r => {
    await r.hold(.8); await r.tap('#unfold', .7); await r.drag([[290, 330], [130, 470]], .9); await r.hold(.3);
    await r.tap(r.page.locator('a[href="#q-search-junction"]:visible').first(), 1.4); await r.tap(r.page.locator('[data-closed]:visible').first(), 2.6); await r.hold(.6); } },
  home: { wait: 4500, run: async r => {
    await r.hold(2.2); await r.drag([[120, 110], [250, 112]], .7); await r.hold(2.4); await r.drag([[14, 250], [376, 262]], 1.3); await r.hold(3); await r.scroll(1500, 2); await r.hold(.6); } },
  wiki: { wait: 2500, run: async r => {
    await r.hold(1); await r.scroll(430, 1.2); await r.hold(.7); await r.tap(r.page.locator('a:visible', { hasText: 'quantum error correction' }).first(), 1.1); await r.scroll(330, 1.1); await r.hold(.4);
    const y = 730 - await r.page.evaluate(() => scrollY); await r.drag([[136, y], [195, y], [244, y]], .8); await r.hold(3); await r.scroll(1500, 1.6); await r.hold(.8); } },
  paper: { wait: 2500, crf: 28, run: async r => {
    const q = i => r.page.locator(`#patch .qubit[data-q="${i}"]`);
    await r.hold(1.1); await r.scroll('#figure-1', 1.8); await r.hold(.3); await r.tap(q(7), .4); await r.tap(q(17), .6); await r.tap('#patch-decode', 1.7);
    await r.scroll('#figure-5', 2.2); await r.hold(1); await r.scroll('#theorem-5', 1.1); await r.hold(1.6); await r.scroll('#figure-6', 1.3); await r.hold(1); } },
};
/* the dial: one tap per year, from 1998 to 2027 */
module.exports.years = { wait: 3500, crf: 29, run: async r => {
  const dial = r.page.locator('#dial canvas, canvas#dial-canvas, .dial canvas').first(), box = await dial.boundingBox(), y = box.y + box.height * .55;
  await r.hold(1.1); for (let i = 0; i < 9; i++) await r.tap([box.x + box.width * .8, y], i < 1 ? 1.3 : .7); await r.hold(.7); } };
