// El fin del día: estés donde estés, amanecés en tu casa al lado de la cama (antes quedabas parado donde te agarraba la noche).
// uso: node tests/t-findia.mjs [archivo]   (por defecto prueba.html: npm run build:prueba). Capturas en .salidas/findia/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/prueba.html';
const DIR = OUT + '/findia'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await p.goto('file://' + file); await p.waitForTimeout(2500);
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(2500);
const st = () => p.evaluate(() => { const C = window.__capa, T = window.__ty, F = T.FURN || C.FURN || [], bed = F.find(f => f.def.bed), r = bed && bed.rect, x = C.cam.p[0], z = C.cam.p[2];
  const dBed = r ? Math.hypot(Math.max(r[0] - x, 0, x - r[1]), Math.max(r[2] - z, 0, z - r[3])) : -1;
  const libre = T.AREAS.some(a => x >= a[0] + .28 && x <= a[1] - .28 && z >= a[2] + .28 && z <= a[3] - .28) && !F.some(f => !f.def.flat && x > f.rect[0] - .27 && x < f.rect[1] + .27 && z > f.rect[2] - .27 && z < f.rect[3] + .27);
  return { zone: C.ZONE, x: +x.toFixed(2), z: +z.toFixed(2), dBed: +dBed.toFixed(2), libre, day: T.CLK.day, min: Math.round(T.CLK.min), cartel: !document.getElementById('dayp').hidden, ride: T.TY.ride || 0, vp: T.TY.vp || null, gun: !!C.GUN.on }; });
const finDia = async () => { await p.evaluate(() => { window.__ty.CLK.min = 26 * 60; window.__ty.step(3, .05); }); await p.waitForFunction(() => !document.getElementById('dayp').hidden, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(300); };
const seguir = async () => { await p.evaluate(() => document.getElementById('dayx').click()); await p.waitForTimeout(500); await p.evaluate(() => window.__ty.step(3, .05)); };
T('FURN y AREAS a la vista para la prueba', await p.evaluate(() => Array.isArray(window.__ty.FURN || window.__capa.FURN) && Array.isArray(window.__ty.AREAS)));

/* 1. la noche te agarra en la calle, lejos de casa */
await p.evaluate(() => window.__capa.goZone(1)); await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 30000 }); await p.waitForTimeout(400);
await p.evaluate(() => { const C = window.__capa, q = C.PLACES.find(q => q.k === 'armas'); C.cam.p[0] = C.CX + q.x + q.nx * 3; C.cam.p[2] = q.z + q.nz * 3; C.cam.p[1] = 1.72; if (!C.GUN.on) C.toggleGun(); });
const a0 = await st(); await finDia(); const a1 = await st();
T('1.1 a las 2 se cierra el día', a1.cartel && a1.day === a0.day + 1 && a1.min === 600, [a0.day, a1.day, a1.min]);
T('1.2 y ya estás en tu casa, no en la calle', a0.zone === 1 && a1.zone === 0, [a0.zone, a1.zone]);
T('1.3 al lado de la cama, en un lugar libre', a1.dBed >= 0 && a1.dBed < 1.2 && a1.libre, a1);
T('1.4 con el arma guardada', !a1.gun, a1.gun);
const txt = await p.evaluate(() => document.getElementById('dayl').innerText);
T('1.5 el cartel lo cuenta', /llegaste a tu casa/.test(txt), txt.slice(-160));
await p.screenshot({ path: DIR + '/1-fin-del-dia.png' });
await seguir(); const a2 = await st();
T('1.6 al arrancar el día seguís ahí', !a2.cartel && a2.zone === 0 && Math.hypot(a2.x - a1.x, a2.z - a1.z) < .3, a2);
await p.waitForTimeout(900); await p.screenshot({ path: DIR + '/2-amanecer.png' });

/* 2. arriba de la bici, con la bici lejos */
await p.evaluate(() => { const T = window.__ty; T.CLK.min = 600; if (!T.TY.veh) T.TY.veh = 1; window.__capa.goZone(1); }); await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 30000 }); await p.waitForTimeout(400);
const b0 = await p.evaluate(() => { const C = window.__capa, T = window.__ty, q = C.PLACES.find(q => q.k === 'banco'); C.cam.p[0] = C.CX + q.x + q.nx * 5; C.cam.p[2] = q.z + q.nz * 5; T.TY.ride = 1; T.step(2, .05); return { ride: T.TY.ride, zone: C.ZONE }; }); await finDia(); const b1 = await st(); await seguir();
T('2.1 venías andando y amanecés a pie en tu casa', b0.ride === 1 && b1.ride === 0 && b1.zone === 0 && b1.dBed < 1.2, [b0.ride, b1]);
T('2.2 el vehículo vuelve a su lugar', b1.vp === null, b1.vp);

/* 3. dormir en la cama, como siempre: no te mueve */
await p.evaluate(() => { window.__ty.CLK.min = 21 * 60; window.__wakeHome(); });
const c0 = await st(); await p.evaluate(() => { window.__ph.phAct('sleep'); }); await p.waitForFunction(() => !document.getElementById('dayp').hidden, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(300); const c1 = await st(); await seguir();
T('3.1 dormir en la cama cierra el día y te deja donde estabas', c1.cartel && c1.day === c0.day + 1 && Math.hypot(c1.x - c0.x, c1.z - c0.z) < .05, [c0, c1]);

/* 4. en tu cuarto pero lejos de la cama (te dormiste parado frente a la impresora) */
await p.evaluate(() => { const C = window.__capa; window.__ty.CLK.min = 600; C.cam.p[0] = 2.0; C.cam.p[2] = 1.5; });
const d0 = await st(); await finDia(); const d1 = await st(); await seguir();
T('4.1 desde la otra punta del cuarto también amanecés al lado de la cama', d0.dBed > 1.5 && d1.zone === 0 && d1.dBed < 1.2 && d1.libre, [d0.dBed, d1]);
T('5. sin errores', errs.length === 0, errs.slice(0, 4));
console.log('\n' + ok + ' bien, ' + bad + ' mal  ·  capturas en ' + DIR);
await b.close(); process.exit(bad ? 1 : 0);
