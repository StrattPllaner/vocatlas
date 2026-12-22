import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','psicologia','datos']));
p.on('framenavigated',f=>{if(f===p.mainFrame())console.log('NAV',f.url())});
p.on('response',r=>{if(r.status()===404)console.log('404',r.url())});
await p.waitForTimeout(7000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__mark=1});console.log(await p.evaluate(()=>{const q=document.querySelectorAll('#rqQ'),f=document.querySelectorAll('#rqF');return [q.length,f.length,q[0].form&&q[0].form.id,q[0].form===f[0],!!f[0].onsubmit,[...document.querySelectorAll('#v-rumbo .rq-room')].length]}));
await p.fill('#rqQ','me da miedo no quedarme en el examen de medicina');await p.press('#rqQ','Enter');await p.waitForTimeout(800);
console.log('mark',await p.evaluate(()=>window.__mark));await b.close();
