module.exports = async ({ page, log, o }) => {
  await page.waitForTimeout(600);
  const says = ['An old-fashioned line counter will be asked too. Score after no maps: 0&nbsp;to&nbsp;0.', 'The network says 4, the old counter 3. There are 4. Score after 28 maps: 28&nbsp;to&nbsp;21.', 'This one has been counted. Score after 28 maps: 28&nbsp;to&nbsp;21.', 'The network has arrived, with a new map. Score after no maps: 0&nbsp;to&nbsp;0.', 'The network could not be fetched, so this figure is only a picture.', 'The network is still on its way. Score after no maps: 0&nbsp;to&nbsp;0.', 'The network is counting. Score after 28 maps: 28&nbsp;to&nbsp;21.', 'The network lost count. Score after 28 maps: 28&nbsp;to&nbsp;21.'];
  const r = await page.evaluate(says => {
    const cap = document.querySelector('#figure-4 figcaption'), kept = parseFloat(getComputedStyle(cap).minHeight), lh = parseFloat(getComputedStyle(cap).lineHeight), src = cap._src, res = [];
    for (const t of says) { const c = document.createElement('template'); c.innerHTML = src; c.content.querySelector('.status').innerHTML = t; cap._src = c.innerHTML; cap.style.minHeight = ''; TeX.setParagraphs([cap]); res.push(Math.round(cap.getBoundingClientRect().height / lh)); }
    return { kept: Math.round(kept / lh), res };
  }, says);
  log(o.w, 'Figure 4 keeps', r.kept, 'lines; the messages need', r.res.join(','), Math.max(...r.res) > r.kept ? '<<<<<< TOO TALL' : 'ok');
};
