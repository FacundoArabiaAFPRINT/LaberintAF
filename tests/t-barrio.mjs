// El barrio nuevo: se arma desde un plano y nada puede quedar encimado. Revisa las huellas de los terrenos, las fachadas,
// que estén todos los lugares, que se llegue caminando a cada uno, las veredas de los peatones, los autos y los ganchos de obras.
// uso: node tests/t-barrio.mjs [archivo]   (por defecto index.html). Capturas en .salidas/barrio/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/index.html';
const DIR = OUT + '/barrio'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await p.goto('file://' + file); await p.waitForTimeout(3500);

const V = await p.evaluate(() => { const v = Object.assign({}, window.__revisor); v.log = v.log.slice(0, 20); return v; });
console.log('revisión:', JSON.stringify({ lotes: V.lotes, fachadas: V.fachadas, piezas: V.piezas, sinLugar: V.sinLugar }));
T('el juego arranca sin errores', errs.length === 0, errs.slice(0, 3));
T('el plano ubicó todos los lugares', V.plano.length === 0, V.plano);
T('ningún terreno pisa a otro', V.huellas === 0, V.log.filter(l => l[0] === 'huella'));
T('ningún terreno invade una calle', V.enCalle === 0, V.log.filter(l => l[0] === 'calle'));
T('ninguna pieza de fachada pisa a otra', V.solapes === 0, V.log.filter(l => l[0] === 'solape'));
T('ningún cartel tapado por un toldo, un balcón o un aire', V.tapados === 0, V.log.filter(l => l[0] === 'tapado'));
T('ninguna pieza se sale de su pared', V.afuera === 0, V.log.filter(l => l[0] === 'afuera'));
T('hay barrio: más de 140 terrenos y 800 piezas de fachada', V.lotes > 140 && V.piezas > 800, [V.lotes, V.piezas]);
T('hay carteles, toldos y balcones (y todos entraron sin pisarse)', V.si.cartel > 30 && V.si.toldo > 10 && V.si.balcon > 20, V.si);

// una segunda cuenta, hecha acá y no por el juego: las huellas de los terrenos, de a pares
const H = await p.evaluate(() => { const B = window.__capa.BARRIO, HUE = B.plan.HUE.map(h => h.P);
  const sat = (A, C) => { let m = 1e9; for (const P of [A, C]) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], nx = b[1] - a[1], nz = a[0] - b[0], l = Math.hypot(nx, nz) || 1; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
        for (const q of A) { const d = (q[0] * nx + q[1] * nz) / l; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const q of C) { const d = (q[0] * nx + q[1] * nz) / l; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
        m = Math.min(m, a1 - b0, b1 - a0); } return m; };
  let worst = -1e9, n = 0; for (let i = 0; i < HUE.length; i++) for (let j = i + 1; j < HUE.length; j++) { const d = sat(HUE[i], HUE[j]); if (d > worst) worst = d; if (d > .08) n++; }
  let enCalle = 0; for (const P of HUE) { const cx = (P[0][0] + P[2][0]) / 2, cz = (P[0][1] + P[2][1]) / 2; if (B.walk(cx, cz) && !B.inShop(cx, cz)) enCalle++; }
  return { n, worst: +worst.toFixed(3), lotes: HUE.length, enCalle }; });
T('recuento aparte: las huellas no se pisan (lo más que se meten dos terrenos, en metros)', H.n === 0 && H.worst < .08, H);
T('el centro de cada terreno no es calle ni vereda', H.enCalle === 0, H.enCalle);

const P = await p.evaluate(() => window.__capa.PLACES.map(q => ({ k: q.k, n: q.n, x: q.x, z: q.z, zone: q.zone, int: !!q.int })));
const KEYS = ['home', 'kiosco', 'jubi', 'rollos', 'armas', 'negro', 'changa', 'refo', 'taller', 'rival', 'shop', 'facu', 'banco', 'boqui', 'correo', 'muni', 'comi', 'inmo', 'bici', 'jugue', 'desag', 'plaza'];
const NAMES = ['Gomería El Parche', 'Remisería El Rayo', 'Café Tostado & Ofendido', 'Clínica Bisturí Feliz', 'Galería Cubo Blanco', 'Veterinaria Michi Deluxe', 'Galpón de la salida'];
T('están todos los lugares del juego', KEYS.every(k => P.some(q => q.k === k)) && NAMES.every(n => P.some(q => q.n === n)), KEYS.filter(k => !P.some(q => q.k === k)).concat(NAMES.filter(n => !P.some(q => q.n === n))));
T('cada lugar aparece una sola vez', new Set(P.map(q => q.n)).size === P.length, P.length);
T('las tres zonas tienen lugares', ['La Humedad', 'Centro', 'Las Magnolias'].every(z => P.some(q => q.zone === z)), [...new Set(P.map(q => q.zone))]);

// se llega caminando desde tu casa a la puerta de cada lugar y a cada puerta de reparto
const G = await p.evaluate(() => { const C = window.__capa, B = C.BARRIO, bd = B.bounds, x0 = Math.floor(bd.x0 - 12), z0 = Math.floor(bd.z0 - 12), W = Math.ceil(bd.x1 - bd.x0 + 24), Hh = Math.ceil(bd.z1 - bd.z0 + 24), st = .8, nx = Math.ceil(W / st), nz = Math.ceil(Hh / st);
  const ok = new Uint8Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) ok[j * nx + i] = B.walk(x0 + i * st, z0 + j * st) ? 1 : 0;
  const cell = (x, z) => { let best = -1, bdd = 1e9; const ci = Math.round((x - x0) / st), cj = Math.round((z - z0) / st); for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz || !ok[j * nx + i]) continue; const d = Math.hypot(x0 + i * st - x, z0 + j * st - z); if (d < bdd) { bdd = d; best = j * nx + i; } } return best; };
  const home = C.PLACES.find(q => q.k === 'home'), s = cell(home.x, home.z), seen = new Uint8Array(nx * nz), Q = [s]; if (s >= 0) seen[s] = 1;
  while (Q.length) { const c = Q.pop(), i = c % nx, j = (c - i) / nx; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, e = j + dj; if (a < 0 || e < 0 || a >= nx || e >= nz) continue; const k = e * nx + a; if (ok[k] && !seen[k]) { seen[k] = 1; Q.push(k); } } }
  const lejos = [], lej2 = []; for (const q of C.PLACES) { if (q.n === 'Galpón de la salida') continue; const c = cell(q.x, q.z); if (c < 0 || !seen[c]) lejos.push(q.n); }
  for (const d of window.__DOORS) { const c = cell(d.x, d.z); if (c < 0 || !seen[c]) lej2.push([Math.round(d.x), Math.round(d.z)]); }
  let tapadas = 0; for (const d of window.__DOORS.concat(C.PLACES.filter(q => q.k !== 'desag' && q.k !== 'plaza'))) for (const c of window.__COLL) if (c[2] < .6 && Math.hypot(c[0] - d.x, c[1] - d.z) < c[2] + .3) { tapadas++; break; }
  return { lejos, lej2: lej2.slice(0, 6), nl2: lej2.length, puertas: window.__DOORS.length, tapadas }; });
T('se llega caminando a la puerta de cada lugar', G.lejos.length === 0, G.lejos);
T('se llega a cada puerta de reparto (' + G.puertas + ')', G.nl2 === 0 && G.puertas > 60, G.lej2);
T('ninguna puerta tiene un poste, un árbol o un canasto delante', G.tapadas === 0, G.tapadas);

// los peatones caminan por veredas y sendas, no por adentro de las casas; los autos, por el asfalto
const L = await p.evaluate(() => { const B = window.__capa.BARRIO, out = { n: B.loops.length, mal: [], lp: B.lp };
  B.loops.forEach((K, li) => { let tot = 0, no = 0; for (let i = 0; i < K.length; i++) { const a = K[i], c = K[(i + 1) % K.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l)); for (let k = 0; k < n; k++) { const x = a[0] + (c[0] - a[0]) * k / n, z = a[1] + (c[1] - a[1]) * k / n; tot++; if (B.groundY(x, z) === undefined || window.__capa.BARRIO.plan.HUE.some(h => { let c2 = false; const P = h.P; for (let i2 = 0, j = P.length - 1; i2 < P.length; j = i2++) { const p1 = P[i2], p2 = P[j]; if ((p1[1] > z) !== (p2[1] > z) && x < (p2[0] - p1[0]) * (z - p1[1]) / (p2[1] - p1[1]) + p1[0]) c2 = !c2; } return c2; })) no++; } } if (no) out.mal.push([li, no, tot]); });
  for (let i = 0; i < 600; i++) B.tick(1 / 30, []); out.autos = B.cars.filter(k => !k.off && !k.free).map(k => +B.groundY(k.x, k.z).toFixed(2)); return out; });
T('hay recorridos para los peatones (los 13 de siempre y más)', L.n >= 13 && L.lp && L.lp.plaza != null, [L.n, L.lp]);
T('ningún recorrido pasa por adentro de un terreno', L.mal.length === 0, L.mal);
T('los autos andan por el asfalto', L.autos.length >= 10 && L.autos.every(y => y === 0), L.autos);

// lo que usan las obras, las misiones y la trama
const O = await p.evaluate(() => { const LT = window.__LOTS, hi = LT.findIndex(l => l.home), B = window.__capa.BARRIO, s = B.spot;
  return { hi, w: [LT[hi] && LT[hi].w, LT[hi - 1] && LT[hi - 1].w, LT[hi - 2] && LT[hi - 2].w], spots: ['bus', 'pasa', 'feria', 'desag', 'lomo', 'rutas'].filter(k => !s[k]), rutas: Object.keys(s.rutas || {}), bus: B.walk(s.bus.x + s.bus.nx * .8, s.bus.z + s.bus.nz * .8),
    feria: B.walk(s.feria.x + s.feria.nx * 1.2, s.feria.z + s.feria.nz * 1.2), plaza: B.walk(B.plaza.c[0] + 6, B.plaza.c[1] + 3), tris: B.tris, chunks: B.chunks.length, draw: typeof window.__barrioDraw, lv: !!window.__lineVAO }; });
T('tu casa, el baldío de al lado y la casa que sigue están donde las obras los buscan', O.hi > 1 && O.w[0] === 11 && O.w[1] === 8.66 && O.w[2] === 9, O.w);
T('están la parada, el pasacalle, la feria, el desaguadero y las rutas', O.spots.length === 0 && O.rutas.includes('N2') && O.rutas.includes('W1'), [O.spots, O.rutas]);
// caminar de verdad (con el mismo paso del jugador, 6 cm): a la plaza desde sus cuatro veredas y hasta la puerta de cada lugar desde su vereda (probando desde varios puntos, por si justo hay un poste adelante).
// La cuenta de arriba salta de a 80 cm y no ve una raya angosta sin piso; esta sí.
const W = await p.evaluate(() => { const C = window.__capa, B = C.BARRIO, P = B.plaza.P, c = B.plaza.c;
  const andar = (x, z, tx, tz, cerca) => { for (let n = 0; n < 1500; n++) { const dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz); if (l < cerca) return 0; const q = B.slide(x, z, x + dx / l * .062, z + dz / l * .062); if (Math.hypot(q[0] - x, q[1] - z) < 1e-4) return +l.toFixed(2); x = q[0]; z = q[1]; } return -1; };
  const plaza = []; for (let i = 0; i < P.length; i++) { const a = P[i], b2 = P[(i + 1) % P.length], m = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2], d = [m[0] - c[0], m[1] - c[1]], L = Math.hypot(d[0], d[1]); plaza.push(andar(m[0] + d[0] / L * 4, m[1] + d[1] / L * 4, c[0], c[1], 6)); }
  const puertas = []; for (const q of C.PLACES) { if (q.k === 'desag' || q.k === 'plaza' || q.n === 'Galpón de la salida') continue; let r = 9; for (const k of [0, 1.2, -1.2, 2.4, -2.4]) { r = andar(q.x + q.nx * 2.5 + q.nz * k, q.z + q.nz * 2.5 - q.nx * k, q.x + q.nx * .5, q.z + q.nz * .5, 1.1); if (!r) break; } if (r) puertas.push([q.n, r]); }
  return { plaza, puertas }; });
T('se entra caminando a la plaza desde sus cuatro veredas', W.plaza.every(v => v === 0), W.plaza);
T('se llega caminando desde la vereda hasta la puerta de cada lugar', W.puertas.length === 0, W.puertas);
T('se puede estar en la parada, en la feria y en la plaza', O.bus && O.feria && O.plaza, [O.bus, O.feria, O.plaza]);
T('los ganchos de las obras siguen (dibujar, líneas)', O.draw === 'function' && O.lv, [O.draw, O.lv]);
T('el barrio no pesa de más (triángulos)', O.tris < 600000, [O.tris, O.chunks]);

// capturas
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(2000); await p.evaluate(() => window.__capa.goZone(1)); await p.waitForTimeout(2500);
await p.evaluate(() => { const s = document.createElement('style'); s.textContent = '#hud,.bubble,#toast,#amm,#gkh,#mira,#obj,#tip,#hint,#ready,#cin{visibility:hidden!important}'; document.head.appendChild(s); const C = window.__capa; window.__ty.wxSet && window.__ty.wxSet(.15, 0, 0); window.__ty.CLK.min = 10.5 * 60; C.free = true; if (C.GUN.on) C.toggleGun(); if (C.FPV) C.FPV.hide = () => true; });
const VISTAS = [['casa', 'home', 0, 9, 1.7, 0, .12], ['competencia', 'rival', 0, 8.5, 1.7, 0, .14], ['plaza', 'plaza', 0, 22, 34, 0, -.9], ['municipalidad', 'muni', 4, 11, 1.7, -.3, .14], ['pasaje', 'negro', 0, 16, 1.7, 0, .06], ['magnolias', 'inmo', 6, 8, 1.7, -.9, .1], ['humedad', 'armas', 3, 6, 1.7, .8, .1], ['desde-arriba', 'home', 0, 60, 150, 0, -1.15]];
for (const v of VISTAS) { const okk = await p.evaluate(v => { const C = window.__capa, q = C.PLACES.find(q => q.k === v[1]); if (!q) return false; const c = C.cam, rx = q.nz, rz = -q.nx; c.p[0] = C.CX + q.x + rx * v[2] + q.nx * v[3]; c.p[2] = q.z + rz * v[2] + q.nz * v[3]; c.p[1] = v[4]; c.yaw = Math.atan2(q.nx, q.nz) + v[5]; c.pitch = v[6]; return true; }, v);
  if (okk) { await p.waitForTimeout(v[4] > 30 ? 2600 : 1700); await p.screenshot({ path: DIR + '/' + v[0] + '.png' }); } }
T('sin errores hasta el final', errs.length === 0, errs.slice(0, 3));
console.log(ok + ' bien, ' + bad + ' mal'); await b.close(); process.exit(bad ? 1 : 0);
