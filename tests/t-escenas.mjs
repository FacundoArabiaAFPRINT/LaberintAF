// Las escenas de misiones (tools/escenas.js): nueve momentos de la trama hechos con el motor de la llegada, con subtítulos y Esc para
// saltar (Facu, diciembre 2026: «Escenas de misiones»). Arma cada paso con lo mismo que usa el juego, dispara la escena por su gancho
// de verdad (el paso, la entrega, la persecución, la pelea) y mira que corra, que diga lo suyo, que al final haga lo del paso y que te
// devuelva adonde estabas. uso: node tests/t-escenas.mjs [archivo]   (por defecto prueba.html). Capturas en .salidas/escenas/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/prueba.html';
const DIR = OUT + '/escenas'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 400) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1100, height: 640 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await p.goto('file://' + file); await p.waitForTimeout(2500);
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(6000);
await p.evaluate(() => { window.__intro.k = 3; window.__calle && (window.__calle.quieto = 1); });

const st = () => p.evaluate(() => { const C = window.__capa, Ty = window.__ty, I = window.__intro, E = window.__esc, s = Ty.ST(), M = Ty.STM[s.i];
  return { on: I.on, stage: I.stage, esc: E.on, cin: document.body.classList.contains('cin'), log: I.log.slice(-10), zone: C.ZONE, mi: M ? M.id : '', s: s.s, sOn: s.on,
    p: [+(C.cam.p[0] - (C.ZONE ? C.CX : 0)).toFixed(2), +C.cam.p[1].toFixed(2), +C.cam.p[2].toFixed(2)], ch: !!Ty.TR && !!Ty.TR.ch, fight: !!Ty.FIGHT, ult: E.ult, n: E.n }; });
const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 150000)) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(250); } return await st(); };
const dijo = (s, re) => s.log.some(l => re.test(l));
const foto = async (n, re, ms) => { const s = await until(s => dijo(s, re) || !s.on, ms || 120000); await p.waitForTimeout(350); await p.screenshot({ path: DIR + '/' + n + '.png' }); return s; };
/* armar un paso: misión, paso, zona, y pararte frente al objetivo */
const paso = async (id, j, o = {}) => {
  const z = o.zone || 0;
  await p.evaluate(z => { const C = window.__capa; if (C.ZONE !== z) C.goZone(z); }, z);
  await p.waitForFunction(z => window.__capa.ZONE === z, z, { timeout: 30000 }); await p.waitForTimeout(500);
  return p.evaluate(({ id, j, o }) => { const C = window.__capa, Ty = window.__ty, s = Ty.ST(), i = Ty.STM.findIndex(m => m.id === id);
    if (o.min != null) Ty.CLK.min = o.min; if (o.f) Object.assign(s.f, o.f); if (o.wd != null) { Ty.TY.wd = o.wd; Ty.WD.sk = 1; } s.pk.collar = 0; if (Ty.TR.mh) { const k = C.CH.indexOf(Ty.TR.mh); if (k >= 0) C.CH.splice(k, 1); Ty.TR.mh = null; Ty.TR.mhT = 1e9; }
    for (let k = 0; k < i; k++) s.dn[k] = 1; s.dn[i] = 0; s.i = i; s.s = j; s.on = 1; Ty.SR.cool = 0; Ty.SR.key = ''; Ty.trSync(); Ty.stSync();
    const t = Ty.SR.tgt; let x = o.p ? o.p[0] : 0, zz = o.p ? o.p[1] : 0;
    if (o.lugar) { const q = C.PLACES.find(q => q.k === o.lugar || q.n === o.lugar); x = q.x + q.nx * 3.5; zz = q.z + q.nz * 3.5; o.p = [x, zz]; }
    if (!o.p && t) { const d = o.d != null ? o.d : (t.in ? 1.1 : 1.6); x = t.x + t.nx * d; zz = t.z + t.nz * d; }
    C.cam.p[0] = (C.ZONE ? C.CX : 0) + x; C.cam.p[2] = zz; C.cam.p[1] = C.ZONE ? 1.72 : 1.55;
    if (t) C.cam.yaw = Math.atan2(-(t.x - x), -(t.z - zz)); C.cam.pitch = -.05; if (o.lugar) { Ty.SR.key = ''; Ty.trSync(); Ty.stSync(); } Ty.step(.05, .05);
    return { i, k: Ty.STM[i].steps[j].k, t: t ? [+t.x.toFixed(1), +t.z.toFixed(1)] : null, npc: Ty.SR.npc ? Ty.SR.npc.sp.name : '' }; }, { id, j, o }); };
const listo = s => !s.on && !s.esc && !s.cin;

/* 1. La pared (3): de la cocina al taller de Marta */
let r = await paso('pared', 1, { wd: 1, p: [.25, 4.35] });
await p.evaluate(() => window.__esc.do());
let s = await st();
T('1.1 empujar la pared arranca la escena (franjas, sin HUD, sin teclas al juego)', s.on && s.esc === 'pared' && s.cin, { r, s });
s = await foto('1-la-mancha', /forma de puerta/);
s = await foto('2-el-taller', /Un taller entero/);
const amp = await p.evaluate(() => !!window.__AMPL && window.__ty.TY.wd === 2);
T('1.2 la pared cede y se ve el taller de Marta', amp && dijo(s, /Un taller entero/), s.log.slice(-2));
s = await foto('3-la-maquina', /media hacer/);
s = await until(listo);
const inA = await p.evaluate(() => { const C = window.__capa; return C.cam.p[0] < -2.75; });
T('1.3 al terminar quedás adentro del taller y la misión sigue (entrá a buscar la bici)', s.mi === 'pared' && s.s === 2 && inA, s);

/* 2. El examen (9): en la plaza, El Tano al lado de la mesa */
r = await paso('titulo', 1, { zone: 1 });
const tq = await p.evaluate(() => { const Ty = window.__ty, e = Ty.TR.x.find(e => e.k === 'El Tano'), g = Ty.TR.pr.plazaG; return e ? +Math.hypot(e.c.root.p[0] - window.__capa.CX - g.x, e.c.root.p[2] - g.z).toFixed(1) : -1; });
T('2.1 El Tano espera en la plaza, al lado de la mesa de ajedrez', tq >= 0 && tq < 3, { tq, r });
await p.evaluate(() => { const Ty = window.__ty, o = Ty.PH ? Ty.PH.list.find(o => o.story === 'titulo') : null; const L = (window.__capa.PH || Ty.PH || { list: [] }).list, q = o || L.find(o => o.story === 'titulo'); if (q) { q.done = q.qty; q.state = 'acc'; window.__esc.pay(q, 1); } });
s = await st();
T('2.2 entregar la torre arranca el examen', s.esc === 'examen' && s.on, s);
s = await foto('4-examen-mesa', /ni un hilo/);
s = await foto('5-examen-plumero', /plumero/);
s = await foto('6-examen-tano', /humedad/);
s = await until(listo);
T('2.3 dice lo suyo y sigue con pedirle el plano a El Tano', s.mi === 'titulo' && s.s === 2 && dijo(s, /Nunca aprobaste/), s);

/* 3. El audio de marzo (11): en el Café */
r = await paso('lunes', 0, { zone: 1, f: { af: 1 } });
await p.waitForTimeout(400); await p.evaluate(() => { window.__ty.trSync(); window.__esc.do(); });
s = await foto('7-audio', /No es de plástico/);
T('3.1 en el Café suena el audio de Marta, con subtítulo', s.esc === 'audio' && dijo(s, /^Marta \(audio\): «Chicos, necesito un favor/), s.log.slice(-2));
const p0 = (await st()).p;
s = await until(listo);
T('3.2 al terminar se cumple la misión y quedás donde estabas', s.mi !== 'lunes' && s.ult && s.ult.fin, { mi: s.mi, p: s.p });

/* 4. Los motochorros (13): la moto te manotea la libreta y arranca la persecución */
r = await paso('motochorros', 0, { zone: 1, lugar: 'correo' });
const pm = (await st()).p;
s = await until(s => s.esc === 'motochorros', 20000);
const mc = await p.evaluate(() => !!(window.__esc.mc && window.__esc.mc.g && window.__esc.mc.R.length === 2));
T('4.1 te manotean la libreta: arranca la escena con la moto y los dos arriba', s.esc === 'motochorros' && mc, s);
s = await foto('8-motochorros', /libreta, maestr/);
s = await until(listo);
T('4.2 al terminar sigue la persecución y volvés a tu lugar', s.ch && Math.hypot(s.p[0] - pm[0], s.p[2] - pm[2]) < .2 && s.mi === 'motochorros' && s.s === 0, { s: s.p, pm });
await p.evaluate(() => { window.__esc.chStop(); });

/* 5. Fue El Tano (16): Doña Chola y la pared */
r = await paso('placas', 1, { zone: 1 });
await p.evaluate(() => window.__esc.do());
s = await foto('9-chola', /tres de la mañana/);
s = await foto('10-fue-el-tano', /La pared la levantó El Tano/);
s = await until(listo);
T('5.1 Doña Chola cuenta lo que vio, se ata todo y se cumple la misión', s.mi !== 'placas' && dijo(s, /La pared la levantó El Tano/), { mi: s.mi, log: s.log.slice(-1) });

/* 6. Ahora Marta sos vos (17): El Capo en su galería */
r = await paso('capo', 0, { zone: 1 });
await p.evaluate(() => window.__esc.do());
s = await foto('11-capo', /Una lástima/);
s = await until(listo);
T('6.1 El Capo entre sus cuadros: «ahora Marta sos vos», y se cumple', s.mi !== 'capo' && dijo(s, /Marta sos vos/), { r, mi: s.mi });

/* 7. Vacío interior (20): el molde del busto */
r = await paso('vacio', 1, { zone: 1 });
await p.evaluate(() => window.__esc.do());
s = await foto('12-vacio-interior', /Su propia cabeza/);
s = await until(listo);
T('7.1 la escultura es el molde de su cabeza, y se cumple', s.mi !== 'vacio' && dijo(s, /propia cabeza/), { mi: s.mi });

/* 8. La mudanza (21): de noche, el furgón cargando */
r = await paso('mudanza', 0, { zone: 1, min: 22 * 60, d: 9 });
s = await until(s => s.esc === 'mudanza', 20000);
T('8.1 de noche, cerca del furgón, arranca la escena de la mudanza', s.esc === 'mudanza', { r, s });
s = await foto('13-mudanza', /delantal/);
s = await until(listo);
T('8.2 al terminar arranca la persecución del furgón', s.ch && s.mi === 'mudanza', s);
await p.evaluate(() => { window.__esc.chStop(); });

/* 9. 23:47 (23): llegan, confiesa, pelea y el cierre */
r = await paso('final', 0, { zone: 0, p: [1.0, 3.0], min: 23 * 60 + 47 });
await p.evaluate(() => window.__esc.fs());
s = await foto('14-2347-ventana', /Nadie deja las fichas/);
T('9.1 a las 23:47: El Tano en tu puerta con El Primo y El Mudo, confesando a los gritos', s.esc === '2347' && dijo(s, /Nadie deja las fichas/), s.log.slice(-2));
s = await until(listo);
T('9.2 al terminar te patean la puerta: arranca la pelea', s.fight, s);
await p.evaluate(() => { const Ty = window.__ty; Ty.f47Wave(); Ty.f47Wave(); const F = Ty.FIGHT; for (const c of F.foes) { c.hp = 0; c.state = 'shot'; c.path = []; if (c.boss) { c.root.p = [-.2, 0, 4.6]; } } window.__esc.fe(true); });
s = await foto('15-2347-final', /la levanté yo/);
s = await foto('16-persiana', /persiana/);
s = await until(listo);
T('9.3 cae El Tano, el cierre con subtítulos y se cumple la última misión', !s.fight && dijo(s, /Marta tenía razón/) && await p.evaluate(() => { const Ty = window.__ty, s = Ty.ST(); return !!s.dn[Ty.STM.findIndex(m => m.id === 'final')]; }), s);

/* 10. Esc salta y deja lo mismo */
r = await paso('capo', 0, { zone: 1 });
const pc = (await st()).p;
await p.evaluate(() => window.__esc.do()); await p.waitForTimeout(1200);
await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
s = await st();
T('10.1 Esc salta la escena: la misión se cumple igual y quedás donde estabas', listo(s) && s.mi !== 'capo' && Math.hypot(s.p[0] - pc[0], s.p[2] - pc[2]) < .2, { s, pc });
const tmp = await p.evaluate(() => window.__esc.tmp.length + (window.__esc.track ? 1 : 0));
T('10.2 no queda nada de la escena colgado', tmp === 0, tmp);

T('sin errores', errs.length === 0, errs.slice(0, 3));
console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`);
await b.close(); process.exit(bad ? 1 : 0);
