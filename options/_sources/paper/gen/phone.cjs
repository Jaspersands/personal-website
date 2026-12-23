// long contact strips of the phone page: node dev.cjs phone.cjs w=390 h=844 mobile=1 dpr=2
module.exports=async({page,crop,log,o})=>{
 await page.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,90))}});await page.waitForTimeout(2500);
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(200);
 const h=await page.evaluate(()=>document.documentElement.scrollHeight);const wide=await page.evaluate(()=>document.documentElement.scrollWidth);log('height',h,'scrollWidth',wide);
 const fs=require('fs');const D='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/phone/';fs.mkdirSync(D,{recursive:true});
 const step=o.step||1500;for(let k=0;k*step<h;k++)await crop('phone/s'+String(k).padStart(2,'0')+'.png',{x:0,y:k*step,width:o.w,height:Math.min(step,h-k*step)},{fullPage:true});
};
