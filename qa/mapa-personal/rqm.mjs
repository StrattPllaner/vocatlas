import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
const p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(6000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(2500);
await p.screenshot({path:out+'rqm.png'});
const r=await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:Math.max(0,e.x-10),y:e.y-30,width:e.width+60,height:e.height+40}});await p.screenshot({path:out+'rqm-rb.png',clip:r});
await b.close();
