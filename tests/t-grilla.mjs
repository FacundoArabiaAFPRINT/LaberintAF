// La grilla de ubicación: cuadros de 30 cm en el piso y sobre las mesas de trabajo, y las casillas de los pedidos.
// uso: node tests/t-grilla.mjs [archivo]   (por defecto index.html). Capturas en .salidas/grilla/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/index.html';
const DIR = OUT + '/grilla'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1100, height: 640 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
const shot = n => p.screenshot({ path: DIR + '/' + n + '.png' });
await p.goto('file://' + file); await p.waitForTimeout(3000);
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(1000);
let r = await p.evaluate(() => { const C = window.__capa, G = window.__grilla, c = id => G.cellsOf(C.FDEF.find(x => x.id === id), 0).join('x'), u = G.cellsOf(window.__capa.FDEF.find(x => x.id === 'mesatrab'), 1).join('x');
  return { mesa: c('mesatrab'), cama: c('cama1'), estante: c('estante'), compu: c('compu'), girada: u, cell: G.CELL }; });
T('1.0 la habitación mide cuadros enteros: las paredes caen justo en las líneas de la grilla', await p.evaluate(() => { const r = window.__grilla.room, w = (r[1] - r[0]) / .3, d = (r[3] - r[2]) / .3; return Math.abs(w - Math.round(w)) < 1e-6 && Math.abs(d - Math.round(d)) < 1e-6 ? [w, d].map(Math.round).join('x') : false; }) === '17x15');
T('1.1 cuadros de 30 cm; la mesa de trabajo ocupa 4×2, girada 2×4; cama 4×7, estantería 4×2', r.cell === .3 && r.mesa === '4x2' && r.girada === '2x4' && r.cama === '4x7' && r.estante === '4x2', r);
r = await p.evaluate(() => { const C = window.__capa, K = window.__casa; K.TUT.done = true; K.money = 900; K.cam.p[0] = -1.6; K.cam.p[2] = 2.0; K.cam.yaw = 0; K.cam.pitch = -.75; C.buyFurn('mesatrab'); return !!K.placing; });
await p.waitForTimeout(600);
for (const [x, z] of [[-1.6, 2.0], [-1.6, 1.3], [.6, 1.9], [-.4, 1.5], [1.4, .9]]) { await p.evaluate(([x, z]) => { const K = window.__casa; K.cam.p[0] = x; K.cam.p[2] = z; }, [x, z]); await p.waitForTimeout(500); if (await p.evaluate(() => window.__grilla.last && window.__grilla.last.ok)) break; }
const spot = await p.evaluate(() => [window.__casa.cam.p[0], window.__casa.cam.p[2]]);
await shot('1-piso');
r = await p.evaluate(() => { const o = window.__casa.placing.obj, G = window.__grilla, X0 = -2.55, Z0 = -2.25, ix = (o.x - X0) / .3 - 2, iz = (o.z - Z0) / .3 - 1; return { ix, iz, last: G.last, lines: true }; });
T('1.2 al ubicar, la pieza se encastra en cuadros enteros de la grilla', Math.abs(r.ix - Math.round(r.ix)) < 1e-6 && Math.abs(r.iz - Math.round(r.iz)) < 1e-6 && r.last.ok, r);
r = await p.evaluate(() => { const K = window.__casa; K.cam.p[0] = .3; K.cam.p[2] = .2; K.cam.yaw = 0; return 1; }); await p.waitForTimeout(600);
r = await p.evaluate(() => window.__grilla.last);
T('1.3 sobre una zona ocupada (la mesa de la impresora) marca que no entra', r.ok === false, r);
await p.evaluate(([x, z]) => { const K = window.__casa; K.cam.p[0] = x; K.cam.p[2] = z; }, spot); await p.waitForTimeout(600);
await p.keyboard.press('KeyE'); await p.waitForTimeout(400);
T('1.4 se coloca con E', await p.evaluate(() => !window.__casa.placing && window.__capa.FURN.some(f => f.def.id === 'mesatrab')));
const put = dx => p.evaluate(dx => { const C = window.__capa, K = window.__casa, t = C.FURN.find(f => f.def.id === 'mesatrab'); K.cam.p[0] = t.x + dx; K.cam.p[2] = t.z + 1.05; K.cam.yaw = 0; K.cam.pitch = -.85; window.__ty.huPlace(C.PRINTERS[0]); }, dx);
await put(.35); await p.waitForTimeout(900); await shot('2-mesa');
r = await p.evaluate(() => { const o = window.__casa.placing.obj; return { last: window.__grilla.last, ry: o.ry, rk: o.rk && o.rk.def.id }; });
T('2.1 una impresora cerca de la mesa se apoya en la grilla de arriba (2×2)', r.rk === 'mesatrab' && r.ry === .76 && r.last.cells.join() === '2,2' && r.last.ok, r);
await p.keyboard.press('KeyE'); await p.waitForTimeout(400); await put(-.35); await p.waitForTimeout(700);
r = await p.evaluate(() => window.__grilla.last);
T('2.2 entra una segunda al lado', r.ok && r.i === 0, r);
await p.keyboard.press('KeyE'); await p.waitForTimeout(400); await put(0); await p.waitForTimeout(700); await shot('2-llena');
r = await p.evaluate(() => window.__grilla.last);
T('2.3 una tercera ya no entra: la mesa está llena', r.ok === false, r);
for (const [x, z, y] of [[.6, .9, 1.57], [1.5, .6, 0], [-.2, .2, 3.14], [1.8, -.2, 1.57], [-.5, 1.1, 1.57], [1.2, 1.0, 3.14]]) { await p.evaluate(([x, z, y]) => { const K = window.__casa; K.cam.p[0] = x; K.cam.p[2] = z; K.cam.yaw = y; K.cam.pitch = -.6; }, [x, z, y]); await p.waitForTimeout(500); r = await p.evaluate(() => window.__grilla.last); if (r.ok && r.area) break; } await p.keyboard.press('KeyE'); await p.waitForTimeout(400);
T('2.4 en el piso, la impresora también ocupa 2×2 cuadros', r.area && r.cells.join() === '2,2' && r.ok && await p.evaluate(() => !window.__casa.placing), r);
r = await p.evaluate(() => { const K = window.__casa, C = window.__capa, t = C.FURN.find(f => f.def.id === 'mesatrab'); K.cam.p[0] = t.x; K.cam.p[2] = t.z + .75; window.__ty.grabFurn(); const g = K.placing && K.placing.obj; return { pl: g ? g.def.id : null, n: C.FURN.filter(f => f.u && f.rk === t).length }; });
await p.keyboard.press('KeyQ'); await p.waitForTimeout(300);
T('2.5 la mesa con impresoras no se mueve (se agarra la impresora, y Q la deja donde estaba)', r.pl !== 'mesatrab' && r.n === 2 && await p.evaluate(() => !window.__casa.placing && window.__capa.FURN.filter(f => f.u && f.rk && f.rk.def.id === 'mesatrab').length === 2), r);
/* pedidos: casillas de 1 cuadro */
r = await p.evaluate(() => { const K = window.__casa; K.cam.p[0] = 1.73; K.cam.p[2] = -.9; K.cam.yaw = 0; K.cam.pitch = -.25; return 1; });
await p.evaluate(() => { window.__ph.CARRY = { piece: { pr: { id: 'maceta', name: 'una maceta' } } }; }); await p.waitForTimeout(700); await shot('3-pedidos');
r = await p.evaluate(() => ({ ps: window.__grilla.ps, nx: window.__grilla.slotNext() }));
T('3.1 con un pedido en la mano, la estantería muestra sus casillas de 1 cuadro y la libre', r.ps === 1 && r.nx >= 0, r);
await p.evaluate(() => { window.__ph.CARRY = null; });
/* guardar y volver */
await p.evaluate(() => { window.__menu.act('quit'); }); await p.waitForTimeout(4500);
await p.waitForLoadState('load'); await p.waitForFunction(() => window.__menu && window.__menu.act, null, { timeout: 30000 });
await p.evaluate(() => window.__menu.act('cont')).catch(async () => { await p.waitForFunction(() => window.__menu && window.__menu.act, null, { timeout: 30000 }); await p.evaluate(() => window.__menu.act('cont')); }); await p.waitForTimeout(1500);
r = await p.evaluate(() => { const C = window.__capa, t = C.FURN.find(f => f.def.id === 'mesatrab'); return t ? C.FURN.filter(f => f.u && f.rk === t && Math.abs(f.ry - .76) < .01).length : -1; });
T('4.1 al guardar y volver, las impresoras siguen arriba de la mesa', r === 2, r);
T('sin errores', !errs.length, errs.slice(0, 3));
await b.close(); console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`); process.exit(bad ? 1 : 0);
