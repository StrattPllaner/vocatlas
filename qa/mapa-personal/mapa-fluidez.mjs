// fluidez del mapa de «Tus lugares»: trabajo del hilo principal con el mapa quieto y arrastrándolo (CPU 4x más lenta)
import { launch, page, state } from './lib.mjs';
const b = await launch();
const p = await page(b, 'm390', false, state(['medicina'],{}, {edoGo:['MOR','JAL']}), 4);
await p.waitForTimeout(8000);
await p.evaluate(()=>__vt('showFlow("perfil",1,"edit");1'));await p.waitForTimeout(4000);
await p.click('[data-i="1"]',{force:true}); await p.waitForTimeout(3500);
const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
const g=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
let m0=await g();await p.waitForTimeout(3000);let m1=await g();
console.log('quieto 3s: Task',((m1.TaskDuration-m0.TaskDuration)*1000).toFixed(0),'Style#',m1.RecalcStyleCount-m0.RecalcStyleCount,'Layout#',m1.LayoutCount-m0.LayoutCount);
m0=await g();let on=0;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:420}]});
for(let i=1;i<=120;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200+Math.sin(i/10)*60,y:420-Math.cos(i/10)*60}]});await p.waitForTimeout(16);if(i%20==0)on+=await p.evaluate(()=>window.__pvMv?1:0)}
m1=await g();await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
console.log('arrastrando: Task',((m1.TaskDuration-m0.TaskDuration)*1000).toFixed(0),'Style#',m1.RecalcStyleCount-m0.RecalcStyleCount,'Layout#',m1.LayoutCount-m0.LayoutCount,'flag',on+'/6');
await b.close();
