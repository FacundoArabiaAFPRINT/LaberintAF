// El revisor del barrio: encuentra y corrige los defectos lógicos del armado (carteles tapados, cosas encimadas).
// uso: node tests/t-revisor.mjs [archivo]   (por defecto index.html). Capturas de antes y después en .salidas/revisor/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/index.html';
const DIR = OUT + '/revisor'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const R = {}; let spot = null;
for (const off of ['0', '1']) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 620 } }); await ctx.addInitScript(o => localStorage.setItem('capa_rev_off', o), off);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + file); await p.waitForTimeout(3000);
  R[off] = await p.evaluate(() => { const V = window.__revisor; return { on: V.on, n: V.n, log: V.log.map(l => l.slice(0, 3)), spot: V.log.find(l => l[0] === 'balcon' && l[3] != null) }; });
  R[off].errs = errs; if (!spot) spot = R[off].spot;
  if (spot) { for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu.act(a), a); await p.waitForTimeout(300); }
    await p.evaluate(() => window.__capa.goZone(1)); await p.waitForTimeout(2500);
    await p.evaluate(l => { const C = window.__capa, cam = C.cam; C.free = true; const [X, Z, c, s, x0, x1] = l.slice(3), xc = (x0 + x1) / 2, lz = 7.5; cam.p[0] = X + xc * c + lz * s + C.CX; cam.p[1] = 1.6; cam.p[2] = Z - xc * s + lz * c; cam.yaw = Math.atan2(s, c); cam.pitch = .18; }, spot);
    await p.waitForTimeout(1500); await p.screenshot({ path: DIR + '/' + (off === '0' ? 'despues' : 'antes') + '.png' }); }
  await ctx.close(); }
const n = R['0'].n, c = {}; for (const l of R['0'].log) c[l[0] + '·' + l[2]] = (c[l[0] + '·' + l[2]] || 0) + 1;
T('1 el revisor revisa todas las piezas de fachada del barrio', R['0'].on && n.revisados > 300, n.revisados);
T('2 encuentra defectos y los corrige todos', n.conflictos > 20 && n.sinArreglo === 0, n);
T('3 al terminar no queda ninguno', n.quedan === 0, n.quedan);
T('4 los balcones y los toldos que tapaban carteles se corrigen', (c['balcon·cartel'] || 0) > 0 && (c['toldo·cartel'] || 0) > 0, c);
T('5 prefiere correr, subir o bajar antes que sacar', n.corridos + n.subidos + n.bajados > n.quitados, n);
T('6 apagado (capa_rev_off) el barrio queda como antes, sin tocar nada', !R['1'].on && R['1'].n.revisados === 0);
T('sin errores', !R['0'].errs.length && !R['1'].errs.length, R['0'].errs.concat(R['1'].errs).slice(0, 3));
await b.close(); console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`); process.exit(bad ? 1 : 0);
