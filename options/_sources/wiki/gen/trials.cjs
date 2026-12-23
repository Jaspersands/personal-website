// Measures how often the decoder fails for each size of patch and level of noise: the table under Figure 2.
// SITE=/path/to/wiki/ node trials.cjs
const fs=require('fs'),K=process.env.SITE||__dirname+'/../../../wiki/';
const QEC=require(K+'qec/engine.js'),S=require(K+'qec/sessions.js');
(async()=>{
 const eng=await QEC.load(new Uint8Array(fs.readFileSync(K+'qec/stabilizer_qec.wasm')).buffer);
 const s=S.create(eng.rawExports,7);
 const lit=()=>[...s.syndrome()].reduce((a,b)=>a+b,0);
 for(const n of [1,2,3,4,7]){ s.clear(); for(let i=0;i<n;i++) s.toggle(3*7+i,'X'); const l=lit(),r=s.decode(); console.log('X row from left edge n=',n,'lit',l,'logical',r.logical,'cx',[...r.cx].map((v,i)=>v?i:null).filter(v=>v!==null).join()); }
 for(const n of [3,4]){ s.clear(); for(let i=0;i<n;i++) s.toggle(3*7+1+i,'X'); const l=lit(),r=s.decode(); console.log('X row from col1 n=',n,'lit',l,'logical',r.logical); }
 for(const n of [3,4,7]){ s.clear(); for(let i=0;i<n;i++) s.toggle(i*7+3,'Z'); const l=lit(),r=s.decode(); console.log('Z col from top n=',n,'lit',l,'logical',r.logical); }
 for(const n of [3,4,7]){ s.clear(); for(let i=0;i<n;i++) s.toggle(i*7+3,'X'); const l=lit(),r=s.decode(); console.log('X col from top n=',n,'lit',l,'logical',r.logical); }
 s.free();
 const N=+process.env.N||600000;
 for(const p of [.02,.05,.08,.10,.12,.15]) { const o=[]; for(const d of [3,5,7,9]){ const t=S.create(eng.rawExports,d); let f=0; const t0=Date.now(); for(let k=0;k<N;k++){ t.clear(); for(let q=0;q<d*d;q++) if(Math.random()<p) t.toggle(q,'X'); f+=t.decode().logical; } o.push(d+': '+(100*f/N).toFixed(2)+'% ('+((Date.now()-t0)*1000/N).toFixed(0)+'us)'); t.free(); } console.log('p',p,o.join('  ')); }
})();
