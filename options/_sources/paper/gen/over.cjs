module.exports=async({page,log,o})=>{
 const r=await page.evaluate(()=>{const W=document.documentElement.clientWidth;const out=[];for(const e of document.querySelectorAll('body *')){const b=e.getBoundingClientRect();if(b.width&&b.right>W+1&&getComputedStyle(e).display!=='none'){const v=getComputedStyle(e);out.push(e.tagName+'.'+(e.className.baseVal??e.className)+'#'+e.id+' '+Math.round(b.left)+'-'+Math.round(b.right)+' y'+Math.round(b.top+scrollY)+' '+v.position+' '+(e.textContent||'').slice(0,40).replace(/\s+/g,' '))}}return out.slice(0,25)});
 log(r.join('\n'));log('scrollWidth',await page.evaluate(()=>document.documentElement.scrollWidth));
};
