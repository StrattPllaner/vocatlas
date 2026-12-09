// Cuadros por segundo de las transiciones, como un Android de gama media (Chrome real, 360×740, procesador 4× más lento).
// Uso (servidor en 127.0.0.1:8765):  node qa/perf-transiciones.mjs [pagina.html]
// Mide con requestAnimationFrame el intervalo entre cuadros durante:
//   entrada  · la entrada al mapa (camIntro: antes nubes planas, ahora la compuerta de nubes)
//   carrera  · del mapa a la isla de una carrera (enterPlaza)
//   regreso  · de la isla al mapa (exitPlaza)
//   pestañas · cinco cambios de pestaña seguidos
// Reporta mediana, p95, máximo, cuadros de más de 20 ms (tirados a 60 fps) y fps efectivos.
// «visibles_*» deja fuera los cuadros en que las nubes tapan toda la pantalla (ahí se arma la isla; no se ve nada moverse).
import { chromium } from 'playwright';
import { state, ALL } from './mapa-personal/lib.mjs';
const page = process.argv[2] || 'index.html';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const c = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await c.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
const st = state(ALL, { medicina: 4, computacion: 2 });
await p.addInitScript(s => { localStorage.setItem('vocatlas_v1', JSON.stringify(s)); localStorage.setItem('vocatlas_sfx', '0'); localStorage.setItem('vocatlas_qa', '1') }, st);
const cdp = await c.newCDPSession(p);
await p.goto('http://127.0.0.1:8765/' + page);
await p.waitForTimeout(9000);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.waitForTimeout(1200);
async function measure(name, code, ms) {
  await p.evaluate(() => { window.__fq = []; window.__fv = []; let l = performance.now(); window.__fon = true; (function f(n) { if (!window.__fon) return; window.__fq.push(n - l); if (!window.__cgTapa) window.__fv.push(n - l); l = n; requestAnimationFrame(f) })(l) });
  await p.evaluate(code);
  await p.waitForTimeout(ms);
  const [q, v] = await p.evaluate(() => { window.__fon = false; return [window.__fq.slice(2), window.__fv.slice(2)] });
  const vis = v.slice().sort((a, b) => a - b);
  const s = q.slice().sort((a, b) => a - b), pc = k => s[Math.min(s.length - 1, Math.floor(s.length * k))] || 0;
  const tot = q.reduce((a, b) => a + b, 0);
  const r = { name, cuadros: q.length, mediana: +pc(.5).toFixed(1), p95: +pc(.95).toFixed(1), max: +(s[s.length - 1] || 0).toFixed(1), tirados: q.filter(x => x > 20).length, fps: +(q.length / (tot / 1000)).toFixed(1), visibles_max: +(vis[vis.length - 1] || 0).toFixed(1), visibles_tirados: v.filter(x => x > 20).length };
  console.log(JSON.stringify(r)); return r;
}
await measure('entrada', `__vt('camIntro()')`, 2600);
await p.waitForTimeout(800);
await measure('carrera', `__vt('enterPlaza("medicina")')`, 2400);
await p.waitForTimeout(1500);
await measure('regreso', `__vt('(function(){var b=document.getElementById("pzx");if(b)b.click();else exitPlaza()})()')`, 2400);
await p.waitForTimeout(1000);
await measure('pestañas', `(async()=>{for(const v of ['probar','comparar','atlas','yo','map']){__vt('showView("'+v+'")');await new Promise(r=>setTimeout(r,420))}})()`, 2400);
console.log('errores:', errs.length ? errs.slice(0, 3).join(' | ') : 'ninguno');
await b.close();
