// El negocio, parte 1 (docs/el-negocio.md): canales de venta que vacían el depósito solos, el plan de producción que lo repone,
// los escalones de impresoras por etapa, la luz de cada máquina, el ritmo y lo que el negocio hace mientras no estás.
// uso: node tests/t-negocio.mjs [archivo] (por defecto prueba.html). Capturas en .salidas/negocio/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/negocio'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:1100,height:720}}); const pg=await ctx.newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
await pg.evaluate(()=>localStorage.removeItem('capa_save_v1'));
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForFunction(()=>window.__ph&&window.__ph.TUT.done&&window.__casa.money>=9000,null,{timeout:30000});
await pg.waitForTimeout(800);
const ev=(f,a)=>pg.evaluate(f,a);
const shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const step=n=>ev(n=>window.__ty.step(n,.05),n);
const body=()=>ev(()=>document.getElementById('phbody').innerText);
const pcOpen=async()=>{ await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, r=f.rect; c.p[0]=(r[0]+r[1])/2; c.p[2]=r[3]+.5>2.0?r[2]-.5:r[3]+.5; window.__pcOpen(); }); await pg.waitForTimeout(400);
  await ev(()=>document.getElementById('ptVen').click()); await pg.waitForTimeout(300); };
const NG='window.__negocio';
await ev(()=>{ window.__ph.PH.list.splice(0); window.__ty.TY.inv={}; window.__ty.CLK.min=10*60; });

/* ---------- 1. la pestaña Ventas ---------- */
await pcOpen();
let r=await ev(()=>({vis:!document.getElementById('ptVen').hidden,on:document.getElementById('ptVen').classList.contains('on'),t:document.getElementById('phbody').innerText}));
T('1.1 la compu tiene la pestaña Ventas con el ritmo, los canales, el plan y los escalones', r.vis&&r.on&&/Ritmo del negocio/.test(r.t)&&/Canales de venta/.test(r.t)&&/Plan de producción/.test(r.t)&&/Impresoras por escalón/.test(r.t), r.t.slice(0,200));
r=await ev(()=>({n:document.querySelectorAll('#phbody .ngp>div').length,L:window.__negocio.prods().length}));
T('1.2 el plan muestra un renglón por producto que sabés hacer', r.n>0&&r.n===r.L, r);
await shot('1-ventas');

/* ---------- 2. el plan repone el depósito ---------- */
await ev(()=>{ for(let i=0;i<3;i++) document.querySelector('#phbody .ngp button[data-x="ngmas"]').click(); });
await pg.waitForTimeout(300);
r=await ev(()=>{ const s=window.__negocio.S(), k=Object.keys(s.plan)[0], o=window.__ph.PH.list.filter(o=>o.stk); return {k,w:s.plan[k],o:o.map(o=>[o.pr.id,o.col,o.qty])}; });
T('2.1 con «+» el producto entra al plan y se pone en cola para el depósito', r.w===3&&r.o.length===1&&r.o[0][2]===3&&r.k===r.o[0][0]+'|'+r.o[0][1], r);
await ev(()=>window.__negocio.reponer());
r=await ev(()=>window.__ph.PH.list.filter(o=>o.stk).reduce((a,o)=>a+o.qty,0));
T('2.2 no se vuelve a encolar lo que ya está en cola', r===3, r);
await ev(()=>{ const k=Object.keys(window.__negocio.S().plan)[0]; document.querySelector('#phbody .ngp button[data-x="ngcol"]').click(); });
await pg.waitForTimeout(200);
r=await ev(()=>{ const s=window.__negocio.S(); return {plan:s.plan,pc:s.pc}; });
T('2.3 tocando el color se cambia y el plan pasa al color nuevo', Object.keys(r.plan).length===1&&Object.values(r.plan)[0]===3&&Object.values(r.pc).length===1&&Object.keys(r.plan)[0].endsWith(Object.values(r.pc)[0]), r);
await ev(()=>{ window.__ph.PH.list.splice(0); const s=window.__negocio.S(); s.plan={}; });

/* ---------- 3. los canales venden solos ---------- */
const fill=n=>ev(n=>{ const p=window.__negocio.prods()[0]; window.__ty.TY.inv={[p.id+'|#ffd23f']:n}; },n);
await fill(6);
r=await ev(()=>{ const m0=window.__casa.money, N=window.__negocio; N.T.vid=0; N.T.web=1e9; window.__ty.CLK.min=10*60; window.__ty.step(2,.05); return {d:window.__casa.money-m0,inv:Object.values(window.__ty.TY.inv)[0],v:N.S().v.vid,rt:N.RT.length}; });
T('3.1 la vidriera vende una del depósito en horario de local y cobra', r.d>0&&r.inv===5&&r.v===1&&r.rt>=1, r);
r=await ev(()=>{ const m0=window.__casa.money, N=window.__negocio; N.T.vid=0; N.T.web=1e9; window.__ty.CLK.min=22*60; window.__ty.step(2,.05); return {d:window.__casa.money-m0,inv:Object.values(window.__ty.TY.inv)[0]}; });
T('3.2 de noche la vidriera no vende', r.d===0&&r.inv===5, r);
r=await ev(()=>{ const m0=window.__casa.money, N=window.__negocio; N.T.web=0; N.T.vid=1e9; window.__ty.step(2,.05); return {d:window.__casa.money-m0,inv:Object.values(window.__ty.TY.inv)[0],v:N.S().v.web,day:window.__ty.CLK.day}; });
T('3.3 la tienda online vende a toda hora (desde el día 2)', r.d>0&&r.inv===4&&r.v===1, r);
r=await ev(()=>{ const N=window.__negocio, p=window.__negocio.prods()[0]; return {vid:N.precio(p,'#ffd23f','vid'),web:N.precio(p,'#ffd23f','web'),may:N.precio(p,'#ffd23f','may'),base:p.price}; });
T('3.4 cada canal paga distinto (el mayorista, bastante menos)', r.may<r.vid&&r.may<r.web, r);
r=await ev(()=>{ const N=window.__negocio, s=N.S(), m0=window.__casa.money; N.mejora('may'); return {lv:s.c.may,d:window.__casa.money-m0,st:window.__empresa.stage()}; });
T('3.5 sin el taller de al lado no se puede firmar con el mayorista', r.lv===0&&r.d===0&&r.st<2, r);
r=await ev(()=>{ const N=window.__negocio, s=N.S(), m0=window.__casa.money, l0=s.c.vid, dt0=N.CH.vid.dt(); N.mejora('vid'); return {lv:s.c.vid-l0,pago:m0-window.__casa.money,fast:N.CH.vid.dt()<dt0}; });
T('3.6 mejorar la vidriera cobra y vende más seguido', r.lv===1&&r.pago===60&&r.fast, r);
r=await ev(()=>{ const N=window.__negocio, k0=window.__ty.TYC.ordK(); N.mejora('pub'); return {pub:N.S().c.pub,k:window.__ty.TYC.ordK()<k0}; });
T('3.7 la publicidad trae pedidos más seguido', r.pub===1&&r.k, r);

/* ---------- 4. escalones y luz ---------- */
await ev(()=>{ window.__pcClose&&window.__pcClose(); document.getElementById('phx')&&document.getElementById('phx').click(); }); await pg.waitForTimeout(300);
await ev(()=>{ if(document.getElementById('phone')&&!document.getElementById('phone').hidden) document.getElementById('phx').click(); document.getElementById('shopb').click(); }); await pg.waitForTimeout(500);
r=await ev(()=>{ const C=[...document.querySelectorAll('#cards .card')]; return C.map(c=>[c.querySelector('h3').innerText,c.querySelector('.ngt')&&c.querySelector('.ngt').innerText,(c.querySelector('button')||{}).innerText,!!c.querySelector('button[data-i]')]); });
const lk=r.filter(x=>/bloqueada/i.test(x[1]||''));
T('4.1 en la tienda cada impresora dice su escalón y las de etapas que no llegaste no se compran', r.every(x=>x[1])&&lk.length>=3&&lk.every(x=>!x[3]&&/Se abre con/.test(x[2])), r);
await shot('4-tienda');
await ev(()=>document.getElementById('shopb').click()); await pg.waitForTimeout(300);
r=await ev(()=>{ const rows=window.__ty.TYC.dayCosts().rows.filter(x=>/Luz de las impresoras/.test(x[0])); return {rows,luz:window.__negocio.luz()}; });
T('4.2 la luz de las impresoras aparece en los gastos del día cuando hay máquinas en la casa', (r.luz===0&&r.rows.length===0)||(r.luz>0&&r.rows.length===1), r);
await ev(()=>{ const U=window.__ty.UDEF||[]; }); 

/* ---------- 5. el mayorista con el taller ---------- */
await ev(()=>{ const T=window.__ty.TY; T.ob=T.ob||{}; T.ampl=2; T.ob.lado=2; window.__obras.openAll(); }); await pg.waitForTimeout(400);
r=await ev(()=>{ const N=window.__negocio, s=N.S(); N.mejora('may'); return {st:window.__empresa.stage(),lv:s.c.may}; });
T('5.1 con el taller de al lado se firma el contrato con la distribuidora', r.st>=2&&r.lv===1, r);
await fill(30);
r=await ev(()=>{ const N=window.__negocio, s=N.S(), m0=window.__casa.money, v0=s.v.may; s.mayD=-1; N.T.vid=N.T.web=1e9; window.__ty.CLK.min=11*60+5; window.__ty.step(2,.05); const a=window.__casa.money-m0, inv=Object.values(window.__ty.TY.inv)[0]; window.__ty.step(2,.05); return {a,inv,inv2:Object.values(window.__ty.TY.inv)[0],v:s.v.may-v0,lote:N.CH.may.lote()}; });
T('5.2 a las 11 se lleva un lote del depósito, una sola vez por día', r.a>0&&r.inv===30-r.lote&&r.inv2===r.inv&&r.v===r.lote, r);

/* ---------- 6. el ritmo ---------- */
r=await ev(()=>window.__negocio.ritmo());
T('6.1 el ritmo cuenta plata por hora y por canal', r.h>0&&r.by.vid>0&&r.by.web>0&&r.by.may>0, r);
await pcOpen(); await pg.waitForTimeout(300);
r=await body();
T('6.2 la pestaña muestra el ritmo por canal', /Por hora/.test(r)&&/Mayorista/.test(r)&&/\/h/.test(r), r.slice(0,300));
await shot('6-ritmo');

/* ---------- 7. mientras no estabas ---------- */
await ev(()=>{ window.__ty.hire('impre'); const p=window.__negocio.prods()[0], s=window.__negocio.S(); s.plan={[p.id+'|#ffd23f']:10}; window.__ty.TY.inv={}; for(const c in window.__ph.STOCK) window.__ph.STOCK[c]=20; window.__ph.PH.list.splice(0); });
r=await ev(()=>{ const N=window.__negocio, m0=window.__casa.money, at=N.atendidas().length, o=N.offline(3*3600); return {at,o,d:window.__casa.money-m0,inv:Object.values(window.__ty.TY.inv)}; });
T('7.1 tres horas afuera con Kevin atendiendo: se fabricó, se vendió y se cobró la ganancia', r.at>=1&&r.o.prod>0&&r.o.vend>0&&r.d===r.o.neto&&r.o.neto>=0, r);
r=await ev(()=>{ const N=window.__negocio; window.__ty.fire&&window.__ty.fire('impre'); const s=N.S(); const o=N.offline(3*3600); return {at:N.atendidas().length,prod:o.prod}; });
T('7.2 sin nadie que atienda las máquinas no se fabrica nada', r.at===0&&r.prod===0, r);
// de verdad: guardar, correr la hora de guardado 5 horas para atrás y volver a cargar
await ev(()=>{ window.__ty.hire('impre'); const p=window.__negocio.prods()[0]; window.__negocio.S().plan={[p.id+'|#ffd23f']:10}; window.__ty.TYC.save(1); const s=JSON.parse(localStorage.getItem('capa_save_v1')); s.TY.ng.ts=Date.now()-5*3600e3; s.t=s.TY.ng.ts; localStorage.setItem('capa_save_v1',JSON.stringify(s)); window.__ty.TYC.save=()=>{}; });
const saved=await ev(()=>localStorage.getItem('capa_save_v1'));
await pg.reload(); await pg.waitForTimeout(2500);
if(!(await ev(()=>!!localStorage.getItem('capa_save_v1')))){ await ev(s=>localStorage.setItem('capa_save_v1',s),saved); await pg.reload(); await pg.waitForTimeout(2500); }
await ev(()=>window.__menu.act('cont')); await pg.waitForTimeout(500);
await pg.waitForFunction(()=>{ const m=document.getElementById('modal')||document.querySelector('.modal'); return /MIENTRAS NO ESTABAS/.test(document.body.innerText); },null,{timeout:30000}).catch(()=>{});
r=await ev(()=>{ const t=document.body.innerText, i=t.indexOf('MIENTRAS NO ESTABAS'); return i<0?null:t.slice(i,i+500); });
T('7.3 al volver a cargar la partida sale el resumen «Mientras no estabas» con lo fabricado y la ganancia', r&&/5 h/.test(r)&&/Piezas fabricadas/.test(r)&&/Ganancia/.test(r), r);
await shot('7-mientras');

T('sin errores en la página', errs.length===0, errs.slice(0,4));
console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
