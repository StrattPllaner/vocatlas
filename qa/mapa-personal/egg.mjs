import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
let p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(6500);
console.log('armario antes (¿hay clásico?):',await p.evaluate(()=>__vt('skinOrder().indexOf("clasico")>-1')));
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1200);
await p.fill('#rqQ','¿cómo te veías antes?');await p.press('#rqQ','Enter');await p.waitForTimeout(1500);
await p.screenshot({path:out+'egg-chat.png'});
await p.click('.rq-go[data-egg]');await p.waitForTimeout(800);
await p.fill('#rqQ','me gusta hacer pasteles');await p.press('#rqQ','Enter');await p.waitForTimeout(1400);
const s=await p.$$('.rq-go[data-save="1"]');if(s.length){await s[s.length-1].click();await p.waitForTimeout(300)}
console.log('skin:',await p.evaluate(()=>__vt('S.skin+" / "+RUMBO.skin()')),'| svg clásico en la plática:',await p.evaluate(()=>!!document.querySelector('.rq-av .rbx-C')));
await p.reload();await p.waitForTimeout(6500);
console.log('tras recargar → eggs:',await p.evaluate(()=>__vt('JSON.stringify(S.eggs)')),'| skin:',await p.evaluate(()=>__vt('S.skin')),'| dudas:',await p.evaluate(()=>__vt('S.dudas.length')));
await p.click('#nav button[data-v=yo]');await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelector('#v-yo').scrollTo(0,0));await p.waitForTimeout(400);
await p.screenshot({path:out+'egg-yo.png'});
await p.evaluate(()=>__vt('openSkins();1'));await p.waitForTimeout(1200);await p.screenshot({path:out+'egg-armario.png'});
console.log('errores',p.errs);await p.close();
// 7 toques en un estado limpio
p=await page(b,'m390',false,state(['medicina']));await p.waitForTimeout(6500);
await p.click('#nav button[data-v=yo]');await p.waitForTimeout(2500);
for(let i=0;i<7;i++){const r=await p.evaluate(()=>{const e=document.querySelector('.cb-rb .rb').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});await p.mouse.click(r[0],r[1]);await p.waitForTimeout(200)}
await p.waitForTimeout(1000);
console.log('7 toques → encontrado:',await p.evaluate(()=>__vt('eggOn()')),'| aviso:',await p.evaluate(()=>(document.querySelector('#toast')||{}).textContent||''),'| errores',p.errs);
await b.close();
