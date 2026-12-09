// Rendimiento del mapa de islas al arrastrar y pellizcar, como un Android de gama media.
// Uso (servidor en 127.0.0.1:8765):  node qa/perf-mapa.mjs [etiqueta] [segundos]
// Chrome real, 360×740, toque, procesador 4× más lento. Hace el mismo gesto siempre:
// arrastre en curva, pellizco hacia adentro y hacia afuera, y otra vez arrastre, durante N segundos.
// Mide cada cuadro con requestAnimationFrame y, con el perfilador de Chrome, qué funciones se llevan el tiempo.
import { chromium } from 'playwright';
import { state, ALL } from './mapa-personal/lib.mjs';
const tag = process.argv[2] || 'medicion', SECS = +(process.argv[3] || 10);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const c = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await c.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
const st = state(ALL, { medicina: 4, computacion: 2 });
await p.addInitScript(s => { localStorage.setItem('vocatlas_v1', JSON.stringify(s)); localStorage.setItem('vocatlas_sfx', '0'); localStorage.setItem('vocatlas_qa', '1'); localStorage.setItem('vocatlas_intro', String(Date.now())) }, st);
const cdp = await c.newCDPSession(p);
await p.goto('http://127.0.0.1:8765/index.html');
await p.waitForTimeout(9000);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.waitForTimeout(1500);
const W = 360, H = 740, cx = W / 2, cy = H / 2;
// cuadros: intervalo entre requestAnimationFrame
await p.evaluate(() => { window.__fq = []; let l = performance.now(); window.__f0 = l; window.__fon = true; (function f(n) { if (!window.__fon) return; if (n - window.__f0 > 400) __fq.push(n - l); /* los primeros 400 ms son del arranque del trazado y el perfilador, no del mapa */ if (n - l > 33.4) (window.__fl = window.__fl || []).push([n, n - l, window.__ph]); l = n; requestAnimationFrame(f) })(l) });
// cada redibujado del mapa a escala nueva (commit) se cronometra; y se cuentan los cuadros que el compositor tiró
await p.evaluate(() => { window.__cm = []; __vt('(function(){var o=commit;commit=function(){var t=performance.now();o.apply(this,arguments);window.__cm.push(performance.now()-t);(window.__ct=window.__ct||[]).push(t)}})()'); window.__v0 = (document.querySelector('#map')||{style:{}}).style.transform });
const ev = [], RS = {}, MK = [], RT = [], PN = {}; cdp.on('Tracing.dataCollected', d => { for (const e of d.value) { if (e.name === 'TimeStamp' && e.args && e.args.data) MK.push([e.ts, e.args.data.message]); if (/RasterTask$/.test(e.name) && e.dur) RT.push([e.ts, e.dur / 1000]); if (e.name === 'Paint' && e.args && e.args.data && e.args.data.nodeId) { PN[e.args.data.nodeId] = (PN[e.args.data.nodeId] || 0) + 1 } if (e.name === 'PipelineReporter' && e.ph === 'b') ev.push(e); if (/Raster|Paint|DrawFrame|GpuTask|UpdateLayer/.test(e.name) && e.dur) { RS[e.name] = RS[e.name] || [0, 0, 0]; RS[e.name][0]++; RS[e.name][1] += e.dur / 1000; RS[e.name][2] = Math.max(RS[e.name][2], e.dur / 1000) } } });
await cdp.send('Tracing.start', { categories: 'devtools.timeline,cc,benchmark,viz,gpu,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame', transferMode: 'ReportEvents' });
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start');
const t0 = Date.now(); let i = 0;
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, k) => ({ x: q[0], y: q[1], id: k })) });
while (Date.now() - t0 < SECS * 1000) {
  if (process.env.IDLE) { await p.waitForTimeout(100); continue }
  const ph = Math.floor(i / 60) % 3; if (i % 60 === 0) await p.evaluate(ph => { console.timeStamp('fase' + ph); window.__ph = ph }, ph); // 0 arrastre, 1 pellizco, 2 arrastre
  if (i % 60 === 0) { if (i) { await touch('touchEnd', []); await p.waitForTimeout(450); if (process.env.DBG) console.log('fase', Math.floor(i / 60) % 3, 'escala', await p.evaluate(() => __vt('view.s.toFixed(3)+" cm="+cm.s.toFixed(3)'))) } }
  const k = i % 60;
  if (ph === 1) { const d = k < 30 ? 150 - k * 3.3 : 51 + (k - 30) * 4.5; const pts = [[cx - d, cy - d * .6], [cx + d, cy + d * .6]]; await touch(k ? 'touchMove' : 'touchStart', pts) }
  else { const pts = [[cx + Math.sin(k / 9) * 110, cy + Math.cos(k / 9) * 150]]; await touch(k ? 'touchMove' : 'touchStart', pts) }
  i++; await p.waitForTimeout(16);
}
if (!process.env.IDLE) await touch('touchEnd', []);
await p.waitForTimeout(600);
await p.screenshot({ path: process.env.SHOT || '/tmp/perf-mapa.png' });
const prof = (await cdp.send('Profiler.stop')).profile;
const fr = await p.evaluate(() => { window.__fon = false; return __fq.slice(1) });
const done = new Promise(r => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done;
const st2 = {}; ev.forEach(e => { const s = e.args && e.args.chrome_frame_reporter && e.args.chrome_frame_reporter.state; if (s) st2[s] = (st2[s] || 0) + 1 });
const LF = await p.evaluate(() => (window.__fl || []).map(([n, d, ph]) => { const c = (window.__ct || []).filter(t => t <= n).pop(); return Math.round(d) + ' ms (a los ' + Math.round(n - window.__f0) + ' ms, fase ' + ph + (c != null ? ', ' + Math.round(n - c) + ' ms tras un commit' : '') + ')' }));
const cm = await p.evaluate(() => ({ n: __cm.length, ms: __cm.map(x => Math.round(x)), v0: __v0, v1: (document.querySelector('#map')||{style:{}}).style.transform+' s='+__vt('view.s.toFixed(3)') }));
// resumen de cuadros
const tot = fr.reduce((a, b) => a + b, 0), fps = fr.length / (tot / 1000);
const srt = fr.slice().sort((a, b) => a - b), pc = q => srt[Math.min(srt.length - 1, Math.floor(q * srt.length))];
const long50 = fr.filter(x => x > 50).length, long33 = fr.filter(x => x > 33.4).length;
// funciones con más tiempo propio (muestras)
const self = {}, byId = {}; prof.nodes.forEach(n => byId[n.id] = n);
const cnt = {}; prof.samples.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
const dt = (prof.endTime - prof.startTime) / prof.samples.length / 1000;
for (const id in cnt) { const n = byId[id], f = n.callFrame, k = (f.functionName || '(anónima)') + (f.url ? ' ' + f.url.split('/').pop().split('?')[0] + ':' + (f.lineNumber + 1) : ''); self[k] = (self[k] || 0) + cnt[id] * dt }
const top = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${v.toFixed(0).padStart(6)} ms  ${k}`);
console.log(`== ${tag}: ${fr.length} cuadros en ${(tot / 1000).toFixed(1)} s · ${fps.toFixed(1)} fps · mediana ${pc(.5).toFixed(1)} ms · p95 ${pc(.95).toFixed(1)} ms · peor ${srt[srt.length - 1].toFixed(0)} ms · >33 ms: ${long33} · >50 ms: ${long50}`);
// raster por fase: lo que cae entre una marca y la siguiente (arrastre, pellizco y la pausa al soltar)
const ph = {}; MK.sort((a, b) => a[0] - b[0]); RT.forEach(([ts, ms]) => { let m = 'antes'; for (const k of MK) if (k[0] <= ts) m = k[1]; ph[m] = ph[m] || [0, 0]; ph[m][0]++; ph[m][1] += ms });
console.log('raster por fase (tareas, ms):', Object.entries(ph).map(([k, v]) => k + ' ' + v[0] + '/' + v[1].toFixed(0)).join(' · '));
try { await cdp.send('DOM.getDocument', { depth: -1 }); const ids = Object.entries(PN).sort((a, b) => b[1] - a[1]).slice(0, 8);
 const r = await cdp.send('DOM.pushNodesByBackendIdsToFrontend', { backendNodeIds: ids.map(x => +x[0]) });
 const nm = []; for (let j = 0; j < ids.length; j++) { const d = await cdp.send('DOM.describeNode', { nodeId: r.nodeIds[j] }).catch(() => null); const n = d && d.node; let a = {}; if (n && n.attributes) for (let q = 0; q < n.attributes.length; q += 2) a[n.attributes[q]] = n.attributes[q + 1]; nm.push((n ? n.localName + (a.id ? '#' + a.id : '') + (a.class ? '.' + a.class.split(' ').slice(0, 2).join('.') : '') : '?') + ' ' + ids[j][1] + '×') }
 console.log('pintado por elemento:', nm.join(' · ')) } catch (e) { console.log('pintado por elemento: no se pudo', e.message) }
console.log('pintado y raster (veces, ms total, peor):', Object.entries(RS).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8).map(([k, v]) => k + ' ' + v[0] + '× ' + v[1].toFixed(0) + ' ms (peor ' + v[2].toFixed(0) + ')').join(' · '));
console.log('cuadros lentos:', LF.join(' · ') || 'ninguno');
console.log('commits:', cm.n, 'ms:', cm.ms.join(','), '| vista antes', cm.v0, 'después', cm.v1);
console.log(top.join('\n'));
if (errs.length) console.log('ERRORES', errs.join(' | '));
await b.close();
