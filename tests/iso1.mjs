// Vista isométrica (copia de prueba): cámara, paredes cortadas, WASD según la pantalla, el mouse apunta, clic = acción, Q gira, rueda acerca, el personaje se ve y lleva lo que agarrás.
// uso: node iso1.mjs [archivo]
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const file = process.argv[2] || '/home/claude/capa35iso/index.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
await page.addInitScript(() => { window.__autoDoor=true; window.__plReq=0; const r=HTMLCanvasElement.prototype.requestPointerLock; HTMLCanvasElement.prototype.requestPointerLock=function(){ window.__plReq++; return r&&r.apply(this,arguments); }; });
await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
let errs=0; page.on('pageerror', e => { errs++; console.log('[pageerror]', e.message.slice(0,300), (e.stack||'').split('\n').slice(1,3).join(' | ').slice(0,300)); });
const ev = (f, a) => page.evaluate(f, a);
let ok=0, bad=0; const T=(n,c,x)=>{ if(c) ok++; else bad++; console.log((c?'  ok  ':'  MAL ')+n+(x!==undefined?'  '+JSON.stringify(x):'')); };
const S=JSON.parse(fs.readFileSync('/home/claude/tools/taller.json','utf8')); S.TY.brk={}; S.TY.dirt=[]; S.TY.emp={}; S.ord=[]; S.CLK.min=11*60;
await page.goto('about:blank'); await page.goto('file://'+file, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500);
await ev(s => localStorage.setItem('capa_save_v1', JSON.stringify(s)), S); await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(3500);
await ev(() => { window.__ty.TYC.save=()=>{}; document.getElementById('cont').click(); }); await page.waitForTimeout(1500);
await ev(() => { const T=window.__ty; T.TY.rv.truce=999; T.TY.robDay=9999; });
const st = () => ev(() => { const T=window.__ty, C=window.__capa, I=T.ISO; return {p:[+C.cam.p[0].toFixed(3),+C.cam.p[2].toFixed(3)], yaw:C.cam.yaw, z:C.ZONE, hy:I.hy, dist:I.dist, av:I.av&&[I.av.root.vis,+I.av.root.p[0].toFixed(3),+I.av.root.p[2].toFixed(3)], mode:window.__ISOC.mode}; });
let r;

/* 1. cámara y personaje */
await ev(() => { const C=window.__capa; C.cam.p[0]=0.3; C.cam.p[2]=0.4; }); await page.waitForTimeout(600);
r = await st();
T('1.1 la cámara queda arriba y atrás, el personaje se ve donde estás; adentro se cortan las paredes de adelante', r.av&&r.av[0]&&Math.abs(r.av[1]-r.p[0])<.05&&Math.abs(r.av[2]-r.p[1])<.05&&r.mode===1, r);
r = await ev(() => { const T=window.__ty, C=window.__capa, I=T.ISO, q=T.ISO.ew; return {eyeY:+q[1].toFixed(2), back:Math.hypot(q[0]-window.__ty.ISO.ew[0],0)>=0, plReq:window.__plReq}; });
T('1.2 el ojo está a varios metros de altura', r.eyeY>7, r);
/* 2. WASD según la pantalla: W lleva hacia arriba de la pantalla, D hacia la derecha */
const scr = () => ev(() => { const C=window.__capa, T=window.__ty, a=T.ISO.av, q=window.__ph&&null; const w=a.root.w; const P=window.__capa; return null; });
const onScreen = () => ev(() => { const T=window.__ty, a=T.ISO.av, x=a.root.w[12], y=a.root.w[13], z=a.root.w[14]; const VP=window.__ty.__VP; return null; });
const proj = () => ev(() => { const T=window.__ty, C=window.__capa; const q=T.projI?T.projI(C.cam.p[0],1,C.cam.p[2]):null; return q; });
await ev(() => { window.__ty.projI=window.__ty.projI||null; });
const hold = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); await page.waitForTimeout(250); };
await ev(() => { const C=window.__capa; C.cam.p[0]=0.0; C.cam.p[2]=0.0; }); await page.waitForTimeout(400);
const p0 = await st(); await page.mouse.move(700, 120); await page.waitForTimeout(200); await hold('KeyW', 500); const p1 = await st();
r = await ev(a => { const T=window.__ty, wy=T.ISO.hy, dx=a[1].p[0]-a[0].p[0], dz=a[1].p[1]-a[0].p[1], fx=-Math.sin(wy), fz=-Math.cos(wy), d=Math.hypot(dx,dz); return {d:+d.toFixed(2), dot:+((dx*fx+dz*fz)/(d||1)).toFixed(3)}; }, [p0,p1]);
T('2.1 W camina hacia adelante de la cámara (arriba de la pantalla), mire donde mire el mouse', r.d>.08&&r.dot>.97, r);
const p2 = await st(); await hold('KeyD', 500); const p3 = await st();
r = await ev(a => { const T=window.__ty, wy=T.ISO.hy, dx=a[1].p[0]-a[0].p[0], dz=a[1].p[1]-a[0].p[1], rx=Math.cos(wy), rz=-Math.sin(wy), d=Math.hypot(dx,dz); return {d:+d.toFixed(2), dot:+((dx*rx+dz*rz)/(d||1)).toFixed(3)}; }, [p2,p3]);
T('2.2 D camina hacia la derecha de la pantalla', r.d>.05&&r.dot>.97, r);
/* 3. el mouse apunta */
await ev(() => { const C=window.__capa; C.cam.p[0]=0.0; C.cam.p[2]=0.0; }); await page.waitForTimeout(300);
const yawAt = async (x,y) => { await page.mouse.move(x,y); await page.waitForTimeout(250); return ev(() => window.__capa.cam.yaw); };
const yA = await yawAt(820,270), yB = await yawAt(140,270), yC = await yawAt(480,60);
r = await ev(a => { const d=(p,q)=>{ let x=p-q; x=Math.atan2(Math.sin(x),Math.cos(x)); return Math.abs(x); }; return {ab:+d(a[0],a[1]).toFixed(2), ac:+d(a[0],a[2]).toFixed(2), up:+d(a[2],window.__ty.ISO.hy).toFixed(2)}; }, [yA,yB,yC]);
T('3.1 el personaje mira hacia el mouse: derecha e izquierda son opuestas; arriba es hacia adelante de la cámara', r.ab>2.8&&Math.abs(r.ac-Math.PI/2)<.5&&r.up<.35, r);
r = await ev(() => window.__ty.ISO.av.yaw);
T('3.2 y el dibujo del personaje gira con eso', Math.abs(Math.atan2(Math.sin(r-(yC+Math.PI)),Math.cos(r-(yC+Math.PI))))<.3, [r,yC]);
/* 4. clic = acción, sin bloquear el puntero; con un rollo en la mano, se ve en sus manos */
r = await ev(() => { const P=window.__ph; P.CARRY={col:'#ffd23f'}; return 1; }); await page.waitForTimeout(250);
r = await ev(() => { const a=window.__ty.ISO.av; return {held:!!a.held, vis:a.carry.vis, g:a.carry.g}; });
T('4.1 lo que agarrás se ve en las manos del personaje', r.held&&r.vis&&r.g==='cyl', r);
await ev(() => { window.__ph.CARRY=null; });
await ev(() => { const C=window.__capa; C.cam.p[0]=-.05; C.cam.p[2]=-.35; }); await page.waitForTimeout(300);
const pr = await ev(() => { const P=window.__ph; P.P.state; return P.P.state; });
r = await ev(() => { window.__clk=0; const P=window.__ph, d=P.doAction; return 1; });
const acts0 = await ev(() => window.__ph.act());
await page.mouse.move(480, 150); await page.waitForTimeout(250);
const a1 = await ev(() => window.__ph.act());
const n0 = await ev(() => window.__plReq);
await page.mouse.click(300, 300); await page.waitForTimeout(250);
const n1 = await ev(() => window.__plReq);
T('4.2 el clic no pide bloquear el puntero', n1===n0&&n0===0, [n0,n1]);
/* 5. el arma: X la saca, el clic dispara hacia el mouse */
await page.keyboard.press('KeyX'); await page.waitForTimeout(400);
r = await ev(() => ({on:window.__capa.GUN.on, k:window.__capa.GUN.k}));
await page.mouse.click(800, 300); await page.waitForTimeout(150);
const g = await ev(() => ({cool:window.__capa.GUN.cool, aim:window.__ty.ISO.av.fierro}));
T('5.1 con el arma, el clic dispara y el personaje la lleva', r.on&&g.cool>0&&g.aim===1, [r,g]);
await page.keyboard.press('KeyX'); await page.waitForTimeout(300);
/* 6. Q gira la cámara 90 grados; la rueda acerca y aleja */
const h0 = await ev(() => window.__ty.ISO.hyT); await page.keyboard.press('KeyQ'); await page.waitForTimeout(2600);
r = await ev(() => ({hy:window.__ty.ISO.hy, hyT:window.__ty.ISO.hyT}));
T('6.1 Q gira la cámara un cuarto de vuelta', Math.abs(r.hyT-h0-Math.PI/2)<1e-6&&Math.abs(r.hy-r.hyT)<.15, [h0,r]);
const d0 = await ev(() => window.__ty.ISO.distT); await page.mouse.move(480,270); await page.mouse.wheel(0, 300); await page.waitForTimeout(500);
const d1 = await ev(() => window.__ty.ISO.distT);
T('6.2 la rueda aleja la cámara', d1>d0, [d0,d1]);
const p4 = await st(); await hold('KeyW', 500); const p5 = await st();
r = await ev(a => { const wy=window.__ty.ISO.hy, dx=a[1].p[0]-a[0].p[0], dz=a[1].p[1]-a[0].p[1], d=Math.hypot(dx,dz); return {d:+d.toFixed(2), dot:+((dx*-Math.sin(wy)+dz*-Math.cos(wy))/(d||1)).toFixed(3)}; }, [p4,p5]);
T('6.3 girada la cámara, W sigue yendo hacia arriba de la pantalla', r.d>.05&&r.dot>.97, r);
/* 7. a la calle y de vuelta, caminando por la puerta */
await ev(() => { window.__capa.goZone(1); }); await page.waitForTimeout(2800);
r = await st();
T('7.1 en la calle se ve el personaje de la calle y solo se recorta lo que lo tapa', r.z===1&&await ev(() => window.__ty.ISO.avC.root.vis&&!window.__ty.ISO.av.root.vis)&&r.mode===2, r);
await ev(() => { window.__capa.goZone(0); }); await page.waitForTimeout(900);
/* 8. el primer plano de los jefes sigue en primera persona */
r = await ev(() => { const T=window.__ty; T.BI.on=1; const a=T.isoNow(); T.BI.on=0; return a; });
T('8.1 durante la presentación de un jefe la cámara vuelve a primera persona', r===false);
console.log('\n'+ok+' bien, '+bad+' mal, errores de página: '+errs);
await browser.close(); process.exit(bad||errs?1:0);
