// Cada Rumbo (base y los 20 trajes, en todos los gestos) debe ser XML válido: el armario y la colección lo cargan como imagen
// y un atributo repetido (v117: fill dos veces en el vapor) deja la imagen rota en Safari. Usa WebKit.
import {webkit} from 'playwright';
const b=await webkit.launch(),p=await (await b.newContext()).newPage();
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
const r=await p.evaluate(()=>{const R=window.__RUMBO,bad=[];let n=0;
 for(const k of [null,...Object.keys(R.SKINS)]){const s=R.svg("U",null,null,k).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ');n++;
  const e=new DOMParser().parseFromString(s,"image/svg+xml").querySelector("parsererror");if(e)bad.push((k||"base")+": "+e.textContent.slice(0,140))}
 return bad.length?"FALLA "+bad.join(" | "):"todo bien ("+n+" Rumbos)"});
console.log(r);await b.close();
