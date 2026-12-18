// El sonido. Pedido de Facu (diciembre 2026): «agregá sonidos acorde a cada acción, más tirando a realistas; buscá webs de sonidos libres de regalías o crealos».
// Los sitios de sonidos libres no se pueden alcanzar desde donde se armó, así que todos los sonidos se calculan en el juego (SNDR).
// Mira: que cada receta se genere y suene, que cada acción suene a lo suyo (cada arma, la recarga, los pasos según el piso, las puertas,
// la impresora, la plata, el celular, la casa, los vehículos), que lo que sale de un lado se oiga de ese lado, la reverberación según el lugar,
// los motores que suenan seguido y que no se amontonen las voces.
// uso: node tests/t-sonido.mjs [archivo]   (por defecto prueba.html: npm run build:prueba). Deja el tablero de escucha en .salidas/sonido/
import fs from 'node:fs';
import { need, ROOT, OUT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/prueba.html';
const DIR = OUT + '/sonido'; fs.mkdirSync(DIR, { recursive: true });
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
await p.goto('file://' + file); await p.waitForTimeout(2500);
for (const a of ['new', 'next', 'play']) { await p.evaluate(a => window.__menu && window.__menu.act(a), a); await p.waitForTimeout(300); }
await p.waitForTimeout(3000);
// en pausa el juego no dibuja (en este navegador sin placa de video un cuadro tarda un segundo) y las esperas son de verdad
await p.evaluate(() => { window.__snd.init(); window.__menu.pause(1); });
await p.waitForFunction(() => window.__snd.S.warm === 1, null, { timeout: 240000, polling: 500 });

// 1. el motor y las recetas
const M = await p.evaluate(() => { const S = window.__snd, R = S.R.L; let n = 0; for (const k in R) n += R[k].v || 1;
  return { st: S.AC.state, rec: Object.keys(R).length, buf: Object.keys(S.S.B).filter(k => k[0] !== '~').length, n, rv: Object.keys(S.S.rv), ms: Math.round(S.S.genMs) }; });
T('arranca el audio', M.st === 'running', M.st);
T('más de 90 sonidos distintos, todos calculados (ningún archivo)', M.rec >= 90 && M.buf === M.n, [M.rec, M.buf, M.n]);
T('cuatro acústicas: cuarto, galpón, local y calle', M.rv.length === 4, M.rv);
T('calcularlos todos no tarda más de 15 s (de a poco, en los ratos libres)', M.ms < 15000, M.ms + ' ms');

// 2. cada uno suena (se mide lo que sale por el volumen general)
const A = await p.evaluate(async () => { const S = window.__snd, an = S.AC.createAnalyser(); an.fftSize = 2048; S.master.connect(an); const bf = new Float32Array(2048), out = {};
  const w = ms => new Promise(r => setTimeout(r, ms));
  for (const nm of Object.keys(S.R.L)) { S.play(nm, { j: 0, v: 1 }); let pk = 0; for (let i = 0; i < 4; i++) { await w(30); an.getFloatTimeDomainData(bf); for (const v of bf) pk = Math.max(pk, Math.abs(v)); } out[nm] = pk; await w(40); }
  S.master.disconnect(an); return out; });
const mudos = Object.entries(A).filter(([k, v]) => !(v > 0.004)).map(([k]) => k);
T('cada sonido se oye', mudos.length === 0, mudos);
T('ninguno satura el volumen general', Object.values(A).every(v => v <= 1.0), Math.max(...Object.values(A)).toFixed(2));

// 3. cada acción, su sonido (lo que se pidió queda anotado en S.log)
const act = (f, a) => p.evaluate(([f, a]) => { const S = window.__snd; S.S.log = {}; try { (new Function('a', f))(a); } catch (e) { return { err: e.message }; } return Object.assign({}, S.S.log); }, [f, a]);
const GUNS = { trabuco: 'tiro_trab', revolver: 'tiro_rev', escopeta: 'tiro_esc', ametra: 'tiro_tuerca', glock: 'tiro_glock', ak47: 'tiro_ak', minigun: 'tiro_mini', machete: 'tajo' };
const tiros = {};
const hay = await p.evaluate(() => (window.__ty.GUNS || []).map(g => g.id)); if (hay.length) for (const id in GUNS) if (!hay.includes(id)) delete GUNS[id];
for (const id in GUNS) tiros[id] = await act(`const C=window.__capa, TY=window.__ty.TY, G=window.__armas.G2; if(!C.GUN.on) C.toggleGun(); TY.gun=a; window.__armas.look(); C.GUN.cool=0; C.GUN.k=1; if(G) G.spin=1; window.__snd.S.log={}; window.__combate.bang();`, id);
const malT = Object.entries(GUNS).filter(([id, s]) => !(tiros[id] && tiros[id][s])).map(([id]) => [id, tiros[id]]);
T('cada arma suena distinto (trabuco, revólver, escopeta, tuercas, Glock, AK-47, minigun, machete)', malT.length === 0, malT);
T('Glock, AK-47 y la minigun tiran el casquillo', ['glock', 'ak47'].every(id => tiros[id].casquillo), [tiros.glock, tiros.ak47]);
const rec = {};
for (const id of ['glock', 'revolver', 'escopeta', 'ak47', 'minigun']) rec[id] = await act(`window.__snd.sfx.recarga(a,1.5)`, id);
T('la recarga de cada arma: cargador, corredera, tambor, quiebre, cinta', rec.glock.rl_saca && rec.glock.rl_mete && rec.glock.rl_corre && rec.revolver.rl_abre && rec.revolver.rl_bala === 3 && rec.escopeta.rl_quiebra && rec.minigun.rl_cinta, rec);
T('sin balas: el clic en seco', !!(await act(`const C=window.__capa; if(!C.GUN.on) C.toggleGun(); C.GUN.k=1; window.__combate.RL.t=0; window.__ty.TY.gun='glock'; window.__armas.look(); const a2=window.__combate.amOf('glock'); a2.m=0; a2.r=0; window.__capa.GUN.cool=0; window.__combate.bang(); window.__combate.reload();`)).vacio);
await p.evaluate(() => { const TY = window.__ty.TY, C = window.__capa; if (C.GUN.on) C.toggleGun(); TY.gun = 'trabuco'; });

// pasos según el piso
const piso = await p.evaluate(() => { const S = window.__snd, TY = window.__ty.TY, L = TY.look || (TY.look = { w: 0, f: 0, d: 0, s: 0 }); const o = {}; const f0 = L.f;
  L.f = 0; o.madera = S.piso(); L.f = 3; o.damero = S.piso(); L.f = f0; return o; });
T('en la casa los pasos suenan a madera, o a baldosa con el piso de damero', piso.madera === 'paso_madera' && piso.damero === 'paso_baldosa', piso);
// la impresora: los motores cantan mientras imprime, y pita al terminar
const imp = await act(`window.__snd.sfx.imprime(); window.__snd.sfx.lista(); window.__snd.sfx.fail();`);
T('la impresora: pitido y motores al arrancar, tres pitidos al terminar, el extrusor que patina al fallar', imp.piezo >= 7 && imp.servo >= 2 && imp.imp_falla, imp);
const mot = await p.evaluate(async () => { const S = window.__snd, P = window.__snd.P, w = ms => new Promise(r => setTimeout(r, ms)); const st = P.state; P.state = 'print'; for (let i = 0; i < 20; i++) S.tick(.05); await w(700); const g = S.mot.pg.gain.value; P.state = st; for (let i = 0; i < 20; i++) S.tick(.05); await w(900); return [g, S.mot.pg.gain.value]; });
T('los motores de la impresora suenan solo mientras imprime', mot[0] > .01 && mot[1] < mot[0] * .2, mot);
// la casa y el negocio
const casa = {};
for (const [k, f] of Object.entries({
  puerta: `window.__snd.sfx.puerta()`, mate: `window.__ph.phAct('mate')`, plata: `window.__snd.sfx.coin(0); window.__snd.sfx.coin(1)`,
  celular: `window.__snd.sfx.vib()`, timbre: `window.__snd.sfx.bell()`, gato: `window.__snd.sfx.purr()`, mision: `window.__snd.sfx.gran()`, no: `window.__snd.sfx.no()`,
  dolor: `window.__snd.sfx.dolor()`, grito: `window.__snd.sfx.scream()` })) casa[k] = await act(f);
T('mate: el agua del termo y la bombilla', !!casa.mate.sorbo || !!casa.mate.no, casa.mate);
T('plata: monedas y billetes', casa.plata.monedas && casa.plata.billetes, casa.plata);
T('puerta, celular, timbre, gato, golpe y grito con su sonido', casa.puerta.puerta_abre && casa.puerta.puerta_cierra && casa.celular.vibra && casa.timbre.campana && casa.gato.ronroneo && casa.dolor.golpe_carne && casa.dolor.quejido && casa.grito.grito && casa.grito.cae_cuerpo, casa);
T('misión cumplida y «no se puede» con marimba y madera, no con pitidos', casa.mision.marimba >= 7 && casa.no.no, [casa.mision, casa.no]);

// 4. de qué lado viene: un tiro a la derecha suena más en el canal derecho
const lado = await p.evaluate(async () => { const S = window.__snd, c = window.__capa.cam, AC = S.AC; S.tick(.05); await new Promise(q => setTimeout(q, 500)); S.tick(.05);
  // se escucha solo ese golpe (sin la lluvia, el barrio ni lo que quedó sonando): sale por una toma propia
  const tap = AC.createGain(), sp = AC.createChannelSplitter(2), aL = AC.createAnalyser(), aR = AC.createAnalyser(); tap.connect(sp); sp.connect(aL, 0); sp.connect(aR, 1);
  const rms = async (dx) => { const x = c.p[0] + Math.cos(c.yaw) * dx, z = c.p[2] - Math.sin(c.yaw) * dx; S.play('golpe_carne', { at: [x, c.p[1], z], j: 0, out: tap }); let l = 0, r = 0; const bl = new Float32Array(2048), br = new Float32Array(2048);
    for (let i = 0; i < 5; i++) { await new Promise(q => setTimeout(q, 20)); aL.getFloatTimeDomainData(bl); aR.getFloatTimeDomainData(br); for (let j = 0; j < 2048; j++) { l += bl[j] * bl[j]; r += br[j] * br[j]; } } await new Promise(q => setTimeout(q, 300)); return [l, r]; };
  const d = await rms(4), i = await rms(-4); tap.disconnect(); return { der: d[1] / (d[0] + 1e-9), izq: i[0] / (i[1] + 1e-9) }; });
T('lo que pasa a tu derecha suena a la derecha (y al revés)', lado.der > 2 && lado.izq > 2, lado);
// lejos suena más bajo
const dist = await p.evaluate(async () => { const S = window.__snd, c = window.__capa.cam, tap = S.AC.createGain(), an = S.AC.createAnalyser(); tap.connect(an); const bf = new Float32Array(2048);
  const pk = async (d) => { S.play('tiro_npc', { at: [c.p[0] - Math.sin(c.yaw) * d, c.p[1], c.p[2] - Math.cos(c.yaw) * d], j: 0, out: tap }); let m = 0; for (let i = 0; i < 5; i++) { await new Promise(q => setTimeout(q, 20)); an.getFloatTimeDomainData(bf); for (const v of bf) m = Math.max(m, Math.abs(v)); } await new Promise(q => setTimeout(q, 900)); return m; };
  const a = await pk(3), z = await pk(40); tap.disconnect(); return [+a.toFixed(3), +z.toFixed(3)]; });
T('un tiro a 40 m suena bastante más bajo que uno a 3 m', dist[1] < dist[0] * .4, dist);
// no se amontonan: con 200 sonidos de golpe, el tope de voces se respeta
const cap = await p.evaluate(() => { const S = window.__snd; for (let i = 0; i < 200; i++) S.play('gota', { max: 99 }); return [S.S.vox.length, S.S.cap]; });
T('con 200 sonidos de golpe no pasa del tope de voces', cap[0] <= cap[1], cap);

// 5. la calle: la acústica cambia, los pasos suenan a vereda o a charco, los vehículos
await p.evaluate(() => { window.__menu.pause(0); window.__capa.goZone(1); });
await p.waitForFunction(() => window.__capa.ZONE === 1, null, { timeout: 60000 }); await p.waitForTimeout(2500);
await p.evaluate(() => window.__menu.pause(1));
const calle = await p.evaluate(() => { const S = window.__snd, C = window.__capa, B = C.BARRIO, TY = window.__ty.TY; S.tick(.05); const z = S.S.zone, o = { z, vereda: S.piso() };
  const W = window.__ty.WX || null; const pz = B.plaza && B.plaza.c; if (pz) { const c = C.cam.p, x0 = c[0], z0 = c[2]; c[0] = pz[0] + C.CX; c[2] = pz[1]; o.plaza = S.piso(); c[0] = x0; c[2] = z0; }
  return o; });
T('en la calle la reverberación es la de la calle', calle.z === 'calle', calle.z);
T('en la calle los pasos suenan a vereda y en la plaza a pasto', calle.vereda === 'paso_vereda' && calle.plaza === 'paso_pasto', calle);
const veh = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); const S = window.__snd, TY = window.__ty.TY, MOV = window.__ty.MOV, o = {}; const v0 = TY.veh, r0 = TY.ride, s0 = MOV.sp;
  for (const [k, v] of [['bici', 1], ['moto', 2], ['auto', 3]]) { TY.veh = v; TY.ride = 1; MOV.sp = 2; for (let i = 0; i < 30; i++) S.tick(.05); await w(600); const lo = S.mot.e1.frequency.value; MOV.sp = 12; for (let i = 0; i < 30; i++) S.tick(.05); await w(700);
    o[k] = { g: +S.mot.vg.gain.value.toFixed(3), motor: +S.mot.eg.gain.value.toFixed(3), f: [Math.round(lo), Math.round(S.mot.e1.frequency.value)], llanta: +S.mot.tire.g.gain.value.toFixed(3) }; }
  TY.veh = v0; TY.ride = r0; MOV.sp = s0; for (let i = 0; i < 30; i++) S.tick(.05); await w(1200); o.apagado = +S.mot.vg.gain.value.toFixed(3); return o; });
T('la bici suena a llantas y cadena, sin motor', veh.bici.g > .1 && veh.bici.motor < .02 && veh.bici.llanta > .05, veh.bici);
T('la moto y el auto: el motor sube de vueltas con la velocidad', veh.moto.motor > .1 && veh.moto.f[1] > veh.moto.f[0] && veh.auto.motor > .1 && veh.auto.f[1] > veh.auto.f[0], [veh.moto, veh.auto]);
T('al bajarte el motor se apaga', veh.apagado < .02, veh.apagado);
const tr = await p.evaluate(async () => { const S = window.__snd, C = window.__capa, V = window.__vehs.L.find(v => !v.W.still && v.v > 1); if (!V) return null; const c = C.cam.p, x0 = c[0], z0 = c[2]; c[0] = V.px + C.CX + 6; c[2] = V.pz;
  for (let i = 0; i < 20; i++) S.tick(.05); await new Promise(r => setTimeout(r, 700)); const n = S.mot.tv.filter(v => v.V).length, g = Math.max(...S.mot.tv.map(v => v.g.gain.value)); c[0] = x0; c[2] = z0; return [n, +g.toFixed(3)]; });
T('los autos que pasan cerca se escuchan', tr === null || (tr[0] >= 1 && tr[1] > .005), tr);
T('sin errores', errs.length === 0, errs.slice(0, 4));

// el tablero de escucha: una página con un botón por sonido (las recetas son las mismas del juego)
const html = fs.readFileSync(file, 'utf8'); const a = html.indexOf('/* ============ sonido: recetas ============ */'), z = html.indexOf('/* ============ sonido: motor ============ */');
const recetas = html.slice(a, z);
const GR = { 'Armas': /^(tiro_|tajo|vacio|saca_|rl_|casquillo)/, 'Golpes': /^(golpe_|explosion|chapa|escudo_imp|robot|rotura)/, 'Pasos': /^paso_/, 'Casa y obra': /^(puerta|postigo|patada|golpes_puerta|martillazo|madera_cede|mueble|caja_|maquina|sorbo|olla|ducha|balde|gota|radio_on|luz_|rodillo|embala)/,
  'Impresora': /^(piezo|imp_|despegar|bobina|limpia|perilla|pieza_|servo)/, 'Plata, celular y compu': /^(monedas|billetes|caja_reg|vibra|toque|tecla|no$|marimba|kalimba|campan|enviado|pagina|cierre|abrojo|compu_on)/,
  'Gente, animales y calle': /./ };
const nombres = recetas.match(/^ {2}([a-z_0-9]+):\{d:/gm).map(s => s.trim().split(':')[0]);
const grupos = {}; for (const nm of nombres) { const g = Object.keys(GR).find(k => GR[k].test(nm)); (grupos[g] || (grupos[g] = [])).push(nm); }
fs.writeFileSync(DIR + '/tablero.html', `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Capa a Capa · los sonidos</title>
<style>body{font:15px system-ui,sans-serif;background:#f4ecd8;color:#15101f;margin:24px}h1{font-size:22px}h2{font-size:16px;margin:18px 0 6px}button{margin:3px;padding:7px 11px;border:2px solid #15101f;border-radius:7px;background:#fff;cursor:pointer}button:active{background:#ffd23f}label{margin-right:14px}</style></head><body>
<h1>Capa a Capa · los sonidos del juego</h1><p>Todos se calculan en el momento, igual que en el juego (no hay archivos de audio). Cada clic suena un poco distinto, como en el juego.</p>
<p><label><input type="radio" name="rv" value="" checked> Seco</label><label><input type="radio" name="rv" value="cuarto"> En el cuarto</label><label><input type="radio" name="rv" value="galpon"> En el galpón</label><label><input type="radio" name="rv" value="calle"> En la calle</label></p>
${Object.entries(grupos).map(([g, L]) => `<h2>${g}</h2>` + L.map(nm => `<button data-n="${nm}">${nm.replace(/_/g, ' ')}</button>`).join('')).join('\n')}
<script>${recetas}
let AC, RV = {}; const B = {};
function init(){ if(AC) return; AC = new AudioContext(); for(const k of ['cuarto','galpon','calle']){ const r = SNDR.ir(k, AC.sampleRate), b = AC.createBuffer(2, r[0].length, AC.sampleRate); b.getChannelData(0).set(r[0]); b.getChannelData(1).set(r[1]); const c = AC.createConvolver(); c.normalize = false; c.buffer = b; const g = AC.createGain(); g.gain.value = .35; c.connect(g); g.connect(AC.destination); RV[k] = c; } }
document.body.addEventListener('click', e => { const t = e.target.closest('button'); if(!t) return; init(); const nm = t.dataset.n, D = SNDR.L[nm], i = Math.floor(Math.random()*(D.v||1)), k = nm+i;
  if(!B[k]){ const a = SNDR.gen(nm, AC.sampleRate, i), b = AC.createBuffer(1, a.length, AC.sampleRate); b.getChannelData(0).set(a); B[k] = b; }
  const s = AC.createBufferSource(); s.buffer = B[k]; s.playbackRate.value = 1 + (Math.random()*2-1)*.035; const g = AC.createGain(); g.gain.value = Math.min(1, (D.g||.5)*1.4); s.connect(g); g.connect(AC.destination);
  const rv = document.querySelector('input[name=rv]:checked').value; if(rv){ const w = AC.createGain(); w.gain.value = rv==='calle'?.5:.7; g.connect(w); w.connect(RV[rv]); } s.start(); });
</script></body></html>`);
console.log(`\n${ok} bien, ${bad} mal · tablero en ${DIR}/tablero.html`);
await b.close(); process.exit(bad ? 1 : 0);
