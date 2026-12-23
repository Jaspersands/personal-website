module.exports=async({page,log,o})=>{
 log(await page.evaluate(q=>{const u=parseFloat(document.documentElement.style.getPropertyValue('--u'));return [...document.querySelectorAll(q)].map(e=>{const r=e.getBoundingClientRect();return e.tagName+'#'+e.id+'.'+e.className+' '+(r.width/u).toFixed(1)+' x '+(r.height/u).toFixed(1)}).join('\n')},String(o.q)));
};
