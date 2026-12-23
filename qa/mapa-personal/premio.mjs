import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';const st=state(['medicina'],{medicina:3});
const p=await page(b,process.argv[2]||'m390',false,st);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.waitForTimeout(4000);
await p.evaluate(()=>__vt('LEC.open("medicina",{id:"9.9",titulo:"Lo que estudias",tarjetas:[{tipo:"escena",texto:"Hola"}]},{},function(){})'));await p.waitForTimeout(1200);
await p.click('#lcGo');
const T=[150,500,900,1300,1800,2600,3400,4400];let last=0;for(const t of T){await p.waitForTimeout(t-last);last=t;await p.screenshot({path:out+'pr'+t+'.png'})}
console.log('boton visible',await p.evaluate(()=>getComputedStyle(document.querySelector('#lcWinGo')).opacity),'errores',err);
await p.click('#lcWinGo');await p.waitForTimeout(600);console.log('cerró',await p.evaluate(()=>!document.querySelector('.lc-win')));await b.close();
