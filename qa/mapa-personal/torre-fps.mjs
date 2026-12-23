import {webkit,chromium} from 'playwright';import {state} from './lib.mjs';
const ENG=process.argv[2]||'wk';const b=ENG==='wk'?await webkit.launch():await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:ENG!=='wk'?true:undefined,hasTouch:true});const p=await c.newPage();if(ENG!=='wk'){const cd=await c.newCDPSession(p);await cd.send('Emulation.setCPUThrottlingRate',{rate:+(process.argv[3]||5)})}const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(s=>{localStorage.setItem('vocatlas_v1',JSON.stringify(s));localStorage.setItem('vocatlas_qa','1');localStorage.setItem('vocatlas_sfx','0')},state(['medicina'],{medicina:3}));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(4000);
await p.evaluate(()=>__vt('openCareer("medicina")'));await p.waitForTimeout(3000);
const res=await p.evaluate(async(CLTV)=>{window.__CLT=CLTV;const sc=document.querySelector('#lpScroll');const S=sc.__S2;
 // envolver render y clouds no es posible (privadas); medimos tiempo por cuadro y desfase del lienzo
 const f=[];let last=performance.now(),on=true,gaps=0,maxGap=0;
 (function fr(t){f.push(t-last);last=t;
   const cb=S.cb;if(cb){const tr=cb.style.transform;if(tr!==window.__ptr){window.__ptr=tr;window.__cl=(window.__cl||0)+1}const r=cb.getBoundingClientRect(),v=sc.getBoundingClientRect();const g=Math.max(0,r.top-v.top,v.bottom-r.bottom);if(g>0&&f.length>3)gaps++;maxGap=Math.max(maxGap,g)}
   if(on)requestAnimationFrame(fr)})(last);
 const max=sc.scrollHeight-sc.clientHeight;const t0=performance.now();
 await new Promise(res=>{(function step(){const t=(performance.now()-t0)/3000;if(t>=1){res();return}sc.scrollTop=max*(.5-.5*Math.cos(t*Math.PI*2));requestAnimationFrame(step)})()});
 on=false;const s=f.slice(2).sort((a,b)=>a-b);return {frames:f.length,avg:(f.reduce((a,b)=>a+b,0)/f.length).toFixed(1),p95:s[Math.floor(s.length*.95)].toFixed(1),worst:s[s.length-1].toFixed(1),long:s.filter(x=>x>34).length,gaps,maxGap:Math.round(maxGap),cloudPaints:window.__cl,coarse:matchMedia('(pointer:coarse)').matches}},process.argv[4]==null?null:+process.argv[4]);
console.log(ENG,JSON.stringify(res),'errores',err.length);await b.close();
