import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';const p=await page(b,'m390',false,state(['medicina']));const err=[];p.on('pageerror',e=>err.push(e.message));
await p.waitForTimeout(4000);await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
await p.fill('#rqQ','Me da miedo escoger mal');await p.click('#rqSend');await p.waitForTimeout(950);
const r=await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:e.x+e.width*.25,y:e.y+e.height*.3,width:e.width*.5,height:e.height*.35}});
const seen=new Set();let talking=0;for(let i=0;i<14;i++){const s=await p.evaluate(()=>{const rb=document.querySelector('.rq-rb .rb');const m=rb.querySelector('[class*=mouth],.rk-mouth');return [rb.classList.contains('talking'),rb.querySelector('.rk-face').innerHTML.length+'|'+[...rb.querySelectorAll('.rk-face [data-p]')].filter(e=>getComputedStyle(e).opacity!=='0'&&getComputedStyle(e).display!=='none').map(e=>e.getAttribute('data-p')).join(',')]});if(s[0])talking++;seen.add(s[1]);if(i<6)await p.screenshot({path:out+'boca'+i+'.png',clip:r});await p.waitForTimeout(160)}
console.log('hablando en',talking,'de 14 | formas distintas de cara:',seen.size,'| errores',err);await b.close();
