// captura la entrada al pasaporte cuadro por cuadro (animaciones a 1/4 de velocidad)
import { launch, page, state } from './lib.mjs';
import { execSync } from 'child_process';
const OUT = process.argv[2], size = process.env.SIZE || 'm390', RATE = +(process.env.RATE || .25);
const b = await launch(); const p = await page(b, size, false, state(['medicina', 'computacion']));
await p.waitForTimeout(9000);
await p.click('#nav button[data-v=yo]'); await p.waitForTimeout(1200);
const cdp = await p.context().newCDPSession(p); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: RATE });
await p.evaluate(r => { const st = window.setTimeout; window.setTimeout = (f, d, ...a) => st(f, (d || 0) / r, ...a) }, RATE);
await p.click('#edPerf', { force: true });
execSync('mkdir -p ' + OUT);
const N = +(process.env.N || 16), STEP = +(process.env.STEP || 180) / RATE;
for (let i = 0; i < N; i++) { await p.waitForTimeout(STEP); await p.screenshot({ path: `${OUT}/f${String(i).padStart(2, '0')}.png`, clip: process.env.CLIP ? JSON.parse(process.env.CLIP) : undefined }) }
console.log('errores', p.errs.length); await b.close();
