// cuadros exactos (uso: node intro-cuadros.mjs <carpeta>; TS=1.0,1.4,… elige los tiempos) de la apertura: pausa todas las animaciones del intro en tiempos fijos
import { launch, page, state } from './lib.mjs';import { execSync } from 'child_process';
const OUT=process.argv[2];const b=await launch();const p=await page(b,process.env.SIZE||'m390',false,state(['medicina','computacion']));
await p.waitForTimeout(9000);await p.click('#nav button[data-v=yo]');await p.waitForTimeout(1200);
await p.evaluate(()=>{const st=window.setTimeout;window.setTimeout=(f,d,...a)=>st(f,d===3000?1e7:d,...a)});
await p.click('#edPerf',{force:true});await p.waitForSelector('#pvIntro',{state:'attached'});execSync('mkdir -p '+OUT);
const TS=(process.env.TS||'0.9,1.05,1.15,1.25,1.35,1.42,1.5,1.58,1.66,1.75,1.85,1.95').split(',').map(Number);
for(let i=0;i<TS.length;i++){await p.evaluate(t=>{document.querySelector('#pvIntro').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t*1000})},TS[i]);await p.waitForTimeout(80);
 await p.screenshot({path:`${OUT}/f${String(i).padStart(2,'0')}.png`,clip:process.env.CLIP?JSON.parse(process.env.CLIP):undefined})}
console.log('errores',p.errs.length);await b.close();
