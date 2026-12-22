import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(6000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1200);
for(const q of ['¿puedo estudiar dos carreras a la vez?','me gusta cocinar postres','¿cuántos años dura medicina?']){await p.fill('#rqQ',q);await p.press('#rqQ','Enter');await p.waitForTimeout(1300);
 console.log(q,'→',await p.evaluate(()=>{const m=[...document.querySelectorAll('.rq-m.is-r')];return m.slice(-2).map(e=>e.innerText.replace(/\s+/g,' ').slice(0,70)).join(' ‖ ')}))}
const s=await p.$$('.rq-go[data-save="1"]');if(s.length){await s[s.length-1].click();await p.waitForTimeout(300)}
console.log('dudas',await p.evaluate(()=>__vt('JSON.stringify(S.dudas||[])')));
await p.reload();await p.waitForTimeout(6000);await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1000);
console.log('plática tras recargar:',await p.evaluate(()=>document.querySelectorAll('.rq-m').length),'mensajes | errores',p.errs);await b.close();
