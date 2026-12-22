import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'desk',false,state(['medicina']));await p.waitForTimeout(6000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1200);
console.log(await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return s+' '+Math.round(r.width)+'x'+Math.round(r.height)+' w:'+c.width+' max:'+c.maxWidth+' scale:'+c.scale+' tr:'+c.transform};return [q('.rq-rb'),q('.rq-rb .rb'),q('.rq-rb .rb svg')].join('\n')}));await b.close();
