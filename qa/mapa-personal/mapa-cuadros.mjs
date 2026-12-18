// cuadros del mapa de «Tus lugares» (CPU 4x más lenta): huecos entre cuadros al arrastrar, al pellizcar y con los botones +/−
import { launch, page, state } from './lib.mjs';
const b = await launch();
const p = await page(b, 'm390', false, state(['medicina'],{}, {edoGo:['MOR','JAL']}), 4);
await p.waitForTimeout(8000);
await p.evaluate(()=>__vt('showFlow("perfil",1,"edit");1'));await p.waitForTimeout(4000);
await p.click('[data-i="1"]',{force:true}); await p.waitForTimeout(3500);
const cdp=await p.context().newCDPSession(p);
const arm=()=>p.evaluate(()=>{window.__lt=window.__lt||(new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lts.push(e.duration))).observe({type:"longtask"}),1);window.__lts=[];window.__fr=[];let l=performance.now();const f=t=>{window.__fr.push(t-l);l=t;if(window.__fr.length<2000&&!window.__stop)requestAnimationFrame(f)};window.__stop=0;requestAnimationFrame(f)});
const res=async(n)=>{const [a,lt]=await p.evaluate(()=>{window.__stop=1;return [window.__fr.slice(2),window.__lts]});a.sort((x,y)=>x-y);const q=k=>a[Math.min(a.length-1,Math.floor(a.length*k))].toFixed(0);
 console.log(n.padEnd(12),'cuadros',a.length,'mediana',q(.5),'p95',q(.95),'peor',a[a.length-1].toFixed(0),'>50ms',a.filter(x=>x>50).length,"tareas largas",lt.map(x=>x.toFixed(0)).join(","))};
await arm();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:420}]});
for(let i=1;i<=90;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200+Math.sin(i/10)*80,y:420-Math.cos(i/10)*80}]});await p.waitForTimeout(16)}
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(600);await res('arrastrar');
await arm();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:420,id:1},{x:220,y:440,id:2}]});
for(let i=1;i<=60;i++){const d=20+i*2.5;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200-d,y:430-d/3,id:1},{x:200+d,y:430+d/3,id:2}]});await p.waitForTimeout(16)}
for(let i=60;i>=1;i--){const d=20+i*2.5;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200-d,y:430-d/3,id:1},{x:200+d,y:430+d/3,id:2}]});await p.waitForTimeout(16)}
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(600);await res('pellizcar');
const bt=await p.$$('#pvMap button, .lw-ctl button');
await arm();for(const k of [0,0,1,1,1,1]){if(bt[k]){await bt[k].click({force:true});await p.waitForTimeout(700)}}await res('botones+-');
console.log('errs',p.errs.length);await b.close();
