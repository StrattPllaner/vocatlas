import { launch, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';
for(const [w,h] of [[375,667],[390,844],[430,932]]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();
await p.addInitScript(s=>{localStorage.setItem('vocatlas_v1',JSON.stringify(s));localStorage.setItem('vocatlas_qa','1');localStorage.setItem('vocatlas_sfx','0');localStorage.removeItem('vocatlas_rumbo_chat')},state(['medicina']));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(4000);await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
const m=await p.evaluate(()=>{const L=document.querySelector('#rqLog'),f=L.firstElementChild.getBoundingClientRect(),l=L.getBoundingClientRect(),rb=document.querySelector('.rq-rb').getBoundingClientRect();return {cabe:L.scrollHeight<=L.clientHeight+1,log:[Math.round(l.top),Math.round(l.bottom)],msgTop:Math.round(f.top),rbTop:Math.round(rb.top)}});
await p.screenshot({path:out+`rqh-${h}.png`});console.log(w+'x'+h,JSON.stringify(m));await c.close()}
await b.close();
