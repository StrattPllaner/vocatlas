import { launch, page, state } from './lib.mjs';
const b=await launch();const st=state(['medicina','arquitectura','derecho'],{medicina:3});st.eggs={clasico:1};
for(const [sz,dk] of [['m390',false],['desk',true]]){const p=await page(b,sz,dk,st);const err=[];
 p.on('pageerror',e=>err.push('JS '+e.message));p.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url())});p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))err.push('console '+m.text().slice(0,140))});
 await p.waitForTimeout(4000);
 const step=async(n,code,w=900)=>{try{await p.evaluate(c=>__vt(c),code)}catch(e){err.push(n+': '+e.message.slice(0,140))}await p.waitForTimeout(w)};
 for(const v of ['probar','atlas','mapa','rumbo','yo'])await step('view '+v,'showView("'+v+'")',1200);
 await step('skins','openSkins()');await step('cerrar','NAV&&NAV.back&&NAV.back()',500);
 await step('medallas','openMedals()');await step('cerrar','NAV&&NAV.back&&NAV.back()',500);
 await step('rangos','openRanks()');await step('cerrar','NAV&&NAV.back&&NAV.back()',500);
 await step('ajustes','openAjustes()');await step('cerrar','NAV&&NAV.back&&NAV.back()',500);
 await step('skin clasico','setSkin("clasico")',500);await step('view rumbo','showView("rumbo")',900);await step('skin normal','setSkin(null)',500);
 await step('carrera','openCareer("medicina")',2500);await step('cerrar','NAV&&NAV.back&&NAV.back()',800);
 await step('carrera2','openCareer("derecho")',2500);await step('cerrar','NAV&&NAV.back&&NAV.back()',800);
 await step('test','openTest&&openTest("arquitectura")',1500);await step('cerrar','NAV&&NAV.back&&NAV.back()',800);
 console.log(sz,dk?'oscuro':'claro','errores:',err.length?err:'ninguno');await p.close()}
await b.close();
