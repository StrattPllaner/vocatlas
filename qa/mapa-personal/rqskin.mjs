import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
for(const sk of ['medicina','clasico']){const st=state(['medicina']);const p=await page(b,'m390',false,st);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.waitForTimeout(4000);await p.evaluate(s=>{__vt('S.eggs={clasico:1};S.skin="'+s+'";RUMBO.skin("'+s+'")')},sk).catch(e=>err.push(String(e)));
await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:Math.max(0,e.x),y:e.y-30,width:e.width+20,height:e.height+30}});await p.screenshot({path:out+'sk-'+sk+'.png',clip:r});
console.log(sk,'skin',await p.evaluate(()=>document.querySelector('.rq-rb svg').getAttribute('data-skin')),'errores',err);await p.close()}
await b.close();
