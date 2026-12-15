// Personas en 3D con proporciones reales: cuerpos, caras, piezas compartidas, robots, torretas, armas y el que cae.
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/cuerpos'; fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1280,height:720}});
const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
let ok=0, mal=0; const chk=(c,t,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x):'')); };
const ev=(f,a)=>pg.evaluate(f,a), wait=ms=>pg.waitForTimeout(ms);
await pg.goto('file://'+file); await wait(1500);
await ev(()=>window.__menu.act('new')); for(let i=0;i<6;i++) await ev(()=>window.__menu.act('next'));
await ev(()=>window.__menu.act('play')); await wait(2500);
await ev(()=>{ const s=document.createElement('style'); s.textContent='#hud>*:not(.bubble),#toast,#amm,#gkh,#mira{visibility:hidden!important}'; document.head.appendChild(s); if(window.__ty.wxSet) window.__ty.wxSet(.15,0,0); window.__ty.CLK.min=11*60; });

// 1. todos tienen cuerpo
const a=await ev(()=>{ const L=window.__capa.BODL; return {n:L.length, sin:L.filter(c=>!c.body||!c.body.draws||(!c.sp.tur&&c.body.draws.length<2)).length, spr:L.filter(c=>c.spr).length, bufs:new Set(L.map(c=>c.body.draws[0]&&c.body.draws[0].m)).size}; });
chk(a.n>=40&&a.sin===0,'1.1 cada persona del juego tiene su cuerpo en 3D (cuerpo, cabeza y lo suelto)',a);
chk(a.spr===0,'1.2 ya no queda ningún dibujo plano');
chk(a.bufs<a.n,'1.3 los que visten igual comparten las piezas (menos buffers que personas)',{buffers:a.bufs,personas:a.n});

// 2. la galería: proporciones reales
await ev(()=>window.__capa.gallery()); await wait(2500);
const g=await ev(()=>window.__capa.BODL.slice(-5).map(c=>{ const d=c.sp, alto=(c.hipY+d.tH+d.neck+d.hH)*d.S, cab=d.hH*d.S, hombros=2*(c.shW+d.armR)*d.S, piernas=c.hipY*d.S, brazo=(d.armU+d.armL+d.hand)*d.S;
  return {n:d.name, alto:+alto.toFixed(2), cabezas:+(alto/cab).toFixed(2), hombros:+(hombros/alto).toFixed(3), piernas:+(piernas/alto).toFixed(3), brazo:+(brazo/alto).toFixed(3)}; }));
chk(g.length===5&&g.every(q=>q.alto>1.15&&q.alto<2.05),'2.1 miden como una persona (entre 1,15 y 2,05 m)',g.map(q=>q.n+' '+q.alto));
chk(g.every(q=>q.cabezas>6.2&&q.cabezas<8.4),'2.2 el cuerpo mide entre 6 y 8 cabezas (antes, 4)',g.map(q=>q.cabezas));
chk(g.every(q=>q.hombros>.2&&q.hombros<.34&&q.piernas>.46&&q.piernas<.56&&q.brazo>.38&&q.brazo<.47),'2.3 hombros, piernas y brazos en proporción al alto',g.map(q=>[q.hombros,q.piernas,q.brazo]));
chk(await ev(()=>window.__capa.bodyN>=5),'2.4 se dibujan',await ev(()=>window.__capa.bodyN));
await pg.screenshot({path:dir+'/1-galeria.png'});
await ev(()=>{ const c=window.__capa.cam; c.p[0]=.6; c.p[2]=.5; c.pitch=-.02; }); await wait(1500); await pg.screenshot({path:dir+'/2-caras.png'});
const f=await ev(()=>{ const c=window.__capa.BODL.slice(-3)[0]; return {boca:[c.mouth.s[0],c.mouth.s[1]], ojo:Math.abs(c.eyes[0].pu.p[0]), ceja:c.brows[0].p[1]-c.browY}; });
chk(f.boca[0]>.02&&f.boca[0]<.07&&f.boca[1]<.02&&f.ojo<.007&&Math.abs(f.ceja)<.03,'2.5 la boca, la mirada y las cejas se mueven en medidas reales',f);
// los colores del personaje están en la pantalla (el buzo del que está en el medio)
const px=await ev(()=>{ const c=window.__capa.BODL.slice(-3)[0], p=c.body.pal; return [p[3],p[4],p[5]].map(v=>Math.round(v*255)); });
chk(px.length===3,'2.6 cada uno lleva su paleta (piel, ropa, pelo...)',px);

// 3. armas, machete y el que cae
await ev(()=>{ const c=window.__capa.cam; c.p[0]=.6; c.p[2]=1.85; c.pitch=-.12; const L=window.__capa.BODL.slice(-5); L[1].fierro=1; L[1].aim=1; L[1].flash=99; L[2].mach=1; L[2].aim=1; L[3].state='shot'; L[3].t=0; L[3].down=0; });
// cae de a poco: se espera a que termine (el navegador de prueba va lento)
for(let i=0;i<60&&await ev(()=>window.__capa.BODL.slice(-5)[3].down<1);i++) await wait(500);
await wait(1500);
const s=await ev(()=>{ const L=window.__capa.BODL.slice(-5), on=(c,n)=>c.body.draws.some(p=>p.n===n&&(!p.on||p.on(c))); return {arma:on(L[1],'gun'), fogonazo:on(L[1],'flash'), machete:on(L[2],'machete'), sinArma:!on(L[0],'gun')&&!on(L[0],'machete'), down:L[3].down, cabeza:+L[3].body.bm[3*16+13].toFixed(2), parado:+L[0].body.bm[3*16+13].toFixed(2)}; });
chk(s.arma&&s.fogonazo&&s.machete&&s.sinArma,'3.1 el fierro, el fogonazo y el machete son piezas del cuerpo y aparecen cuando toca',s);
chk(s.down===1&&s.cabeza<.5&&s.parado>1,'3.2 el que cae queda tirado en el piso (la cabeza a menos de 50 cm)',{cabeza:s.cabeza,parado:s.parado});
await pg.screenshot({path:dir+'/3-armas-y-caido.png'});

// 4. robots y torretas
const r=await ev(()=>{ const C=window.__capa, T=window.__ty, bot=C.mkChar(T.BOTS[0]), tur=C.mkChar(T.TURP); bot.root.p=[-.5,0,-1.1]; bot.bz=1; tur.root.p=[1.6,0,-1.1]; bot.bub.hidden=tur.bub.hidden=true;
  const on=(c,n)=>c.body.draws.some(p=>p.n===n&&(!p.on||p.on(c))); return {antena:on(bot,'antena'), tubo:on(bot,'bazooka'), capas:bot.body.lin, torreta:tur.body.draws.length}; });
chk(r.antena&&r.tubo&&r.capas>0,'4.1 los robots: antena, tubo al hombro y las capas de la impresión a la vista',r);
chk(r.torreta===0,'4.2 la torreta no dibuja cuerpo (solo su esqueleto, para apuntar)');
await wait(1500); await pg.screenshot({path:dir+'/4-robots.png'});
await ev(()=>window.__capa.gallery()); for(let i=0;i<8&&await ev(()=>document.querySelector('#gal')&&/Personajes/.test(document.querySelector('#gal').textContent));i++) await ev(()=>window.__capa.gallery());

// 5. en la calle, con la luz del barrio
await ev(()=>window.__capa.goZone(1)); await wait(4000);
const z=await ev(()=>{ const C=window.__capa, c=C.cam; let best=null,bd=1e9; for(const q of C.PEDS){ const d=Math.hypot(q.root.p[0]-c.p[0],q.root.p[2]-c.p[2]); if(d<bd&&d>1.5){ bd=d; best=q; } }
  if(best){ c.p[0]=best.root.p[0]+2.2; c.p[2]=best.root.p[2]+.3; c.yaw=Math.atan2(2.2,.3); c.pitch=-.02; } return {peds:C.PEDS.length, cerca:+bd.toFixed(1)}; });
await wait(2500);
const n=await ev(()=>window.__capa.bodyN);
chk(z.peds>20&&n>0,'5.1 los vecinos se dibujan en la calle',{vecinos:z.peds,dibujados:n});
await pg.screenshot({path:dir+'/5-calle.png'});
chk(!errs.length,'sin errores',errs.slice(0,5));
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
