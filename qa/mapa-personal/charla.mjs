import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina']));const err=[];p.on('pageerror',e=>err.push(e.message));
await p.waitForTimeout(4000);await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1200);
for(const t of ['Que peeo','qué onda rumbo','¿Cómo estás?','gracias!','¿eres una IA?','adiós','jajaja','me quiero morir','quiero estudiar medicina']){
 await p.fill('#rqQ',t);await p.click('#rqSend');await p.waitForTimeout(1300);
 const r=await p.evaluate(()=>{const m=[...document.querySelectorAll('#rqLog .rq-m.is-r')].pop();return m.innerText.replace(/\s+/g,' ').slice(0,110)});console.log(t,'→',r)}
console.log('errores',err);await b.close();
