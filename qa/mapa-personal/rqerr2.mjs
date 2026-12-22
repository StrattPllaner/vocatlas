import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','psicologia','datos']));await p.waitForTimeout(7000);
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);console.log('tras click',await p.evaluate(()=>document.querySelector('.view.on').id));
await p.fill('#rqQ','me da miedo no quedarme en el examen de medicina');console.log('tras fill',await p.evaluate(()=>document.querySelector('.view.on').id));await p.press('#rqQ','Enter');await p.waitForTimeout(100);console.log('tras enter',await p.evaluate(()=>document.querySelector('.view.on').id));await p.waitForTimeout(1300);
console.log(p.errs,await p.evaluate(()=>[!!document.querySelector('#rqQ'),location.hash,document.querySelector('.view.on')&&document.querySelector('.view.on').id]));await b.close();
