// screenshots of the window itself at a list of places: at=0,1200,#thesis
module.exports=async({page,crop,log,o})=>{
 const at=String(o.at||'0').split(',');let n=0;for(const a of at){
  await page.evaluate(a=>{const e=/^[a-z]/i.test(a)&&document.getElementById(a);if(e)e.scrollIntoView({block:'start',behavior:'instant'});else scrollTo(0,+a)},a);await page.waitForTimeout(o.wait||900);
  await crop(`${o.name||'v'}${n++}.png`)}
};
