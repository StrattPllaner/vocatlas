import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
const p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(5000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:Math.max(0,e.x),y:e.y-30,width:e.width+20,height:e.height+30}});
let off=[];for(let i=0;i<24;i++){await p.waitForTimeout(1000);if(i%4==0)await p.screenshot({path:out+'fr'+i+'.png',clip:r});
off.push(await p.evaluate(()=>{const f=document.querySelector('.rq-rb .rk-face').getBoundingClientRect(),h=document.querySelector('.rq-rb .rk-hat').getBoundingClientRect();return Math.round((f.x+f.width/2)-(h.x+h.width/2))}))}
console.log('desfase cara-gorro px:',off.join(' '));await b.close();
