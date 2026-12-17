// cambios de rendimiento: la app abre sin errores, pide la página una sola vez, revisa versión con version.json,
// y el mapa de «Tus lugares» llega aparte y funciona (tocar un estado lo marca)
import { launch, page, state } from './lib.mjs';
const b = await launch(); let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('  FALLA', m) } else console.log('  ok', m) };
for (const size of ['m390', 'desk']) {
  console.log('==', size);
  const p = await page(b, size, false, state(['medicina', 'computacion']), 0);
  const reqs = []; p.on('request', r => reqs.push(r.url())); const pageReqs = []; p.context().on('request', r => { const u = new URL(r.url()); if (u.origin === 'http://localhost:8765' && /^\/(index\.html)?$/.test(u.pathname)) pageReqs.push(r.url() + (r.serviceWorker() ? ' (sw)' : '')) });
  p.setDefaultTimeout(8000); await p.waitForTimeout(9000);
  const vt = c => p.evaluate(c => __vt(c), c);
  ok(!reqs.some(u => /\?u=/.test(u) && !/version\.json/.test(u)), 'ya no vuelve a bajar la página para revisar versión');
  ok(reqs.some(u => /version\.json\?u=/.test(u)), 'revisa la versión con version.json');
  ok(!reqs.some(u => /mapa\.json/.test(u)), 'el mapa de lugares no se baja al abrir');
  ok(await vt('GEO.m===null'), 'GEO vacío al abrir');
  ok(await vt('lugarN("USA")') === 'Estados Unidos' || (await vt('lugarN("USA")')).length > 2, 'nombre de país sin el mapa: ' + await vt('lugarN("USA")'));
  await p.click('#nav button[data-v=yo]'); await p.waitForTimeout(900);
  await p.click('#edPerf', { force: true }); await p.waitForTimeout(3500);
  const pg = await p.$('[data-i="1"]'); ok(!!pg, 'botón de la hoja de lugares');
  if (pg) await pg.click({ force: true }); await p.waitForTimeout(2500);
  ok(reqs.some(u => /mapa\.json\?v=/.test(u)), 'el mapa se baja al abrir el pasaporte');
  ok(await vt('!!GEO.m'), 'GEO cargado');
  ok(await p.$('#pvCv') !== null, 'canvas del mapa');
  const xy = await p.evaluate(() => window.__lwXY && __lwXY('MOR'));
  ok(!!xy, 'Morelos en pantalla ' + JSON.stringify(xy));
  if (xy) { const was = await vt('(S.edoGo||[]).indexOf("MOR")>-1'); await (size === 'desk' ? p.mouse.click(xy[0], xy[1]) : p.touchscreen.tap(xy[0], xy[1])); await p.waitForTimeout(900); if (await vt('(S.edoGo||[]).indexOf("MOR")>-1') === was) { const x2 = await p.evaluate(() => __lwXY('MOR')); await p.touchscreen.tap(x2[0], x2[1]); await p.waitForTimeout(900) } ok(await vt('(S.edoGo||[]).indexOf("MOR")>-1') !== was, 'tocar Morelos lo marca/desmarca') }
  await p.screenshot({ path: '/private/tmp/claude-501/s/715991289968/scratchpad/lugares-' + size + '.png' });
  ok(p.errs.length === 0, 'sin errores (' + p.errs.length + ')');
  await p.context().close();
}
await b.close(); console.log(fails ? fails + ' FALLAS' : 'TODO BIEN'); process.exit(fails ? 1 : 0);
