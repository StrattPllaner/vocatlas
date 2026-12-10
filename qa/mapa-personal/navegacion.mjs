// Navegación (docs/PLAN-NAVEGACION.md, trabajos 3, 4 y 7): recorre toda la app solo con la barra de secciones, el botón de
// regresar de la app y el atrás del navegador, en los cuatro tamaños. Revisa que nunca quede atrapada, que cada sección
// conserve su estado (isla abierta, desplazamiento) y que no haya errores.
// Uso (servidor en 127.0.0.1:8765):  node navegacion.mjs [carpeta-capturas]  ·  DARK=1 tema oscuro  ·  ONLY=m390,desk
import { launch, page, state, SIZES } from './lib.mjs';
const OUT = process.argv[2] || '/tmp'; const DARK = !!process.env.DARK;
const st = state(['medicina', 'computacion', 'derecho', 'arquitectura', 'veterinaria', 'psicologia'], { medicina: 4, computacion: 2 }, { edad: 16 });
const b = await launch(); let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('  FALLA', m) } else console.log('  ok', m) };
for (const size of (process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(SIZES))) {
  console.log('==', size, DARK ? 'oscuro' : 'claro');
  const p = await page(b, size, DARK, st); p.setDefaultTimeout(5000); await p.waitForTimeout(8000);
  const vt = c => p.evaluate(c => __vt(c), c);
  const tab = async v => { await p.click('#nav button[data-v=' + v + ']'); await p.waitForTimeout(700) };
  const back = async () => { await p.goBack({ timeout: 3000 }).catch(() => { }); await p.waitForTimeout(1300) };
  // 1. todas las secciones desde la barra
  for (const v of ['probar', 'comparar', 'atlas', 'yo', 'map']) { await tab(v); ok(await vt('curView') === v, 'barra → ' + v) }
  // 2. el desplazamiento de una pestaña se conserva
  await tab('atlas'); await p.evaluate(() => { document.getElementById('v-atlas').scrollTop = 260 });
  await tab('yo'); await tab('atlas'); ok(Math.abs(await p.evaluate(() => document.getElementById('v-atlas').scrollTop) - 260) < 4, 'Atlas conserva el desplazamiento');
  // 3. atrás del navegador desde una pestaña vuelve al mapa y no sale de la app
  await back(); ok(await vt('curView') === 'map', 'atrás desde Atlas → Mapa');
  // 4. la isla de una carrera (tocando su letrero en el mapa)
  await vt('openCareer("medicina")'); await p.waitForTimeout(4000);
  ok(await vt('plazaId') === 'medicina', 'entra a Medicina');
  ok(await p.evaluate(() => document.body.classList.contains('nv-on')), 'la barra se ve en la isla');
  await p.screenshot({ path: `${OUT}/nav-${size}${DARK ? '-d' : ''}-isla.png` });
  // 5. otra sección y de regreso: la isla sigue abierta
  await tab('atlas'); ok(await vt('curView') === 'atlas' && await p.evaluate(() => document.getElementById('plaza').classList.contains('nv-away')), 'Atlas con la isla guardada');
  await tab('map'); ok(await vt('plazaId') === 'medicina' && !(await p.evaluate(() => document.getElementById('plaza').classList.contains('nv-away'))), 'Mapa devuelve la isla de Medicina');
  // 6. una lección: la barra se esconde; la X la cierra y sigues en la isla
  const go = await p.$('#pzNext:visible') || await p.$('#lpGo:visible'); if (go) await go.click(); await p.waitForTimeout(1600);
  ok(!!(await p.$('.lc')), 'abre una lección'); ok(!(await p.evaluate(() => document.body.classList.contains('nv-on'))), 'sin barra en la lección');
  await p.click('#lcX'); await p.waitForTimeout(900);
  ok(!(await p.$('.lc')) && await vt('plazaId') === 'medicina', 'X cierra la lección y sigues en la isla');
  // 7. atrás del navegador cierra la isla
  await back(); await p.waitForTimeout(800); ok(await vt('plazaId') === null && await vt('curView') === 'map', 'atrás cierra la isla');
  // 8. subpantalla del Atlas con el botón común
  await tab('atlas'); await p.click('#atPass'); await p.waitForTimeout(700); ok(!!(await p.$('.at-sub')), 'abre el pasaporte de sellos');
  await p.click('.at-sub .at-x'); await p.waitForTimeout(600); ok(!(await p.$('.at-sub')), 'regresar lo cierra');
  // 9. el test de intereses: atrás del navegador lo cierra sin salir
  await tab('probar'); await p.getByText('Hacer el test').first().click(); await p.waitForTimeout(1200);
  const inTest = await p.evaluate(() => !!document.querySelector('.ipsf,.ip-run,.at-sub'));
  ok(inTest, 'abre el test'); await back(); ok(!(await p.evaluate(() => !!document.querySelector('.ipsf,.ip-run'))) && await vt('curView') === 'probar', 'atrás cierra el test');
  if (await p.$('.at-sub')) { await back() }
  // 10. el pasaporte (perfil) desde Yo: sin barra; regresar vuelve a Yo
  await tab('yo'); await p.getByText('Mi perfil y mi meta').first().click(); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.getElementById('flow').classList.contains('on')), 'abre el pasaporte');
  ok(!(await p.evaluate(() => document.body.classList.contains('nv-on'))), 'sin barra en el pasaporte');
  await back(); ok(!(await p.evaluate(() => document.getElementById('flow').classList.contains('on'))) && await vt('curView') === 'yo', 'atrás regresa a Yo');
  // 11. en el mapa sin nada abierto: el primer atrás avisa y no sale
  await tab('map'); const u = p.url(); await back(); ok(p.url() === u && await vt('curView') === 'map', 'el primer atrás en el mapa no sale');
  // Chrome sin pantalla no tiene WebGL: three.js lo avisa en consola y la app cae a la imagen fija (try/catch en vendor/3d)
  const errs = p.errs.filter(e => !/WebGL context/.test(e));
  ok(errs.length === 0, 'sin errores' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await p.context().close();
}
console.log(fails ? fails + ' fallas' : 'todo bien'); await b.close(); process.exit(fails ? 1 : 0);
