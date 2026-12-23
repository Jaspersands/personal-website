// what the figure says against what it shows, over several wrong guesses in a row
module.exports = async ({ page, log }) => {
  await page.evaluate(() => document.getElementById('patch').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelectorAll('#patch .qubit').length === 25, null, { timeout: 15000 });
  await page.waitForTimeout(1500);
  const state = () => page.evaluate(() => ({ says: document.getElementById('patch-status').textContent.trim(), bit: (document.getElementById('patch').textContent.match(/stored bit: \d/) || [''])[0], x: [...document.querySelectorAll('#patch .qubit')].map((q, i) => /X/.test(q.textContent) && getComputedStyle(q.querySelector('text') || q).opacity !== '0' ? i : -1).filter(i => i >= 0).length }));
  const flip = async list => { for (const i of list) { await page.evaluate(i => { const q = document.querySelectorAll('#patch .qubit')[i]; q.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, i); await page.waitForTimeout(40); } };
  const act = async word => { await page.evaluate(w => [...document.querySelectorAll('#figure-1 a.act')].find(a => a.textContent.trim() === w).click(), word); await page.waitForTimeout(1300); };
  const run = async (name, steps) => { await act('start again'); log('--', name); for (const s of steps) { if (Array.isArray(s)) { await flip(s); log('   flip', s.join(','), '|', JSON.stringify(await state())); } else { await act(s); log('  ', s, '|', JSON.stringify(await state())); } } };
  await run('three in the middle row, twice over', [[10, 11, 12], 'decode', 'decode', [5, 6, 7], 'decode']);
  await run('a whole row', [[10, 11, 12, 13, 14], 'decode', 'decode', [0], 'decode', [15, 16, 17, 18, 19], 'decode']);
  await run('one, by hand and back', [[12], [12], 'decode']);
  await run('scattered', [[5, 11, 17], 'decode', [3], 'decode']);
};
