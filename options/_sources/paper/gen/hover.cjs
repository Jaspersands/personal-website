// hover a list of links on the desktop and photograph the window around each card
module.exports=async({page,crop,log,o})=>{
 const list=[['.abs a.c[href="#ref-1"]',0],['#mark-0',0],['a.r[href="#figure-1"]',0],['a.r[href="#theorem-5"]',0],['a.undef',0],['a.r[href="#table-3"]',0],['a.r[href="#figure-9"]',0],['a.r[href="#photo-7"]',0],['#note-5 a.fm',0],['a.r[href="#main-result"]',0]];
 let n=0;for(const [q] of list){const h=await page.$(q);if(!h){log('missing',q);continue}
  await h.scrollIntoViewIfNeeded();await page.evaluate(e=>{const r=e.getBoundingClientRect();scrollBy(0,r.top-innerHeight*.45)},h);await page.waitForTimeout(250);
  const b=await h.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:3});await page.waitForTimeout(650);
  const c=await page.evaluate(()=>{const c=document.getElementById('card');const r=c.getBoundingClientRect();return c.hidden?null:{x:r.left,y:r.top,w:r.width,h:r.height}});
  log(q,c?JSON.stringify(c):'no card');
  if(c){const x=Math.max(0,Math.min(b.x,c.x)-40),y=Math.max(0,Math.min(b.y,c.y)-60);await crop(`hov/h${n}.png`,{x,y,width:Math.min(620,o.w-x),height:Math.min(520,o.h-y)})}
  n++;await page.mouse.move(700,5);await page.waitForTimeout(350);
 }
};
