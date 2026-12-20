// La trama sobre el mapa. Recorre los pasos de las 23 misiones y de la secreta y mira que cada uno caiga en un lugar que existe
// y al que se puede llegar en el barrio de ahora: los lugares y puntos que nombra, dónde queda el objetivo, que aparezca el que espera
// y por dónde van las persecuciones. No juega las misiones: arma cada paso con lo mismo que usa el juego (trSync, stSync, stSpot).
// uso: node tests/t-trama.mjs [archivo]   (por defecto prueba.html: npm run build:prueba). Capturas en .salidas/trama/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/prueba.html';
const DIR = OUT + '/trama'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await p.goto('file://' + file); await p.waitForTimeout(2500);
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(5000);

// 1. los lugares y los puntos que la trama busca por nombre (si falta uno, trP devuelve tu casa sin avisar)
const L = await p.evaluate(() => { const C = window.__capa, B = C.BARRIO, has = k => C.PLACES.some(q => q.k === k || q.n === k);
  const claves = ['rival', 'negro', 'muni', 'comi', 'jubi', 'correo', 'home', 'desag', 'Café Tostado & Ofendido', 'Galería Cubo Blanco', 'Kiosco El Fiado', 'Facultad de Arquitectura', 'Ferretería El Tornillo Flojo', 'Don Rollo Mayorista', 'Bicicletería Dale Pedal', 'Agencia Laburo Ya', 'Puerta sin cartel', 'Municipalidad', 'Correo Tardío', 'Galpón de la salida'];
  const h = C.PLACES.find(q => q.k === 'home'), r = C.PLACES.find(q => q.k === 'rival');
  return { faltan: claves.filter(k => !has(k)), spots: ['bus', 'pasa', 'feria', 'desag', 'lomo', 'rutas'].filter(k => !B.spot[k]), af: !!B.af, misiones: window.__ty.STM.length, pasosSec: window.__ty.SECM.steps.length,
    enfrente: +Math.hypot(h.x - r.x, h.z - r.z).toFixed(1), lados: Math.sign(h.z) !== Math.sign(r.z) }; });
T('están todos los lugares que la trama nombra', L.faltan.length === 0, L.faltan);
T('están la parada, el pasacalle, la feria, el desaguadero y las rutas', L.spots.length === 0, L.spots);
T('son 23 misiones y la secreta tiene sus pasos', L.misiones === 23 && L.pasosSec >= 6, [L.misiones, L.pasosSec]);
T('PlastiMundo sigue enfrente de tu casa (se ve desde la ventana)', L.lados && L.enfrente < 20, L.enfrente);
T('está el galpón de AF PRINT', L.af);

// 2. cada paso de las 23 misiones
const R = await p.evaluate(() => { const T = window.__ty, C = window.__capa, B = C.BARRIO, s = T.ST(), out = [];
  const anillo = (x, z, f) => { if (f(x, z)) return 0; for (const r of [.5, .9, 1.3, 1.7]) for (let a = 0; a < 8; a++) if (f(x + Math.cos(a * .7854) * r, z + Math.sin(a * .7854) * r)) return r; return -1; };
  for (let i = 0; i < T.STM.length; i++) { const M = T.STM[i]; for (let j = 0; j < M.steps.length; j++) { const S = M.steps[j], r = { m: (i + 1) + '.' + (j + 1), id: M.id, k: S.k, obj: !!(S.obj && String(S.obj).length > 4) };
      try { s.i = i; s.s = j; s.on = 1; T.SR.key = ''; T.trSync(); T.stSync(); const t = T.SR.tgt || (S.at ? T.stSpot(S.at) : null);
        if (S.npc) { const n = T.SR.npc; r.npc = n && n.root ? +Math.hypot(n.root.p[0] - C.CX - (t ? t.x : 0), n.root.p[2] - (t ? t.z : 0)).toFixed(1) : -1; r.nom = n && n.sp ? n.sp.name : ''; r.pide = S.npc; }
        if (S.k === 'in' || S.k === 'wait' || (S.at && S.at.id === 'fall')) r.casa = 1;   // 'fall': donde cae el que corrías, se sabe recién al terminar la persecución
        else if (S.k === 'chase') { const K = S.route(); let mal = 0; for (let q = 0; q < K.length; q++) { const a = K[q], c = K[(q + 1) % K.length], n = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / 1.5)); for (let u = 0; u < n; u++) { const x = a[0] + (c[0] - a[0]) * u / n, z = a[1] + (c[1] - a[1]) * u / n; if (B.groundY(x, z) === undefined) mal++; } } r.ruta = K.length; r.rutaMal = mal; }
        else if (t) { r.p = [+t.x.toFixed(1), +t.z.toFixed(1)]; r.in = t.in ? 1 : 0; r.llega = anillo(t.x, t.z, (x, z) => !!B.walkable(x, z) && (!t.in || !!B.inShop(x, z))); r.piso = B.groundY(t.x, t.z) !== undefined; }
        else r.sin = 1;
      } catch (e) { r.err = String(e.message).slice(0, 140); }
      out.push(r); } }
  s.i = 0; s.s = 0; s.on = 0; T.SR.key = 'x'; try { T.trSync(); T.stSync(); } catch (_) { }
  return out; });
const con = R.filter(r => r.p);
T('ningún paso corta al armarse', R.every(r => !r.err), R.filter(r => r.err).map(r => [r.m, r.id, r.err]));
T('todos los pasos tienen su objetivo escrito', R.every(r => r.obj), R.filter(r => !r.obj).map(r => r.m));
T('cada paso con lugar tiene dónde ir', R.every(r => !r.sin || r.k === 'fight'), R.filter(r => r.sin && r.k !== 'fight').map(r => [r.m, r.id, r.k]));
T('a cada objetivo se llega caminando (a menos de 1,7 m hay piso libre)', con.length >= 30 && con.every(r => r.llega >= 0 && r.piso), con.filter(r => !(r.llega >= 0 && r.piso)).map(r => [r.m, r.id, r.p, r.llega]));
T('los de adentro de un local caen adentro de ese local', con.filter(r => r.in).every(r => r.llega >= 0), con.filter(r => r.in && r.llega < 0).map(r => [r.m, r.id, r.p]));
const np = R.filter(r => r.pide);
T('aparece el que espera en cada paso (Rubén incluido) y a su lado', np.length >= 12 && np.every(r => r.npc >= 0 && r.npc < 6 && (r.nom === r.pide || r.pide === 'El Tano')), np.filter(r => !(r.npc >= 0 && r.npc < 6 && (r.nom === r.pide || r.pide === 'El Tano'))).map(r => [r.m, r.pide, r.nom, r.npc]));
const ch = R.filter(r => r.k === 'chase');
T('las dos persecuciones tienen recorrido y va todo por el piso del barrio', ch.length === 2 && ch.every(r => r.ruta >= 4 && r.rutaMal === 0), ch.map(r => [r.m, r.ruta, r.rutaMal]));

// 3. lo que la trama deja armado en el barrio
const X = await p.evaluate(() => { const T = window.__ty, C = window.__capa, B = C.BARRIO, P = C.TRP || {}, s = B.spot, o = {};
  o.pasa = [s.pasa.x, s.pasa.z].map(v => +v.toFixed(1)); const h = C.PLACES.find(q => q.k === 'home'); o.pasaCasa = +Math.hypot(s.pasa.x - h.x, s.pasa.z - h.z).toFixed(1);
  o.bus = !!B.walk(s.bus.x + s.bus.nx * .8, s.bus.z + s.bus.nz * .8); o.desag = B.groundY(s.desag.tx, s.desag.tz) !== undefined;
  o.trp = Object.keys(P);
  return o; });
T('el pasacalle de Rubén cuelga sobre tu calle, cerca de tu casa', X.pasaCasa < 40, [X.pasa, X.pasaCasa]);
T('se puede estar en la parada del 14 (encuentro con El Pasante) y llegar al desaguadero', X.bus && X.desag, [X.bus, X.desag]);

// 4. la misión secreta: cada punto cae en el barrio o adentro del galpón de AF PRINT
const S = await p.evaluate(() => { const T = window.__ty, C = window.__capa, B = C.BARRIO, out = [];
  for (let j = 0; j < T.SECM.steps.length; j++) { const St = T.SECM.steps[j], r = { j: j + 1, k: St.k };
    try { const t = St.at ? T.stSpot(St.at) : null; if (t) { r.p = [+t.x.toFixed(1), +t.z.toFixed(1)]; r.af = B.af && B.af.zone ? B.af.zone(t.x, t.z) : 0; r.piso = B.groundY(t.x, t.z) !== undefined; } else r.sin = 1; } catch (e) { r.err = String(e.message).slice(0, 140); }
    out.push(r); }
  return out; });
T('los pasos de la secreta se arman sin cortar', S.every(r => !r.err), S.filter(r => r.err));
T('cada punto de la secreta está en el barrio o en el galpón', S.filter(r => r.p).length >= 5 && S.filter(r => r.p).every(r => r.piso || r.af), S.filter(r => r.p && !(r.piso || r.af)));

// capturas: Rubén bajo el pasacalle (misión 5) y en la comisaría (misión 14)
await p.evaluate(() => window.__capa.goZone(1)); await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 30000 }); await p.waitForTimeout(1500);
const ver = async (id, j, nombre, hora) => { const q = await p.evaluate(([id, j, hora]) => { const T = window.__ty, C = window.__capa, s = T.ST(); T.CLK.min = hora * 60; T.wxSet && T.wxSet(.15, 0, 0); s.i = T.STM.findIndex(m => m.id === id); s.s = j; s.on = 1; T.SR.key = ''; T.trSync(); T.stSync();
    const n = T.SR.npc; if (!n) return null; const x = n.root.p[0], z = n.root.p[2], y = n.faceYaw || 0, c = C.cam; c.p[0] = x + Math.sin(y) * 3.2; c.p[2] = z + Math.cos(y) * 3.2; c.p[1] = 1.72; c.yaw = y; c.pitch = -.05; C.free = true; return [x, z]; }, [id, j, hora]);
  if (q) { await p.waitForTimeout(2500); await p.screenshot({ path: DIR + '/' + nombre + '.png' }); } return q; };
const v1 = await ver('capa144', 1, 'ruben-pasacalle', 22), v2 = await ver('manana', 5, 'ruben-comisaria', 11);
const pz = await p.evaluate(() => { const C = window.__capa, s = C.BARRIO.spot.pasa; return [s.x + C.CX, s.z]; });
T('Rubén se ve en sus dos pasos, y en la misión 5 espera debajo del pasacalle', !!v1 && !!v2 && Math.abs(v1[0] - pz[0]) < 2 && Math.abs(v1[1] - pz[1]) < 7, [v1, v2, pz]);
// lo que se pulió de la trama (diciembre 2026): ajedrez en la plaza, ritmo por actos, pista de la 23, trato, cajón de la minigun, protección
const Q = await p.evaluate(() => { const T = window.__ty, C = window.__capa, B = C.BARRIO, s = T.ST(), o = {};
  const g = C.TRP.plazaG, pc = B.plaza.c; o.mesa = +Math.hypot(g.x - pc[0], g.z - pc[1]).toFixed(1); o.mesaPiso = !!B.walkable(g.x, g.z); const pq = C.TRP.plazaQ; o.profe = !!B.walkable(pq.x, pq.z);
  o.dias = [0, 5, 6, 15, 16, 22].map(i => T.STM[i].day);
  const F = s.f, d0 = T.CLK.day; F.actD6 = d0 + 9; o.act2 = T.STM[6].day; delete F.actD6;
  const i23 = T.STM.findIndex(m => m.id === 'final'), S23 = T.STM[i23].steps[T.STM[i23].steps.length - 1]; o.pista = String(S23.obj);
  const ls = JSON.parse(localStorage.getItem('capa_run_v1') || '{}'), bk = JSON.stringify(ls); ls.pj = ls.pj || {}; const tr = ls.pj.trato;
  o.trato = ['o', 'a', 'e'].map(t => { ls.pj.trato = t; localStorage.setItem('capa_run_v1', JSON.stringify(ls)); return window.__gxT('Capa a capa, [[nene/nena/nene]].'); });
  localStorage.setItem('capa_run_v1', bk);
  const N = window.__negro; o.prot = N ? Object.keys(N.PRT) : []; const gk = T.TY.gk; const m0 = gk && gk.m; if (gk) gk.m = 3; o.bichosVivo = N && N.PRT.bichos.vivo(); if (gk) gk.m = m0;
  return o; });
T('la mesa de ajedrez está en la plaza (en el anillo del mástil) y se llega caminando a ella y a El Profe', Q.mesa > 3 && Q.mesa < 4.6 && Q.mesaPiso && Q.profe, Q);
T('cada acto abre su día: acto 1 el 2, acto 2 el 3, acto 3 el 5, y el siguiente acto espera al día de después', Q.dias.join() === '2,2,3,3,5,5' && Q.act2 >= 11, [Q.dias, Q.act2]);
T('la misión 23 dice dónde y cuándo esperarlo', /23:47/.test(Q.pista) && /casa/.test(Q.pista), Q.pista);
T('las frases usan el trato elegido (él, ella, elle)', Q.trato.join('|') === 'Capa a capa, nene.|Capa a capa, nena.|Capa a capa, nene.', Q.trato);
T('Los Bichos dejan de ofrecer protección después de El Pintor', Q.bichosVivo === false, Q.bichosVivo);
await p.evaluate(() => { const T = window.__ty, s = T.ST(); s.i = 0; s.s = 0; s.on = 0; T.SR.key = 'x'; try { T.trSync(); T.stSync(); } catch (_) { } window.__capa.free = false; });
T('sin errores hasta el final', errs.length === 0, errs.slice(0, 3));
console.log(ok + ' bien, ' + bad + ' mal  ·  capturas en ' + DIR); await b.close(); process.exit(bad ? 1 : 0);
