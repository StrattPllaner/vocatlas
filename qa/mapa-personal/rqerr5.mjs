import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','psicologia','datos']));
p.on('console',m=>{if(m.type()==='error')console.log('console:',m.text().slice(0,300))});
await p.waitForTimeout(7000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[!!document.querySelector('#rqF').onsubmit,!!document.querySelector('#rqNew').onclick]));
await b.close();
