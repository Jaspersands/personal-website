// what a thumb does on the phone page
module.exports=async({page,crop,log,o})=>{
 let n=0;const shot=async()=>{await page.waitForTimeout(500);await crop(`tap/t${n++}.png`)};
 const go=async(q,f=.45)=>{const h=await page.$(q);await page.evaluate(([e,f])=>{const r=e.getBoundingClientRect();scrollBy({top:r.top-innerHeight*f,behavior:'instant'})},[h,f]);await page.waitForTimeout(700);return h};
 await page.evaluate(()=>scrollTo(0,300));
 let h=await go('.abs a.c[href="#ref-2"]');await h.tap();await shot();                                   // citation card
 log('card low:',await page.evaluate(()=>document.getElementById('card').className+' '+document.getElementById('card').hidden));
 await page.tap('#card [data-close]');
 h=await go('#mark-1',.3);await h.tap();await shot();                                                       // footnote in place
 h=await go('#mark-5',.3);await h.tap();await page.waitForTimeout(200);await page.tap('.opened a.fm');await shot();   // footnote on a footnote
 h=await go('a.undef',.4);await h.tap();await shot();                                                      // [?]
 await page.tap('#card a[href="#photo-6"]');await page.waitForTimeout(500);await shot();                   // and where it leads
 await page.tap('#contents-button');await shot();                                                          // contents
 await page.tap('#outline a[href="#future-work"]');await page.waitForTimeout(500);await shot();
 h=await go('#patch',.1);await page.waitForTimeout(800);await page.tap('[data-q="12"]');for(const q of [10,11,12,13,14]){await page.tap(`[data-q="${q}"]`);await page.waitForTimeout(80)}await shot();
 await page.tap('#patch-decode');await page.waitForTimeout(1200);await shot();
 h=await go('#map',.1);await page.waitForTimeout(2500);await page.tap('#map-count');await page.waitForTimeout(1800);await shot();
 h=await go('#plot',.1);const b=await h.boundingBox();await page.touchscreen.tap(b.x+b.width*.62,b.y+b.height*.18);await shot();
 h=await go('#stars',.1);await page.tap('#stars a[data-p="101"]');await page.waitForTimeout(1200);await shot();
 log('scrollWidth',await page.evaluate(()=>document.documentElement.scrollWidth));
};
