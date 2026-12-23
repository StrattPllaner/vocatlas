import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/pr2/';const fs=await import('fs');fs.mkdirSync(out,{recursive:true});
const STY=(process.argv[2]||'atrapa,malabar,cabeza,rueda,orbita,magia,cometa,up').split(',');const err=[];
for(const sty of STY){
 const p=await page(b,'m390',false,state(['medicina'],{medicina:3}));p.on('pageerror',e=>err.push(sty+': '+e.message));await p.waitForTimeout(3500);
 await p.evaluate(s=>{window.__lcForce=s==='up'?'orbita':s},sty);
 if(sty==='up')await p.evaluate(()=>__vt('PF_RANKS[1][0]=pfLessons()+1'));
 await p.evaluate(()=>__vt('LEC.open("medicina",{id:"9.9",titulo:"Lo que estudias",tarjetas:[{tipo:"escena",texto:"Hola"}]},{},function(){})'));await p.waitForTimeout(1200);
 await p.click('#lcGo');
 const T=sty==='up'?[1300,2400,3700,4600,5300,6200,7400]:[1100,1500,1900,2400,3000,4300,5600];let last=0;for(const t of T){await p.waitForTimeout(t-last);last=t;await p.screenshot({path:out+sty+'-'+t+'.png'})}
 console.log(sty,'boton',await p.evaluate(()=>getComputedStyle(document.querySelector('#lcWinGo')).opacity),'rango',await p.evaluate(()=>document.querySelector('.lc-rk-h').textContent),'estrellas',await p.evaluate(()=>document.querySelectorAll('.lc-stars i.landed').length));
 await p.click('#lcWinGo');await p.waitForTimeout(400);await p.context().close()}
console.log('errores',err);await b.close();
