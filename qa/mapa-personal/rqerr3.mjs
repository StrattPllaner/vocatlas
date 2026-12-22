import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','psicologia','datos']));await p.waitForTimeout(7000);
console.log(await p.evaluate(()=>{const e=document.querySelector('#nav button[data-v=rumbo]'),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.x,r.y,r.width,h&&h.outerHTML.slice(0,120),document.querySelector('.view.on').id]}));
console.log(await p.evaluate(()=>__vt('(function(){try{showView("rumbo");return "ok"}catch(e){return e.stack}})()')));console.log(await p.evaluate(()=>document.querySelector('.view.on').id));
await p.waitForTimeout(1500);console.log(await p.evaluate(()=>document.querySelector('.view.on').id));await b.close();
