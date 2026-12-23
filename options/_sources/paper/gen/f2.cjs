const fs=require('fs');
module.exports=async({page,crop,log,o})=>{
 // wake every figure, then save the still pictures that stand in when scripts do not run
 await page.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}});
 await page.waitForTimeout(2500);
 if(o.save){const out=await page.evaluate(()=>{const g=id=>{const s=document.querySelector('#'+id+' svg').cloneNode(true);s.querySelectorAll('.hit,.ring[stroke=none]').forEach(e=>e.remove());s.querySelectorAll('[tabindex],[role],[aria-label],[aria-pressed]').forEach(e=>['tabindex','role','aria-label','aria-pressed'].forEach(a=>e.removeAttribute(a)));['role','aria-label'].forEach(a=>s.removeAttribute(a));s.setAttribute('xmlns','http://www.w3.org/2000/svg');const v=s.getAttribute('viewBox').split(' ');s.setAttribute('width',v[2]);s.setAttribute('height',v[3]);s.setAttribute('font-family','Latin Modern Roman, CMU Serif, Georgia, serif');return new XMLSerializer().serializeToString(s)};return {patch:g('patch'),stars:g('stars'),plot:g('plot')}});
  const D='/home/user/personal-website/options/paper/img/';const tidy=t=>t.replace(/(\d+\.\d{2})\d+/g,'$1').replace(/ visibility="visible"/g,'').replace(/<(\w+)[^>]*visibility="hidden"[^>]*(\/>|>[^<]*<\/\1>)/g,'').replace(/></g,'>\n<');
  for(const [k,f] of [['patch','figure-1'],['stars','figure-2'],['plot','figure-3']]){fs.writeFileSync(D+f+'.svg',tidy(out[k])+'\n');log(f,fs.statSync(D+f+'.svg').size)}}
 await page.evaluate(()=>scrollTo(0,0));
};
