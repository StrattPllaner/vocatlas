import {chromium} from 'playwright';import fs from 'node:fs';
const F='/private/tmp/claude-501/s/715991289968/scratchpad/pw/LENTO';try{fs.unlinkSync(F)}catch(e){}
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8790/index.html');await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:30000}).catch(()=>console.log('sin sw'));await p.waitForTimeout(3000);
fs.writeFileSync(F,'1');const t0=Date.now();
await p.goto('http://localhost:8790/index.html',{waitUntil:'commit',timeout:40000});
await p.waitForFunction(()=>document.readyState!=='loading'&&document.body&&document.body.children.length>1,null,{timeout:40000,polling:100}).then(()=>console.log('con red lenta abrió en',((Date.now()-t0)/1000).toFixed(1),'s')).catch(()=>console.log('NO abrió'));
const fam=await p.evaluate(()=>document.fonts.check('700 16px Nunito')&&document.fonts.check('700 16px Outfit'));console.log('letras propias',fam);
fs.unlinkSync(F);console.log('errores',errs.length);await b.close();
