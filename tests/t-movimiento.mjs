// Movimiento con la vista desde arriba: W A S D a velocidad normal, en ángulo recto entre sí, y se frena al soltar; en la casa y en la calle.
// El bucle se maneja a mano (cuadros de 1/60 s) porque en el navegador de prueba el juego corre a ~2 fps.
// uso: node tests/t-movimiento.mjs [archivo]   (por defecto vista-desde-arriba.html)
import { need, ROOT } from '../tools/dep.mjs';
const { chromium } = need('playwright');
const file = process.argv[2] || ROOT + '/vista-desde-arriba.html';
let ok = 0, bad = 0; const T = (n, c, x) => { c ? ok++ : bad++; console.log((c ? '  ok  ' : '  MAL ') + n + (x !== undefined ? '  ' + JSON.stringify(x) : '')); };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const zone of [0, 1]) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.__manual = false; window.requestAnimationFrame = f => { if (window.__manual) { window.__cb = f; return 1; } return r(f); }; });
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + file); await p.waitForTimeout(4000);
  await p.click('#go'); await p.waitForTimeout(2000);
  if (zone) { await p.evaluate(() => window.__capa.goZone(1)); await p.waitForTimeout(1500); }
  await p.mouse.move(320, 60); await p.evaluate(() => { window.__manual = true; }); await p.waitForTimeout(500);
  const step = (k, n) => p.evaluate(([k, n]) => { const T = window.__ty, C = window.__capa; if (k) T.keys[k] = true; let t = window.__tt || performance.now();
    for (let i = 0; i < n; i++) { t += 1000 / 60; const f = window.__cb; window.__cb = null; f && f(t); } window.__tt = t; if (k) T.keys[k] = false;
    return [C.cam.p[0], C.cam.p[2]]; }, [k, n]);
  const lugar = zone ? 'calle' : 'casa';
  T(lugar + ': el muñeco no está entre los peatones ni entre los personajes', await p.evaluate(() => { const C = window.__capa, I = window.__ty.ISO; return !!I.av && !C.PEDS.includes(I.avC) && !C.CH.includes(I.av); }));
  await step(null, 5); const ang = [];
  /* cada tecla arranca del mismo punto, lejos de las paredes (en la casa) o en la puerta de casa (en la calle) */
  const p0 = zone ? (await step('KeyS', 60), await step(null, 40)) : [1, 0];
  for (const k of ['KeyS', 'KeyA', 'KeyW', 'KeyD']) {
    await p.evaluate(q => { const C = window.__capa, M = window.__ty.MOV; C.cam.p[0] = q[0]; C.cam.p[2] = q[1]; M.vx = 0; M.vz = 0; }, p0);
    const a = await step(null, 2), c = await step(k, 20), d = await step(null, 30);
    const dist = Math.hypot(c[0] - a[0], c[1] - a[1]), sigue = Math.hypot(d[0] - c[0], d[1] - c[1]);
    ang.push(Math.atan2(c[0] - a[0], c[1] - a[1]) * 180 / Math.PI);
    T(lugar + ' ' + k + ': avanza a velocidad de caminar (0,3 a 2 m en 1/3 s) y se frena al soltar', dist > .3 && dist < 2 && sigue < .4, { dist: +dist.toFixed(2), sigue: +sigue.toFixed(2) });
  }
  const dif = (x, y) => Math.abs(((x - y) % 360 + 540) % 360 - 180);
  if (!zone) T('casa: cada tecla va justo para su lado de la pantalla (W -135°, D 135°, S 45°, A -45° con la cámara de entrada)', [45, -45, -135, 135].every((e, i) => dif(ang[i], e) < 3), ang.map(Math.round));
  else T('calle: S y A salen en ángulo recto y S es lo contrario de W', Math.abs(dif(ang[0], ang[1]) - 90) < 5 && dif(ang[0], ang[2]) > 150, ang.map(Math.round));
  T(lugar + ': sin errores', !errs.length, errs.slice(0, 3));
  await p.close();
}
await b.close(); console.log(`\n${ok} bien, ${bad} mal`); process.exit(bad ? 1 : 0);
