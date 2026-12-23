// a synthetic map for the still picture of Figure 4, from the kit's own generator
const G=require('/tmp/claude-0/s/409494755769/scratchpad/kit/csm/csm-gen.js');const fs=require('fs');
const out=[];for(let seed=1;seed<=60&&out.length<12;seed++){const m=G.generate(G.makeRng(seed*77),'clean');if(m.label.n>=3&&m.label.n<=5)out.push({seed,n:m.label.n,img:Array.from(m.img)});}
fs.writeFileSync('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/maps.json',JSON.stringify(out));console.log(out.map(o=>o.seed+':'+o.n).join(' '));
