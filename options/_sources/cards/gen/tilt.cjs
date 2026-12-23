module.exports = async ({ page, shot, log }) => {
  const cdp = await page.context().newCDPSession(page), w = ms => page.waitForTimeout(ms), tilt = (beta, gamma) => page.evaluate(([b, g]) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: g })), [beta, gamma]);
  const look = () => page.evaluate(() => document.querySelector('.slot.top .spin').style.transform), base = page.url().split('#')[0];
  await tilt(45, 0); await page.goto('about:blank'); await page.goto(base + '#card-paper'); await w(1500);
  log('before any movement, tilt link shown: ' + await page.locator('#finish .plain').count());
  for (let i = 0; i < 6; i++) { await tilt(45 + (i % 2) * .4, 0); await w(120); } await w(10500); log('held still      ' + await look()); log('tilt link once movement arrives: ' + await page.locator('#finish .plain').count()); await shot('level');
  for (let i = 1; i <= 12; i++) { await tilt(45, i * 1.6); await w(50); } await w(500); log('rolled right    ' + await look()); await shot('right');
  for (let i = 1; i <= 24; i++) { await tilt(45, 19 - i * 1.6); await w(50); } await w(500); log('rolled left     ' + await look()); await shot('left');
  for (let i = 1; i <= 12; i++) { await tilt(45 + i * 1.4, -19 + i * 1.6); await w(50); } await w(500); log('tipped back     ' + await look()); await shot('tipped');
};
