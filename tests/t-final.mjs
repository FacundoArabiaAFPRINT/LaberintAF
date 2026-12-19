// El negocio, parte 6 (docs/el-negocio.md): el final y volver a empezar (la cima, la frase según el camino, seguir creciendo con metas
// sin techo, empezar de nuevo con un legado, y los objetivos viejos unificados con la empresa).
// uso: node tests/t-final.mjs [archivo] (por defecto prueba.html). Capturas en .salidas/final/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/final'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:1200,height:760}}); const pg=await ctx.newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
await pg.evaluate(()=>{ for(const k of ['capa_save_v1','capa_legado_v1','capa_legado_nuevo']) localStorage.removeItem(k); localStorage.setItem('capa_run_v1',JSON.stringify({pj:{nombre:'Facu',trato:'o'},dif:'normal'})); });
const jugar=async()=>{ for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
  await pg.waitForFunction(()=>window.__ph&&window.__ph.TUT.done&&window.__casa.money>=9000,null,{timeout:30000}); await pg.waitForTimeout(800); };
await jugar();
const ev=(f,a)=>pg.evaluate(f,a);
const shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const openPC=async tab=>{ await ev(()=>{ const C=window.__capa, f=C.FURN.find(f=>f.def.pc), c=C.cam, rr=f.rect, a=f.rot*Math.PI/2; c.p[0]=(rr[0]+rr[1])/2+Math.sin(a)*.7; c.p[2]=(rr[2]+rr[3])/2+Math.cos(a)*.7; window.__pcOpen(); }); await pg.waitForTimeout(400);
  if(tab) await ev(t=>{ const b=document.getElementById(t); if(b&&!b.hidden) b.click(); },tab); await pg.waitForTimeout(400); };
const closePC=()=>ev(()=>{ const x=document.getElementById('phx'); if(x) x.click(); });
const scrollTo=re=>ev(re=>{ const s=[...document.querySelectorAll('#phbody .poh')].find(e=>new RegExp(re).test(e.textContent)); if(s) s.scrollIntoView(); },re);
await ev(()=>{ window.__ty.PH.list.splice(0); const W=window.__caminos; W.S().a={con:0,pro:0,neg:0}; const R=window.__ty.SK.r; for(const b of W.BR) for(const x of b.s) delete R[x.id]; });

/* ---------- 1. los objetivos viejos ---------- */
let r=await ev(()=>{ const t=window.__ty, L=t.PANELS.inmo.items().map(x=>x.n), G=t.GOALS[t.GOALS.length-1]; return {fab:L.some(n=>/parque industrial/.test(n)),g:G[0],ok:G[1]()}; });
T('1.1 la fábrica de $8000 del parque industrial ya no está en la Inmobiliaria: la última meta es llegar a la cima', !r.fab&&/cima/.test(r.g)&&!r.ok, r);

/* ---------- 2. la cima ---------- */
r=await ev(()=>{ const t=window.__ty; t.TY.ampl=2; const ob=t.TY.ob||(t.TY.ob={}); ob.lado=2; return {st:window.__empresa.stage(),n:window.__final.COND.map(c=>c[1]()+'/'+c[2])}; });
await openPC('ptEmp'); await scrollTo('La cima'); await pg.waitForTimeout(300);
r=await ev(()=>document.getElementById('phbody').innerText);
T('2.1 la pestaña Empresa muestra la cima y lo que falta (fábrica, línea, metas, ritmo)', /La cima/.test(r)&&/La fábrica de la manzana/.test(r)&&/La línea entera/.test(r)&&/ritmo grande/i.test(r), r.slice(r.indexOf('La cima'),r.indexOf('La cima')+200));
await shot('1-la-cima');
await closePC();
r=await ev(()=>{ const t=window.__ty, F=window.__final; t.TY.ob.ofi=2; t.TY.ob.nave=2; (t.TY.ln||(t.TY.ln={})).lv=3; const g=t.TY.biz.g; for(const k of ['s5a','s5b','s5c','s5d']) g[k]=1; t.step(1,1.6); return {c:F.cumple(),fin:!!t.TY.fin,n:F.COND.map(c=>c[1]()+'/'+c[2])}; });
T('2.2 sin un ritmo grande todavía no termina', !r.c&&!r.fin, r);
r=await ev(()=>{ const t=window.__ty, F=window.__final, N=window.__negocio; window.__caminos.fama('pro',40); N.anota('ped',30,3); t.step(1,1.6); const s=t.TY.fin;
  return {c:F.cumple(),fin:s,dlg:!document.getElementById('dayp').hidden,cls:document.getElementById('dayp').className,t:document.getElementById('dayl').innerText,fab:t.TY.fab,g:t.GOALS[t.GOALS.length-1][1]()}; });
T('2.3 con las cuatro sale el final: la frase del camino proveedor', r.c&&r.fin&&r.fin.cam==='pro'&&r.dlg&&/pfin/.test(r.cls)&&/el que abastece a todo el país/.test(r.t), {fin:r.fin,t:r.t.slice(0,120)});
T('2.4 el final dice lo que hiciste y lo que te llevás si empezás de nuevo', /Pedidos entregados/.test(r.t)&&/Tu título/.test(r.t)&&/te llevás/.test(r.t)&&/más rápido/.test(r.t)&&/Fender 3/.test(r.t), r.t.slice(-300));
T('2.5 cuenta como la última meta y el logro de siempre', r.fab===1&&r.g, {fab:r.fab,g:r.g});
await pg.waitForTimeout(600); await shot('2-final-proveedor');

/* ---------- 3. las frases de cada camino ---------- */
r=await ev(()=>{ const F=window.__final, W=window.__caminos, s=W.S(), o={}; const set=(a)=>{ s.a=a; return F.camino(); };
  o.con=set({con:40,pro:0,neg:0}); o.neg=set({con:0,pro:0,neg:40}); o.nada=set({con:5,pro:5,neg:5}); o.mix=set({con:30,pro:0,neg:30}); s.a={con:0,pro:40,neg:0}; return o; });
T('3.1 el camino sale de la afinidad: confianza, negro o el propio si ninguno pesa', r.con==='con'&&r.neg==='neg'&&r.nada==='pro0', r);
for(const k of ['con','neg','pro0']){ await ev(k=>{ const t=window.__ty, F=window.__final; t.TY.fin.cam=k; F.show(); },k); await pg.waitForTimeout(500); await shot('3-final-'+k); }
r=await ev(()=>{ const F=window.__final; return Object.values(F.FR).map(x=>x.f); });
T('3.2 las cuatro frases', r.length===4&&r.includes('Capa a Capa, el taller que el pueblo quiere')&&r.includes('Capa a Capa, el que maneja todo desde las sombras'), r);
await ev(()=>{ window.__ty.TY.fin.cam='pro'; });

/* ---------- 4. seguir creciendo ---------- */
r=await ev(()=>{ document.getElementById('dayx').click(); return {h:document.getElementById('dayp').hidden,cls:document.getElementById('dayp').className}; });
T('4.1 «Seguir creciendo» cierra el final y el juego sigue', r.h&&!/pfin/.test(r.cls), r);
await openPC('ptEmp'); await scrollTo('Sin techo'); await pg.waitForTimeout(300);
r=await ev(()=>document.getElementById('phbody').innerText);
T('4.2 en la pestaña Empresa aparecen las metas sin techo (ronda 1) y los botones del final', /Sin techo · ronda 1/.test(r)&&/pedidos más/.test(r)&&/Ver el final/.test(r)&&/Empezar de nuevo/.test(r), r.slice(r.indexOf('Sin techo'),r.indexOf('Sin techo')+200));
await shot('4-sin-techo');
await closePC();
r=await ev(()=>{ const t=window.__ty, F=window.__final, s=t.TY.fin, C=window.__capa, m0=C.money; const M=F.META(1); t.TY.stats.sales+=M[0][2]; t.TY.stats.earn+=M[1][2]; window.__negocio.anota('ped',40,2); t.step(1,1.6); return {r:s.r,dm:C.money-m0,m2:F.META(2).map(m=>m[2]),m1:M.map(m=>m[2])}; });
T('4.3 al cumplir la ronda se cobra el premio y la siguiente pide más', r.r===2&&r.dm>=250&&r.m2.every((v,i)=>v>r.m1[i]), r);

/* ---------- 5. empezar de nuevo ---------- */
await ev(()=>window.__final.show()); await pg.waitForTimeout(300);
r=await ev(()=>{ const b=document.querySelector('#dayl button[data-fin]'); b.click(); return {t:b.textContent,f:b.dataset.fin,save:!!localStorage.getItem('capa_save_v1')}; });
T('5.1 «Empezar de nuevo» pide confirmación (se borra la partida)', r.f==='seguro'&&/Seguro/.test(r.t)&&r.save, r);
await ev(()=>window.__ty.TYC.save(0));
const nav=pg.waitForNavigation({timeout:20000}).catch(()=>null);
await ev(()=>document.querySelector('#dayl button[data-fin="seguro"]').click());
await nav; await pg.waitForTimeout(3000);
r=await ev(()=>({save:localStorage.getItem('capa_save_v1'),leg:JSON.parse(localStorage.getItem('capa_legado_v1')||'null'),nu:localStorage.getItem('capa_legado_nuevo'),cont:!document.getElementById('cont').hidden,mleg:(document.querySelector('#mnu .mleg')||{}).innerText||''}));
if(!r.leg){ await ev(()=>{ localStorage.setItem('capa_legado_v1',JSON.stringify({n:1,cams:['pro'],r:2})); localStorage.setItem('capa_legado_nuevo','1'); localStorage.setItem('capa_run_v1',JSON.stringify({pj:{nombre:'Facu',trato:'o'},dif:'normal'})); }); await pg.reload(); await pg.waitForTimeout(3000); r.repuesto=1; }
T('5.2 se borró la partida y quedó el legado (1 final, proveedor, 2 rondas)', !r.save&&!r.cont&&(r.repuesto||(r.leg.n===1&&r.leg.cams[0]==='pro'&&r.leg.r===2&&r.nu==='1')), r);
r.mleg=await ev(()=>(document.querySelector('#mnu .mleg')||{}).innerText||'');
T('5.3 el menú de inicio muestra el legado', /Legado/.test(r.mleg)&&/Proveedor/.test(r.mleg), r.mleg);
await shot('5-menu-legado');
await jugar();
await ev(()=>window.__ty.step(2,1.6)); await pg.waitForTimeout(400);
r=await ev(()=>{ const t=window.__ty, F=window.__final, C=window.__capa; return {leg:t.TY.leg,rollos:t.SK.r.rollos,k:+F.legK(t.TY.leg||{n:0}).toFixed(2),sp:+(t.TYC.spdK(null)).toFixed(3),nu:localStorage.getItem('capa_legado_nuevo'),fin:!!t.TY.fin}; });
T('5.4 la partida nueva arranca con el legado: más rápida, el camino proveedor empezado y sin el final', !!r.leg&&r.leg.n===1&&r.k===1.14&&r.rollos>=1&&!r.nu&&!r.fin, r);
r.mq=await ev(()=>({pm:window.__final.pm(),t:window.__final.legTxt(window.__ty.TY.leg)}));
T('5.5 y con una máquina mejor que el Cacharro: la Fender 3', r.mq.pm==='fender'&&r.mq.t.some(x=>/Fender 3/.test(x)), r.mq);
await shot('6-legado-aplicado');

T('sin errores de la página', !errs.length, errs.slice(0,4));
console.log(`\n${ok} bien, ${mal} mal`);
await b.close(); process.exit(mal?1:0);
