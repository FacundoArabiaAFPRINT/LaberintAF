// El negocio, parte 2 (docs/el-negocio.md): los caminos del árbol de habilidades (confianza, proveedor, negro), su afinidad y cómo cambian el mundo.
// uso: node tests/t-caminos.mjs [archivo] (por defecto prueba.html). Capturas en .salidas/caminos/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/caminos'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:1200,height:760}}); const pg=await ctx.newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
await pg.evaluate(()=>{ localStorage.removeItem('capa_save_v1'); localStorage.setItem('capa_run_v1',JSON.stringify({pj:{nombre:'Facu',trato:'o'},dif:'normal'})); });
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForFunction(()=>window.__ph&&window.__ph.TUT.done&&window.__casa.money>=9000,null,{timeout:30000});
await pg.waitForTimeout(800);
const ev=(f,a)=>pg.evaluate(f,a);
const shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const reset=()=>ev(()=>{ const C=window.__caminos, s=C.S(); s.a={con:0,pro:0,neg:0}; const R=window.__ty.SK.r; for(const b of C.BR) for(const x of b.s) delete R[x.id]; window.__ty.TY.rep=3; });
await ev(()=>{ window.__ph.PH.list.splice(0); window.__ty.SK.pts=12; });

/* ---------- 1. el árbol ---------- */
await ev(()=>document.getElementById('skb').click()); await pg.waitForTimeout(500);
let r=await ev(()=>({h:!!document.querySelector('#skcam .cmh h3'),br:[...document.querySelectorAll('#skcam .br h3')].map(e=>e.textContent),left:document.querySelectorAll('#sktree > .br').length,af:[...document.querySelectorAll('#skcam .cmaf b')].map(e=>e.textContent)}));
T('1.1 el árbol tiene una sección Caminos con Confianza, Proveedor y Negro, cada uno con su afinidad en 0', r.h&&r.br.join()==='CONFIANZA,PROVEEDOR,NEGRO'&&r.left===4&&r.af.join()==='0,0,0', r);
await ev(()=>document.querySelector('#skcam [data-sk="saludo"]').click()); await pg.waitForTimeout(300);
r=await ev(()=>({r:window.__ty.SK.r.saludo,af:window.__caminos.af(),bar:document.querySelector('#skcam .cmaf b').textContent}));
T('1.2 un punto en «Cara conocida» sube la confianza a 14', r.r===1&&r.af.con===14&&r.bar==='14', r);

/* ---------- 2. confianza ---------- */
await ev(()=>{ const C=window.__caminos; C.fama('con',40); window.__ty.SK.r.honor=1; window.__ty.SK.r.estado=1; });
r=await ev(()=>{ const C=window.__caminos, P=C.SKF.pay({pr:{}}), W=C.SKF.pay({web:1,pr:{}}); return {af:C.af(),P,W}; });
T('2.1 con la fama de los trabajos bien hechos la confianza pasa de 70 y en el mostrador pagan más (online no)', r.af.con>=70&&r.P>1.2&&r.W<r.P, r);
await ev(()=>document.getElementById('skx').click()); await pg.waitForTimeout(200);
await ev(()=>{ window.__capa.goZone(1); }); await pg.waitForTimeout(2500);
r=await ev(()=>{ const C=window.__capa, cw=C.CW||null; return {zone:C.ZONE}; });
const pedNear=()=>ev(()=>{ const C=window.__capa, cam=C.cam, P=C.PEDS.filter(c=>c.loop&&c.state==='ped'&&!c.dead&&c.sp&&c.sp.role!=='poli'&&c.sp.role!=='chorro'); const c=P[0]; if(!c) return null;
  const W=window.__caminos; c.ngS=0; c.sayT=0; c.say=''; c.root.vis=true; return c.sp.name; });
const place=()=>ev(()=>{ const C=window.__capa, P=C.PEDS.filter(c=>c.loop&&c.state==='ped'&&!c.dead&&c.sp&&c.sp.role!=='poli'&&c.sp.role!=='chorro'), c=P[0], cw=window.__capa.CWp?window.__capa.CWp():null; return !!c; });
r=await ev(()=>{ const C=window.__capa, W=window.__caminos, P=C.PEDS.filter(c=>c.loop&&c.state==='ped'&&!c.dead&&c.sp&&c.sp.role!=='poli'&&c.sp.role!=='chorro'); return {n:P.length,zone:C.ZONE}; });
T('2.2 en la calle hay peatones', r.n>0&&r.zone, r);
const near=async(steps)=>ev(steps=>{ const C=window.__capa, W=window.__caminos, P=C.PEDS.filter(c=>c.loop&&c.state==='ped'&&!c.dead&&c.sp&&c.sp.role!=='poli'&&c.sp.role!=='chorro'), c=P[0];
  const n0={...W.n}; delete c.ngS; c.sayT=0; c.say='';
  for(let i=0;i<steps;i++){ const cw=W.cw(); if(i===0){ c.root.p[0]=cw[0]+1.2; c.root.p[2]=cw[2]+.4; } c.root.vis=true; W.calle(1/30); }
  const cw=W.cw(); return {say:c.say||'',n0,n:{...W.n},d:Math.hypot(c.root.p[0]-cw[0],c.root.p[2]-cw[2])}; },steps);
r=await near(1);
T('2.3 un vecino que pasa al lado te saluda por tu nombre (o te regala algo)', r.n.saludo>r.n0.saludo&&r.say.length>3, r);
r=await ev(()=>{ const W=window.__caminos, s=W.S(); s.gd=-1; const m0=window.__casa.money, en0=window.__ty.TY.en, ok=W.regalo(null), ok2=W.regalo(null); return {ok,ok2}; });
T('2.4 te regalan algo, una vez por día', r.ok===true&&r.ok2===false, r);
r=await ev(()=>{ const T0=window.__ty.TYC; let sh=0; for(let i=0;i<60;i++){ const o=T0.gen(false); if(o.shady) sh++; } const it=window.__ty.PANELS.negro.items(); return {sh,puerta:it.map(x=>x.n)}; });
T('2.5 con confianza 40 o más no llegan encargos turbios y la Puerta sin cartel se cierra', r.sh===0&&r.puerta.includes('Acá no te conocemos'), r);
r=await ev(()=>{ const T0=window.__ty, W=window.__caminos, s=W.S(), R=T0.SK.r; T0.TY.rep=3; T0.TYC.rep(-.1); const d1=3-T0.TY.rep;
  const sv={a:s.a.con,sa:R.saludo,ho:R.honor,es:R.estado}; s.a.con=-20; delete R.saludo; delete R.honor; delete R.estado; T0.TY.rep=3; T0.TYC.rep(-.1); const d0=3-T0.TY.rep;
  s.a.con=sv.a; R.saludo=sv.sa; R.honor=sv.ho; R.estado=sv.es; return {d1,d0,k:d1/d0}; });
T('2.6 un error cuesta el doble de reputación (con «Palabra de honor», 25% menos: ×1,5)', Math.abs(r.k-1.5)<1e-6, r);
r=await ev(()=>({esc:window.__camVip({id:'esc'}),arq:window.__camVip({id:'arq'}),veto:window.__camVeto({id:'esc'}),due:window.__clientes.due().map(x=>x[0].id)}));
T('2.7 la escuela, el club y la Municipalidad llegan sin recomendación', r.esc&&!r.arq&&!r.veto, r);
r=await ev(()=>{ const W=window.__caminos, s=W.S(), T0=window.__ty, n0=T0.PH.list.length; s.sn=0; window.__ty.SK.r.diario=1; s.dn=0; T0.TYC.newDay(); const o=T0.PH.list.find(o=>o.soc); const k1=T0.TYC.ordK(), dd=s.dd; s.dd=-1; const k2=T0.TYC.ordK(); s.dd=dd; return {soc:o&&{nick:o.nick,qty:o.qty,bulk:o.bulk},dd:s.dd,day:T0.CLK.day,k:Math.abs(k1/k2-.5)<1e-6,dl:document.getElementById('dayl').innerText.slice(-600)}; });
T('2.8 a la mañana: salís en el diario (el doble de pedidos) y una empresa te propone trabajar juntos', r.soc&&r.soc.qty>=6&&r.soc.bulk&&r.dd===r.day&&r.k&&/diario/.test(r.dl), r);
await ev(()=>{ window.__ph.PH.list.splice(0); });

/* ---------- 3. negro ---------- */
await reset();
await ev(()=>{ const W=window.__caminos, R=window.__ty.SK.r; R.contactos=2; R.proteccion=1; R.favores=1; W.fama('neg',30); });
r=await ev(()=>{ const W=window.__caminos, T0=window.__ty.TYC; let sh=0; for(let i=0;i<80;i++){ const o=T0.gen(false); if(o.shady) sh++; } const it=window.__ty.PANELS.negro.items(); return {af:W.af(),sh,puerta:it.map(x=>x.d).join('|').slice(0,200),veto:window.__camVeto({id:'muni'}),pay:W.SKF.pay({pr:{shady:1}})}; });
T('3.1 con negro 58: más encargos turbios (que pagan más), la Puerta los ofrece mejor pagos y la Municipalidad no te llama', r.af.neg>=50&&r.sh>=24&&r.veto&&/30% más/.test(r.puerta)&&r.pay>=1.3, r);
r=await near(30);
T('3.2 la gente cruza de vereda: se aparta y te lo dice', r.n.cruza>r.n0.cruza&&r.d>1.6&&r.say.length>3, r);
await ev(()=>window.__ty.step(2,.05));
r=await ev(()=>window.__ty.TY.prot);
T('3.3 con «Protección» y negro 40, ningún chorro entra', r===1, r);
r=await ev(()=>{ const W=window.__caminos, s=W.S(), T0=window.__ty; T0.TY.inv={'maceta|#ffd23f':10}; const m0=window.__casa.money; let out=[], i=0; s.cl=-1; s.dec=[];
  for(;i<12;i++){ out=out.concat(W.redada()); if(s.dec.length||s.cl>=T0.CLK.day) break; } return {out,cl:s.cl,dec:s.dec,day:T0.CLK.day,inv:Object.values(T0.TY.inv).reduce((a,b)=>a+b,0),money:window.__casa.money-m0,vid:window.__negocio.CH.vid.ok()}; });
T('3.4 las redadas: allanamiento (se llevan stock), clausura o multa', r.out.length>0&&(r.inv<10||r.cl>=r.day||r.money<0), r);
r=await ev(()=>{ const W=window.__caminos, s=W.S(), T0=window.__ty; s.cl=T0.CLK.day; const a=window.__negocio.CH.vid.ok(); s.cl=-1; const b2=window.__negocio.CH.vid.ok(); return {cerrada:a,abierta:b2}; });
T('3.5 con el local clausurado la vidriera no vende', r.cerrada===false&&r.abierta===true, r);
r=await ev(()=>{ const W=window.__caminos, s=W.S(), T0=window.__ty, st=T0.TY.sto||(T0.TY.sto={}); const f0=st.fender||0; s.dec=[['fender',T0.CLK.day]]; s.fv=0; const n0=Object.values(st).reduce((a,b)=>a+b,0); T0.TYC.newDay(); return {fender:(st.fender||0)-f0,tot:Object.values(st).reduce((a,b)=>a+b,0)-n0,dec:s.dec.length,dl:document.getElementById('dayl').innerText.slice(-500)}; });
T('3.6 a la mañana: devuelven la impresora del peritaje y los muchachos te dejan otra «caída de un camión»', r.fender>=1&&r.tot>=2&&r.dec===0&&/devolvieron/.test(r.dl)&&/camión/.test(r.dl), r);

/* ---------- 4. el choque ---------- */
r=await ev(()=>{ const W=window.__caminos; W.fama('con',40); window.__ty.SK.r.saludo=2; return {raw:W.raw(),af:W.af()}; });
T('4.1 la confianza y el negro se restan entre sí', r.af.neg<r.raw.neg&&r.af.con<r.raw.con, r);

/* ---------- 5. proveedor ---------- */
await reset();
await ev(()=>{ const R=window.__ty.SK.r; R.rollos=2; R.maquinas=1; });
r=await ev(()=>{ const W=window.__caminos, T0=window.__ty, s=W.S(); for(const c in T0.STOCK) T0.STOCK[c]=20; const m0=window.__casa.money, st0=Object.values(T0.STOCK).reduce((a,b)=>a+b,0); s.tl=-1; T0.CLK.min=15*60+5; T0.step(2,.05);
  return {d:window.__casa.money-m0,st:st0-Object.values(T0.STOCK).reduce((a,b)=>a+b,0),pro:W.S().a.pro}; });
T('5.1 a las 15 los talleres del barrio te compran 4 rollos', r.d>=4*18&&r.st===20&&r.pro>=4, r);
r=await ev(()=>{ const W=window.__caminos, T0=window.__ty, st=T0.TY.sto||(T0.TY.sto={}); st.fender=1; const m0=window.__casa.money, k0=T0.TYC.ordK(); W.venderMaq('fender'); return {d:window.__casa.money-m0,vm:W.S().vm,k:T0.TYC.ordK()/k0,left:st.fender||0}; });
T('5.2 vendés una impresora guardada con ganancia, pero el que la compra deja de encargarte', r.d===50&&r.vm===1&&r.k>1.02&&r.left===0, r);
r=await ev(()=>{ const W=window.__caminos, a=W.SKF.mat(); W.fama('pro',40); const b2=W.SKF.mat(); window.__ty.SK.r.import=1; const c=W.SKF.mat(); return {a,b2,c,af:W.af().pro}; });
T('5.3 con proveedor 30 Don Rollo te cobra 15% más; con «Importación directa», 25% menos', r.af>=30&&Math.abs(r.b2/r.c-1.15/.75)<1e-6, r);
r=await ev(()=>{ const T0=window.__ty, st=T0.TY.sto||(T0.TY.sto={}); st.neptuno=1; return 1; });
await ev(()=>{ const C=window.__capa; C.goZone(0); }); await pg.waitForTimeout(1500);
await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, rr=f.rect; c.p[0]=(rr[0]+rr[1])/2; c.p[2]=rr[3]+.5>2.0?rr[2]-.5:rr[3]+.5; window.__pcOpen(); }); await pg.waitForTimeout(400);
await ev(()=>document.getElementById('ptVen').click()); await pg.waitForTimeout(400);
r=await ev(()=>({t:document.getElementById('phbody').innerText,b:[...document.querySelectorAll('#phbody button[data-x="cmvm"]')].map(x=>x.textContent)}));
T('5.4 la pestaña Ventas muestra lo del proveedor: talleres y máquinas para vender', /Proveedor/.test(r.t)&&/Talleres del barrio/.test(r.t)&&r.b.some(x=>/Neptuno/.test(x)), r.b);
await ev(()=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>/Proveedor/.test(e.textContent)); if(s) s.scrollIntoView(); }); await pg.waitForTimeout(300);
await shot('5-ventas-proveedor');
const nep0=await ev(()=>(window.__ty.TY.sto||{}).neptuno||0);
await ev(()=>[...document.querySelectorAll('#phbody button[data-x="cmvm"]')].find(b=>b.dataset.v==='neptuno').click()); await pg.waitForTimeout(300);
r=await ev(()=>({vm:window.__caminos.S().vm,nep:(window.__ty.TY.sto||{}).neptuno||0}));
T('5.5 el botón vende la máquina', r.vm===2&&r.nep===nep0-1, {...r,nep0});
await ev(()=>{ const x=document.getElementById('phx'); if(x) x.click(); }); await pg.waitForTimeout(300);

/* ---------- 6. captura del árbol con los tres caminos ---------- */
await ev(()=>{ const W=window.__caminos, R=window.__ty.SK.r; W.S().a={con:30,pro:20,neg:6}; R.saludo=2; R.honor=1; R.rollos=2; R.maquinas=1; R.contactos=1; });
await ev(()=>document.getElementById('skb').click()); await pg.waitForTimeout(500);
await ev(()=>document.getElementById('skcam').scrollIntoView()); await pg.waitForTimeout(300);
r=await ev(()=>({af:[...document.querySelectorAll('#skcam .cmaf b')].map(e=>e.textContent),on:document.querySelectorAll('#skcam .cmfx li.on').length}));
T('6.1 las barras de afinidad y lo que te está pasando se ven en el árbol', r.af.length===3&&r.on>=3, r);
await shot('6-arbol-caminos');

T('sin errores en la página', errs.length===0, errs.slice(0,4));
console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
