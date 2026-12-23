const fs=require('fs');const K='/tmp/claude-0/s/409494755769/scratchpad/kit/';
const QEC=require(K+'qec/engine.js'),S=require(K+'qec/sessions.js');
(async()=>{
 const eng=await QEC.load(fs.readFileSync(K+'qec/stabilizer_qec.wasm'));
 const s=S.create(eng.rawExports,5);
 console.log('qubits',s.qubits.slice(0,7).map(q=>q.x+','+q.y).join(' '),'n',s.numQubits,'stabs',s.numStabs);
 const g=[...Array(11)].map(()=>Array(11).fill('.'));s.qubits.forEach(q=>g[q.y][q.x]='o');s.stabs.forEach(t=>g[t.y][t.x]=t.type);
 console.log(g.map(r=>r.join(' ')).join('\n'));
 const lit=()=>{const y=s.syndrome();return s.stabs.filter((_,i)=>y[i]).map(t=>t.type+t.x+','+t.y).join(' ')};
 const trial=(qs,p='X')=>{s.clear();qs.forEach(q=>s.toggle(q,p));const l=lit();const r=s.decode();const c=[...r.cx].map((v,i)=>v?i:-1).filter(i=>i>=0);console.log(p,JSON.stringify(qs),'lit:',l||'none','| fix',JSON.stringify(c),'logical',r.logical)};
 trial([0]);trial([12]);trial([6,12]);trial([6,7]);trial([10,11,12,13,14]);trial([10,11,12]);trial([10,11]);trial([5,11,17]);trial([10,16,12]);trial([12,13,14]);trial([6,12,18]);trial([6,12,18,24]);trial([0,6,12,18,24]);
 trial([2,7,12,17,22]);trial([2,7,12,17,22],'Z');
 // stabiliser loops
 for(const t of s.stabs.filter(t=>t.type==='X').slice(0,3)){const qs=s.qubits.map((q,i)=>Math.abs(q.x-t.x)===1&&Math.abs(q.y-t.y)===1?i:-1).filter(i=>i>=0);trial(qs)}
 // how often do 1,2,3 random flips fail
 for(const k of [1,2,3,4,5]){let f=0,N=3000;for(let n=0;n<N;n++){s.clear();const a=[...Array(25).keys()];for(let j=0;j<k;j++){const i=j+Math.floor(Math.random()*(25-j));[a[i],a[j]]=[a[j],a[i]];s.toggle(a[j],'X')}f+=s.decode().logical}console.log(k,'flips: fail',(f/N*100).toFixed(1)+'%')}
})();
