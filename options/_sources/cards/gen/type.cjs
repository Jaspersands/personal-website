/* the smallest real type on the page and on every card back, as rendered */
module.exports = async ({ page, log }) => {
  const ids = await page.evaluate(() => [...document.querySelectorAll('.card')].map(c => c.dataset.id)); const seen = {};
  const scan = where => page.evaluate(sel => { const out = []; for (const root of document.querySelectorAll(sel)) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const p = n.parentElement; if (p.closest('svg') || p.closest('[hidden]')) continue; const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue; const r = p.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue; out.push([parseFloat(cs.fontSize), t.slice(0, 34), p.className || p.tagName]); } } return out; }, where);
  let all = await scan('#table'); all.sort((a, b) => a[0] - b[0]); log('page, smallest: ' + JSON.stringify(all.filter(x => x[0] < 14.5).slice(0, 8)));
  let small = []; for (const id of ids) { await page.evaluate(h => { location.hash = h; }, '#card-' + id + '-back'); await page.waitForTimeout(650); for (const x of await scan('.slot.top .back')) if (x[0] < 14) small.push([id, ...x]); }
  small.sort((a, b) => a[1] - b[1]); log(small.length + ' runs under 14px on backs: ' + JSON.stringify(small.slice(0, 10)));
  const svg = await page.evaluate(() => { const out = []; for (const c of document.querySelectorAll('.card .front svg')) { const s = c.getScreenCTM(); if (!s) continue; } return out.length; }); log('hand card width ' + await page.evaluate(() => document.querySelector('.slot.top').clientWidth));
};
