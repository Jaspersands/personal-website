/* a first-time visitor following a link straight to a card: the sealed pack must stay underneath, and still tear afterwards */
module.exports = async ({ page, shot, log }) => {
  const w = ms => page.waitForTimeout(ms), base = page.url().split('#')[0], ok = (c, m) => log((c ? 'ok    ' : 'WRONG ') + m);
  for (const id of ['paper', 'duck', 'jasper-back']) {
    await page.goto('about:blank'); await page.goto(base); await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await page.goto('about:blank'); await page.goto(base + '#card-' + id);
    await page.waitForFunction(() => document.documentElement.classList.contains('has-gl'), null, { timeout: 20000 }); await w(1500);
    const s = await page.evaluate(() => { const l = document.querySelector('#live'), h = document.querySelector('#hand'); return { sealed: !document.documentElement.classList.contains('opened'), live: +getComputedStyle(l).zIndex, hand: +getComputedStyle(h).zIndex, open: !h.hidden }; });
    ok(s.sealed && s.open && s.live < s.hand, `${id}: pack is sealed and under the card (${s.live} < ${s.hand})`); await shot('fresh-' + id);
  }
  const still = await page.evaluate(async () => { const g = document.querySelector('#live'); let n = 0; const p = WebGLRenderingContext.prototype.drawElements, q = WebGLRenderingContext.prototype.drawArrays; WebGLRenderingContext.prototype.drawElements = function (...a) { if (this.canvas === g) n++; return p.apply(this, a); }; WebGLRenderingContext.prototype.drawArrays = function (...a) { if (this.canvas === g) n++; return q.apply(this, a); }; await new Promise(r => setTimeout(r, 1000)); const covered = n; n = 0; window.__count = () => { const k = n; n = 0; return k; }; return covered; });
  ok(still === 0, 'nothing drawn for the pack while it is covered: ' + still);
  await page.locator('#put-back').click(); await w(900); await page.evaluate(() => { scrollTo(0, 0); window.__count(); }); await w(1200); const n = await page.evaluate(() => window.__count()); ok(n > 0, 'it moves again once uncovered: ' + n + ' draws'); await shot('back-at-the-pack');
  await page.locator('#tear').click(); await w(4200); const t = await page.evaluate(() => ({ hash: location.hash, opened: document.documentElement.classList.contains('opened'), falling: document.documentElement.classList.contains('falling'), gl: document.documentElement.classList.contains('has-gl') })); ok(t.opened && t.hash === '#card-jasper' && !t.falling && !t.gl, 'and tears: ' + JSON.stringify(t)); await shot('torn-after');
};
