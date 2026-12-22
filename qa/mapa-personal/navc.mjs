import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
for(const sz of ['m390','desk']){const p=await page(b,sz,false,state(['medicina','psicologia']));await p.waitForTimeout(7000);
 const bb=await p.evaluate(()=>{const r=document.querySelector('#nav').getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
 const clip=sz==='m390'?{x:0,y:bb[1]-50,width:390,height:bb[3]+50}:{x:0,y:0,width:200,height:bb[1]+bb[3]+20};
 await p.screenshot({path:out+`navc-${sz}-map.png`,clip});
 await p.click('#nav button[data-v=atlas]');await p.waitForTimeout(1200);await p.screenshot({path:out+`navc-${sz}-atlas.png`,clip});
 await p.click('#nav button[data-v=map]');await p.waitForTimeout(1200);console.log(sz,await p.evaluate(()=>__vt('curView')),p.errs.length);await p.close()}
await b.close();
