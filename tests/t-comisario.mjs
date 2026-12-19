// El Comisario cae: escena con el motor del juego. Te agachás junto a él, te llevás su AK-47, un brillo en una terraza, el tiro del
// francotirador, caés, todo negro y aparecés en tu casa con el AK-47 (Facu, diciembre 2026: «al matar al comisario te dan su arma en una
// animación, te dan 1 tiro desde un francotirador y aparecés en tu casa»). También: Esc la salta y deja todo igual.
// uso: node tests/t-comisario.mjs [archivo]   (por defecto prueba.html: npm run build:prueba). Capturas en .salidas/comisario/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/prueba.html';
const DIR = OUT + '/comisario'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 360) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1100, height: 640 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await p.goto('file://' + file); await p.waitForTimeout(2500);
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(6000);
const st = () => p.evaluate(() => { const C = window.__capa, Ty = window.__ty, I = window.__intro, A = Ty.TY.arm || {};
  return { zone: C.ZONE, on: I.on, stage: I.stage, ak: !!(Ty.TY.guns && Ty.TY.guns.ak47), gun: Ty.TY.gun, fp: !!C.GUN.on, plano: A.plano || 0, pp: A.pp || null, hp: Math.round(Ty.TY.hp), min: Math.round(Ty.CLK.min),
    hit: I.el.classList.contains('hit'), dark: I.el.classList.contains('dark'), cin: document.body.classList.contains('cin'), log: I.log.slice(-8), y: +C.cam.p[1].toFixed(2),
    avisos: [...document.querySelectorAll('.toast')].map(e => e.textContent) }; });
/* a la calle, sin el AK-47, con la Glock en la mano y El Comisario adelante */
const pelea = async () => {
  await p.evaluate(() => { const Ty = window.__ty; if (Ty.TY.guns) delete Ty.TY.guns.ak47; const A = Ty.TY.arm || (Ty.TY.arm = {}); A.plano = 0; A.pp = null; A.akT = 0; Ty.TY.gun = 'glock'; window.__armas.look(); window.__capa.goZone(1); });
  await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 30000 }); await p.waitForTimeout(600);
  return p.evaluate(() => { const C = window.__capa, Ty = window.__ty, q = C.PLACES.find(q => q.k === 'banco') || C.PLACES[0];
    C.cam.p[0] = C.CX + q.x + q.nx * 6; C.cam.p[2] = q.z + q.nz * 6; C.cam.p[1] = 1.72; Ty.step(1, .05);
    Ty.WN.cmsDone = 0; Ty.WN.cms = null; Ty.WN.lv = 5; Ty.WN.tgt = [C.cam.p[0] - C.CX, C.cam.p[2]];
    let c = Ty.cmsNew(), real = !!c;
    /* sin persecución armada no hay puntos de aparición: un Comisario parado adelante alcanza (la caída usa dónde está) */
    if (!c) c = { root: { p: [0, 0, 0], fr: 1 }, cms: 1, state: 'shot' };
    c.root.p[0] = C.cam.p[0] + Math.sin(C.cam.yaw) * -4; c.root.p[2] = C.cam.p[2] + Math.cos(C.cam.yaw) * -4; if (c.path) c.path = []; window.__intro.k = 3;
    if (real) { c.hp = .5; Ty.wnHit(c); } else window.__armas.cmsDown(c);
    return { st: c.state, cms: !!c.cms, real }; }); };
const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 90000)) { const s = await st(); if (f(s)) return s; await p.waitForTimeout(250); } return await st(); };

/* 1. la escena entera */
let r = await pelea();
T('1.1 El Comisario cae', r && r.st === 'shot' && r.cms, r);
let s = await until(s => s.on && s.stage === 'comisario', 15000);
T('1.2 arranca la escena (franjas de cine, sin HUD, sin teclas al juego)', s.on === 1 && s.stage === 'comisario' && s.cin, s);
s = await until(s => s.log.some(l => /Pesa más/.test(l)));
await p.waitForTimeout(500); await p.screenshot({ path: DIR + '/1-su-ak47.png' });
s = await st();
T('1.3 te agachás junto a él y te llevás su AK-47: en la mano, sin plano que imprimir', s.ak && s.gun === 'ak47' && s.fp && s.plano === 1 && !s.pp, s);
s = await until(s => s.log.some(l => /brillo/.test(l)));
await p.waitForTimeout(300); await p.screenshot({ path: DIR + '/2-el-brillo.png' });
const fx = await p.evaluate(() => (window.__fx.log || {}).mira || 0);
T('1.4 un brillo en una terraza, lejos (el francotirador)', s.log.some(l => /brillo/.test(l)) && fx > 0, { fx });
s = await until(s => s.hit, 30000);
await p.screenshot({ path: DIR + '/3-el-tiro.png' });
const bala = await p.evaluate(() => { const B = window.__armas.CMSC.bala; return B ? Math.hypot(B[0][0] - B[1][0], B[0][2] - B[1][2]) : 0; });
T('1.5 el tiro: la bala viene de lejos (~70 m), pantalla roja, el arma se cae de la mano', s.hit && !s.fp && bala > 60, { bala: Math.round(bala), fp: s.fp });
s = await until(s => s.log.some(l => /^Radio/.test(l)));
await p.waitForTimeout(400); await p.screenshot({ path: DIR + '/4-negro-radio.png' });
const caida = await p.evaluate(() => window.__armas.CMSC.caida);
T('1.6 caés (la cámara al piso), todo negro y una radio con subtítulo', caida && caida.dark && caida.y < .8 && caida.zona === 1 && s.log.some(l => /^Radio: «Le di/.test(l)), { caida, log: s.log.slice(-1) });
s = await until(s => !s.on, 60000);
await p.waitForTimeout(1200); await p.screenshot({ path: DIR + '/5-en-casa.png' });
s = await st();
T('1.7 aparecés en tu casa con el AK-47 (vida 70, pasaron 2 horas) y te lo avisa', s.zone === 0 && s.ak && s.hp === 70 && !s.cin && await p.evaluate(() => window.__armas.CMSC.aviso === 1), s);
const nb = await p.evaluate(() => { const C = window.__capa, F = window.__ty.FURN || C.FURN || [], bed = F.find(f => f.def.bed), r = bed && bed.rect, x = C.cam.p[0], z = C.cam.p[2];
  return r ? +Math.hypot(Math.max(r[0] - x, 0, x - r[1]), Math.max(r[2] - z, 0, z - r[3])).toFixed(2) : -1; });
T('1.8 al lado de la cama, y el juego vuelve a responder', nb >= 0 && nb < 2.6 && await p.evaluate(() => !window.__intro.on && !window.__intro.skipF), { cama: nb });

/* 2. Esc la salta y deja lo mismo */
r = await pelea();
s = await until(s => s.on && s.stage === 'comisario', 15000); await p.waitForTimeout(800);
await p.keyboard.press('Escape'); await p.waitForTimeout(1500);
s = await st();
T('2.1 Esc salta la escena: en tu casa, con el AK-47, sin pantalla roja ni negra', !s.on && s.zone === 0 && s.ak && s.gun === 'ak47' && !s.hit && !s.dark && !s.cin && s.hp === 70, s);

/* 3. el arma dice de dónde sale */
r = await p.evaluate(() => { const g = window.__ty.GUNS ? window.__ty.GUNS.find(g => g.id === 'ak47') : window.__armas.NEW[2]; return { t: g.t, how: g.how }; });
T('3.1 el AK-47 es «del Comisario» y la armería lo dice', /Comisario/.test(r.t) && /Comisario/.test(r.how) && !/plano/.test(r.how), r);

T('sin errores', errs.length === 0, errs.slice(0, 3));
console.log(`\n${ok} bien, ${bad} mal  ·  capturas en ${DIR}`);
await b.close(); process.exit(bad ? 1 : 0);
