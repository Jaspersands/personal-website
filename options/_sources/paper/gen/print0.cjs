// somebody who opens the page and prints it at once, without reading
module.exports = async ({ page, log, o }) => {
  const D = '/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/print/';
  await page.pdf({ path: D + 'now-' + (o.name || 'desk') + '.pdf', format: 'Letter', printBackground: false, margin: { top: 0, right: 0, bottom: 0, left: 0 } }); log('written');
};
