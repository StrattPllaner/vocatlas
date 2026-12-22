import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
const p=await page(b,'desk',false,state(['medicina']));await p.waitForTimeout(6000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
await p.fill('#rqQ','no soy bueno en nada');await p.press('#rqQ','Enter');
for(const i of [0,1,2]){await p.waitForTimeout(i?1100:900);const r=await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:e.x-30,y:e.y-60,width:e.width+160,height:e.height+90}});await p.screenshot({path:out+`pose${i}.png`,clip:r})}
console.log(p.errs);await b.close();
