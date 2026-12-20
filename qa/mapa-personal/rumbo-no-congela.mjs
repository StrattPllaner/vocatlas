// mapa principal y mapa del pasaporte (CPU 4x): cuadros y trabajo al pellizcar/arrastrar; ¿Rumbo se mueve mientras?
import { launch, page, state } from './lib.mjs';
const b=await launch();
const meas=async(p,cdp,n,fn)=>{const g=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
 await p.evaluate(()=>{window.__fr=[];let l=performance.now();window.__stop=0;const f=t=>{window.__fr.push(t-l);l=t;if(!window.__stop)requestAnimationFrame(f)};requestAnimationFrame(f);
  const s=[...document.querySelectorAll('svg.rbx')].filter(x=>x.getBoundingClientRect().width>20);window.__rbs=s;window.__mut=0;window.__mo=new MutationObserver(m=>{window.__mut+=m.length});s.forEach(x=>window.__mo.observe(x,{attributes:true,subtree:true}))});
 const m0=await g();await fn();const m1=await g();
 const [a,mut]=await p.evaluate(()=>{window.__stop=1;window.__mo.disconnect();return [window.__fr.slice(2),window.__mut]});a.sort((x,y)=>x-y);
 const D=k=>((m1[k]-m0[k])*1000).toFixed(0);console.log(n.padEnd(14),'Script',D('ScriptDuration'),'Style',D('RecalcStyleDuration'),'Layout',D('LayoutDuration'),'Task',((m1.TaskDuration-m0.TaskDuration)*1000).toFixed(0)+'ms','cuadros',a.length,'p95',a[Math.floor(a.length*.95)].toFixed(0),'peor',a[a.length-1].toFixed(0),'cambios-en-Rumbo',mut)};
const pinch=async(cdp,cx,cy)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx-20,y:cy,id:1},{x:cx+20,y:cy,id:2}]});
 for(let i=1;i<=50;i++){const d=20+i*2;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-d,y:cy-i,id:1},{x:cx+d,y:cy+i,id:2}]});await new Promise(r=>setTimeout(r,16))}
 for(let i=50;i>=1;i--){const d=20+i*2;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-d,y:cy-i,id:1},{x:cx+d,y:cy+i,id:2}]});await new Promise(r=>setTimeout(r,16))}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
{const p=await page(b,'m390',false,state(['medicina','veterinaria']),4);await p.waitForTimeout(12000);const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
 await meas(p,cdp,'mapa: quieto',()=>p.waitForTimeout(1600));
 await meas(p,cdp,'mapa: pellizco',()=>pinch(cdp,195,420));await p.close()}
{const p=await page(b,'m390',false,state(['medicina'],{}, {edoGo:['MOR','JAL']}),4);await p.waitForTimeout(8000);
 await p.evaluate(()=>__vt('showFlow("perfil",1,"edit");1'));await p.waitForTimeout(4000);await p.click('[data-i="1"]',{force:true});await p.waitForTimeout(3500);
 const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
 await meas(p,cdp,'pasap: pellizco',()=>pinch(cdp,195,420));}
await b.close();
