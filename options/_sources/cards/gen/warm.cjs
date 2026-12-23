/* hold the gold card, then warm every other foil underneath it: the picture must not change */
module.exports = async ({ page, log }) => {
  const r = await page.evaluate(() => {
    const f = window.Foil.create(1), box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:280px'; document.body.append(box);
    const names = Object.keys(window.Foil.maps); const print = () => { const c = document.createElement('canvas'); c.width = 60; c.height = 84; const g = c.getContext('2d'); g.drawImage(f.canvas, 0, 0, 60, 84); return [...g.getImageData(0, 0, 60, 84).data]; };
    f.show(names[0], box); f.draw(.2, .1); const a = print(); for (const n of names.slice(1)) f.warm(n); f.draw(.2, .1); const b = print(); let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
    f.show(names[1], box); f.draw(.2, .1); const c = print(); let e = 0; for (let i = 0; i < a.length; i++) e += Math.abs(a[i] - c[i]); box.remove(); return { names, sameCardDifference: d, otherCardDifference: e };
  });
  log(JSON.stringify(r));
};
