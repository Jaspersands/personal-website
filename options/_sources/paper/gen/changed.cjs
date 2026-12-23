// crops of the six corrected passages
module.exports = async ({ page, o, log }) => {
  const want = [['adiabatic computation', 'p'], ['won the State Street', 'p'], ['Rebuilt from Marek', 'table'], ['about 50,000 policy', 'table'], ['One file, a README', 'table'], ['Winning entry, State Street', 'li']];
  let k = 0;
  for (const [t, sel] of want) {
    const box = await page.evaluate(([t, sel]) => {
      const tidy = s => s.replace(/\u00a0/g, ' ').replace(/\u00ad/g, '').replace(/\s+/g, ' ');
      const all = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length && tidy(e.textContent).includes(t));
      const e = all[all.length - 1]; if (!e) return null;
      e.scrollIntoView({ block: 'center', behavior: 'instant' });
      return [all.length, tidy(e.textContent).length];
    }, [t, sel]);
    await page.waitForTimeout(500);
    const r = await page.evaluate(([t, sel]) => {
      const tidy = s => s.replace(/\u00a0/g, ' ').replace(/\u00ad/g, '').replace(/\s+/g, ' ');
      const all = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length && tidy(e.textContent).includes(t));
      const e = all[all.length - 1]; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, over: e.scrollWidth - e.clientWidth };
    }, [t, sel]);
    log(t, JSON.stringify(box), JSON.stringify(r));
    if (!r) continue;
    const vw = page.viewportSize().width, vh = page.viewportSize().height;
    const y = Math.max(0, r.y - 14), x = Math.max(0, r.x - 14);
    await page.screenshot({ path: `${__dirname}/../shots/chg-${o.w}-${k++}.png`, clip: { x, y, width: Math.min(vw - x, r.w + 28), height: Math.min(vh - y, r.h + 28) } });
  }
};
