/* where to stand for each picture */
module.exports = {
  roll: { wait: 5200 },
  sentence: { wait: 1500, run: async (p, size) => { const go = async t => { await p.locator('button, a, [role=button]', { hasText: t }).first().click(); await p.waitForTimeout(900); }; await go('ride bicycles too far'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); } },
  current: { wait: 11000 },
  home: { wait: 2600 }, wiki: { wait: 1500 }, ride: { wait: 3500 }, diner: { wait: 2500 }, fridge: { wait: 5000 }, bricks: { wait: 3500 }, park: { wait: 2500 },
  cards: { wait: 2500 }, years: { wait: 2500 }, paper: { wait: 2500 },
};
