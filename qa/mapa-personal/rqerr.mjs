import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(6000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);console.log(p.errs,await p.evaluate(()=>{return __vt("(function(){try{renderRumbo();return \"ok \"+!!document.querySelector(\"#rqQ\")}catch(e){return e.stack}})()")}));await b.close();
