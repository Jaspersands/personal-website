const fs=require('fs');const vm=require('vm');
const ctx={module:undefined,console,WebAssembly,fetch:undefined,atob,TextDecoder,TextEncoder,performance};ctx.globalThis=ctx;ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync('qec/engine.js','utf8'),ctx);vm.runInContext(fs.readFileSync('qec/sessions.js','utf8'),ctx);
(async()=>{const buf=fs.readFileSync('qec/stabilizer_qec.wasm');ctx.fetch=async()=>({ok:true,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),headers:{get:()=>'application/wasm'}});
const e=await ctx.QEC.load('x');const s=ctx.QECSessions.create(e.rawExports,7);console.log(JSON.stringify(s.stabs));
// a small error chain and its syndrome
for(const q of [23,24,25]) s.toggle(q,'X'); const syn=[...s.syndrome()].map((v,i)=>v?JSON.stringify(s.stabs[i]):0).filter(Boolean);console.log('X on 23,24,25 lights',syn.join(' '));const r=s.decode();console.log('logical',r.logical,'cx',[...r.cx].map((v,i)=>v?i:-1).filter(i=>i>=0));
})();
