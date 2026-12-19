// El negocio, parte 4 (docs/el-negocio.md): el negro (plata negra y lavado, contactos, línea trucha y el puesto, mercado negro de máquinas,
// protección, calor y redadas que escalan).
// uso: node tests/t-negro.mjs [archivo] (por defecto prueba.html). Capturas en .salidas/negro/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/negro'; fs.mkdirSync(dir,{recursive:true});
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
await ev(()=>{ window.__ph.PH.list.splice(0); const W=window.__caminos; W.S().a={con:0,pro:0,neg:0}; const R=window.__ty.SK.r; for(const b of W.BR) for(const x of b.s) delete R[x.id]; });
const openPC=async tab=>{ await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, rr=f.rect, a=f.rot*Math.PI/2; c.p[0]=(rr[0]+rr[1])/2+Math.sin(a)*.7; c.p[2]=(rr[2]+rr[3])/2+Math.cos(a)*.7; window.__pcOpen(); }); await pg.waitForTimeout(400);
  if(tab) await ev(t=>{ const b=document.getElementById(t); if(b&&!b.hidden) b.click(); },tab); await pg.waitForTimeout(400); };
const closePC=()=>ev(()=>{ const x=document.getElementById('phx'); if(x) x.click(); });

/* ---------- 1. la plata negra ---------- */
await openPC();
let r=await ev(()=>({hid:document.getElementById('ptTra').hidden,vis:window.__negro.vis()}));
T('1.1 sin nada de negro la Trastienda no aparece en la compu', r.hid&&!r.vis, r);
await closePC();
r=await ev(()=>{ const X=window.__negro, s=X.S(), C=window.__capa, TYC=window.__ty.TYC, m0=C.money; C.money=m0+100; const PH=window.__ty.PH; TYC.shadyOrder(); const o=PH.list[PH.list.length-1]; PH.list.splice(PH.list.indexOf(o),1); TYC.onPaid(o,100);
  return {dif:C.money-m0,neg:s.neg,hud:(document.getElementById('negra')||{}).textContent||''}; });
await pg.waitForTimeout(700);
r.hud=await ev(()=>(document.getElementById('negra')||{}).textContent||'');
T('1.2 lo que paga un encargo turbio no entra a la caja: queda como plata negra (y se ve abajo de la plata)', r.dif===0&&r.neg===100&&/100 en negro/.test(r.hud), r);
await shot('1-hud-negra');
r=await ev(()=>{ const X=window.__negro, s=X.S(), C=window.__capa, m0=C.money; s.d.net=0; const cupo=X.cupo(), net=X.lavar(50,true); return {cupo,net,dif:C.money-m0,neg:s.neg,exc:s.d.exc}; });
T('1.3 lavar $50 dentro del cupo: entra a la caja con 30 % de comisión', r.net===35&&r.dif===35&&r.neg===50&&r.exc===0&&r.cupo>=60, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(); s.neg+=500; const re=X.resto(), cx0=s.cx; X.lavar(re+200,true); return {exc:s.d.exc,cx:s.cx-cx0}; });
T('1.4 lo que pasa del cupo se nota (y sube el calor)', r.exc===200&&r.cx>0, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), C=window.__capa, TYC=window.__ty.TYC, rnd=Math.random; Math.random=()=>0.01; const m0=C.money, rep0=window.__ty.TY.rep;
  document.getElementById('dayl')||0; const dl=document.getElementById('dayl'); const h0=dl?dl.innerHTML:''; try{ TYC.newDay(); } finally{ Math.random=rnd; }
  return {multa:m0-C.money,rep:+(window.__ty.TY.rep-rep0).toFixed(2),msg:/Rentas/.test(dl?dl.innerHTML:''),d:s.d}; });
T('1.5 al otro día viene Rentas: multa, menos reputación, y el día se reinicia', r.multa>=120&&r.msg&&r.rep<0&&r.d.exc===0&&r.d.lav===0, r);

/* ---------- 2. la trastienda y los contactos ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(); s.neg=0; return {ok:X.conocer('turco'),ct:s.ct.turco}; });
T('2.1 sin afinidad negra El Turco no te atiende', !r.ok&&!r.ct, r);
await ev(()=>{ window.__caminos.fama('neg',20); window.__negro.S().neg=300; });
await openPC('ptTra');
r=await ev(()=>({hid:document.getElementById('ptTra').hidden,on:document.getElementById('ptTra').classList.contains('on'),t:document.getElementById('phbody').innerText}));
T('2.2 con negro 20 aparece la Trastienda: plata negra, calor, lavado y contactos', !r.hid&&r.on&&/Plata negra/.test(r.t)&&/Calor/.test(r.t)&&/Contactos/.test(r.t)&&/Lavar \$50/.test(r.t), r.t.slice(0,200));
await shot('2-trastienda');
r=await ev(()=>{ const b=document.querySelector('#phbody button[data-x="nxct"][data-v="turco"]'); const d=b&&b.disabled; if(b) b.click(); const s=window.__negro.S(); return {d,ct:s.ct.turco,neg:s.neg}; });
T('2.3 se conoce al Turco pagando la presentación en negro', r.d===false&&r.ct===1&&r.neg===260, r);
r=await ev(()=>({norma:window.__negro.conocer('norma')}));
T('2.4 a Norma no (hace falta negro 25)', !r.norma, r);

/* ---------- 3. la línea trucha y el puesto ---------- */
await ev(()=>window.__ty.SK.lv=Math.max(window.__ty.SK.lv,6));
await ev(()=>document.getElementById('ptTra').click()); await pg.waitForTimeout(400);
r=await ev(()=>({t:document.getElementById('phbody').innerText,b:document.querySelectorAll('#phbody .nx button[data-x="ngmas"]').length}));
T('3.1 con el Turco aparece la línea trucha con sus productos (relojes, medallas, figuras)', /Línea trucha/.test(r.t)&&/Relojes/.test(r.t)&&/Medallas/.test(r.t)&&/Figuras/.test(r.t)&&r.b>=5, r.b);
await ev(()=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>/Línea trucha/.test(e.textContent)); if(s) s.scrollIntoView(); }); await pg.waitForTimeout(300);
await shot('3-linea-trucha');
r=await ev(()=>{ const b=[...document.querySelectorAll('#phbody .nx button[data-x="ngmas"]')].find(x=>/^reloj\|/.test(x.dataset.v)); b.click(); const k=b.dataset.v, N=window.__negocio; N.reponer(); const o=window.__ty.PH.list.find(o=>o.stk&&o.pr.id==='reloj'); return {plan:N.S().plan[k],cola:!!o}; });
T('3.2 lo trucho entra al plan y se pone en cola para imprimir', r.plan===1&&r.cola, r);
r=await ev(()=>{ const N=window.__negocio, I=window.__ty.TY.inv||(window.__ty.TY.inv={}); for(const k in I) delete I[k]; I['reloj|#ffd23f']=3; const v=N.vende('vid',3,true); return {v,hay:I['reloj|#ffd23f']}; });
T('3.3 la vidriera y la web no venden lo trucho', r.v===0&&r.hay===3, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), CLK=window.__ty.CLK, min0=CLK.min, n0=s.neg, C=window.__capa, m0=C.money; CLK.min=1100; X.puesto(999); CLK.min=min0; return {neg:s.neg-n0,caja:C.money-m0,hay:window.__ty.TY.inv['reloj|#ffd23f'],p:X.ptPrecio(window.__negro.TRU[0])}; });
T('3.4 a la noche el Turco lo vende en la feria y paga en negro', r.neg===r.p&&r.p>=91&&r.caja===0&&r.hay===2, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), CLK=window.__ty.CLK, min0=CLK.min, n0=s.neg; CLK.min=700; X.puesto(999); CLK.min=min0; return s.neg-n0; });
T('3.5 de día el puesto está cerrado', r===0, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), N=window.__negocio, n0=s.neg; const o=N.offline(3600*4); return {nx:o.nx,neg:s.neg-n0}; });
T('3.6 mientras no estabas el Turco sigue vendiendo, a la mitad', r.nx&&r.nx.q>=2&&r.neg===r.nx.v, r);

/* ---------- 4. Norma ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(), W=window.__caminos; W.fama('neg',10); s.neg=Math.max(s.neg,400); const c0=X.cupo(); const ok=X.conocer('norma'); return {ok,com:X.com(),dc:X.cupo()-c0}; });
T('4.1 con negro 25 conocés a Norma: comisión 15 % y 80 más de cupo', r.ok&&r.com===.15&&r.dc===80, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), C=window.__capa, TYC=window.__ty.TYC; s.auto=1; s.neg=100; s.d={neg:0,lav:0,net:0,exc:0}; const m0=C.money; TYC.newDay(); return {neg:s.neg,caja:C.money-m0}; });
T('4.2 con «Norma lava sola», a la noche pasa lo que entra en el cupo', r.neg===0&&r.caja>=80, r);

/* ---------- 5. el Flaco ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(), W=window.__caminos; W.fama('neg',10); s.neg=1000; const ok=X.conocer('flaco'); const cal0=X.calor(); const T0=window.__ty.TY, st0=(T0.sto||{}).fender||0;
  const ok2=X.comprarMq('fender'); return {ok,ok2,sto:(T0.sto||{}).fender-st0,mq:X.truchas(),cal:X.calor()-cal0,p:X.mqP(window.__capa.PRINTERS?window.__capa.PRINTERS.find(p=>p.id==='fender'):{price:0})}; });
T('5.1 el Flaco vende impresoras sin factura en negro: quedan guardadas y suben el calor', r.ok&&r.ok2&&r.sto===1&&r.mq===1&&r.cal>=5, r);
await ev(()=>document.getElementById('ptTra').click()); await pg.waitForTimeout(400);
await ev(()=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>/Flaco/.test(e.textContent)); if(s) s.scrollIntoView(); }); await pg.waitForTimeout(300);
await shot('5-flaco');
r=await ev(()=>{ const X=window.__negro, s=X.S(), n0=s.neg; const ok=X.venderMq('fender'); return {ok,neg:s.neg-n0,mq:X.truchas()}; });
T('5.2 y te compra las guardadas al 60 %, en negro', r.ok&&r.neg>0&&r.mq===0, r);

/* ---------- 6. protección ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(); s.neg=500; const ok=X.proteger('bichos'); window.__ty.TY.prot=0; window.__ty.step(2,.05); return {ok,pr:s.pr,prot:window.__ty.TY.prot,neg:s.neg}; });
T('6.1 Los Bichos te cuidan por una cuota en negro: ningún chorro', r.ok&&r.pr==='bichos'&&r.prot===1&&r.neg===465, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), CLK=window.__ty.CLK, C=window.__capa; s.prD=CLK.day; s.neg=0; const m0=C.money; const t=X.cuota(); return {t,paga:m0-C.money,pr:s.pr}; });
T('6.2 si no hay negra para la cuota, la cobran en blanco con recargo', /recargo/.test(r.t)&&r.paga===53&&r.pr==='bichos', r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), CLK=window.__ty.CLK, C=window.__capa, I=window.__ty.TY.inv; I['peon|#ffd23f']=10; s.prD=CLK.day; s.neg=0; const m0=C.money; C.money=0; const t=X.cuota(); C.money=m0; return {t,pr:s.pr,hay:I['peon|#ffd23f']||0}; });
T('6.3 y si tampoco hay plata, represalia y se termina la protección', /Represalia/.test(r.t)&&r.pr===''&&r.hay<10, r);
r=await ev(()=>{ const X=window.__negro; X.S().neg=500; window.__ty.TY.capo=0; const sin=X.proteger('capo'); return {sin,af:window.__caminos.af().neg}; });
T('6.4 El Capo pide negro 45 o tres trabajos para él', !r.sin, r);

/* ---------- 7. calor y redadas ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(), W=window.__caminos; W.S().a.neg=0; s.cx=0; s.neg=0; s.mq={}; window.__ty.TY.red=0; const a=W.riesgo(); s.cx=70; s.neg=1000; const b=W.riesgo(), c=X.calor(); return {a,b,c}; });
T('7.1 con calor las redadas llegan aunque la afinidad negra sea baja', r.a===0&&r.b>.2&&r.c>=80, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), W=window.__caminos, T0=window.__ty.TY; s.neg=1000; s.cx=70; s.mq={fender:1}; T0.sto=T0.sto||{}; T0.sto.fender=(T0.sto.fender||0)+1; const st0=T0.sto.fender;
  const L=W.redada(); return {op:/Operativo grande/.test(L[0]),neg:s.neg,sto:(T0.sto.fender||0)-st0,mq:X.truchas(),cl:W.S().cl>=window.__ty.CLK.day,L:L.length}; });
T('7.2 con calor 80 o más: operativo grande (allanamiento, clausura, la negra entera y las truchas)', r.op&&r.neg===0&&r.sto===-1&&r.mq===0&&r.cl, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), W=window.__caminos; s.cx=0; s.neg=400; s.cx=Math.max(0,64-X.calor()); const c=X.calor(); const L=W.redada('multa'); return {c,neg:s.neg,L}; });
T('7.3 con calor 55 se llevan la mitad de la negra', r.c>=55&&r.c<80&&r.neg===200, r);
r=await ev(()=>{ const X=window.__negro, s=X.S(), W=window.__caminos; s.pr='capo'; s.neg=400; s.cx=70; const b=W.riesgo(); const rnd=Math.random; Math.random=()=>.1; let L; try{ L=W.redada(); } finally{ Math.random=rnd; } const o={b,neg:s.neg,aviso:/avisaron/.test(L[0])}; s.pr=''; return o; });
T('7.4 con El Capo hay menos redadas y te avisan antes: la negra queda a salvo', r.aviso&&r.neg===400&&r.b<.25, r);

/* ---------- 8. el fin del día y el árbol ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(); s.d={neg:120,lav:60,net:51,exc:0}; s.neg=300; const d=window.__ty.TYC.dayCosts(); return d.rows.filter(x=>/negra|Lavado|Negra/i.test(x[0])).map(x=>x[0]); });
T('8.1 el fin del día muestra la plata negra, el lavado y lo que queda sin lavar', r.length===3, r);
await closePC(); await pg.waitForTimeout(300);
await ev(()=>document.getElementById('skb').click()); await pg.waitForTimeout(500);
r=await ev(()=>{ const L=[...document.querySelectorAll('#skcam .cmfx li')].map(e=>e.textContent); return L.filter(t=>/trastienda|Plata negra sin lavar|Protección de|Máquinas sin factura/.test(t)); });
T('8.2 el árbol muestra lo nuevo del camino Negro', r.length===4, r);
await ev(()=>document.getElementById('skx').click()); await pg.waitForTimeout(300);

/* ---------- 9. un encargo turbio de verdad ---------- */
r=await ev(()=>{ const X=window.__negro, s=X.S(), C=window.__capa, TYC=window.__ty.TYC; const PH=window.__ty.PH; TYC.shadyOrder(); const o=PH.list[PH.list.length-1]; if(!o||!o.shady) return null; s.neg=0; const m0=C.money; C.money=m0+80; TYC.onPaid(o,80); return {neg:s.neg,dif:C.money-m0,nuevo:window.__negro.TRU.some(p=>window.__capa.FDEF&&true)}; });
T('9.1 cualquier encargo turbio cobrado va a la negra', r&&r.neg===80&&r.dif===0, r);

T('sin errores en la página', errs.length===0, errs.slice(0,4));
console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
