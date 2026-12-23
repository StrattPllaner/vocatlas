import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/pr3/';const fs=await import('fs');fs.mkdirSync(out,{recursive:true});
const STY=(process.argv[2]||'atrapa,malabar,trofeo,sombrero,aplauso,pase,pesca').split(',');const err=[];
for(const sty of STY){
 const p=await page(b,'m390',false,state(['medicina'],{medicina:3}));p.on('pageerror',e=>err.push(sty+': '+e.message));await p.waitForTimeout(3500);
 await p.evaluate(s=>{window.__lcForce=s},sty);
 await p.evaluate(()=>__vt('LEC.open("medicina",{id:"9.9",titulo:"Lo que estudias",tarjetas:[{tipo:"escena",texto:"Hola"}]},{},function(){})'));await p.waitForTimeout(1200);
 await p.click('#lcGo');const t0=Date.now();
 const T=[];for(let t=1000;t<=4600;t+=300)T.push(t);
 for(const t of T){const d=t-(Date.now()-t0);if(d>0)await p.waitForTimeout(d);await p.screenshot({path:out+sty+'-'+String(t).padStart(5,'0')+'.png',clip:{x:40,y:40,width:310,height:300}})}
 await p.waitForTimeout(2500);
 console.log(sty,'estrellas',await p.evaluate(()=>document.querySelectorAll('.lc-stars i.landed').length),'boton',await p.evaluate(()=>getComputedStyle(document.querySelector('#lcWinGo')).opacity));
 await p.context().close()}
console.log('errores',err);await b.close();
