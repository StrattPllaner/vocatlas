import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
for(const sz of ['m390','desk']){
const p=await page(b,sz,false,state(['medicina','psicologia','datos']));await p.waitForTimeout(7000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
await p.screenshot({path:out+`rq-${sz}-0.png`});
await p.click('.rq-tema[data-cat=familia]');await p.waitForTimeout(1300);
await p.click('.rq-opt[data-i="12"]');await p.waitForTimeout(1300);
await p.screenshot({path:out+`rq-${sz}-1.png`});
await p.fill('#rqQ','me da miedo no quedarme en el examen de medicina');await p.press('#rqQ','Enter');await p.waitForTimeout(1400);
await p.fill('#rqQ','puedo estudiar dos carreras a la vez?');await p.press('#rqQ','Enter');await p.waitForTimeout(1400);
await p.screenshot({path:out+`rq-${sz}-2.png`});
const save=await p.$('.rq-go[data-save="1"]');if(save){await save.click();await p.waitForTimeout(300)}
await p.fill('#rqQ','ya no quiero vivir');await p.press('#rqQ','Enter');await p.waitForTimeout(1400);
await p.screenshot({path:out+`rq-${sz}-3.png`});
console.log(sz,'nav:',await p.evaluate(()=>[...document.querySelectorAll('#nav button')].map(b=>b.textContent.trim()).join(' ')),
 '| dudas',await p.evaluate(()=>__vt('JSON.stringify(S.dudas||[])')),'| log guardado sin crisis:',await p.evaluate(()=>!/vivir/.test(localStorage.getItem('vocatlas_rumbo_chat'))),'| errores',p.errs.length,p.errs.slice(0,2));
await p.close()}
await b.close();
