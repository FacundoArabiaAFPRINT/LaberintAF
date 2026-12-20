// Las versiones de prueba que arrancan en cada misión (tools/misiones.py + mision() en tools/prueba.js; Facu, diciembre 2026:
// «mandame una versión de la misión 1, una de la 2 y hasta la última, así las pruebo a todas»). Abre cada una, empieza a jugar y mira
// que la trama quede en esa misión, con las anteriores hechas y lo que dejaron, el día del acto, que la misión aparezca sola y que no
// haya errores. uso: node tests/t-misiones.mjs [carpeta] [desde] [hasta]   (por defecto .salidas/misiones, 1 a 24; 24 es la secreta).
// Capturas en .salidas/misiones-capturas/
import fs from 'node:fs';
import { need, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const dir = process.argv[2] || OUT + '/misiones', n0 = +(process.argv[3] || 1), n1 = +(process.argv[4] || 24);
const DIR = OUT + '/misiones-capturas'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 500) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let N = n0; N <= n1; N++) {
  const nm = N === 24 ? 'secreta' : String(N).padStart(2, '0'), file = dir + '/capa-mision-' + nm + '.html';
  const p = await b.newPage({ viewport: { width: 1100, height: 640 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + file); await p.waitForTimeout(2500);
  for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
  await p.waitForFunction(N => { const Ty = window.__ty; return Ty && Ty.ST && Ty.ST().f && Ty.ST().f.msnP === N; }, N, { timeout: 90000 }).catch(() => {});
  await p.evaluate(() => { window.__calle && (window.__calle.quieto = 1); for (let i = 0; i < 40; i++) window.__ty.step(.1, .1); });
  const r = await p.evaluate(N => { const Ty = window.__ty, C = window.__capa, s = Ty.ST(), M = Ty.STM[s.i], i = Math.min(23, N - 1);
    const prev = []; for (let k = 0; k < i; k++) if (!s.dn[k]) prev.push(k + 1);
    return { msn: s.f.msnP, i: s.i, id: M && M.id, t: M && M.t, sec: !!(M && M.sec), on: s.on, s: s.s, prev, dnHere: !!s.dn[i], day: Ty.CLK.day, mday: M && M.day, min: Ty.CLK.min,
      ampl: !!window.__AMPL, wd: Ty.TY.wd, veh: Ty.TY.veh, collar: !!s.pk.collar, dead: Object.keys(s.dead || {}), zone: C.ZONE,
      tag: [...document.querySelectorAll('div')].map(d => d.textContent).find(t => /^VERSIÓN DE PRUEBA · MISI/.test(t)) || '' }; }, N);
  const want = N === 24 ? 23 : N - 1;
  T(N + '.1 arranca en su misión (' + (r.t || '?') + '), con las anteriores hechas y el cartel arriba',
    r.msn === N && r.i === want && !r.prev.length && !r.dnHere && (N === 24 ? r.sec : !r.sec) && /MISI/.test(r.tag), r);
  const night = r.id === 'final';
  T(N + '.2 ' + (night ? 'la última: de noche en tu casa, a punto de que lleguen' : 'la misión aparece sola (día ' + r.mday + ')'),
    night ? r.min >= 23 * 60 && r.zone === 0 : r.on === 1 && r.day >= r.mday, { on: r.on, day: r.day, mday: r.mday, min: r.min });
  const mundo = (N <= 3 || (r.ampl && r.wd === 2)) && (N <= 21 || r.veh === 3) && !r.collar &&
    (N <= 20 || (r.dead.includes('chueca') && r.dead.includes('barreta'))) && (N <= 22 || r.dead.includes('capo'));
  T(N + '.3 lo que dejaron las anteriores (taller de Marta, vehículo, los que cayeron) y sin errores', mundo && !errs.length,
    { ampl: r.ampl, wd: r.wd, veh: r.veh, collar: r.collar, dead: r.dead, errs: errs.slice(0, 3) });
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__ty.step(.1, .1); }); await p.waitForTimeout(800);
  await p.screenshot({ path: DIR + '/mision-' + nm + '.png' });
  await p.close();
}
await b.close();
console.log('\n' + ok + ' bien, ' + bad + ' mal'); process.exit(bad ? 1 : 0);
