// page.pdf() on Letter and A4, from the desktop and from the phone layout
const fs = require('fs');
module.exports = async ({ page, log, o }) => {
  const D = '/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/print/';
  fs.mkdirSync(D, { recursive: true });
  // wake the live figures first, as somebody reading would have
  await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); } scrollTo(0, 0); });
  await page.waitForTimeout(2000);
  for (const format of ['Letter', 'A4']) {
    await page.pdf({ path: D + (o.name || 'desk') + '-' + format + '.pdf', format, printBackground: false, preferCSSPageSize: false, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    log(format, 'written');
  }
};
