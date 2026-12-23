import { launch, page, state } from './lib.mjs';
const b=await launch();
for(const [d,tab] of [[false,'map'],[false,'rumbo'],[true,'map']]){const p=await page(b,'m390',d,state(['medicina']));await p.waitForTimeout(3500);if(tab!=='map'){await p.click('#nav button[data-v='+tab+']');await p.waitForTimeout(800)}
const r=await p.evaluate(()=>{const n=document.querySelector('#nav').getBoundingClientRect();return [n.left,n.top,n.width,n.height]});
await p.screenshot({path:`/private/tmp/claude-501/s/715991289968/scratchpad/nav-${d?'osc':'cla'}-${tab}.png`,clip:{x:r[0],y:r[1],width:r[2],height:r[3]}});console.log(tab,d,p.errs);await p.context().close()}
await b.close();
