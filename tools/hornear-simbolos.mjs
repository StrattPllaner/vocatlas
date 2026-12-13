// Hornea las fotos fijas de los símbolos 3D (media/sym/<clave>.webp, 192 px) con el mismo dibujo que la app.
// Uso: servidor local en la raíz (python3 -m http.server 8765); desde la raíz, `node <copia de este archivo junto a node_modules con playwright> [clave,clave]`.
// Solo reescribe las claves que ya tienen foto en media/sym (o las que se pidan).
import { chromium } from 'playwright';
import fs from 'fs';
const only = process.argv[2] ? process.argv[2].split(',') : null;
const have = fs.readdirSync('media/sym').filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5));
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 400, height: 400 } });
await p.goto('http://127.0.0.1:8765/tools/hornear-simbolos.html?k=__none__');
await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
const keys = only || have; let n = 0;
for (const k of keys) {
  const url = await p.evaluate(k => window.webp(k, 192), k);
  if (!url) { console.log('sin modelo', k); continue }
  fs.writeFileSync('media/sym/' + k + '.webp', Buffer.from(url.split(',')[1], 'base64')); n++;
}
console.log('horneados', n); await b.close();
