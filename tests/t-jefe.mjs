// El negocio, parte 5 (docs/el-negocio.md): de las manos a jefe (más gente por puesto, encargados por área, empaque y tienda online
// automáticos, y el tablero del jefe en la compu).
// uso: node tests/t-jefe.mjs [archivo] (por defecto prueba.html). Capturas en .salidas/jefe/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/jefe'; fs.mkdirSync(dir,{recursive:true});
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
await ev(()=>{ window.__ph.PH.list.splice(0); const t=window.__ty; for(const id in t.TY.emp) t.fire(id); });
const openPC=async tab=>{ await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, rr=f.rect, a=f.rot*Math.PI/2; c.p[0]=(rr[0]+rr[1])/2+Math.sin(a)*.7; c.p[2]=(rr[2]+rr[3])/2+Math.cos(a)*.7; window.__pcOpen(); }); await pg.waitForTimeout(400);
  if(tab) await ev(t=>{ const b=document.getElementById(t); if(b&&!b.hidden) b.click(); },tab); await pg.waitForTimeout(400); };
const closePC=()=>ev(()=>{ const x=document.getElementById('phx'); if(x) x.click(); });
/* compra un mueble y lo ubica en el primer lugar libre de la grilla */
const comprar=id=>ev(id=>{ const C=window.__capa, d=C.FDEF.find(d=>d.id===id), A=window.__ty.AREAS[0]; let o=null;
  for(let z=A[3]-.5;z>A[2]+.4&&!o;z-=.3) for(let x=A[0]+.7;x<A[1]-.7;x+=.3){ const f=C.mkFurn(d,x,z,2); if(C.FURN.filter(g=>g!==f&&g.rect).every(g=>g.rect[1]<=f.rect[0]||g.rect[0]>=f.rect[1]||g.rect[3]<=f.rect[2]||g.rect[2]>=f.rect[3])){ o=f; break; } C.FURN.splice(C.FURN.indexOf(f),1); f.g.vis=false; }
  return !!o; },id);
/* lleva el trabajo de un empleado hasta el final sin esperar que camine (en SwiftShader el juego va a 1-2 fps) */
const runJob=id=>ev(id=>{ const t=window.__ty, e=t.EMPS.find(x=>x.id===id), j=t.SJ[id]; if(!j) return null; const k=j.k;
  for(let g=0;g<20&&t.SJ[id]===j;g++){ const s=j.st[j.i]; e.c.root.p[0]=s.x; e.c.root.p[2]=s.z; e.c.path=[]; t.step(1,Math.max(.05,(s.t||1)+.1)); } return typeof k==='string'?k:'u'; },id);

/* ---------- 1. el tablero ---------- */
await openPC();
let r=await ev(()=>{ const b=document.getElementById('ptJefe'), e=document.getElementById('ptEmp'); return {hid:b.hidden,antes:!!(e&&b.nextElementSibling===e)}; });
T('1.1 la compu tiene la pestaña Jefe (antes de Empresa)', !r.hid&&r.antes, r);
await ev(()=>document.getElementById('ptJefe').click()); await pg.waitForTimeout(400);
r=await ev(()=>({on:document.getElementById('ptJefe').classList.contains('on'),t:document.getElementById('phbody').innerText,n:window.__jefe.cubiertas(),tit:window.__jefe.titulo()}));
T('1.2 el tablero muestra las cuatro partes: quién hace qué, qué falta, dónde se traba y dónde se pierde plata', r.on&&/De las manos a jefe/.test(r.t)&&/Qué falta/.test(r.t)&&/Dónde se traba/.test(r.t)&&/Dónde se pierde plata/.test(r.t), r.t.slice(0,200));
T('1.3 sin gente, todo lo hacés vos: «Hacés todo vos»', r.n<=1&&r.tit==='Hacés todo vos', {n:r.n,tit:r.tit});
await shot('1-tablero-solo');
await closePC();

/* ---------- 2. qué falta ---------- */
r=await ev(()=>{ const t=window.__ty, TYC=t.TYC; TYC.gen&&0; for(let i=0;i<3;i++){ const o=TYC.gen(false); o.state='new'; o.left=o.max=200; t.PH.list.push(o); }
  const o=t.PH.list[0]; o.state='acc'; for(const c in t.STOCK) t.STOCK[c]=0; o.late=1;
  return window.__jefe.falta().map(a=>a.t); });
T('2.1 «Qué falta» avisa los pedidos sin contestar, el filamento que no alcanza y los atrasos', r.some(x=>/esperan? respuesta/.test(x))&&r.some(x=>/Falta filamento/.test(x))&&r.some(x=>/atrasado/.test(x)), r);
r=await ev(()=>{ const c=window.__capa, m=c.money; c.money=0; const L=window.__jefe.falta().map(a=>a.t); c.money=m; return L; });
T('2.2 y si no llegás a los gastos de mañana', r.some(x=>/No llegás a los gastos/.test(x)), r);

/* ---------- 3. dónde se traba ---------- */
r=await ev(()=>{ const T=window.__jefe.traba(); return {n:T.R.map(x=>x.n+':'+x.q),mx:T.mx&&T.mx.n}; });
T('3.1 cuenta lo que espera en cada paso y marca el cuello de botella', r.n.length===5&&!!r.mx, r);
r=await ev(()=>{ const t=window.__ty; for(const o of t.PH.list) if(o.state==='new') o.state='acc'; const o=t.PH.list[0]; o.qty=30; o.done=0; o.inp=0; o.made=0; return window.__jefe.traba().mx.n; });
T('3.2 con 30 piezas para imprimir, el cuello de botella es la impresión', r==='Piezas por imprimir', r);

/* ---------- 4. dónde se pierde plata ---------- */
r=await ev(()=>{ const J=window.__jefe, s=J.S(), t=window.__ty, TYC=t.TYC; s.h=[]; s.hoy={};
  const o=TYC.gen(false); o.state='new'; o.shady=false; o.tut=false; t.PH.list.push(o); TYC.lost(o);
  const f0=t.TY.stats.fails; t.TY.stats.fails=f0; t.step(1,1.1); t.TY.stats.fails=f0+2; t.step(1,1.1);
  const C=window.__capa; C.money=C.money; const v=Math.round(TYC.val(o)*(o.qty||1)); return {hoy:Object.assign({},s.hoy),v}; });
T('4.1 se anota lo que se pierde: pedidos que se fueron sin respuesta y las fallas', r.hoy['Pedidos sin contestar']===r.v&&r.hoy['Fallas']>=8, r);
r=await ev(()=>{ const J=window.__jefe, s=J.S(), TYC=window.__ty.TYC; TYC.dayCosts(); TYC.newDay(); const h=s.h[s.h.length-1]; return {c:h&&h.c,hoy:s.hoy,p:J.perdidas().map(x=>x.k)}; });
T('4.2 al cerrar el día suma sueldos, alquiler y luz al registro de 7 días, y arranca de cero', !!r.c&&r.c['Fallas']>=8&&(r.c['Alquiler']>0||r.c['Luz']>0)&&!Object.keys(r.hoy).length&&r.p.length>=2, r);
await openPC('ptJefe');
await ev(()=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>/Dónde se traba/.test(e.textContent)); if(s) s.scrollIntoView(); }); await pg.waitForTimeout(300);
await shot('2-traba-y-plata');
await closePC();

/* ---------- 5. Yamila: segunda impresora ---------- */
r=await ev(()=>{ const t=window.__ty; const it=t.PANELS.changa.items().find(x=>/^Yamila/.test(x.n)); return {d:it&&it.d,ok:it&&it.ok()}; });
T('5.1 en la Agencia, Yamila pide a Kevin y el fondo', r.ok===false&&/Kevin/.test(r.d), r);
r=await ev(()=>{ const t=window.__ty; t.TY.lic=1; t.hire('impre'); t.TY.ampl=2; window.__pruebaEmp=1; const B=t.TY.biz||(t.TY.biz={}); const it=t.PANELS.changa.items().find(x=>/^Yamila/.test(x.n)); return {ok:it.ok(),st:window.__empresa.stage(),d:it.d}; });
if(!r.ok) r.ok2=await ev(()=>{ const s=window.__empresa; return s&&s.S?JSON.stringify(s.S()):''; });
T('5.2 con Kevin y el fondo se la puede contratar', r.ok===true||r.st>=1, r);
r=await ev(()=>{ const t=window.__ty, C=window.__capa; t.hire('impre2'); const e=t.EMPS.find(x=>x.id==='impre2'); return {c:!!e.c,emp:!!t.TY.emp.impre2,nm:e.c&&e.c.name}; });
T('5.3 Yamila llega a la casa', r.c&&r.emp, r);
/* la impresora de la mesa con espagueti: la limpia una sola (los trabajos se reservan) */
r=await ev(()=>{ const t=window.__ty, C=window.__capa, J=window.__jefe; for(const id in t.SJ) t.SJ[id]=null; const st0=C.P.state; C.P.state='failed';
  J.yam(); const yj=t.SJ.impre2&&t.SJ.impre2.k; const ke=t.EMPS.find(x=>x.id==='impre'); const kv=t.kevPick(ke); const kj=t.SJ.impre&&t.SJ.impre.k; for(const id in t.SJ) t.SJ[id]=null; C.P.state=st0; return {yj,kv,kj}; });
T('5.4 Yamila agarra el trabajo de la impresora y Kevin no se lo pisa', r.yj==='tp'&&!r.kj, r);

/* ---------- 6. Kiara: empaque y tienda online ---------- */
r=await ev(()=>{ const t=window.__ty; const it=t.PANELS.changa.items().find(x=>/^Kiara/.test(x.n)); return {ok:it.ok(),d:it.d,pack:window.__capa.hasPack()}; });
T('6.1 Kiara pide la mesa de empaquetado', r.pack||(!r.ok&&/empaquetado/.test(r.d)), r);
await comprar('empaque'); r={pack:await ev(()=>window.__capa.hasPack())};
T('6.2 se compra y se ubica la mesa de empaquetado', r.pack, r);
r=await ev(()=>{ const t=window.__ty, C=window.__capa, J=window.__jefe; t.hire('empaq'); const e=t.EMPS.find(x=>x.id==='empaq'); for(const id in t.SJ) t.SJ[id]=null;
  const W=C.WEB; W.list.splice(0); W.box.splice(0); const I=t.TY.inv||(t.TY.inv={}); for(const k in I) delete I[k];
  const pr=t.PH?null:null; return {c:!!e.c}; });
T('6.3 Kiara llega a la casa', r.c, r);
r=await ev(()=>{ const t=window.__ty, C=window.__capa, J=window.__jefe, W=C.WEB, I=t.TY.inv;
  const o1=C.mkWeb?C.mkWeb():null; return {mk:!!o1}; });
const mk=r.mk;
r=await ev(()=>{ const t=window.__ty, C=window.__capa, J=window.__jefe, W=C.WEB, I=t.TY.inv;
  const P=window.__ty.PRODUCTS||null; const mkW=(pr,col,id)=>({id,pr,col,nick:'Prueba',price:20,left:120,max:120,state:'new',web:1});
  const prs=(window.__negocio&&window.__negocio.PR)||null; const ph=t.PH.list.find(o=>o.pr)||t.TYC.gen(false); const pr=ph.pr;
  const a=mkW(pr,'#ff4d6d',9001), b=mkW(pr,'#2ec4b6',9002); W.list.push(b,a); I[pr.id+'|#ff4d6d']=1;
  t.PH.list.splice(0); J.kiara(); const j=t.SJ.empaq; return {k:j&&j.k,b:b.state,cola:t.PH.list.filter(o=>o.stk).map(o=>o.pr.id+'|'+o.col+'×'+o.qty)}; });
T('6.4 en la tienda online, Kiara manda a imprimir lo que no está en el depósito (queda «en cola», con más plazo)', r.k==='wb9001'&&r.b==='cola'&&r.cola.length===1, r);
const k1=await runJob('empaq');
r=await ev(()=>{ const t=window.__ty, C=window.__capa, W=C.WEB, I=t.TY.inv; return {box:W.box.map(o=>o.id),list:W.list.map(o=>o.id+':'+o.state),inv:Object.values(I).reduce((a,b)=>a+b,0)}; });
T('6.5 lo que estaba en el depósito lo embala y lo deja en el canasto del correo', k1==='wb9001'&&r.box.includes(9001)&&r.inv===0&&!r.list.some(x=>/^9001/.test(x)), {k1,...r});
r=await ev(()=>{ const t=window.__ty, C=window.__capa, J=window.__jefe, W=C.WEB, I=t.TY.inv; const b=W.list.find(o=>o.id===9002); I[b.pr.id+'|#2ec4b6']=1; for(const id in t.SJ) t.SJ[id]=null; J.kiara(); return {k:t.SJ.empaq&&t.SJ.empaq.k}; });
const k2=await runJob('empaq');
r=await ev(()=>{ const W=window.__capa.WEB; return {box:W.box.map(o=>o.id),k2:null}; });
T('6.6 cuando la pieza sale de la impresora, Kiara la manda', r.box.includes(9002), {k2,...r});
r=await ev(()=>{ const t=window.__ty, C=window.__capa, J=window.__jefe; t.fire('cadete'); for(const id in t.SJ) t.SJ[id]=null; const ph=t.TYC.gen(false); Object.assign(ph,{state:'acc',made:1,dlv:1,qty:1,done:1}); t.PH.list.push(ph); J.kiara(); return {k:t.SJ.empaq&&t.SJ.empaq.k,id:ph.id}; });
const k3=await runJob('empaq');
r=await ev(id=>{ const t=window.__ty, o=t.PH.list.find(o=>o.id===id); return {sent:o&&o.sent,boxed:o&&o.boxed,box:window.__capa.WEB.box.some(x=>x.id===id)}; },r.id);
T('6.7 los envíos terminados los embala y los deja en el canasto (sin el cadete)', /^pk/.test(k3)&&r.sent&&r.box, {k3,...r});
await shot('3-kiara');

/* ---------- 7. los encargados ---------- */
r=await ev(()=>{ const t=window.__ty; const L=t.PANELS.changa.items(); const ra=L.find(x=>/^Ramiro/.test(x.n)), lo=L.find(x=>/^Lorena/.test(x.n)); return {ra:ra.ok(),rd:ra.d,lo:lo.ok(),ld:lo.d}; });
T('7.1 los encargados piden su obra: Ramiro el taller, Lorena la oficina', !r.ra&&/taller/.test(r.rd)&&!r.lo&&/oficina/.test(r.ld), r);
r=await ev(()=>{ const t=window.__ty, SKF=window.__capa.SKF||null; t.TY.ampl=2; const ob=t.TY.ob||(t.TY.ob={}); ob.lado=2; ob.ofi=2; const st=window.__empresa.stage(); const L=t.PANELS.changa.items(); return {st,ra:L.find(x=>/^Ramiro/.test(x.n)).ok(),lo:L.find(x=>/^Lorena/.test(x.n)).ok()}; });
T('7.2 con las obras hechas se los puede contratar', r.ra&&r.lo, r);
r=await ev(()=>{ const t=window.__ty, rp=window.__ty.rollP||null; const X=window.__negocio; const m0=window.__jefe.matK?window.__jefe.matK():null;
  const F=window.__sk.SKF; const before=F.mat(); t.hire('logis'); const after=F.mat(); return {before,after}; });
T('7.3 Ramiro: los rollos 10 % más baratos', Math.abs(r.after/r.before-.9)<.001, r);
await comprar('extrusora');
r=await ev(()=>{ const t=window.__ty, P=window.__proveedor, C=window.__capa; if(!P||!P.exF()) return {ex:0}; const s=P.S(); s.pel=0; s.scr=0; t.TY.stats.fails=0; t.step(1,5.1); return {ex:1,pel:s.pel}; });
T('7.4 Ramiro compra los pellets de la extrusora cuando se acaban', r.ex&&r.pel>=1, r);
r=await ev(()=>{ const t=window.__ty, J=window.__jefe, N=window.__negocio; const v0=N.CH.vid.dt(); t.hire('ventas'); const v1=N.CH.vid.dt();
  t.PH.list.splice(0); const o=t.TYC.gen(false); o.shady=false; o.state='new'; o.left=o.max=200; delete o.need; t.PH.list.push(o); t.step(1,3.1); return {v:+(v1/v0).toFixed(2),st:o.state}; });
T('7.5 Lorena: contesta sola los pedidos y la vidriera vende 20 % más seguido', r.v===.8&&r.st==='acc', r);
r=await ev(()=>({n:window.__jefe.cubiertas(),tit:window.__jefe.titulo(),max:window.__jefe.S().max}));
T('7.6 con la gente nueva sube el título', r.n>=4&&r.max>=1, r);

/* ---------- 8. el dueño ---------- */
r=await ev(()=>{ const t=window.__ty; for(const id of ['vende','compras','cadete','limpia','sereno','conta']) if(!t.TY.emp[id]) t.hire(id); const N=window.__negocio; const p=N.S().plan; const pr=t.TYC.gen(false).pr; p[pr.id+'|#ff4d6d']=2; t.step(1,1.1);
  return {n:window.__jefe.cubiertas(),tot:window.__jefe.AR.length,tit:window.__jefe.titulo()}; });
T('8.1 con todas las áreas cubiertas sos «Dueño: el taller anda solo»', r.n===r.tot&&/^Dueño/.test(r.tit), r);
await openPC('ptJefe');
await shot('4-tablero-dueno');
r=await ev(()=>{ const T=document.getElementById('phbody').innerText; return {ok:/Lo hace tu gente/.test(T)&&!/Lo hacés vos/.test(T),t:T.slice(0,500)}; });
T('8.2 el tablero lo muestra: todas las áreas a cargo de tu gente', r.ok, r.t);
await closePC();
r=await ev(()=>{ const TYC=window.__ty.TYC; TYC.dayCosts(); TYC.newDay(); const d=document.getElementById('dayl'); return d?d.innerText:''; });
T('8.3 el fin del día dice cuántas áreas cubre tu gente', /áreas del negocio/.test(r), r.slice(-200));
r=await ev(()=>{ const t=window.__ty; t.fire('empaq'); const W=window.__capa.WEB; const o={id:9100,pr:t.TYC.gen(false).pr,col:'#ff4d6d',nick:'X',price:5,left:100,max:100,state:'cola',web:1}; W.list.push(o); t.step(1,1.1); return o.state; });
T('8.4 si se va Kiara, lo que estaba en cola vuelve a esperarte', r==='new', r);

T('sin errores de la página', !errs.length, errs.slice(0,4));
console.log(`\n${ok} bien, ${mal} mal`);
await b.close(); process.exit(mal?1:0);
