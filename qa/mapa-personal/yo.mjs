import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';const err=[];
for(const sz of ['m390','desk']){const p=await page(b,sz,false,state(['medicina','arquitectura']));p.on('pageerror',e=>err.push(e.message));await p.waitForTimeout(4000);
await p.click('#nav button[data-v=yo]');await p.waitForTimeout(2000);await p.screenshot({path:out+'yo-'+sz+'.png'});await p.close()}
console.log('errores',err);await b.close();
