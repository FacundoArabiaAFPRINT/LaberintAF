// La empresa y la casa que crece: etapas con metas y premios, las obras (el fondo, el taller de al lado, la oficina de arriba
// y la fábrica de la manzana), los ambientes nuevos (puerta, grilla, impresoras, escalera), el frente en la calle y los números.
// uso: node tests/t-empresa.mjs [archivo]. Capturas en .salidas/empresa/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/empresa'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:1000,height:640}}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ try{ window.__intro.skip(); }catch(e){} const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); window.__casa.money=300; });
await pg.waitForTimeout(500);
const ev=(f,a)=>pg.evaluate(f,a);
const shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const cam=(x,z,yaw,pitch)=>ev(([x,z,yaw,pitch])=>{ const c=window.__capa.cam; c.p[0]=x; c.p[2]=z; c.p[1]=1.55; if(yaw!=null) c.yaw=yaw; if(pitch!=null) c.pitch=pitch; },[x,z,yaw,pitch]);
const day=async()=>{ await ev(()=>window.__ty.sleepNow(false)); await pg.waitForTimeout(1200); for(let i=0;i<6;i++){ const o=await ev(()=>!document.getElementById('dayp').hidden||window.__ty.dayOpen); if(!o) break; await ev(()=>{ const b=document.getElementById('dayx'); if(b&&!document.getElementById('dayp').hidden) b.click(); else window.__ty.closeDay(); }); await pg.waitForTimeout(500); } };
const pcOpen=async()=>{ await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, r=f.rect; c.p[0]=(r[0]+r[1])/2; c.p[2]=r[3]+.5>2.0?r[2]-.5:r[3]+.5; window.__pcOpen(); }); await pg.waitForTimeout(400);
  await ev(()=>document.getElementById('ptEmp').click()); await pg.waitForTimeout(300); };
const E=()=>window.__empresa;

/* ---------- 1. la pestaña y la primera etapa ---------- */
let r=await ev(()=>({st:window.__empresa.stage(),n:window.__empresa.ST.length}));
T('1.1 cinco etapas: arrancás en la primera (el cuarto)', r.st===0&&r.n===5, r);
await pcOpen();
r=await ev(()=>({tab:!document.getElementById('ptEmp').hidden,on:document.getElementById('ptEmp').classList.contains('on'),html:document.getElementById('phbody').innerText}));
T('1.2 la compu tiene la pestaña Empresa con la etapa, las metas, la obra y los números', r.tab&&r.on&&/Etapa 1 de 5/.test(r.html)&&/Metas de esta etapa/.test(r.html)&&/Próxima obra: El fondo/.test(r.html)&&/Facturación/.test(r.html)&&/Números/.test(r.html), r.html.slice(0,200));
r=await ev(()=>document.querySelector('#phbody button[data-x="empb"]').disabled);
T('1.3 sin las metas no se puede arrancar la obra', r===true);
await shot('1-pestaña');
r=await ev(()=>{ const T=window.__ty.TY, m0=window.__capa.money; T.stats.sales=6; T.stats.earn=320; T.rep=3.1; window.__capa.mkFurn(window.__ty.UDEF[2],-1.8,1.4,0); return m0; });
await pg.waitForTimeout(2200);
r=await ev(m0=>({m:window.__capa.money-m0,g:Object.keys(window.__ty.TY.biz.g),ok:window.__empresa.allOk(0)}),r);
T('1.4 al cumplir las metas se cobran los premios (cuatro, una sola vez)', r.g.length===4&&r.m===90&&r.ok, r);
await ev(()=>{ window.__casa.money=2000; }); await ev(()=>document.getElementById('ptEmp').click()); await pg.waitForTimeout(200);
await ev(()=>document.querySelector('#phbody button[data-x="empb"]').click()); await pg.waitForTimeout(300);
r=await ev(()=>({ampl:window.__ty.TY.ampl,money:window.__capa.money}));
T('1.5 con las metas y la plata, arranca la obra del fondo (y se cobra)', r.ampl===1&&r.money<=1650, r);
await ev(()=>window.__ph&&0); await day();
r=await ev(()=>({ampl:window.__ty.TY.ampl,st:window.__empresa.stage(),cap:window.__ty.TYC.uCap()}));
T('1.6 al día siguiente el fondo está listo: segunda etapa y entran 4 impresoras más', r.ampl===2&&r.st===1&&r.cap>=8, r);
r=await ev(()=>window.__ty.TY.biz.h);
T('1.7 cada día queda anotado (ingresos, gastos, pedidos) para el gráfico', r.length>=1&&r[0].d>=1&&'e' in r[0]&&'c' in r[0], r);
r=await ev(()=>window.__capa.PANELS?0:window.__ty.PANELS.inmo.items().map(x=>x.n));
T('1.8 la Inmobiliaria ya no vende la ampliación (es una obra de la empresa)', !r.some(n=>/Ampliar la casa/.test(n)), r);

/* ---------- 2. el taller de al lado ---------- */
await ev(()=>{ const T=window.__ty.TY; T.stats.sales=15; T.stats.earn=950; window.__ty.hire&&window.__ty.hire('limpia'); window.__capa.mkFurn(window.__ty.UDEF[3],-1.8,.4,0); });
await pg.waitForTimeout(2000);
r=await ev(()=>{ const L=window.__obras.LOTS[window.__obras.HI-1]; return {ok:window.__empresa.allOk(1),lot:L&&L.w,dead:L&&!!L.dead}; });
T('2.1 metas de la segunda etapa cumplidas; el terreno de al lado es el baldío vecino', r.ok&&r.lot>6&&!r.dead, r);
r=await ev(()=>{ window.__casa.money=3000; return window.__empresa.build(); });
r=await ev(()=>({st:window.__obras.st('lado'),left:window.__obras.daysLeft('lado'),dead:!!window.__obras.LOTS[window.__obras.HI-1].dead}));
T('2.2 arranca la obra: dos días, y el baldío desaparece del barrio', r.st===1&&r.left===2&&r.dead, r);
await ev(()=>{ if(!window.__capa.ZONE) window.__capa.goZone(1); }); await pg.waitForTimeout(900);
await ev(()=>{ const C=window.__capa, H=C.PLACES.find(p=>p.k==='home'), c=C.cam; c.p[0]=C.CX+H.x-11; c.p[2]=H.z-12; c.p[1]=1.72; c.yaw=Math.PI; c.pitch=.1; }); await pg.waitForTimeout(1800); await shot('2-obra');
await ev(()=>{ window.__capa.goZone(0); }); await pg.waitForTimeout(900);
await day(); r=await ev(()=>window.__obras.st('lado')); T('2.3 a mitad de obra sigue en obra', r===1, r);
await day(); r=await ev(()=>({st:window.__obras.st('lado'),areas:window.__ty.AREAS.length,stage:window.__empresa.stage()}));
T('2.4 al segundo día el taller está listo: tercera etapa', r.st===2&&r.stage===2, r);
await cam(-.5,1.4,0,-.05); await pg.waitForTimeout(1500); await shot('3-puerta-al-taller');
r=await ev(()=>{ const A=window.__ty.AREAS, inA=(x,z)=>A.some(a=>x>=a[0]+.28&&x<=a[1]-.28&&z>=a[2]+.28&&z<=a[3]-.28), pts=[]; for(let z=-1.2;z>=-4.0;z-=.2) pts.push(inA(-1.85,z)); return pts.every(Boolean); });
T('2.5 hay paso caminando de tu cuarto al taller nuevo por la puerta', r===true);
await cam(-1.85,-3.3,0,-.05); await pg.waitForTimeout(300);
await ev(()=>window.__ty.huPlace(window.__capa.PRINTERS[4])); await pg.waitForTimeout(700);
r=await ev(()=>{ const p=window.__casa.placing, o=p&&p.obj; return {ok:p&&p.ok,x:o&&o.x,z:o&&o.z,g:window.__grilla.last}; });
T('2.6 en el taller nuevo se ubican impresoras (con la grilla)', r.ok&&r.z<-2.75, r);
await pg.keyboard.press('KeyE'); await pg.waitForTimeout(400);
r=await ev(()=>window.__capa.FURN.some(f=>f.u&&f.z<-2.75)); T('2.7 queda colocada en el taller', r===true);
await cam(-1.0,-4.2,0,-.08); await pg.waitForTimeout(1500); await shot('4-taller-de-al-lado');

/* ---------- 3. la oficina de arriba ---------- */
await ev(()=>{ const T=window.__ty.TY; T.stats.sales=30; T.lic=1; T.stats.best=260; for(let i=0;i<3;i++) window.__capa.mkFurn(window.__ty.UDEF[2],-4.5+i*1.2,-6.5,0); window.__casa.money=5000; });
await pg.waitForTimeout(2000);
r=await ev(()=>({ok:window.__empresa.allOk(2),b:window.__empresa.build()}));
T('3.1 tercera etapa: la oficina se puede construir', r.ok&&r.b, r);
await day(); await day();
r=await ev(()=>({st:window.__obras.st('ofi'),stage:window.__empresa.stage()})); T('3.2 la oficina queda lista: cuarta etapa', r.st===2&&r.stage===3, r);
await cam(-4.95,-7.9,Math.PI,-.05); await pg.waitForTimeout(400);
r=await ev(()=>window.__ty.lab?window.__ty.lab(window.__ty.TYC.houseAct()):window.__ty.TYC.houseAct());
T('3.3 al pie de la escalera: «Subir a la oficina»', /Subir a la oficina|obsubir/.test(String(r)), r);
await ev(()=>window.__ph.doAction()); await pg.waitForFunction(()=>window.__obras.inOfi(),null,{timeout:10000}).catch(()=>{}); await pg.waitForTimeout(300);   /* el fundido tarda lo que tarde el cuadro */
r=await ev(()=>({x:window.__capa.cam.p[0],in:window.__obras.inOfi(),zone:window.__capa.ZONE}));
T('3.4 subís: estás en la oficina', r.in&&r.zone===0, r);
await cam(-395,-1.2,Math.PI/2,-.05); await pg.waitForTimeout(300); await cam(-397.5,-1.2,Math.PI/2,-.02); await pg.waitForTimeout(1600); await shot('5-oficina-pizarra');
await cam(-394.6,2.6,0,-.05); await pg.waitForTimeout(300);
r=await ev(()=>window.__ty.TYC.houseAct()); T('3.5 arriba, junto a la escalera: «Bajar al taller»', r==='obbajar', r);
await ev(()=>window.__ph.doAction()); await pg.waitForTimeout(900);
r=await ev(()=>{ const c=window.__capa.cam.p, L=window.__obras.LADO; return c[0]>L.x0&&c[0]<L.x1&&c[2]>L.z0&&c[2]<L.z1; }); T('3.6 bajás al taller', r===true);
r=await ev(()=>{ const T=window.__ty.TYC; const a=T.ordK(); window.__ty.TY.ob.ofi=0; const b0=T.ordK(); window.__ty.TY.ob.ofi=2; return {a,b0}; });
T('3.7 la oficina trae 20% más pedidos', Math.abs(r.b0/r.a-1.2)<.01, r);

/* ---------- 4. la fábrica de la manzana ---------- */
await ev(()=>{ const T=window.__ty.TY; T.stats.sales=50; T.stats.bulk=5; window.__ty.hire('impre'); window.__ty.hire('vende'); for(let i=0;i<4;i++) window.__capa.mkFurn(window.__ty.UDEF[2],-4.5+i*1.2,-5.0,0); window.__casa.money=9000; });
await pg.waitForTimeout(2000);
r=await ev(()=>({ok:window.__empresa.allOk(3),emp:Object.keys(window.__ty.TY.emp),m:window.__capa.money}));
T('4.1 cuarta etapa cumplida', r.ok, r);
await ev(()=>window.__empresa.build()); await day(); await day(); await day();
r=await ev(()=>({st:window.__obras.st('nave'),stage:window.__empresa.stage(),cap:window.__ty.TYC.uCap(),dead:!!window.__obras.LOTS[window.__obras.HI-2].dead}));
T('4.2 a los tres días la fábrica está lista (y la casa del vecino ya no está): última etapa, +10 impresoras', r.st===2&&r.stage===4&&r.cap>=24&&r.dead, r);
r=await ev(()=>{ const A=window.__ty.AREAS, inA=(x,z)=>A.some(a=>x>=a[0]+.28&&x<=a[1]-.28&&z>=a[2]+.28&&z<=a[3]-.28), pts=[]; for(let z=-9.5;z>=-13;z-=.2) pts.push(inA(0,z)); return pts.every(Boolean); });
T('4.3 del taller a la fábrica se pasa por el portón', r===true);
await cam(0,-10,0,.08); await pg.waitForTimeout(1500); await shot('6-fabrica');
await ev(()=>{ window.__capa.goZone(1); }); await pg.waitForTimeout(900);
await ev(()=>{ const C=window.__capa, H=C.PLACES.find(p=>p.k==='home'), c=C.cam; c.p[0]=C.CX+H.x-11; c.p[2]=H.z-12; c.p[1]=1.72; c.yaw=Math.PI; c.pitch=.12; }); await pg.waitForTimeout(1800); await shot('7-la-cuadra');
await ev(()=>{ window.__capa.goZone(0); }); await pg.waitForTimeout(900);
await pcOpen(); await shot('8-empresa-final');
r=await ev(()=>document.getElementById('phbody').innerText);
T('4.4 la pestaña muestra la última etapa y el gráfico con los días', /Etapa 5 de 5/.test(r)&&/La manzana es tuya/.test(r), r.slice(0,160));
r=await ev(()=>window.__ty.TYC.dayCosts().rows.map(x=>x[0]).filter(n=>/Empresa/.test(n)));
T('4.5 el fin del día muestra la etapa de la empresa', r.length===1, r);

/* ---------- 5. guardar y volver ---------- */
await ev(()=>{ window.__ty.TYC.save(1); }); await pg.waitForTimeout(300);
await ev(()=>window.__menu.act('quit')); await pg.waitForTimeout(3500);
await pg.waitForFunction(()=>window.__menu&&window.__menu.act,null,{timeout:30000});
await ev(()=>window.__menu.act('cont')); await pg.waitForTimeout(2500);
r=await ev(()=>({ob:window.__ty.TY.ob,st:window.__empresa.stage(),dead:[!!window.__obras.LOTS[window.__obras.HI-1].dead,!!window.__obras.LOTS[window.__obras.HI-2].dead],areas:window.__ty.AREAS.length,pr:window.__capa.FURN.filter(f=>f.u&&f.z<-2.75).length}));
T('5.1 al volver siguen las obras, el barrio sin el baldío ni la casa vieja, y las impresoras en el taller', r.ob&&r.ob.lado===2&&r.ob.ofi===2&&r.ob.nave===2&&r.st===4&&r.dead.every(Boolean)&&r.pr>=1, r);
T('5.2 sin errores', !errs.length, errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
