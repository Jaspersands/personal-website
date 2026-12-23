module.exports = async ({ page, log }) => {
  const ctx = page.context(), cdp = await ctx.newCDPSession(page), w = ms => page.waitForTimeout(ms);
  log(JSON.stringify(await page.evaluate(() => ({ coarse: matchMedia('(pointer: coarse)').matches, policy: !!document.featurePolicy, acc: document.featurePolicy && document.featurePolicy.allowsFeature('accelerometer'), gyr: document.featurePolicy && document.featurePolicy.allowsFeature('gyroscope'), ask: typeof DeviceOrientationEvent.requestPermission, secure: isSecureContext }))));
  await page.evaluate(() => { window.__n = 0; window.__e = null; addEventListener('deviceorientation', e => { window.__n++; window.__e = [e.alpha, e.beta, e.gamma]; }); });
  const go = async t => { for (let i = 0; i < 5; i++) { await cdp.send('DeviceOrientation.setDeviceOrientationOverride', { alpha: 0, beta: 45 + i, gamma: i }); await w(150); } log(t, JSON.stringify(await page.evaluate(() => [window.__n, window.__e]))); };
  await go('without asking:');
  for (const p of ['accelerometer', 'gyroscope', 'magnetometer']) { try { await ctx.grantPermissions([p]); } catch (e) { log('grant ' + p + ' ' + String(e).slice(0, 90)); } }
  await go('granted:');
  log('request says: ' + await page.evaluate(() => DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission().catch(e => 'rejected ' + e.name + ' ' + e.message) : 'none'));
  await go('after request:');
};
