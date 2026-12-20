import { launch, page, state } from './lib.mjs';
const b=await launch();const p=await page(b,'m390',false,state(['medicina','psicologia','datos']));await p.waitForTimeout(7000);
await p.evaluate(()=>__vt('SFX.on=true;sfxCtx();1'));await p.waitForTimeout(2500);
console.log('cargados:',await p.evaluate(()=>__vt('Object.keys(SFX.buf||{}).sort().join(" ")')));
for(const v of ['map','comparar','atlas','yo']){await p.evaluate(v=>__vt('showView("'+v+'");1'),v);await p.waitForTimeout(1500);
 const r=await p.evaluate(v=>{const o={};document.querySelectorAll('#v-'+v+' button, #v-'+v+' .ui-chip').forEach(b=>{if(!b.offsetParent)return;window.__b=b;const k=__vt('sfxKind(window.__b)');(o[k]=o[k]||[]).push((b.getAttribute('aria-label')||b.textContent).trim().slice(0,18))});return o},v);
 console.log('==',v);for(const k in r)console.log(' ',k.padEnd(6),r[k].length,'·',[...new Set(r[k])].slice(0,6).join(' | '))}
console.log('errores',p.errs);await b.close();
