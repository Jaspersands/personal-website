module.exports=async({page,crop,log,o})=>{
 const i=await page.evaluate(()=>({cls:document.documentElement.className,u:document.documentElement.style.cssText,n:document.querySelectorAll('.sheet').length,h:document.documentElement.scrollHeight,
  pages:[...document.querySelectorAll('.sheet')].map((s,i)=>{const f=s.querySelector('.flow').getBoundingClientRect(),t=s.querySelector('.text').getBoundingClientRect(),n=s.querySelector('.foot');const u=parseFloat(document.documentElement.style.getPropertyValue('--u'));const a=(f.bottom-t.top)/u,b=((n?n.getBoundingClientRect().top:t.bottom)-t.top)/u;return (i+1)+': '+a.toFixed(0)+' / '+b.toFixed(0)+(a>b+1?' OVER':'')+' | '+[...s.querySelectorAll('h2,h3,figcaption .lab')].map(e=>e.textContent.slice(0,18)).join(' · ')})}));
 log(i.cls,i.u,'sheets',i.n,'height',i.h);log(i.pages.join('\n'));
 if(o.all){await page.evaluate(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}});await page.waitForTimeout(2500);
  const fs=require('fs');const r=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map(s=>{const b=s.getBoundingClientRect();return{x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height}}));
  const D='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/pages/';fs.mkdirSync(D,{recursive:true});for(let k=0;k<r.length;k++)await crop('pages/p'+String(k+1).padStart(2,'0')+'.png',r[k],{fullPage:true});}
};
