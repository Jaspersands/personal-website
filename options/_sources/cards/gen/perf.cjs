module.exports = async ({ page, log }) => {
  const cdp = await page.context().newCDPSession(page), w = ms => page.waitForTimeout(ms);
  for (const rate of [1, 4]) { await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const r = await page.evaluate(() => { const out = {}; for (const n of Object.keys(Foil.maps)) { const c = document.createElement('canvas'); c.width = 700; c.height = 980; const g = c.getContext('2d'); const t = performance.now(); Foil.maps[n](g); g.getImageData(0, 0, 1, 1); out[n] = Math.round(performance.now() - t); } return out; }); log(`${rate}x slower CPU, ms to cut each foil: ` + JSON.stringify(r)); }
  await page.evaluate(() => { window.__long = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await page.addInitScript(() => { window.__long = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); });
  await page.reload(); await w(7000); log('4x: long tasks after loading [start, ms]: ' + JSON.stringify(await page.evaluate(() => window.__long)));
};
