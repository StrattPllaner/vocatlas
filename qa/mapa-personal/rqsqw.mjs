import { webkit } from "playwright";import { page, state } from './lib.mjs';
const b=await webkit.launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
const p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(6000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1000);
let min=9,worst=null;
for(let i=0;i<60;i++){await p.waitForTimeout(250);const r=await p.evaluate(()=>{const c=document.querySelector('.rq-rb .rk-core');const b=c.getBoundingClientRect();return [b.width/b.height,document.querySelector('.rq-rb .rk-body').getAttribute('transform'),document.querySelector('.rq-rb .rb').getAttribute('data-mood')]});if(r[0]<min){min=r[0];worst=r;await p.screenshot({path:out+'sq.png',clip:await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:Math.max(0,e.x-20),y:e.y-40,width:e.width+60,height:e.height+50}})})}}
console.log(min,worst);await b.close();
