import {launch,page,state} from './lib.mjs';
const b=await launch();const R=[];const N=+process.argv[2]||2;
for(const [name,st] of [['con-mapa',state(['medicina','arquitectura','computacion','derecho'],{medicina:3})]]){
 for(let k=0;k<N;k++){
 const p=await page(b,'m390',false,st,4);
 const t=await p.evaluate(()=>new Promise(r=>{const t0=performance.now();let intro=null;(function f(){try{if(intro==null&&__vt('INTRO.ok'))intro=Math.round(performance.now())}catch(e){}const bt=document.getElementById('boot');const gone=bt&&(bt.style.display==='none'||bt.classList.contains('out'));if(gone){const fcp=performance.getEntriesByName('first-contentful-paint')[0];r({fuera:Math.round(performance.now()),fcp:fcp?Math.round(fcp.startTime):null,intro,bt:JSON.stringify(window.__BT,(k,v)=>typeof v==='number'?Math.round(v):v)})}else if(performance.now()-t0>20000)r('timeout');else requestAnimationFrame(f)})()}));
 R.push([name,JSON.stringify(t),p.errs.length]);await p.context().close()}}
R.forEach(r=>console.log(...r));await b.close();
