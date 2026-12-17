// La casa y los muebles por dentro (parte 4 de los gráficos nuevos).
// Facu (diciembre 2026): «Casa y muebles». Motor del interior (cantos, materiales, sombras de verdad), la casa rehecha con piezas de
// obra, los muebles con medidas reales, la impresora con su mecánica a la vista y los otros ambientes con el mismo sistema.
// uso: npm run build:prueba && node tests/t-interior.mjs [archivo]. Capturas en .salidas/interior/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/interior'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,340):'')); };
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']}); const pg=await (await b.newContext({viewport:{width:1100,height:640}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForFunction(()=>window.__ty&&window.__ty.TY&&window.__ty.TY.guns&&window.__ty.TY.guns.minigun,null,{timeout:60000}).catch(()=>{});
await pg.waitForTimeout(9000);   // la impresora de la versión de prueba se instala con una animación al empezar
const ev=(f,a)=>pg.evaluate(f,a); let r;
await ev(()=>{ const s=document.createElement('style'); s.textContent='#hud,#h2,.toast,#obj,#lvl,#mnav,#minimap,#mm,#amm,#mira,#pv,.pay{display:none!important}'; document.head.appendChild(s); window.__ty.CLK.min=13*60; });
const cam=(x,y,z,tx,ty,tz)=>ev(([x,y,z,tx,ty,tz])=>{ const c=window.__capa.cam; c.p[0]=x; c.p[1]=y; c.p[2]=z; c.yaw=Math.atan2(x-tx,z-tz); c.pitch=Math.atan2(ty-y,Math.hypot(tx-x,tz-z)); const M=window.__ty.MOV; if(M) M.vx=M.vz=0; },[x,y,z,tx,ty,tz]);
const shot=async n=>{ await pg.waitForTimeout(1500); await pg.screenshot({path:dir+'/'+n+'.png'}); };

/* 1. el motor */
r=await ev(()=>{ const C=window.__capa, G=C.GEO; return {mt:Object.keys(C.MT).length, geos:['rbox','pil','cylS','aro','l_maceta','l_pant','l_taza','l_inod','l_bacha'].filter(k=>!G[k]), ish:!!(C.ISH&&C.ISH.on&&C.ISH.tex), N:C.ISH&&C.ISH.N, sbn:C.SBN, scn:C.SCN}; });
T('1.1 trece materiales y la geometría nueva (cajas blandas, almohadones, piezas torneadas)', r.mt===13&&r.geos.length===0, r);
T('1.2 las sombras de adentro tienen su propio mapa', r.ish&&r.N>=1024, r);
T('1.3 la casa está horneada y parte de ella hace sombra', r.sbn>30000&&r.scn>3000&&r.scn<r.sbn, r);
r=await ev(()=>{ const D=window.__capa.DL.filter(n=>n.g&&!n.fp); const m=new Set(D.map(n=>n.mt)); return {n:D.length, sin:D.filter(n=>n.mt==null||n.rd==null||n.sd==null||n.ga==null).length, mats:[...m].sort((a,b)=>a-b)}; });
T('1.4 cada pieza suelta tiene su material, su canto y su veta', r.n>150&&r.sin===0&&r.mats.length>=6, r);

/* 2. la casa */
await cam(2.1,1.55,1.9,-1.2,1.0,-1.4); await shot('1-cuarto');
await cam(-2.1,1.55,1.8,1.4,1.0,-1.6); await shot('2-cuarto-desde-la-ventana');
await cam(1.9,1.55,3.0,.2,1.0,5.2); await shot('3-cocina');
await cam(-.9,1.55,3.0,-2.3,.9,4.4); await shot('4-bano');
r=await ev(()=>{ const T=window.__ty, A=T.AREAS[0]; return {w:+(A[1]-A[0]).toFixed(2), d:+(A[3]-A[2]).toFixed(2), f:window.__capa.FURN.map(f=>f.def.id)}; });
T('2.1 la habitación sigue midiendo 5,10 × 4,50 (17 × 15 cuadros) y tiene sus muebles', r.w===5.1&&r.d===4.5&&r.f.includes('mesaimp')&&r.f.includes('estanteria')&&r.f.includes('compu'), r);

/* 3. los muebles: uno por uno, con sus medidas */
r=await ev(async()=>{ const C=window.__capa, out={}, M=C.MUEB, UN=new Set(['box','rbox','cyl','cylS','cylT','sph','pil','cone','bucket','ring','aro','tors']);
  for(const d of C.FDEF){ if(!M[d.id]) continue; const f=C.mkFurn(d,-300,-300,0); await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));
    let x0=9,x1=-9,z0=9,z1=-9,y1=0, n=0; const mats=new Set();
    for(const k of f.ns){ if(k.sh||!k.g) continue; n++; mats.add(k.mt); if(!UN.has(k.g)) continue; const w=k.w;
      for(const a of [-.5,.5]) for(const b of [-.5,.5]) for(const c of [-.5,.5]){ const X=w[0]*a+w[4]*b+w[8]*c+w[12]+300, Y=w[1]*a+w[5]*b+w[9]*c+w[13], Z=w[2]*a+w[6]*b+w[10]*c+w[14]+300; x0=Math.min(x0,X); x1=Math.max(x1,X); z0=Math.min(z0,Z); z1=Math.max(z1,Z); y1=Math.max(y1,Y); } }
    out[d.id]={n,m:mats.size,ex:+Math.max(-x0-d.w/2,x1-d.w/2,-z0-d.d/2,z1-d.d/2).toFixed(3),h:+y1.toFixed(2),fl:{pc:f.ns.some(k=>k.pc),tv:f.ns.some(k=>k.tv),bl:f.ns.filter(k=>k.blade).length,led:f.ns.some(k=>k.led),un:f.ns.some(k=>k.unlit),sl:f.sl?f.sl.length:0}};
    window.__ty.rmFurn(f); }
  return out; });
const ids=Object.keys(r);
T('3.1 los 25 muebles tienen modelo nuevo', ids.length>=25, ids.length);
T('3.2 todos entran en lo que ocupan en la grilla (3 cm de tolerancia)', ids.every(k=>r[k].ex<=.031), ids.filter(k=>r[k].ex>.031).map(k=>[k,r[k].ex]));
T('3.3 están hechos de varias piezas y de más de un material', ids.every(k=>r[k].n>=8&&(r[k].m>=2||k==='alfombra')), ids.filter(k=>r[k].n<8||r[k].m<2).map(k=>[k,r[k].n,r[k].m]));
const H=k=>r[k].h, entre=(k,a,b)=>H(k)>=a&&H(k)<=b;
T('3.4 alturas de verdad: ropero y heladera de un adulto, biblioteca, tele, mesa ratona, cama', entre('ropero',1.9,2.2)&&entre('heladera',1.7,1.95)&&entre('biblio',1.8,2.0)&&entre('tele',1.2,1.45)&&entre('mesita',.38,.62)&&entre('cama1',.95,1.1)&&entre('colchon',.25,.45)&&entre('gamer',1.25,1.5)&&entre('sillon',.9,1.1), Object.fromEntries(['ropero','heladera','biblio','tele','mesita','cama1','colchon','gamer','sillon'].map(k=>[k,H(k)])));
T('3.5 lo que hace cada mueble sigue ahí: pantallas, aspas, luz de la radio, pantalla de la lámpara, casillas del depósito', r.compu.fl.pc&&r.tele.fl.tv&&r.ventilador.fl.bl===2&&r.radio.fl.led&&r.lampara.fl.un&&r.deposito.fl.sl===12, [r.compu.fl,r.tele.fl,r.ventilador.fl,r.deposito.fl]);
r=await ev(()=>{ const C=window.__capa, M=C.MUEB, top=(P,f)=>Math.max(...P.filter(f).map(q=>q[1][1]+q[2][1]/2)), D=id=>C.FDEF.find(d=>d.id===id);
  return {trab:+top(M.mesatrab(),q=>q[2][0]>1).toFixed(3), defTop:D('mesatrab').top, compu:+top(M.compu(),q=>q[2][0]>1).toFixed(3), emp:+top(M.empaque(),q=>q[2][0]>1).toFixed(3),
    cama1:+top(M.cama1(),q=>q[0]==='rbox'&&q[2][2]>1&&q[2][0]>.9).toFixed(3), bed1:D('cama1').bed[1], cama2:+top(M.cama2(),q=>q[0]==='rbox'&&q[2][2]>1.1&&q[2][0]>1.6&&q[1][1]>.4).toFixed(3), bed2:D('cama2').bed[1],
    asiento:+top(M.sofa(),q=>q[0]==='rbox'&&q[2][1]===.14&&!q[4]).toFixed(3), w:[D('cama1').w,D('cama1').d,D('sofa').w,D('compu').w,D('mesatrab').w,D('mesatrab').d]}; });
T('3.6 mesas a 74–83 cm, la de trabajo a 76 (donde se apoyan las impresoras), asiento del sofá a 45–50', Math.abs(r.trab-.76)<.002&&r.defTop===.76&&r.compu>=.72&&r.compu<=.76&&r.emp>=.8&&r.emp<=.84&&r.asiento>=.45&&r.asiento<=.5, r);
T('3.7 el gato sigue cayendo arriba de la cama (la altura de cada cama no cambió) y las medidas de la grilla tampoco', Math.abs(r.cama1-r.bed1)<.012&&Math.abs(r.cama2-r.bed2)<.012&&r.w.join()==='1.12,2.06,1.82,1.22,1.2,0.6', r);
/* unos cuantos a la vista */
const ver=async(id,n)=>{ await ev(id=>{ const C=window.__capa; window.__mf=C.mkFurn(C.FDEF.find(d=>d.id===id),-.3,.3,0); },id); const d=await ev(id=>{ const x=window.__capa.FDEF.find(d=>d.id===id); return Math.max(x.w,x.d,.9); },id);
  await cam(-.3+Math.min(2.2,d*.9+.5),1.3+d*.15,.3+Math.min(1.75,d*.8+.6),-.3,.5+(d>1.3?.1:0),.3); await shot(n); await ev(()=>window.__ty.rmFurn(window.__mf)); };
await ver('cama2','5-cama-grande'); await ver('sofa','6-sofa'); await ver('biblio','7-biblioteca'); await ver('ropero','8-ropero'); await ver('gamer','9-silla'); await ver('tablero','10-tablero'); await ver('planta','11-planta'); await ver('estante','12-estanteria-de-rollos');

/* 4. la impresora, la lámpara, el gato */
r=await ev(()=>{ const C=window.__capa, P=C.PRN, c0=P.frame[0].c.slice(); C.setPrinter(C.PRINTERS[2]); const c1=P.frame[0].c.slice(), a1=P.acc.map(n=>n.c.join()); C.setPrinter(C.PRINTERS[0]);
  return {frame:P.frame.length, acc:P.acc.length, base:P.base.length, cambia:c0.join()!==c1.join(), accIgual:new Set(a1).size===1, foco:!!C.lamp.kids[2].unlit, lamp:C.lamp.kids.length, gato:C.cat.kids.length}; });
T('4.1 la impresora tiene sus partes (marco, accesorios impresos, base) y cada marca la pinta entera', r.frame>=4&&r.acc>=7&&r.base>=2&&r.cambia&&r.accIgual, r);
T('4.2 el foco de la lámpara sigue siendo el tercer hijo (se apaga con el corte de luz) y el gato tiene cuerpo, patas y bigotes', r.foco&&r.lamp>=5&&r.gato>=8, r);
await cam(.55,1.45,-.75,-.05,1.05,-1.62); await shot('13-impresora');
await cam(-.6,1.5,-.2,-1.85,.3,-1.3); await shot('14-gato');
r=await ev(()=>{ const C=window.__capa, T=window.__ty; if(!T.UDEF) return null; const f=C.mkFurn(T.UDEF[4],-.3,.3,0), n=f.ns.length; T.rmFurn(f); return n; });
T('4.3 las impresoras que se ubican como mueble llevan motores, varillas y patas', r===null||r>=20, r);

/* 5. los otros ambientes */
r=await ev(()=>{ const T=window.__ty, O=window.__obras, C=window.__capa, s0=C.SBN, out={s0};
  T.TY.ampl=2; T.openAmpl(); out.fondo=C.SBN; T.openGalpon(); out.nave3=C.SBN;
  if(O){ for(const k of ['lado','ofi','nave']){ O.start(k); O.finish(k); } out.obras=C.SBN; out.st=[O.st('lado'),O.st('ofi'),O.st('nave')]; }
  return out; });
T('5.1 el fondo, la Nave 3 y las obras se hornean con las mismas piezas', r.fondo>r.s0&&r.nave3>r.fondo&&(!r.st||(r.obras>r.nave3&&r.st.join()==='2,2,2')), r);
await pg.waitForTimeout(1200);
for(const [n,v] of Object.entries({'15-fondo':[-3.3,1.55,4.9,-7.5,1.2,4.3],'16-pasillo':[-.8,1.55,5.05,-2.6,1.25,5.05],'17-nave3':[-695.2,1.6,2.5,-703,1.2,-2],'18-taller-de-al-lado':[1.8,1.55,-3.5,-4,1.2,-9.5],'19-oficina':[-399.6,1.55,-3.4,-393,1.0,-.5],'20-fabrica':[-6.9,1.6,-19,1,2.2,-12.5]})){ await cam(...v); await shot(n); }
r=await ev(()=>{ const C=window.__capa; return {ish:C.ISH.on, scn:C.SCN, sbn:C.SBN}; });
T('5.2 las sombras siguen andando en los ambientes nuevos', r.ish&&r.scn>3000, r);

T('6. sin errores de página', errs.length===0, errs.slice(0,3));
console.log('\n'+ok+' bien, '+mal+' mal'); await b.close(); process.exit(mal?1:0);
