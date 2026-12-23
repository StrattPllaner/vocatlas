import { launch, page, state } from './lib.mjs';
const b=await launch();
for(const s of ['atrapa','malabar','trofeo']){const p=await page(b,'m390',false,state(['medicina'],{medicina:3}));await p.waitForTimeout(3500);await p.evaluate(s=>{window.__lcForce=s},s);
await p.evaluate(()=>__vt('LEC.open("medicina",{id:"9.9",titulo:"x",tarjetas:[{tipo:"escena",texto:"Hola"}]},{},function(){})'));await p.waitForTimeout(1200);await p.click('#lcGo');const t0=Date.now();
await p.waitForSelector('.lc-win.go-on',{timeout:15000});console.log(s,'botón a los',((Date.now()-t0)/1000).toFixed(1),'s',p.errs);await p.context().close()}
await b.close();
