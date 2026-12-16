// Crecer con la empresa: clientes grandes por etapa con recomendaciones, el equipo (experiencia, turno noche y la encargada)
// y la línea de la fábrica (cinta, brazo y control de calidad).
// uso: node tests/t-crecer.mjs [archivo]. Capturas en .salidas/crecer/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/crecer'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:1000,height:640}}); const pg=await ctx.newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ try{ window.__intro.skip(); }catch(e){} const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); window.__casa.money=300; });
await pg.waitForTimeout(500);
const ev=(f,a)=>pg.evaluate(f,a);
const shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const cam=(x,z,yaw,pitch)=>ev(([x,z,yaw,pitch])=>{ const c=window.__capa.cam; c.p[0]=x; c.p[2]=z; c.p[1]=1.55; if(yaw!=null) c.yaw=yaw; if(pitch!=null) c.pitch=pitch; },[x,z,yaw,pitch]);
const day=async()=>{ { const d0=await ev(()=>{ const d=window.__ty.CLK.day; window.__ty.sleepNow(false); return d; }); await pg.waitForFunction(d0=>window.__ty.CLK.day>d0&&!document.getElementById('dayp').hidden,d0,{timeout:20000}).catch(()=>{}); await pg.waitForTimeout(300); } for(let i=0;i<6;i++){ const o=await ev(()=>!document.getElementById('dayp').hidden); if(!o) break; await ev(()=>{ const b=document.getElementById('dayx'); if(b) b.click(); }); await pg.waitForTimeout(500); } };
const dayText=async()=>{ { const d0=await ev(()=>{ const d=window.__ty.CLK.day; window.__ty.sleepNow(false); return d; }); await pg.waitForFunction(d0=>window.__ty.CLK.day>d0&&!document.getElementById('dayp').hidden,d0,{timeout:20000}).catch(()=>{}); await pg.waitForTimeout(300); } const t=await ev(()=>document.getElementById('dayl').textContent); for(let i=0;i<6;i++){ const o=await ev(()=>!document.getElementById('dayp').hidden); if(!o) break; await ev(()=>{ const b=document.getElementById('dayx'); if(b) b.click(); }); await pg.waitForTimeout(500); } return t; };
const pcOpen=async()=>{ await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, r=f.rect; c.p[0]=(r[0]+r[1])/2; c.p[2]=r[3]+.5>2.0?r[2]-.5:r[3]+.5; window.__pcOpen(); }); await pg.waitForTimeout(400);
  await ev(()=>document.getElementById('ptEmp').click()); await pg.waitForTimeout(300); };
const body=()=>ev(()=>document.getElementById('phbody').innerText);
const obra=(id)=>ev(id=>{ const T=window.__ty.TY; T.ob=T.ob||{}; T.ob[id]=2; if(id==='lado') T.ampl=2; window.__obras.openAll(); },id);
// un pedido aceptado de un color que hay en stock
const acc=(q)=>ev(q=>{ const P=window.__ph, o=window.__ty.TYC.gen(false); o.state='acc'; o.qty=q; o.done=0; o.inp=0; delete o.dlv; o.left=o.max=1e9; o.col=Object.keys(P.STOCK)[0]; P.STOCK[o.col]=40; P.PH.list.push(o); return o.id; },q);
const ord=id=>ev(id=>{ const o=window.__ph.PH.list.find(x=>x.id===id); return o?{done:o.done||0,made:!!o.made,qty:o.qty,inp:o.inp||0}:null; },id);

/* ---------- 1. clientes grandes ---------- */
await ev(()=>{ window.__ty.TY.ampl=2; });
await pg.waitForTimeout(500);
let r=await ev(()=>({st:window.__empresa.stage(),due:window.__clientes.due().map(x=>[x[0].id,x[1]])}));
T('1.1 en la segunda etapa el Estudio Línea Fina está por escribir; la escuela espera una recomendación', r.st===1&&r.due.some(x=>x[0]==='arq'&&x[1])&&!r.due.some(x=>x[0]==='esc'), r);
await ev(()=>window.__clientes.send(window.__clientes.CL[0],true)); await pg.waitForTimeout(300);
r=await ev(()=>{ const o=window.__ph.PH.list.find(o=>o.cl==='arq'); return o&&{nick:o.nick,qty:o.qty,bonus:o.bonus,st:o.state,m:window.__ty.TY.cl.m.arq}; });
T('1.2 llega su primer pedido al celular, más grande y mejor pagado, y queda como cliente conocido', r&&r.nick==='Estudio Línea Fina'&&r.qty>=2&&r.bonus>1&&r.st==='new'&&r.m&&r.m.d===0, r);
await ev(()=>{ const o=window.__ph.PH.list.find(o=>o.cl==='arq'); window.__ty.TYC.onPaid(o,120); }); await pg.waitForTimeout(1600);
r=await ev(()=>({m:window.__ty.TY.cl.m.arq,r:window.__ty.TY.cl.r,due:window.__clientes.due().map(x=>x[0].id)}));
T('1.3 entregado bien: suma una entrega y te recomienda con la Escuela 214', r.m.d===1&&r.r.esc==='arq'&&r.due.includes('esc'), r);
await ev(()=>{ window.__ph.PH.list.splice(0); });
await day();
r=await ev(()=>{ const o=window.__ph.PH.list.find(o=>o.cl==='esc'); return o&&{nick:o.nick,bonus:o.bonus,by:window.__ty.TY.cl.m.esc&&window.__ty.TY.cl.m.esc.by}; });
T('1.4 a la mañana escribe la escuela, recomendada (paga 10% más la primera vez)', r&&r.nick==='Escuela N.º 214'&&r.by==='arq'&&r.bonus>1.2, r);
await ev(()=>{ const o=window.__ph.PH.list.find(o=>o.cl==='esc'); o.late=1; window.__ty.TYC.onPaid(o,80); }); await pg.waitForTimeout(300);
r=await ev(()=>window.__ty.TY.cl.r);
T('1.5 entregado tarde: no recomienda', !r.club, r);
await pcOpen(); r=await body();
T('1.6 la pestaña Empresa muestra la cadena de clientes grandes (conocidos y los que faltan)', /Clientes grandes/.test(r)&&/Estudio Línea Fina/.test(r)&&/te recomendó Estudio Línea Fina/.test(r)&&/\?\?\?/.test(r), r.slice(r.indexOf('Clientes grandes'),r.indexOf('Clientes grandes')+260));
await shot('1-clientes');
await cam(-.5,1.4,0,-.05); await pg.waitForTimeout(700);

/* ---------- 2. el equipo ---------- */
await ev(()=>{ window.__ty.hire('impre'); window.__capa.mkFurn(window.__ty.UDEF[2],-1.8,1.4,0); window.__ph.PH.list.splice(0); }); await pg.waitForTimeout(500);
await pcOpen(); r=await body();
T('2.1 el equipo aparece en la pestaña con su puesto, nivel y sueldo; sin el taller no hay turno noche', /Equipo/.test(r)&&/Kevin/.test(r)&&/Aprendiz/.test(r)&&/Se abre con el taller de al lado/.test(r), r.slice(r.indexOf('Equipo'),r.indexOf('Equipo')+200));
await obra('lado'); await pg.waitForTimeout(300);
await ev(()=>document.getElementById('ptEmp').click()); await pg.waitForTimeout(200);
await ev(()=>document.querySelector('#phbody button[data-x="eqn"][data-v="impre"]').click()); await pg.waitForTimeout(300);
r=await ev(()=>({n:window.__ty.TY.eq.n,rows:window.__ty.TYC.dayCosts().rows.map(x=>x[0]).filter(n=>/Turno noche/.test(n))}));
T('2.2 con el taller de al lado se suma el turno noche (Lucas) y se cobra aparte', r.n.impre===1&&r.rows.length===1&&/Lucas/.test(r.rows[0]), r);
const o1=await acc(3);
const dt=await dayText();
r=await ord(o1);
T('2.3 mientras dormís, el turno noche imprime los pedidos aceptados y te lo cuenta a la mañana', r&&r.done>=2&&/Turno noche/.test(dt), {r,dt:dt.slice(0,300)});
r=await ev(()=>window.__ty.TY.eq.xp.impre);
T('2.4 cada día trabajado suma experiencia', r>=1, r);
r=await ev(()=>{ const sk=window.__ty.TYC.spdK({}); window.__ty.TY.eq.xp.impre=15; return [sk,window.__ty.TYC.spdK({}),window.__equipo.lv('impre')]; });
T('2.5 Kevin experto imprime más rápido', r[2]===2&&r[1]>r[0]*1.05, r);
await obra('ofi'); await ev(()=>{ window.__ty.TY.lic=1; }); await pg.waitForTimeout(300);
r=await ev(()=>{ const it=window.__ty.PANELS.changa.items().find(x=>/Patricia/.test(x.n)); return it&&{ok:it.ok()}; });
T('2.6 con la oficina, en la Agencia aparece Patricia, la encargada', r&&r.ok, r);
r=await ev(()=>{ const a=window.__ty.TYC.spdK({}), f=window.__ty.TYC.failK(); window.__ty.hire('encargada'); return {a,b:window.__ty.TYC.spdK({}),f,g:window.__ty.TYC.failK()}; });
T('2.7 con la encargada todos imprimen 10% más rápido y fallan menos', r.b>r.a*1.09&&r.g<r.f, r);
await pg.waitForTimeout(2600);
r=await ev(()=>{ const c=window.__capa.CH.find(c=>c.emp==='encargada'); return c&&[c.root.p[0],c.root.p[2]]; });
T('2.8 Patricia trabaja en la oficina de arriba', r&&r[0]<-390, r);

/* ---------- 3. la línea de la fábrica ---------- */
await obra('nave'); await ev(()=>{ window.__casa.money=10000; }); await pg.waitForTimeout(300);
await pcOpen(); r=await body();
T('3.1 con la fábrica aparece la línea de fábrica en la pestaña', /Línea de fábrica/.test(r)&&/Cinta y empaque/.test(r), r.slice(r.indexOf('Línea'),r.indexOf('Línea')+200));
for(let i=0;i<3;i++){ await ev(()=>document.querySelector('#phbody button[data-x="lnb"]').click()); await pg.waitForTimeout(300); }
r=await ev(()=>({lv:window.__ty.TY.ln.lv,m:window.__capa.money,blk:window.__ph.BLOCK.some(b=>b[0]<-6&&b[1]>1&&b[2]<-15.7&&b[3]>-15.6)}));
T('3.2 se instala por partes (cinta, brazo, control) y lo que ocupa queda bloqueado para muebles', r.lv===3&&r.m===10000-6000&&r.blk, r);
await ev(()=>{ window.__ph.PH.list.splice(0); window.__capa.mkFurn(window.__ty.UDEF[2],-3.2,-13.0,0); }); await pg.waitForTimeout(300);
r=await ev(()=>window.__linea.naveU().length); T('3.3 hay una impresora en la nave', r===1, r);
const o2=await acc(2);
await cam(1.9,-12.1,.83,-.3); await pg.waitForTimeout(1500); await ev(()=>window.__linea.work());
r=await ev(()=>window.__linea.naveU()[0].u.st);
T('3.4 el brazo arranca la impresora sola', r==='print', r);
await ev(()=>{ const u=window.__linea.naveU()[0].u; u.prog=.999; u.failAt=null; }); await pg.waitForTimeout(1500); await ev(()=>window.__linea.work()); await pg.waitForTimeout(1200);
r=await ord(o2);
T('3.5 la pieza terminada pasa a la cinta y cuenta para el pedido; el brazo arranca la que sigue', r&&r.done>=1, r);
await pg.waitForTimeout(600); await shot('2-linea');
r=await ev(()=>{ const u=window.__linea.naveU()[0].u; u.st='fail'; u.order=null; return 1; }); await pg.waitForTimeout(500); await ev(()=>window.__linea.work());
r=await ev(()=>window.__linea.naveU()[0].u.st);
T('3.6 el control de calidad limpia la que falló y vuelve a arrancar', r!=='fail', r);
await cam(-7.0,-12.0,-.94,-.28); await pg.waitForTimeout(1000); await shot('3-linea-otra');

/* ---------- 4. guardar y volver ---------- */
await ev(()=>{ const o=window.__clientes.send(window.__clientes.CL.find(c=>c.id==='inmo'),true); o.state='acc'; window.__ty.TYC.save(1); }); await pg.waitForTimeout(300);
await ev(()=>window.__menu.act('quit')); await pg.waitForTimeout(3500);
await pg.waitForFunction(()=>window.__menu&&window.__menu.act,null,{timeout:30000});
await ev(()=>window.__menu.act('cont')); await pg.waitForTimeout(2500);
r=await ev(()=>({co:window.__ph.PH.list.some(o=>o.cl==='inmo'),ln:window.__ty.TY.ln,eq:window.__ty.TY.eq.n,cl:Object.keys(window.__ty.TY.cl.m),blk:window.__ph.BLOCK.some(b=>b[0]<-6&&b[1]>1&&b[2]<-15.7&&b[3]>-15.6)}));
T('4.1 al volver siguen la línea, el turno noche, los clientes y sus pedidos abiertos', r.co&&r.ln.lv===3&&r.eq.impre===1&&r.cl.includes('arq')&&r.blk, r);
T('4.2 sin errores', !errs.length, errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
