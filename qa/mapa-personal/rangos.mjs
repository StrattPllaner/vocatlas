import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','arquitectura'],{medicina:4}));await p.waitForTimeout(3500);
await p.click('#nav button[data-v=yo]');await p.waitForTimeout(1500);await p.click('#pfRk');await p.waitForTimeout(900);
await p.screenshot({path:'/private/tmp/claude-501/s/715991289968/scratchpad/rangos.png'});console.log('errores',p.errs);await b.close();
