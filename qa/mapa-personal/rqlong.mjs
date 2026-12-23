import { launch, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
const c=await b.newContext({viewport:{width:375,height:667},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(s=>{localStorage.setItem('vocatlas_v1',JSON.stringify(s));localStorage.setItem('vocatlas_qa','1');localStorage.setItem('vocatlas_sfx','0');localStorage.removeItem('vocatlas_rumbo_chat')},state(['medicina']));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(4000);await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1200);
for(const t of ['Me da miedo escoger mal y que mis papás se enojen','dinero']){await p.fill('#rqQ',t);await p.click('#rqSend');await p.waitForTimeout(2200);
 const r=await p.evaluate(()=>{const L=document.querySelector('#rqLog'),l=L.getBoundingClientRect();const rs=[...L.querySelectorAll('.rq-m.is-r')];const u=[...L.querySelectorAll('.rq-m.is-u')].pop();const first=u.nextElementSibling.getBoundingClientRect();return {logTop:Math.round(l.top),inicioRespuesta:Math.round(first.top)}});console.log(t,JSON.stringify(r))}
await p.screenshot({path:out+'rqlong.png'});console.log('errores',err);await b.close();
