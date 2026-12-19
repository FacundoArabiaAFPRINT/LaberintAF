// El negocio, parte 3 (docs/el-negocio.md): el proveedor (extrusora, rollos CAPA, contratos de abastecimiento y marca propia de kits).
// También mira que la compu no quede de espaldas a la pared.
// uso: node tests/t-proveedor.mjs [archivo] (por defecto prueba.html). Capturas en .salidas/proveedor/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/proveedor'; fs.mkdirSync(dir,{recursive:true});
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
await ev(()=>{ window.__ph.PH.list.splice(0); });

/* ---------- 0. la compu mira hacia el cuarto ---------- */
let r=await ev(()=>window.__pcFix());
T('0.1 la compu tiene la pantalla hacia el cuarto, no contra la pared', r&&r.frente>=.35, r);
await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, rr=f.rect, cx=(rr[0]+rr[1])/2, cz=(rr[2]+rr[3])/2, a=f.rot*Math.PI/2, fx=Math.sin(a), fz=Math.cos(a);
  c.p[0]=cx+fx*1.6; c.p[2]=cz+fz*1.6; c.yaw=Math.atan2(fx,fz); c.pitch=-.25; });
await pg.waitForTimeout(1200); await shot('0-compu');

/* ---------- 1. la extrusora ---------- */
r=await ev(()=>{ const C=window.__capa, d=C.FDEF.find(d=>d.id==='extrusora'); return d?{p:d.price,w:d.w,d:d.d,n:d.parts().length}:null; });
T('1.1 la Extrusora HILÄ está en la Tienda ($160) con su modelo', r&&r.p===160&&r.n>30, r);
r=await ev(()=>{ const C=window.__capa, P=window.__proveedor, d=C.FDEF.find(d=>d.id==='extrusora'), T0=window.__ty;
  const A=T0.AREAS[0]; let o=null;
  for(let z=A[3]-.5;z>A[2]+.4&&!o;z-=.3) for(let x=A[0]+.7;x<A[1]-.7;x+=.3){ const f=C.mkFurn(d,x,z,2); { const ok=C.FURN.filter(g=>g!==f&&g.rect).every(g=>g.rect[1]<=f.rect[0]||g.rect[0]>=f.rect[1]||g.rect[3]<=f.rect[2]||g.rect[2]>=f.rect[3]); if(ok){ o=f; break; } } C.FURN.splice(C.FURN.indexOf(f),1); f.g.vis=false; }
  return {ok:!!P.exF(),x:o&&o.x,z:o&&o.z}; });
T('1.2 se ubica en la casa', r.ok, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(); s.pel=0; s.scr=0; s.t=0; window.__ty.step(4,.05); return P.estado(); });
T('1.3 sin pellets ni fallas se para', r==='sin pellets', r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), ST=window.__ty.STOCK; s.own=1; s.pel=5; s.t=0; for(const k in ST) ST[k]=6; s.r={}; const c=s.col;
  const h0=s.hecho; for(let i=Math.ceil(P.per()/.5)+4;i>0;i--) P.tick(.5); return {hecho:s.hecho-h0,estante:ST[s.col]-6,mismo:c===s.col,capa:P.propios(),pel:+s.pel.toFixed(2),est:P.estado()}; });
T('1.4 con pellets hace un rollo en su tiempo y va primero a tu estante', r.hecho===1&&r.estante===5&&r.capa===0&&r.pel===4, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(); s.own=0; s.pel=1; s.t=0; const h0=s.hecho; for(let i=Math.ceil(P.per()/.5)+4;i>0;i--) P.tick(.5); return {hecho:s.hecho-h0,capa:P.propios(),r:s.r}; });
T('1.5 con «primero a mi estante: no» queda como rollo CAPA para vender', r.hecho===1&&r.capa===1, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), TY=window.__ty.TY; s.pel=0; s.scr=0; P.fallas(); TY.stats.fails=(TY.stats.fails||0)+3; P.fallas(); const scr=s.scr; s.t=0; const h0=s.hecho; for(let i=Math.ceil(P.per()/.5)+4;i>0;i--) P.tick(.5); return {scr,hecho:s.hecho-h0,resto:s.scr}; });
T('1.6 tres piezas fallidas se reciclan en un rollo', r.scr===3&&r.hecho===1&&r.resto===0, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), ST=window.__ty.STOCK; s.own=0; s.r={'#ffd23f':P.capR()}; for(const k in ST) ST[k]=20; s.pel=5; s.t=0; const h0=s.hecho; for(let i=Math.ceil(P.per()/.5)+4;i>0;i--) P.tick(.5); const o={hecho:s.hecho-h0,est:P.estado()}; s.r={}; for(const k in ST) ST[k]=10; return o; });
T('1.7 con los rollos CAPA y el estante llenos se detiene («llena»)', r.hecho===0&&r.est==='lleno', r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), m0=window.__casa.money, p0=P.per(), c0=P.capR(); window.__PCB.pvup(); const a=s.up, m1=window.__casa.money; window.__PCB.pvup(); return {a,b:s.up,gasto:m0-window.__casa.money,p0,p:P.per(),c0,c:P.capR()}; });
T('1.8 se mejora dos veces: más rápida y guarda más', r.a===1&&r.b===2&&r.gasto===1100&&r.p<r.p0/2&&r.c===40&&r.c0===10, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), c0=s.col; window.__PCB.pvcol(); return {c0,c1:s.col}; });
T('1.9 se cambia el color de los rollos', r.c0!==r.c1, r);
r=await ev(()=>{ const TYC=window.__ty.TYC, d=TYC.dayCosts(); return d.rows.find(x=>/extrusora/.test(x[0])); });
T('1.10 la extrusora gasta luz y sale en el fin del día', r&&/-\$\d/.test(r[1]), r);

/* ---------- 2. vender los rollos CAPA ---------- */
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), m0=window.__casa.money; s.r={'#2ec4b6':6}; const v0=s.v.web; for(let i=0;i<40&&s.v.web===v0;i++) P.webTick(60); return {vend:s.v.web-v0,quedan:P.propios(),plata:window.__casa.money-m0,rpw:P.RPW()}; });
T('2.1 la web vende rollos CAPA sola', r.vend===1&&r.quedan===5&&r.plata===r.rpw&&r.rpw>10, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), W=window.__caminos, R=window.__ty.SK.r; R.rollos=2; const t0=s.v.taller, c0=P.propios(); W.talleres&&W.talleres(); return {lleva:s.v.taller-t0,antes:c0,despues:P.propios(),has:!!W.talleres}; });
T('2.2 los talleres del barrio se llevan primero los rollos CAPA', r.has&&r.lleva===4&&r.despues===r.antes-4, r);

/* ---------- 3. contratos ---------- */
r=await ev(()=>{ const P=window.__proveedor, s=P.S(); s.ct=[]; P.ofertas(); return {n:s.of.length,of:s.of.map(o=>o.n)}; });
T('3.1 llegan ofertas de contratos', r.n===2, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), CLK=window.__ty.CLK; s.of=[{n:'Ferretería de prueba',q:2,kit:0,col:null,cada:2,veces:2,p:16,pr:40,d:''}]; P.aceptar(0); const c=s.ct[0]; return {n:s.ct.length,dia:c&&c.dia,hoy:CLK.day}; });
T('3.2 se firma: la primera entrega es mañana', r.n===1&&r.dia===r.hoy+1, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), CLK=window.__ty.CLK, c=s.ct[0]; s.r={'#ffd23f':5}; c.dia=CLK.day; const m0=window.__casa.money, min0=CLK.min; CLK.min=640; P.contratos(); const o={plata:window.__casa.money-m0,hechas:c.hechas,capa:P.propios(),prox:c.dia-CLK.day};
  c.dia=CLK.day; c.ld=null; P.contratos(); o.fin=s.ct.length; o.plata2=window.__casa.money-m0; CLK.min=min0; return o; });
T('3.3 a las 10 se llevan sus rollos y paga; al terminar cobra el premio', r.plata===32&&r.hechas===1&&r.capa===3&&r.prox===2&&r.fin===0&&r.plata2===32+32+40, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), CLK=window.__ty.CLK, ST=window.__ty.STOCK; s.r={}; for(const k in ST) ST[k]=0; s.ct=[{n:'Makers de prueba',q:4,kit:0,col:null,cada:2,veces:4,p:17,pr:70,dia:CLK.day,hechas:0,mal:0}];
  const m0=window.__casa.money, min0=CLK.min; CLK.min=640; P.contratos(); const o={multa:m0-window.__casa.money,mal:s.ct[0]&&s.ct[0].mal}; s.ct[0].dia=CLK.day; s.ct[0].ld=null; P.contratos(); o.quedan=s.ct.length; CLK.min=min0; for(const k in ST) ST[k]=10; return o; });
T('3.4 si no llegás, multa; con dos, se cae el contrato', r.multa===17&&r.mal===1&&r.quedan===0, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(); s.ct=[1,2,3,4].map(i=>({n:'x'+i,q:1,cada:2,veces:2,p:1,pr:1,dia:999,hechas:0,mal:0})); s.of=[{n:'una más',q:1,cada:2,veces:2,p:1,pr:1,d:''}]; P.aceptar(0); const n=s.ct.length; s.ct=[]; s.of=[]; return n; });
T('3.5 hay un tope de contratos a la vez', r===4, r);

/* ---------- 4. marca propia ---------- */
r=await ev(()=>{ const P=window.__proveedor, W=window.__caminos, R=window.__ty.SK.r; delete R.maquinas; delete R.rollos; W.S().a={con:0,pro:0,neg:0}; const a=P.kitOk(); W.fama('pro',20); const b2=P.kitOk(); return {a,b2}; });
T('4.1 los kits se abren con proveedor 15', !r.a&&r.b2, r);
r=await ev(()=>{ const P=window.__proveedor, CB=window.__combate, m0=window.__casa.money; P.armar('m1'); const j=CB.jobOf('kit:m1'); return {j:!!j,qty:j&&j.qty,gasto:m0-window.__casa.money}; });
T('4.2 armar un CAPA-1 paga las partes y manda 6 piezas a la impresora', r.j&&r.qty===6&&r.gasto===35, r);
r=await ev(()=>{ const P=window.__proveedor, CB=window.__combate, s=P.S(), PH=window.__ph.PH, o=CB.jobOf('kit:m1'); const i=PH.list.indexOf(o); if(i>=0) PH.list.splice(i,1); const k0=s.k.m1; CB.GA.kit(o.gear); return {k:s.k.m1-k0}; });
T('4.3 al terminar las piezas queda un kit armado', r.k===1, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), W=window.__caminos, m0=window.__casa.money, vm0=W.S().vm, p=P.kitP('m1'); P.vender('m1'); return {plata:window.__casa.money-m0,p,kv:s.kv,vm:W.S().vm-vm0,k:s.k.m1}; });
T('4.4 se vende: cobra, cuenta como máquina vendida (ese vecino deja de encargar)', r.plata===r.p&&r.p>=95&&r.kv===1&&r.vm===1&&r.k===0, r);
r=await ev(()=>{ const P=window.__proveedor, s=P.S(); s.kv=40; let n=0; for(let i=0;i<20;i++) if(P.repuestos()) n++; s.kv=1; return n; });
T('4.5 los que compraron un kit piden repuestos', r>=15, r);
r=await ev(()=>{ const P=window.__proveedor; window.__ty.SK.r.maquinas=0; return P.armar('m2')===undefined&&!window.__combate.jobOf('kit:m2'); });
T('4.6 el CAPA-2 pide el taller de al lado', r, r);

/* ---------- 5. mientras no estabas ---------- */
r=await ev(()=>{ const P=window.__proveedor, s=P.S(), NG=window.__negocio; s.pel=10; s.r={}; s.up=0; const o=NG.offline(3600); return o.pv; });
T('5.1 sin jugar la extrusora y la web siguen, a la mitad', r&&r.hechos>=8&&r.vend>=1&&r.plata>0, r);

/* ---------- 6. la pestaña Ventas ---------- */
await ev(()=>{ const P=window.__proveedor, s=P.S(); s.r={'#2ec4b6':3,'#ffd23f':2}; s.k.m1=1; s.of=[]; P.ofertas(); s.pel=4; s.t=.45; });
await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, rr=f.rect; c.p[0]=(rr[0]+rr[1])/2; c.p[2]=rr[3]+.5>2.0?rr[2]-.5:rr[3]+.5; window.__pcOpen(); }); await pg.waitForTimeout(400);
await ev(()=>document.getElementById('ptVen').click()); await pg.waitForTimeout(400);
r=await ev(()=>({t:document.getElementById('phbody').innerText,b:[...document.querySelectorAll('#phbody button[data-x^="pv"]')].map(x=>x.dataset.x)}));
T('6.1 Ventas muestra la fábrica de insumos, los kits y los contratos', /Fábrica de insumos/.test(r.t)&&/Rollos CAPA · 5/.test(r.t)&&/CAPA-1/.test(r.t)&&/Contratos de abastecimiento/.test(r.t)&&r.b.includes('pvpel')&&r.b.includes('pvct')&&r.b.includes('pvsell'), r.b);
await ev(()=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>/Fábrica/.test(e.textContent)); if(s) s.scrollIntoView(); }); await pg.waitForTimeout(300);
await shot('6-ventas-fabrica');
r=await ev(()=>{ const s=window.__proveedor.S(), p0=s.pel; document.querySelector('#phbody button[data-x="pvpel"]').click(); return s.pel-p0; });
T('6.2 el botón compra pellets', r===5, r);
await ev(()=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>/Contratos/.test(e.textContent)); if(s) s.scrollIntoView(); }); await pg.waitForTimeout(300);
await shot('6-ventas-contratos');
await ev(()=>{ const x=document.getElementById('phx'); if(x) x.click(); }); await pg.waitForTimeout(300);

/* ---------- 7. la extrusora en la casa ---------- */
await ev(()=>{ const C=window.__capa, P=window.__proveedor, f=P.exF(), c=C.cam, a=f.rot*Math.PI/2, fx=Math.sin(a), fz=Math.cos(a); c.p[0]=f.x+fx*1.5+.3; c.p[2]=f.z+fz*1.5; c.yaw=Math.atan2(-(f.x-c.p[0]),-(f.z-c.p[2])); c.pitch=-.3; });
await pg.waitForTimeout(1500); await shot('7-extrusora');
r=await ev(()=>{ const C=window.__capa, P=window.__proveedor, f=P.exF(), c=C.cam, a=f.rot*Math.PI/2; c.p[0]=f.x+Math.sin(a)*.6; c.p[2]=f.z+Math.cos(a)*.6; return {near:P.near(),act:window.__ty.TYC.houseAct()}; });
T('7.1 frente a la extrusora la E cambia el color', r.near&&r.act==='pvex', r);

T('sin errores en la página', errs.length===0, errs.slice(0,4));
console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
