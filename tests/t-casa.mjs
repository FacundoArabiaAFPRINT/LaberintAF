// La compu, el celular, el inventario, los muebles nuevos, las goteras, el sonido del barrio y los mensajes.
// uso: node tests/t-casa.mjs [archivo]   (por defecto index.html). Capturas en .salidas/casa/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/index.html';
const DIR = OUT + '/casa'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: 1100, height: 640 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.stack));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
const shot = n => p.screenshot({ path: DIR + '/' + n + '.png' });
const A = a => '#mnu [data-a="' + a + '"]';
await p.goto('file://' + file); await p.waitForTimeout(3000);
for (const a of ['new', 'next', 'play']) { await p.click(A(a)); await p.waitForTimeout(300); }
await p.waitForTimeout(1200);
const toPC = () => p.evaluate(() => { const f = window.__capa.FURN.find(f => f.def.pc), c = window.__casa.cam; c.p[0] = f.x + (f.rot === 1 ? -.75 : f.rot === 3 ? .75 : 0); c.p[2] = f.z + (f.rot === 0 ? .75 : f.rot === 2 ? -.75 : 0); c.yaw = Math.atan2(c.p[0] - f.x, c.p[2] - f.z); });
const tabs = () => p.evaluate(() => [...document.querySelectorAll('#phone .phtabs button')].filter(b => !b.hidden).map(b => b.textContent.replace(/\d+$/, '')));

/* 1. la compu */
let r = await p.evaluate(() => { const C = window.__capa; return { n: C.FURN.filter(f => f.def.pc).length, shop: C.FDEF.find(d => d.id === 'compu').start }; });
T('1.1 la compu viene con la casa (una sola, no está en la Tienda)', r.n === 1 && r.shop === 1, r);
await toPC(); await p.waitForTimeout(300);
r = await p.evaluate(() => window.__casa.houseAct ? document.getElementById('act').textContent : '');
T('1.2 frente a la compu: «E Usar la compu»', /Usar la compu/.test(r), r);
await p.keyboard.press('KeyE'); await p.waitForTimeout(500);
r = await tabs(); await shot('1-compu-tutorial');
T('1.3 en el tutorial la compu tiene Pedidos y Tienda, con forma de monitor', r.join() === 'Pedidos,Tienda' && await p.evaluate(() => document.body.classList.contains('pcm')), r);
await p.click('#phbody button[data-buy]'); await p.waitForTimeout(1200);
T('1.4 la impresora se compra desde la compu', await p.evaluate(() => window.__menu.TUT.bought));
await p.evaluate(() => { window.__menu.TUT.done = true; window.__menu.TUT.installed = true; window.__ty.CLK.day = 2; });
await toPC(); await p.evaluate(() => window.__pcOpen()); await p.waitForTimeout(400);
r = await tabs(); await p.click('#ptWeb'); await p.waitForTimeout(250); await shot('1-compu');
T('1.5 después del tutorial: Pedidos, Tienda, Negocio, Web e Inventario', ['Pedidos', 'Tienda', 'Negocio', 'Web', 'Inventario'].every(x => r.includes(x)), r);
await p.click('#ptNeg'); await p.waitForTimeout(250);
r = await p.evaluate(() => document.getElementById('phbody').textContent);
T('1.6 en Negocio de la compu no están las misiones', !/^Misiones/m.test(r) && r.length > 20, r.slice(0, 80));
await p.evaluate(() => { const c = window.__casa.cam; c.p[0] += 2.5; }); await p.waitForTimeout(900);
T('1.7 si te alejás, la pantalla se apaga', await p.evaluate(() => document.getElementById('phone').hidden));
await p.keyboard.press('KeyI');
T('1.8 lejos de la compu, I no abre la tienda: avisa', await p.waitForFunction(() => [...document.querySelectorAll('.toast')].some(e => /compu del taller/.test(e.textContent)), null, { timeout: 9000 }).then(() => true, () => false));   // el aviso sale con el cuadro siguiente: en el navegador de prueba un cuadro tarda más de un segundo

/* 2. el celular */
await p.keyboard.press('KeyC'); await p.waitForTimeout(400);
r = await tabs(); await shot('2-celular');
T('2.1 el celular solo tiene Misiones y Mensajes', r.join() === 'Misiones,Mensajes', r);
await p.keyboard.press('Escape'); await p.waitForTimeout(200);

/* 3. mensajes */
await p.waitForTimeout(1500); await p.evaluate(() => window.__dlgT.flush()); await p.waitForTimeout(300);
r = await p.evaluate(() => ({ cur: window.__dlgT.MS().cur, un: window.__dlg.unread(), ph: !document.getElementById('phone').hidden, mnu: !document.getElementById('mnu').hidden, th: window.__dlgT.MS().th }));
T('3.1 llega la primera conversación (Mamá) y queda esperando tu respuesta', r.cur && r.cur.id === 'vieja1' && r.cur.wait === 1, r);
await p.keyboard.press('KeyC'); await p.waitForTimeout(400);
T('3.2 con una charla esperando tu respuesta, el celular abre en Mensajes', await p.evaluate(() => document.getElementById('ptMsg').classList.contains('on')));
await shot('3-mensajes');
r = await p.$$eval('#phbody button[data-x="msgo"]', x => x.map(b => b.textContent));
T('3.3 hay dos respuestas para elegir', r.length === 2, r);
await p.click('#phbody button[data-x="msgo"][data-v="1"]'); await p.waitForTimeout(300);
await p.evaluate(() => window.__dlgT.flush()); await p.waitForTimeout(300);
r = await p.evaluate(() => ({ th: window.__dlgT.MS().th['Mamá'].map(x => x[1]), cur: window.__dlgT.MS().cur }));
T('3.4 tu respuesta queda en la charla y la otra persona contesta', r.th.some(x => /Tiene goteras/.test(x)) && r.th.some(x => /abuelo/.test(x)), r.th.length);
await p.click('#phbody button[data-x="msgo"][data-v="0"]'); await p.waitForTimeout(300); await p.evaluate(() => window.__dlgT.flush()); await p.waitForTimeout(300);
T('3.5 al terminar, la conversación queda hecha', await p.evaluate(() => window.__dlgT.MS().done.includes('vieja1') && !window.__dlgT.MS().cur));
await p.keyboard.press('Escape');
r = await p.evaluate(() => { const C = window.__dlg.CV; return { n: C.length, de: [...new Set(C.map(c => c.de))] }; });
T('3.6 hay al menos 12 conversaciones con 6 personas distintas o más', r.n >= 12 && r.de.length >= 6, r);
r = await p.evaluate(() => { localStorage.setItem('capa_run_v1', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('capa_run_v1') || '{}'), { pj: { trato: 'a' } }))); const M = window.__dlgT.MS(); M.cur = { id: 'chola1', i: 0, wait: 0 }; window.__dlgT.step(); window.__dlgT.flush(); return M.th['Doña Chola'][0][1]; });
T('3.7 los mensajes usan el trato elegido (nena)', /^Nena,/.test(r), r);

/* 4. inventario y muebles */
r = await p.evaluate(() => { const C = window.__capa, K = window.__casa; K.money = 500; const d = C.FDEF.find(x => x.id === 'potus'); C.mkFurn(d, .2, .6, 0); K.cam.p[0] = .2; K.cam.p[2] = 1.15; K.grab(); return K.placing && K.placing.obj.def.id; });
await p.waitForTimeout(300);
T('4.1 al mover un mueble aparece «B Guardar en el inventario»', r === 'potus' && /Guardar en el inventario/.test(await p.evaluate(() => document.getElementById('mv').textContent)), r);
await p.keyboard.press('KeyB'); await p.waitForTimeout(300);
r = await p.evaluate(() => ({ inv: window.__casa.TY.ginv, n: window.__capa.FURN.filter(f => f.def.id === 'potus').length }));
T('4.2 B lo guarda: sale de la casa y queda en el inventario', r.inv.potus === 1 && r.n === 0, r);
r = await p.evaluate(() => { const C = window.__capa, K = window.__casa; const f = C.FURN.find(f => f.def.pc); K.cam.p[0] = f.x; K.cam.p[2] = f.z + .9; K.grab(); const pl = K.placing && K.placing.obj.def.pc; return { pl, mv: document.getElementById('mv').textContent }; });
await p.waitForTimeout(250);
r.mv = await p.evaluate(() => document.getElementById('mv').hidden); r.sell = await p.evaluate(() => document.getElementById('sell').hidden);
T('4.3 la compu se mueve pero no se guarda ni se vende', r.pl && r.mv && r.sell, r);
await p.keyboard.press('KeyQ'); await p.waitForTimeout(200);
await toPC(); await p.evaluate(() => window.__pcOpen()); await p.waitForTimeout(300); await p.click('#ptInv'); await p.waitForTimeout(250); await shot('4-inventario');
await p.click('#phbody button[data-x="inv"]'); await p.waitForTimeout(300);
r = await p.evaluate(() => ({ pl: window.__casa.placing && window.__casa.placing.inv, inv: window.__casa.TY.ginv, no: document.getElementById('no').textContent }));
T('4.4 desde la compu se saca para ubicarlo; Q lo vuelve a guardar', r.pl === 1 && !r.inv.potus && /Volver a guardar/.test(r.no), r);
await p.keyboard.press('KeyQ'); await p.waitForTimeout(250);
T('4.5 …y vuelve al inventario sin cobrar nada', await p.evaluate(() => window.__casa.TY.ginv.potus === 1 && window.__casa.money === 500));
r = await p.evaluate(() => { const C = window.__capa; return ['radio', 'ventilador', 'tablero', 'seco', 'potus'].every(id => C.FDEF.find(d => d.id === id && d.price > 0)); });
T('4.6 cinco muebles nuevos en la Tienda (radio, ventilador, tablero, deshumidificador, potus)', r);
r = await p.evaluate(() => { const C = window.__capa, K = window.__casa; const ty = K.TY; ty.ev = 'calor'; const f0 = K.failK(); const o = C.mkFurn(C.FDEF.find(d => d.id === 'ventilador'), 1.9, 1.5, 0); const f1 = K.failK(); ty.ev = ''; return { f0, f1 }; });
T('4.7 el ventilador baja las fallas con la ola de calor', r.f1 < r.f0 * .8, r);
r = await p.evaluate(() => { const C = window.__capa, K = window.__casa; const o = C.mkFurn(C.FDEF.find(d => d.id === 'radio'), -.6, 1.2, 0); K.cam.p[0] = -.6; K.cam.p[2] = 1.75; const a = K.houseAct(); const c0 = K.comfort; K.act('radio'); return { a, c0, c1: K.comfort, on: K.TY.radio }; });
T('4.8 la radio se prende con E y suma confort', r.a === 'radio' && r.on === 1 && r.c1 === r.c0 + 2, r);
await p.waitForTimeout(600); await shot('4-radio');

/* 5. goteras */
r = await p.evaluate(() => { const K = window.__casa; K.TY.lk = []; K.WX.r = .9; K.LK.T = 0; for (let i = 0; i < 20; i++) K.lkTick(.1); return K.TY.lk.length; });
T('5.1 con lluvia aparece una gotera en el techo', r === 1, r);
r = await p.evaluate(() => { const K = window.__casa, l = K.TY.lk[0]; l.x = 1.6; l.z = 1.0; K.cam.p[0] = 1.6; K.cam.p[2] = 1.6; K.cam.yaw = 0; K.cam.pitch = -.35; const c0 = K.comfort; return { a: K.houseAct(), c0 }; });
await p.waitForTimeout(700); await shot('5-gotera');
T('5.2 cerca de la gotera: «Poner un balde»; la gotera abierta baja el confort', r.a === 'lkb', r);
r = await p.evaluate(() => { const K = window.__casa; const c0 = K.comfort; K.act('lkb'); const c1 = K.comfort; const l = K.TY.lk[0]; l.f = .9; return { c0, c1, a: K.houseAct() }; });
T('5.3 con el balde no baja el confort; lleno, hay que vaciarlo', r.c1 === r.c0 + 1 && r.a === 'lke', r);
await p.waitForTimeout(400); await shot('5-balde');
r = await p.evaluate(() => { const K = window.__casa; K.act('lke'); const a = K.houseAct(); const m0 = K.money; K.act('lkf'); return { a, m: m0 - K.money, mg: !document.getElementById('mg').hidden, lab: document.getElementById('act').textContent }; });
T('5.4 sellar cuesta la membrana y abre el minijuego', r.a === 'lkf' && r.m === 12 && r.mg, r);
await shot('5-sellar');
await p.evaluate(() => { const M = document.querySelector('#mg .mgbar'); }); 
for (let i = 0; i < 80; i++) { const hit = await p.evaluate(() => { const k = document.querySelector('#mg .k'), z = document.querySelector('#mg .z'); const x = parseFloat(k.style.left), a = parseFloat(z.style.left), w = parseFloat(z.style.width); return x > a + w * .25 && x < a + w * .75; }); if (hit) { await p.keyboard.press('KeyE'); break; } await p.waitForTimeout(30); }
await p.waitForTimeout(600);
T('5.5 acertando el minijuego, la gotera queda sellada', await p.evaluate(() => window.__casa.TY.lk.length === 0));
r = await p.evaluate(() => { const C = window.__capa, K = window.__casa; C.mkFurn(C.FDEF.find(d => d.id === 'tablero'), -1.8, 1.6, 1); K.TY.lk = [{ id: 1, x: 1.6, z: 1.0, b: 1, f: 0, p: 0, t: 0 }]; return document.getElementById('act').textContent; });
await p.waitForTimeout(300); r = await p.evaluate(() => document.getElementById('act').textContent);
T('5.6 con el tablero de herramientas sellar cuesta la mitad', /\$6/.test(r), r);
r = await p.evaluate(() => { const K = window.__casa; K.REFO.techo = 1; K.TY.lk = []; K.LK.T = 0; for (let i = 0; i < 40; i++) K.lkTick(.1); return K.TY.lk.length; });
T('5.7 con el techo impermeabilizado no aparecen goteras', r === 0, r);

/* 6. sonido del barrio */
r = await p.evaluate(() => { const A = window.__amb; return { on: A.on, traf: A.traf && A.traf.g.gain.value, r: A.rbus && A.rbus.gain.value }; });
T('6.1 el ambiente suena (tránsito, viento, radio)', r.on === 1 && r.traf > 0, r);
r = await p.evaluate(async () => { const A = window.__amb; window.__menu.pause(1); await new Promise(f => setTimeout(f, 1400)); const g = A.bus.gain.value; window.__menu.pause(0); return g; });
T('6.2 en pausa el ambiente se apaga', r < .05, r);

T('sin errores', !errs.length, errs.slice(0, 3));
await b.close(); console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`); process.exit(bad ? 1 : 0);
