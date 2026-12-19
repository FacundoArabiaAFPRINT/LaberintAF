// La interfaz (parte 7 de los gráficos): una sola hoja de estilo de historieta, letras adentro del archivo, HUD, menú con el
// personaje de verdad, celular, compu, mapa, habilidades, inventario, banco, locales y fin del día.
// uso: node tests/t-interfaz.mjs [archivo]   (por defecto prueba.html). Capturas en .salidas/interfaz/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/prueba.html';
const DIR = OUT + '/interfaz'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const p = await ctx.newPage(); const errs = [], afuera = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); afuera.push(u); return r.abort(); });
const shot = n => p.screenshot({ path: DIR + '/' + n + '.png' });
const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms);
const INK = 'rgb(21, 16, 31)';
/* espera n cuadros de verdad (el HUD se acomoda en el cuadro, no en __ty.step) */
const fr = async n => { const f0 = await ev(() => window.__capa.FPV.fn); await p.waitForFunction(([f0, n]) => window.__capa.FPV.fn >= f0 + n, [f0, n || 3], { timeout: 90000 }).catch(() => {}); };
/* cómo está dibujada una caja: borde, fondo, sombra y letra */
const caja = sel => ev(sel => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect();
  return { bc: c.borderTopColor, bw: parseFloat(c.borderTopWidth), bg: c.backgroundColor + ' ' + c.backgroundImage.slice(0, 40), sh: c.boxShadow, ff: c.fontFamily.split(',')[0].replace(/["']/g, ''), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), vis: r.width > 0 && c.visibility !== 'hidden' && +c.opacity > .5 }; }, sel);
const letra = sel => ev(sel => { const e = document.querySelector(sel); return e ? getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '') : null; }, sel);
const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
await p.goto('file://' + file); await w(3500);
let r;

/* 1. el sistema */
r = await ev(async () => { await document.fonts.ready; const cs = getComputedStyle(document.documentElement), v = k => cs.getPropertyValue(k).trim();
  return { ban: document.fonts.check('24px Bangers'), fre: document.fonts.check('600 16px Fredoka'), caras: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')),
    links: document.querySelectorAll('link[rel=stylesheet],link[rel=preconnect]').length, ink: v('--ink'), paper: v('--paper'), disp: v('--display').slice(0, 9), body: v('--body').slice(0, 9), tk: v('--tk').length > 40, raya: v('--raya').length > 20 }; });
T('1.1 las dos letras (Bangers y Fredoka) van adentro del archivo: cargan sin internet', r.ban && r.fre && r.caras.includes('Bangers') && r.caras.includes('Fredoka') && r.links === 0, r);
T('1.2 no se pide nada afuera del archivo', afuera.length === 0, afuera.slice(0, 3));
T('1.3 la hoja define la tinta, el papel, las dos letras, el contorno de letra y el rayado', r.ink === '#15101f' && r.paper === '#fff6d6' && /Bangers/.test(r.disp) && /Fredoka/.test(r.body) && r.tk && r.raya, r);
r = await ev(() => { const h = document.documentElement.innerHTML; return { h2css: /const H2CSS=/.test(h), story: /css\.textContent='#story\{/.test(h), gf: /fonts\.googleapis/.test(h) }; });
T('1.4 los estilos que el juego inyectaba sueltos ahora están en la hoja', !r.h2css && !r.story && !r.gf, r);

/* 2. el menú */
await shot('1-inicio');
r = await ev(() => { const h = document.querySelector('#mnu h1'), c = getComputedStyle(h), bt = [...document.querySelectorAll('#mnu .mbt')];
  return { txt: h.textContent, ff: c.fontFamily.split(',')[0].replace(/["']/g, ''), fs: parseFloat(c.fontSize), sh: c.textShadow.split('rgb').length - 1, btn: bt.map(x => x.textContent), bff: getComputedStyle(bt[0]).fontFamily.split(',')[0].replace(/["']/g, ''), bbc: getComputedStyle(bt[0]).borderTopColor }; });
T('2.1 el título va en letra de historieta con contorno de tinta y los botones con borde de tinta', /CAPA/.test(r.txt) && r.ff === 'Bangers' && r.fs >= 60 && r.sh >= 8 && r.bff === 'Bangers' && r.bbc === INK && r.btn.length >= 4, r);
const emo = {};
for (const s of ['main', 'opts', 'help', 'cred']) { await ev(s => { const M = window.__menu; if (s === 'main') { while (M.MNU.scr !== 'main') M.act('back'); } else { while (M.MNU.scr !== 'main') M.act('back'); M.act(s); } }, s); await w(150); emo[s] = await ev(() => document.getElementById('mnu').textContent); }
await ev(() => { const M = window.__menu; M.act('back'); M.act('help'); }); await w(200);
r = { emo: Object.keys(emo).filter(k => EMO.test(emo[k])), cel: /Celular: misiones y mensajes/.test(emo.help), compu: /Frente a la compu/.test(emo.help), viejo: /Ver todo el HUD|pedidos, tienda, mensajes/.test(emo.help), teclas: await ev(() => [...document.querySelectorAll('#mnu .mkeys kbd')].map(k => k.textContent).includes('Clic derecho')) };
await shot('2-como-se-juega');
T('2.2 la ayuda está al día (celular: misiones y mensajes; la compu; sin el Tab viejo) y «Clic derecho» es una sola tecla', r.cel && r.compu && !r.viejo && r.teclas, r);
await ev(() => { const M = window.__menu; M.act('back'); M.act('new'); });
await p.waitForFunction(() => window.__menu.PV.n >= 3, null, { timeout: 90000 }).catch(() => {});
r = await ev(() => { const M = window.__menu, P = M.PV, c = P.c, C = window.__capa, cv = document.getElementById('mnuCv'), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data, S = new Set();
  for (let i = 0; i < d.length; i += 4 * 97) S.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4));
  const hd = c.head.w, ft = c.root.w;
  return { hay: !!c, enLista: C.BODL.includes(c), n: P.n, colores: S.size, alto: +(hd[13] - ft[13]).toFixed(2), cabezas: +((hd[13] - ft[13] + .236) / .236).toFixed(1), svg: !!document.querySelector('#mnuPv svg'), sinEmo: !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.getElementById('mnu').textContent), ico: document.querySelectorAll('#mnu .mbt svg.mico').length, cls: document.getElementById('mnu').className }; });
T('2.3 «Tu personaje» muestra el personaje de verdad (cuerpo 3D de proporciones reales), no un muñeco cabezón', r.hay && r.enLista && !r.svg && r.n >= 3 && r.colores > 12 && r.alto > 1.4 && r.alto < 1.65 && r.cabezas > 6.8 && r.cabezas < 8.2, r);
T('2.4 sin emojis: los íconos del menú están dibujados', r.sinEmo && r.ico >= 1, r);
await shot('3-personaje');
r = await ev(async () => { const M = window.__menu, n0 = M.PV.n, c0 = M.PV.c; M.pick('pein', 'rapado'); M.pick('gorra', 'vincha'); M.pick('gorraC', '#2ec4b6'); M.pick('piel', '#6b4226'); M.pick('buzo', '#ff4d6d');
  const c = M.PV.c, B = c.body, PI = 5 * 3, rgb = a => [0, 1, 2].map(i => Math.round(B.pal[a + i] * 255));
  return { otro: c !== c0, muerto: !!c0.dead, hat: c.sp.hat, ex: c.sp.ex, vincha: B.draws.some(d => d.n === 'vincha'), skin: c.sp.skin, top: c.sp.top, palSkin: rgb(0), palHat: rgb(PI) }; });
T('2.5 lo que elegís arma otro cuerpo: rapado, vincha de color, piel y buzo', r.otro && r.muerto && r.hat === 'buzz' && /vincha/.test(r.ex) && r.vincha && r.skin === '#6b4226' && r.top === '#ff4d6d' && Math.abs(r.palHat[0] - 0x2e) < 40 && r.palHat[1] > 150, r);
await ev(() => { window.__n0 = window.__menu.PV.n; }); await p.waitForFunction(() => window.__menu.PV.n >= window.__n0 + 2, null, { timeout: 90000 }).catch(() => {});
await shot('4-personaje-vincha');
r = await ev(() => { const M = window.__menu, C = window.__capa, cam0 = [C.cam.p[0], C.cam.p[2]], n0 = C.BODL.length; M.act('next'); return { cam0, n0, n1: C.BODL.length, c: M.PV.c, cam1: [C.cam.p[0], C.cam.p[2]], dif: document.querySelectorAll('#mnu .mdif').length, ic: document.querySelectorAll('#mnu .mdif svg.mico').length }; });
T('2.6 al salir de esa pantalla el personaje se va y la cámara vuelve a su lugar; la dificultad tiene sus tres tarjetas con ícono dibujado', r.c === null && r.n1 === r.n0 - 1 && r.cam1[1] !== r.cam0[1] && r.dif === 3 && r.ic === 3, r);
await shot('5-dificultad');

/* 3. el HUD */
await ev(() => window.__menu.act('play'));
await p.waitForFunction(() => { const Tt = window.__ty.TY, S = window.__mochila && window.__mochila.I(); return Tt.guns && Tt.guns.minigun && S && S.seen && S.seen.tapa; }, null, { timeout: 60000 }).catch(() => {}); await w(4000);
await ev(() => { window.__ty.wxSet(.15, 0, 0); window.__ty.CLK.min = 11 * 60; const c = window.__capa.cam; c.p[0] = .2; c.p[2] = .3; c.yaw = 0; c.pitch = -.05; window.__ty.H2.call = 999; window.__ty.step(3, .05); }); await w(900);
r = { go: await ev(() => document.body.classList.contains('go')), clk: await caja('#clk'), money: await letra('#money'), obj: await caja('#obj'), lvl: await caja('#lvl'), pz: await caja('#pzb') };
r.blur = await ev(() => { const c = getComputedStyle(document.getElementById('clk')); return (c.backdropFilter || c.webkitBackdropFilter || '') + ' ' + c.borderTopLeftRadius; });
T('3.1 el HUD: la plata en la letra redonda, el reloj y los botones en placas de vidrio esmerilado redondeadas (sin tinta gruesa)', r.go && r.money === 'Fredoka' && r.clk && r.clk.bw <= 1.5 && /rgba\(24, 19, 38/.test(r.clk.bg) && /blur/.test(r.blur) && r.pz && r.pz.bw <= 1.5, r);
await shot('6-hud-todo');
await fr(3); r = { todo: await ev(() => document.querySelectorAll('#hud .z').length) };
await ev(() => { const H2 = window.__ty.H2; H2.call = 0; for (const k in H2.H) H2.H[k] = 0; }); await fr(4); r.quieto = await ev(() => document.querySelectorAll('#hud .z').length);
await ev(() => { window.__ty.H2.call = 999; }); await fr(4); r.vuelve = await ev(() => document.querySelectorAll('#hud .z').length);
T('3.2 sigue siendo dinámico: quieto se apagan datos y vuelven cuando hacen falta', r.quieto > r.todo && r.vuelve <= r.todo, r);
r = await ev(() => { window.__ui.toast('Pedido entregado: +$45', false, 20000); window.__ui.toast('Se cortó la luz', true, 20000); window.__ty.step(2, .05); const t = [...document.querySelectorAll('.toast')].map(e => { const c = getComputedStyle(e); return { bw: parseFloat(c.borderTopWidth), bg: c.backgroundColor, rd: parseFloat(c.borderTopLeftRadius), ff: c.fontFamily.split(',')[0].replace(/["']/g, '') }; }); return t; }); await w(900);
T('3.3 los avisos son tarjetas de vidrio redondeadas (el malo, en rojo)', r.length >= 2 && r.every(t => t.bw <= 1.5 && t.rd >= 10) && /rgba\(150, 20, 46/.test(r[r.length - 1].bg), r);
await shot('7-avisos');
r = await ev(() => { const d = document.createElement('div'); d.className = 'mb'; d.textContent = 'x'; document.body.appendChild(d); const a = getComputedStyle(d).borderTopWidth, e = document.createElement('div'); e.className = 'bb'; document.body.appendChild(e); const h = getComputedStyle(e).height, o = getComputedStyle(e).overflow; d.remove(); e.remove(); return { mb: a, bb: h, o }; });
T('3.4 los estilos de cada parte no se pisan (una «.mb» o «.bb» suelta no hereda el menú ni la barra del jefe)', r.mb === '0px' && r.o === 'visible', r);
r = await ev(() => { const C = window.__capa; window.__ty.TY.gun = 'glock'; if (!C.GUN.on) C.toggleGun(); window.__armas.look(); window.__ty.step(3, .05); const a = document.getElementById('amm'), m = document.getElementById('mira'), n = a && a.querySelector('b,.n,span') || a;
  const o = { amm: a && !a.hidden, mira: m && !m.hidden, ff: a ? getComputedStyle(a.firstElementChild || a).fontFamily.split(',')[0].replace(/["']/g, '') : '', txt: a ? a.textContent : '' }; C.toggleGun(); return o; });
T('3.5 con el arma afuera: contador de balas en la letra redonda y punto de mira', r.amm && r.mira && r.ff === 'Fredoka' && /\d/.test(r.txt), r);

/* 4. las pantallas */
await ev(() => { window.__ty.H2.call = 0; document.getElementById('phb').click(); }); await w(600);
r = { ph: await caja('#phone'), tabs: await ev(() => [...document.querySelectorAll('#phone .phtabs button')].filter(x => !x.hidden && x.offsetParent).map(x => x.id)) };
await ev(() => document.getElementById('ptMsg').click()); await w(300);
r.msg = await ev(() => { const m = document.querySelector('#phbody .mb'); if (!m) return null; const c = getComputedStyle(m); return { bw: c.borderTopWidth, mh: c.maxHeight, sh: c.boxShadow.slice(0, 22) }; });
T('4.1 el celular: marco de tinta, solo Misiones y Mensajes, y los globos de los mensajes no heredan la caja del menú', r.ph && r.ph.bc === INK && r.tabs.join() === 'ptMis,ptMsg' && (!r.msg || r.msg.mh === 'none'), r);
await shot('8-celular'); await ev(() => document.getElementById('phx').click()); await w(250);
await ev(() => { const C = window.__capa, f = C.FURN.find(f => f.def.pc), c = C.cam, q = f.rect; c.p[0] = (q[0] + q[1]) / 2; c.p[2] = q[3] + .5 > 2.0 ? q[2] - .5 : q[3] + .5; window.__pcOpen(); }); await w(600);
r = await ev(() => { const tabs = [...document.querySelectorAll('#phone .phtabs button')].filter(x => !x.hidden && x.offsetParent).map(x => x.id); document.getElementById('ptEmp').click(); const a = document.getElementById('ptEmp').classList.contains('on'); document.getElementById('ptTie').click();
  return { tabs, pcm: document.body.classList.contains('pcm'), emp1: a, emp2: document.getElementById('ptEmp').classList.contains('on'), tie: document.getElementById('ptTie').classList.contains('on'), acts: getComputedStyle(document.getElementById('acts')).opacity }; });
T('4.2 la compu: sus ocho pestañas (con Ventas y Jefe), y al cambiar de pestaña «Empresa» ya no queda marcada', r.pcm && r.tabs.length === 8 && r.tabs.includes('ptVen') && r.tabs.includes('ptJefe') && r.emp1 && !r.emp2 && r.tie, r);
await ev(() => document.getElementById('ptEmp').click()); await w(300); await shot('9-compu-empresa');
r = await ev(() => { const s = document.querySelector('#phbody svg'); if (!s) return null; const h = s.outerHTML; return { tinta: (h.match(/stroke="#15101f"/g) || []).length, viejo: /#c8cfe6|#3a6ea5|#2ec46b/.test(h) }; });
T('4.3 el gráfico de la empresa está dibujado con tinta', r && r.tinta >= 2 && !r.viejo, r);
await ev(() => document.getElementById('phx').click()); await w(250); await ev(() => { const c = window.__capa.cam; c.p[0] = .2; c.p[2] = .3; });
const ventana = async (abre, sel, cierra, nombre) => { await ev(abre); await w(500); const c = await caja(sel), h = await ev(sel => { const e = document.querySelector(sel + ' h2'); return e ? getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '') : ''; }, sel); await shot(nombre); await ev(cierra); await w(250); return { c, h }; };
const V = {};
V.hab = await ventana(() => document.getElementById('skb').click(), '#skills .skbox', () => document.getElementById('skx').click(), '10-habilidades');
V.tienda = await ventana(() => window.__capa.toggleShop(true), '#shop .shopbox', () => window.__capa.toggleShop(false), '11-tienda');
V.kiosco = await ventana(() => window.__ui.openCP('kiosco'), '#cp .shopbox', () => document.getElementById('cpx').click(), '12-kiosco');
V.banco = await ventana(() => window.__ui.openCP('banco3d'), '#cp .shopbox', () => document.getElementById('cpx').click(), '13-banco');
r = Object.keys(V).map(k => ({ k, ok: !!V[k].c && V[k].c.bc === INK && V[k].c.bw >= 3 && V[k].c.sh !== 'none' && V[k].h === 'Bangers' && V[k].c.x >= 0 && V[k].c.y >= 0 && V[k].c.x + V[k].c.w <= 1280 && V[k].c.y + V[k].c.h <= 720 }));
T('4.4 habilidades, tienda, kiosco y banco: la misma ventana de papel con tinta, sombra dura y título de historieta, entera en la pantalla', r.every(x => x.ok), r.filter(x => !x.ok).map(x => [x.k, V[x.k]]));
await p.keyboard.press('Tab'); await w(600);
r = await ev(() => { const m = document.getElementById('mochila'), bx = m && m.querySelector('.mbx,.box,div'), bb = m && m.querySelector('.bb'), sv = m && m.querySelector('.pj svg, svg'), c = bb ? getComputedStyle(bb) : null, rb = bb ? bb.getBoundingClientRect() : null;
  return { abre: m && !m.hidden, bbH: rb ? Math.round(rb.height) : 0, bbO: c ? c.overflow : '', bbT: bb ? bb.textContent : '', vb: sv ? sv.getAttribute('viewBox') : '', sl: m ? m.querySelectorAll('.sl').length : 0 }; });
T('4.5 el inventario: casillas, figura de cuerpo entero y el botón del Banco entero y sin emoji', r.abre && r.sl >= 6 && r.bbH >= 26 && !EMO.test(r.bbT) && /Banco/.test(r.bbT), r);
await shot('14-inventario'); await p.keyboard.press('Tab'); await w(300);

/* 5. la calle: mapa chico y mapa grande */
await ev(() => window.__capa.goZone(1)); await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 30000 }); await w(2500);
r = await ev(() => { window.__ty.H2.call = 999; window.__ty.step(3, .05); const cv = document.getElementById('mini'); if (!cv) return null; const c = getComputedStyle(cv), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data; let tinta = 0, claro = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; if (d[i] < 40 && d[i + 1] < 40 && d[i + 2] < 50) tinta++; else if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 230) claro++; }
  return { bc: c.borderTopColor, bg: c.backgroundColor, tinta, claro, vis: cv.offsetParent !== null || c.position === 'fixed' }; });
T('5.1 el mapa chico es de papel (en su marco de vidrio): calles claras con borde de tinta', r && r.tinta > 150 && r.claro > 150, r);
await shot('15-calle');
await ev(() => { const Tt = window.__ty; Tt.WN.lv = 3; Tt.WN.kills = 3; Tt.WN.seenT = 1e9; /* recién visto: si no, la búsqueda se vence sola */ }); await fr(3);
r = await ev(() => { const Tt = window.__ty, e = document.getElementById('want'); const o = e ? { z: e.classList.contains('z'), on: e.querySelectorAll('i.on').length, c: getComputedStyle(e.querySelector('i.on') || e).color } : null; Tt.WN.lv = 0; Tt.WN.kills = 0; Tt.WN.seenT = -1e9; return o; }); await fr(2);
T('5.2 buscado por la policía: tres estrellas prendidas en amarillo', r && !r.z && r.on === 3 && /(255, 210, 63|168, 134, 42)/.test(r.c), r);
V.mapa = await ventana(() => window.__capa.toggleMap(true), '#map .mapbox', () => window.__capa.toggleMap(false), '16-mapa');
T('5.3 el mapa del barrio abre en su ventana de papel', V.mapa.c && V.mapa.c.bc === INK && V.mapa.c.w > 500, V.mapa);

/* 6. en una ventana chica todo sigue entrando */
await p.setViewportSize({ width: 820, height: 480 }); await w(700); await ev(() => { window.__ty.H2.call = 999; window.__ty.step(3, .05); }); await w(400);
r = await ev(() => { const fuera = []; for (const e of document.querySelectorAll('#hud .chip, #hud #lvl, #hud #mini, #acts .chip')) { if (e.classList.contains('z') || e.hidden) continue; const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .2) continue; const q = e.getBoundingClientRect(); if (!q.width) continue; if (q.left < -2 || q.top < -2 || q.right > innerWidth + 2 || q.bottom > innerHeight + 2) fuera.push((e.id || e.className) + ' ' + [q.left, q.top, q.right, q.bottom].map(Math.round).join(',')); } return fuera; });
T('6.1 en 820 × 480 ningún dato del HUD queda afuera de la pantalla', r.length === 0, r);
await shot('17-chica');
await p.keyboard.press('KeyP'); await w(500);
r = await caja('#mnu .mb');
T('6.2 la pausa entra entera en la ventana chica', r && r.x >= 0 && r.y >= 0 && r.x + r.w <= 820 && r.y + r.h <= 480 && r.bc === INK, r);
await shot('18-pausa-chica');
await ev(() => window.__menu.pause(0));

T('sin errores', !errs.length, errs.slice(0, 3));
await b.close(); console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`); process.exit(bad ? 1 : 0);
