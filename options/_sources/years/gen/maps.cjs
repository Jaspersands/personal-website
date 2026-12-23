// makes candidate synthetic charge-stability maps with the thesis generator, as PGM files
const G=require('/tmp/claude-0/s/409494755769/scratchpad/kit/csm/csm-gen.js'),fs=require('fs');
const out='/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/years/maps/';
let k=0;for(let seed=1;seed<400&&k<20;seed++){const rng=G.makeRng(seed*7919);const m=G.generate(rng,'clean');
 const n=m.label&&(m.label.n??m.label.count??(m.label.lines||[]).length);
 if(n===5||n===4||n===6){const b=Buffer.alloc(128*128);m.img.forEach((v,i)=>b[i]=Math.max(0,Math.min(255,v*255)));fs.writeFileSync(`${out}m${String(k).padStart(2,'0')}_n${n}_s${seed}.pgm`,Buffer.concat([Buffer.from('P5\n128 128\n255\n'),b]));if(!k)console.log(JSON.stringify(m.label).slice(0,400));k++}}
console.log(k);
