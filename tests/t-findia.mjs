// El fin del día y la muerte. A las 2 de la mañana cambia el día y no pasa nada más: sin fundido, sin cartel, nadie te mueve y la noche sigue.
// Si te bajan, aparecés en tu casa al lado de la cama, estés donde estés.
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
  return { zone: C.ZONE, x: +x.toFixed(2), z: +z.toFixed(2), dBed: +dBed.toFixed(2), libre, day: T.CLK.day, min: Math.round(T.CLK.min), cartel: !document.getElementById('dayp').hidden, fundido: document.getElementById('fade').classList.contains('on'),
    ride: T.TY.ride || 0, gun: !!C.GUN.on, hp: Math.round(T.TY.hp), en: Math.round(T.TY.en), money: window.__ph.money, hora: (document.getElementById('clk') || {}).textContent || '', avisos: [...document.querySelectorAll('.toast')].map(e => e.textContent) }; });
const calle = async (k, d) => { await p.evaluate(() => window.__capa.goZone(1)); await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 30000 }); await p.waitForTimeout(500);
  await p.evaluate(([k, d]) => { const C = window.__capa, q = C.PLACES.find(q => q.k === k); C.cam.p[0] = C.CX + q.x + q.nx * d; C.cam.p[2] = q.z + q.nz * d; C.cam.p[1] = 1.72; window.__ty.step(2, .05); }, [k, d]); };
const morir = async (poli) => { await p.evaluate(poli => { const T = window.__ty; T.VIT.dn = 0; if (poli) { T.WN.kills = 2; T.WN.lv = 2; } T.vitHurt(999); }, poli); await p.waitForTimeout(1500);
  /* la vuelta a casa va con un reloj de 430 ms; en el navegador de prueba un cuadro tarda más de un segundo y puede llegar tarde: se la espera */
  await p.waitForFunction(() => window.__capa.ZONE === 0, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300); await p.evaluate(() => window.__ty.step(3, .05)); };
T('ganchos a la vista para la prueba', await p.evaluate(() => Array.isArray(window.__ty.FURN || window.__capa.FURN) && Array.isArray(window.__ty.AREAS) && typeof window.__ty.vitHurt === 'function' && typeof window.__wakeHome === 'function'));

/* 1. las 2 de la mañana te agarran en la calle, lejos de casa, con el arma en la mano */
await calle('armas', 3);
await p.evaluate(() => { const C = window.__capa, T = window.__ty; if (!C.GUN.on) C.toggleGun(); T.TY.hp = 61; T.TY.en = 43; T.CLK.min = 26 * 60 - .3; });
const a0 = await st(); await p.evaluate(() => window.__ty.step(6, .05)); await p.waitForTimeout(400); const a1 = await st();
T('1.1 a las 2 cambia el día y la hora sigue de largo', a1.day === a0.day + 1 && a1.min >= 120 && a1.min < 125, [a0.day, a0.min, a1.day, a1.min]);
T('1.2 sin cartel ni fundido', !a1.cartel && !a1.fundido, [a1.cartel, a1.fundido]);
T('1.3 seguís en la calle, en el mismo lugar', a1.zone === 1 && Math.hypot(a1.x - a0.x, a1.z - a0.z) < .3, [a0.x, a0.z, a1.x, a1.z]);
T('1.4 con el arma en la mano, como estabas', a1.gun, a1.gun);
T('1.5 sin dormir no te reponés', a1.hp === 61 && Math.abs(a1.en - 43) <= 1, [a1.hp, a1.en]);
T('1.6 las cuentas del día salen en un aviso', a1.avisos.some(t => /Balance del día/.test(t)), a1.avisos);
await p.waitForTimeout(700); await p.screenshot({ path: DIR + '/1-las-2-en-la-calle.png' });

/* 2. la noche sigue y amanece sola, sin otro cambio de día */
const b1 = await p.evaluate(() => { const T = window.__ty, o = []; for (const m of [200, 330, 470, 560]) { T.CLK.min = m; T.step(4, .05); o.push([T.CLK.day, Math.round(T.CLK.min), !document.getElementById('dayp').hidden]); } return o; });
T('2.1 de las 3 a las 9 es el mismo día y nadie te corta', b1.every(r => r[0] === a1.day && !r[2]), b1);
const b2 = await st();
T('2.2 y seguís donde estabas', b2.zone === 1 && Math.hypot(b2.x - a0.x, b2.z - a0.z) < 2, [b2.x, b2.z]);
await p.waitForTimeout(700); await p.screenshot({ path: DIR + '/2-amanece-en-la-calle.png' });

/* 3. andando en vehículo a las 2: seguís andando */
const c0 = await p.evaluate(() => { const T = window.__ty; T.TY.ride = 1; T.step(2, .05); T.CLK.min = 26 * 60 - .3; T.step(6, .05); return { ride: T.TY.ride, zone: window.__capa.ZONE, day: T.CLK.day, cartel: !document.getElementById('dayp').hidden }; });
T('3.1 arriba del vehículo el día cambia y seguís andando', c0.ride === 1 && c0.zone === 1 && c0.day === a1.day + 1 && !c0.cartel, c0);
await p.evaluate(() => { window.__ty.TY.ride = 0; });

/* 4. si te bajan en la calle, aparecés en tu casa */
await p.evaluate(() => { const C = window.__capa, T = window.__ty; T.CLK.min = 15 * 60; if (!C.GUN.on) C.toggleGun(); T.TY.hp = 80; });
const d0 = await st(); await morir(); const d1 = await st();
T('4.1 te bajan en la calle y aparecés en tu casa', d0.zone === 1 && d1.zone === 0, [d0.zone, d1.zone]);
T('4.2 al lado de la cama, en un lugar libre', d1.dBed >= 0 && d1.dBed < 1.2 && d1.libre, d1);
T('4.3 con el arma guardada, 70 de vida y la guardia paga', !d1.gun && d1.hp === 70 && d1.money <= d0.money, [d1.gun, d1.hp, d0.money, d1.money]);
T('4.4 el día no cambia por eso', d1.day === d0.day && !d1.cartel, [d0.day, d1.day]);
await p.waitForTimeout(900); await p.screenshot({ path: DIR + '/3-te-bajaron-en-casa.png' });

/* 5. te bajan andando en vehículo */
await calle('banco', 5);
const e0 = await p.evaluate(() => { const T = window.__ty; T.TY.ride = 1; T.step(2, .05); return { ride: T.TY.ride, zone: window.__capa.ZONE }; }); await morir(); const e1 = await st();
T('5.1 venías andando y aparecés a pie en tu casa', e0.ride === 1 && e0.zone === 1 && e1.ride === 0 && e1.zone === 0 && e1.dBed < 1.2, [e0, e1.ride, e1.zone, e1.dBed]);

/* 6. te baja la policía: también a tu casa (antes, a la clínica) */
await calle('armas', 3);
const f0 = await p.evaluate(() => ({ zone: window.__capa.ZONE, wast: window.__ty.TY.stats.wast || 0 })); await morir(1);
const f1 = await st(), f2 = await p.evaluate(() => ({ lv: window.__ty.WN.lv, wast: window.__ty.TY.stats.wast || 0 }));
T('6.1 te baja la policía y aparecés en tu casa', f0.zone === 1 && f1.zone === 0 && f1.dBed < 1.2 && f2.wast === f0.wast + 1 && !f2.lv, [f1.zone, f1.dBed, f2]);

/* 7. te bajan adentro de tu casa, en la otra punta del cuarto */
await p.evaluate(() => { const C = window.__capa; C.cam.p[0] = 2.0; C.cam.p[2] = 1.5; });
const g0 = await st(); await morir(); const g1 = await st();
T('7.1 adentro de tu casa también: quedás al lado de la cama', g0.dBed > 1.5 && g1.zone === 0 && g1.dBed < 1.2 && g1.libre, [g0.dBed, g1.dBed]);

/* 8. dormir en la cama a la noche, como siempre: cartel del día y no te mueve */
await p.evaluate(() => { window.__ty.CLK.min = 21 * 60; window.__wakeHome(); });
const h0 = await st(); await p.evaluate(() => { window.__ph.phAct('sleep'); }); await p.waitForFunction(() => !document.getElementById('dayp').hidden, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(300); const h1 = await st();
T('8.1 dormir en la cama cierra el día con su cartel, a las 8, sin moverte', h1.cartel && h1.day === h0.day + 1 && h1.min === 480 && Math.hypot(h1.x - h0.x, h1.z - h0.z) < .05, [h0.day, h1.day, h1.min]);
await p.screenshot({ path: DIR + '/4-dormir-en-la-cama.png' });
await p.evaluate(() => document.getElementById('dayx').click()); await p.waitForTimeout(500);

/* 9. acostarse de madrugada, después de las 2: se duerme hasta las 8 y el día no vuelve a cambiar */
await p.evaluate(() => { const T = window.__ty; T.CLK.min = 26 * 60 - .3; T.step(6, .05); T.CLK.min = 200; T.TY.en = 20; T.step(2, .05); });
const i0 = await st(); const lab = await p.evaluate(() => window.__ph.phAct('sleep')); await p.waitForFunction(() => window.__ty.CLK.min >= 480, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(400); const i1 = await st();
T('9.1 a las 3 y pico te podés acostar: amanecés a las 8 del mismo día, sin cartel y descansado', i0.day === h1.day + 1 && i1.day === i0.day && i1.min >= 480 && i1.min < 490 && !i1.cartel && i1.en === 100, [i0.day, i0.min, i1.day, i1.min, i1.en, i1.cartel]);
T('10. sin errores', errs.length === 0, errs.slice(0, 4));
console.log('\n' + ok + ' bien, ' + bad + ' mal  ·  capturas en ' + DIR);
await b.close(); process.exit(bad ? 1 : 0);
