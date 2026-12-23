// what shape does the page take at each window size?
module.exports = async ({ page, log }) => {
  for (const [w, h] of [[999, 700], [1000, 700], [1024, 768], [1180, 820], [1240, 800], [1254, 800], [1280, 720], [1366, 768], [1440, 900], [1536, 864], [1600, 1000], [1728, 1117], [1920, 950], [1920, 1080], [1920, 1200], [2056, 1200], [2560, 1300], [2560, 1440], [3440, 1300], [3840, 2000]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(260);
    log(w + 'x' + h, await page.evaluate(() => {
      const u = parseFloat(document.documentElement.style.getPropertyValue('--u'));
      const s = [...document.querySelectorAll('.sheet')].slice(0, 2).map(s => { const r = s.getBoundingClientRect(); return Math.round(r.left) + '..' + Math.round(r.right) + ' tall ' + Math.round(r.height); });
      return document.documentElement.className + ' | body ' + (u * 10.91).toFixed(2) + 'px | ' + s.join(' , ') + ' | overflow ' + (document.documentElement.scrollWidth - document.documentElement.clientWidth);
    }));
  }
};
