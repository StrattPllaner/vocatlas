import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','psicologia','datos']));await p.waitForTimeout(7000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
const info=()=>p.evaluate(()=>{const v=document.querySelector('#v-rumbo');return [v.className,v.innerHTML.length,!!v.querySelector('#rqQ'),[...document.querySelectorAll('.view.on')].map(x=>x.id).join(',')]});
console.log('antes',await info());
await p.fill('#rqQ','me da miedo no quedarme en el examen de medicina');await p.press('#rqQ','Enter');
for(const t of [50,400,1400]){await p.waitForTimeout(t);console.log(t,await info())}
console.log(p.errs);await b.close();
