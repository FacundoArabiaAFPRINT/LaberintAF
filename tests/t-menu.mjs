// Menú de inicio: pantallas, opciones que se guardan, personaje (manos y mangas), dificultad, pausa y continuar.
// uso: node tests/t-menu.mjs [archivo]   (por defecto index.html). Capturas en .salidas/menu/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/index.html';
const DIR = OUT + '/menu'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1100, height: 640 } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
const shot = n => p.screenshot({ path: DIR + '/' + n + '.png' });
const click = async sel => { await p.click(sel); await p.waitForTimeout(250); };
const A = a => '#mnu [data-a="' + a + '"]', G = (g, v) => '#mnu [data-g="' + g + '"][data-v="' + v + '"]';
await p.goto('file://' + file); await p.waitForTimeout(3500);

/* 1. inicio */
let r = await p.evaluate(() => ({ menu: !document.getElementById('mnu').hidden, start: getComputedStyle(document.getElementById('start')).display, btns: [...document.querySelectorAll('#mnu .mbt')].map(b => b.textContent), started: window.__menu.MNU.open }));
T('1.1 arranca con el menú: Jugar, Opciones, Cómo se juega, Créditos; el cartel viejo no se ve', r.menu && r.start === 'none' && ['Jugar', 'Opciones', 'Cómo se juega', 'Créditos'].every(x => r.btns.includes(x)), r);
await shot('1-inicio');
r = await p.evaluate(() => { const C = window.__capa; return { pitch: C.cam.p[1] }; });
T('1.2 la cámara es la de primera persona (ojos a 1,55 m)', Math.abs(r.pitch - 1.55) < .3, r);
await p.keyboard.press('KeyN'); await p.waitForTimeout(150);
T('1.3 con el menú abierto las teclas no le llegan al juego (N no apaga el sonido)', await p.evaluate(() => document.getElementById('mute').textContent.startsWith('Sonido: sí')));

/* 2. opciones */
await click(A('opts')); await shot('2-opciones');
await p.$eval('#moVol', e => { e.value = '0.3'; e.dispatchEvent(new Event('input')); });
await p.$eval('#moSen', e => { e.value = '1.5'; e.dispatchEvent(new Event('input')); });
await p.$eval('#moFov', e => { e.value = '10'; e.dispatchEvent(new Event('input')); });
await click(G('q', 'baja')); await click(G('fps', '1')); await click(G('inv', '1')); await click(G('hud', '1'));
r = await p.evaluate(() => ({ o: JSON.parse(localStorage.getItem('capa_opts_v1')), fps: !document.getElementById('fps').hidden, hud: localStorage.getItem('capa_hud'), w: document.getElementById('gl').width }));
T('2.1 las opciones se guardan (volumen, sensibilidad, campo de visión, calidad, fps, invertir) y se aplican', r.o.vol === .3 && r.o.sens === 1.5 && r.o.fov === 10 && r.o.q === 'baja' && r.o.fps === 1 && r.o.inv === 1 && r.fps && r.hud === '1', r);
await p.waitForTimeout(400);
r = await p.evaluate(() => document.getElementById('gl').width / document.getElementById('gl').clientWidth);
T('2.2 calidad baja: un píxel por punto', r <= 1.01, r);
await p.reload(); await p.waitForTimeout(3500);
r = await p.evaluate(() => window.__menu.OPT);
T('2.3 al volver a abrir el juego siguen como las dejaste', r.vol === .3 && r.q === 'baja' && r.inv === 1, r);
await click(A('opts')); await click(A('reset'));
r = await p.evaluate(() => ({ o: window.__menu.OPT, hud: localStorage.getItem('capa_hud') }));
T('2.4 «Restablecer» las devuelve a como venían', r.o.vol === .8 && r.o.q === 'alta' && r.o.sens === 1 && !r.o.inv && !r.o.fps && r.hud === '0', r);
await click(A('back'));

/* 3. cómo se juega y créditos */
await click(A('help')); await shot('3-como-se-juega');
T('3.1 «Cómo se juega» lista los controles', (await p.$$('#mnu .mkeys kbd')).length >= 12);
await click(A('back')); await click(A('cred')); await shot('3-creditos');
T('3.2 créditos', await p.evaluate(() => document.getElementById('mnu').textContent.includes('AF PRINT 3D')));
await click(A('back'));

/* 4. personaje */
await click(A('new'));
await p.fill('#mnuNom', 'Nacho'); await click(G('trato', 'e')); await click(G('piel', '#6b4226')); await click(G('pein', 'rulos')); await click(G('pelo', '#ff4d6d'));
await click(G('gorra', 'lana')); await click(G('gorraC', '#2ec4b6')); await click(G('buzo', '#ff8c42'));
await shot('4-personaje');
r = await p.evaluate(() => ({ nm: document.getElementById('mnuNm').textContent, pj: window.__menu.MNU.pj, svg: (() => { const c = window.__menu.PV.c; return !!c && c.sp.skin === '#6b4226' && c.sp.hat === 'beanie' && c.sp.top === '#ff8c42' && !!document.getElementById('mnuCv'); })() }));
T('4.1 el nombre, la piel, el pelo, la gorra y el buzo cambian la vista previa', r.nm === 'Nacho' && r.svg && r.pj.pein === 'rulos' && r.pj.gorra === 'lana' && r.pj.buzo === '#ff8c42', r);
await click(A('rnd')); r = await p.evaluate(() => window.__menu.MNU.pj.nombre);
T('4.2 «Al azar» cambia el aspecto pero deja el nombre', r === 'Nacho', r);
await click(G('piel', '#6b4226')); await click(G('buzo', '#ff8c42'));

/* 5. dificultad y arranque */
await click(A('next')); await shot('5-dificultad');
T('5.1 tres dificultades', (await p.$$('#mnu .mdif')).length === 3);
await click(G('dif', 'bravo')); await click(A('play')); await p.waitForTimeout(1500);
r = await p.evaluate(() => { const C = window.__capa, M = window.__menu, h = M.PJN; const hx = c => '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  return { started: !document.getElementById('mnu').hidden ? 0 : 1, money: C.money, run: JSON.parse(localStorage.getItem('capa_run_v1')), crun: window.__crun, skin: [...new Set(h.skin.map(n => hx(n.c)))], buzo: [...new Set(h.buzo.map(n => hx(n.c)))], nSkin: h.skin.length, nBuzo: h.buzo.length,
    toast: [...document.querySelectorAll('.toast')].map(e => e.textContent) }; });
T('5.2 arranca la partida con la plata de «Bravo» ($10)', r.started && r.money === 10, r.money);
T('5.3 «Bravo»: los golpes duelen 1,5 y los chorros vienen antes', r.crun.dif === 'bravo' && r.crun.dano === 1.5 && r.crun.rob === .6, r.crun);
T('5.4 las manos y las mangas de primera persona (los dos brazos) toman la piel y el buzo elegidos', r.nSkin === 2 && r.nBuzo === 2 && r.skin.join() === '#6b4226' && r.buzo.join() === '#ff8c42', r);
T('5.5 se guarda el personaje de la partida', r.run.pj.nombre === 'Nacho' && r.run.dif === 'bravo', r.run);
T('5.6 te saluda por tu nombre', r.toast.some(t => /Bienvenide, Nacho/.test(t)) || await p.evaluate(() => [...document.querySelectorAll('.toast')].some(e => /Bienvenide, Nacho/.test(e.textContent))));
r = await p.evaluate(() => { const T = window.__ty; const h0 = T.TY ? 0 : 0; return null; });
await p.keyboard.press('KeyX'); await p.waitForTimeout(1500); await shot('5-manos');

/* 6. pausa */
await p.keyboard.press('KeyP'); await p.waitForTimeout(400);
const clk = () => p.evaluate(() => document.getElementById('clk').textContent);
const c0 = await clk(); await p.waitForTimeout(2500); const c1 = await clk();
r = await p.evaluate(() => ({ menu: !document.getElementById('mnu').hidden, paused: window.__menu.MNU.paused, btns: [...document.querySelectorAll('#mnu .mbt')].map(b => b.textContent) }));
T('6.1 P pausa: Seguir jugando, Opciones, Cómo se juega, Guardar y salir', r.menu && r.paused && r.btns.includes('Seguir jugando') && r.btns.some(x => x.startsWith('Salir al menú') || x === 'Guardar y salir al menú'), r);
T('6.2 en pausa el reloj del barrio no avanza', c0 === c1, [c0, c1]);
await shot('6-pausa');
await click(A('opts')); await click(A('back'));
T('6.3 desde la pausa, Opciones vuelve a la pausa', await p.evaluate(() => window.__menu.MNU.scr === 'pause'));
await click(A('resume'));
T('6.4 «Seguir jugando» vuelve al juego', await p.evaluate(() => document.getElementById('mnu').hidden && !window.__menu.MNU.paused && !document.getElementById('pzb').hidden));

/* 7. continuar */
T('6.5 en el tutorial, la pausa avisa que todavía no se guarda', await p.evaluate(() => { window.__menu.pause(1); const t = document.getElementById('mnu').textContent; window.__menu.pause(0); return /sin guardar/.test(t); }));
await p.evaluate(() => { window.__menu.TUT.done = true; window.__capa.money = 123; }); await p.waitForTimeout(200);
await p.evaluate(() => { window.__menu.act('quit'); }); await p.waitForTimeout(4500);
r = await p.evaluate(() => ({ btns: [...document.querySelectorAll('#mnu .mbt')].map(b => b.textContent), sv: (document.getElementById('mnuSv') || {}).textContent }));
T('7.1 con partida guardada: Continuar y Nueva partida, con lo guardado', r.btns.includes('Continuar') && r.btns.includes('Nueva partida') && /\$123/.test(r.sv || ''), r);
await shot('7-continuar');
await click(A('cont')); await p.waitForTimeout(1200);
r = await p.evaluate(() => ({ money: window.__capa.money, crun: window.__crun, menu: document.getElementById('mnu').hidden }));
T('7.2 «Continuar» sigue la partida con su plata y su dificultad', r.menu && r.money === 123 && r.crun.dif === 'bravo', r);
T('sin errores', !errs.length, errs.slice(0, 3));
await b.close(); console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`); process.exit(bad ? 1 : 0);
