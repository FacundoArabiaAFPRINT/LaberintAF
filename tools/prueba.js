/* ============ versión de prueba: todo desbloqueado ============ */
/* Solo para la versión de prueba (npm run build:prueba → prueba.html; no se publica). Al empezar a jugar (en las pruebas automáticas; jugada por una persona, después de la llegada y el tutorial): sin la llegada,
   con la impresora instalada, el tutorial terminado, $9.999, las siete armas, todos los objetos, filamento de todos los colores
   y ya en el día 2 (pedidos web y la trama). Arriba dice que es la versión de prueba. */
{
const tag=document.createElement('div'); tag.textContent='VERSIÓN DE PRUEBA · todo desbloqueado'; tag.style.cssText='position:fixed;left:212px;top:8px;transform:rotate(-1deg);z-index:1;pointer-events:none;background:var(--hot);color:#fff;font:400 15px/1.2 var(--display);padding:2px 12px 1px;border-radius:5px 7px 5px 7px;border:2.5px solid var(--ink);box-shadow:2px 3px 0 var(--ink);letter-spacing:1.6px';
document.body.appendChild(tag);
let done=false;
function unlock(){ const I=window.__intro;
  /* jugada por una persona: primero la llegada y el tutorial de siempre; se desbloquea todo al terminarlos.
     En las pruebas automáticas (navigator.webdriver) se saltea todo, como antes. */
  if(!navigator.webdriver&&!TUT.done&&!window.__MISION) return;
  if(I&&I.on){ try{ I.skip(); }catch(e){} return; }
  if(!TUT.done){ TUT.bought=true; if(!TUT.installed){ try{ phAct('install'); }catch(e){} TUT.installed=true; }
    const o=PH.list.find(x=>x.tut||x.intro); if(o) try{ phDone(o); }catch(e){} if(!TUT.done){ try{ finishTut(); }catch(e){ TUT.done=true; } } }
  money=Math.max(money,9999); bump&&bump();
  for(const g of GUNS) (TY.guns||(TY.guns={}))[g.id]=1;
  const A=TY.arm||(TY.arm={}); Object.assign(A,{glock:1,plano:1,lona:1,mini:1});
  const pk=ST().pk; Object.assign(pk,{rin:1,tuercas:1,chaleco:1,collar:1,escudo:1,mate:1,map:1,correo:1,recic:1}); TY.mira=1; TY.permiso=1; TY.arms={casco:1,antibalas:1,rodilleras:1,botines:1,tapa:1}; ST().rosa=1;
  for(const c of FILA) STOCK[c]=Math.max(STOCK[c]||0,5);
  if(window.__combate){ for(const id in window.__combate.MAG){ const am=window.__combate.amOf(id); am.r=Math.max(am.r,window.__combate.magOf(id)*6); } }
  if(CLK.day<2){ CLK.day=2; TY.rumor=3; TY.rumorD=1; }
  if(!TY.gun) TY.gun='machete'; gunLook(); labels();
  window.__pruebaEmp=1;
  /* jugada por una persona: la camioneta ya está, estacionada en la vereda de casa (arriba a la izquierda se cambia por la bici o la moto) */
  if(!navigator.webdriver&&!TY.veh){ TY.veh=3; TY.vp=null; vehSync(); window.__ty.dynSync&&window.__ty.dynSync(); }
  done=true; if(window.__MISION){ mision(window.__MISION); return; } toast('Versión de prueba: todo desbloqueado. Empresa (pestaña de la compu): las obras se pueden comprar sin las metas y terminan al día siguiente. La historia de la Glock está para jugar: La Tota, en la parada del colectivo. Tab: inventario y Banco de armas. X saca el arma, clic tira, clic derecho levanta el escudo, R recarga.',false,8000); }
/* cambiar de vehículo (queda estacionado en la vereda de tu casa) */
const vb=document.createElement('div'); vb.id='prvh'; vb.hidden=true; vb.style.cssText='position:fixed;left:212px;top:40px;z-index:31;display:flex;gap:5px;align-items:center;font:600 12px var(--body);color:#fff;background:rgba(20,16,32,.55);padding:4px 8px;border-radius:10px';
vb.innerHTML='<span>Vehículo:</span>'; document.body.appendChild(vb);
for(const [i,n] of [[1,'Bici'],[2,'Moto'],[3,'Camioneta']]){ const b=document.createElement('button'); b.type='button'; b.textContent=n; b.dataset.v=i;
  b.style.cssText='font:inherit;cursor:pointer;border:2px solid var(--ink);border-radius:7px;padding:1px 8px;background:var(--paper);color:var(--ink)';
  b.addEventListener('pointerdown',e=>e.stopPropagation()); b.addEventListener('click',e=>{ e.stopPropagation(); b.blur(); if(TY.ride){ toast('Bajate primero (F)',false,1600); return; }
    TY.veh=i; TY.vp=null; vehSync(); window.__ty.dynSync&&window.__ty.dynSync(); labels(); toast((i===3?'La camioneta':i===2?'La moto':'La bici')+' está en la vereda de tu casa. E para subirte, V cambia la cámara.',false,2600); });
  vb.appendChild(b); }
const iv=setInterval(()=>{ vb.hidden=!started||document.body.classList.contains('cin'); for(const b of vb.querySelectorAll('button')) b.style.background=+b.dataset.v===TY.veh?'var(--sun)':'var(--paper)';
  if(!started) { done=false; return; } if(!done) unlock(); },400);
/* ---------- versión de una misión (tools/misiones.py: window.__MISION = 1 a 23, 24 la secreta) ----------
   Las anteriores quedan hechas, con sus premios y lo que dejaron en el mundo (el taller de Marta, los planos, la moto, la camioneta,
   los que cayeron), el día que pide su acto y la hora si la misión es de noche. La misión arranca sola, como en el juego. */
const MNAME=n=>{ const M=n>23?STM.find(m=>m.sec)||{t:'Esto escala'}:STM[n-1]; return M?M.t:''; };
function mision(N){ const s=ST(), F=s.f; if(F.msnP) return; F.msnP=N;
  const idx=Math.min(23,N-1), W=window.__ty||{};
  s.pk.collar=0; if(TR.mh){ const k=CH.indexOf(TR.mh); if(k>=0) CH.splice(k,1); TR.mh=null; TR.mhT=1e9; }
  const DEAD={19:['La Chueca','El Barreta'],20:['El Rata','Brian'],21:['El Sombra','El Capo']};
  for(let k=0;k<idx&&k<STM.length;k++){ const M=STM[k]; if(!M||M.sec) continue; s.dn[k]=1;
    try{ if(M.id==='pared'){ TY.wd=Math.max(TY.wd||0,1); WD.sk=1; wdFind(); trTaller(); } }catch(e){ console.warn('mision',M.id,e); }
    try{ M.rew(); }catch(e){ console.warn('mision rew',M.id,e); }
    if(M.id==='marron'||M.id==='firma') F.llavero=1; if(M.id==='motochorros') F.motoD=1;
    for(const n of DEAD[k]||[]) try{ trKill(n); }catch(e){} }
  F.actD6=Math.min(F.actD6||99,3); F.actD16=Math.min(F.actD16||99,5);
  const day=idx>=16?5:idx>=6?3:2; if(CLK.day<day) CLK.day=day;
  s.i=idx; s.s=0; s.on=0; s.t=0; SR.cool=1.5; SR.key='';
  if(N>23){ F.sec=2; secSync(); s.i=23; }
  const M=STM[s.i];
  if(M&&M.id==='final'){ F.f47=CLK.day; CLK.min=23*60+20; }
  else if(M&&['capa144','marron','mudanza'].includes(M.id)) CLK.min=Math.max(CLK.min,18*60);
  if(!(TY.gun)) TY.gun='machete'; gunLook(); labels(); bump&&bump();
  try{ trSync(); stSync(); }catch(e){ console.warn('mision sync',e); }
  phSig=''; tag.textContent='VERSIÓN DE PRUEBA · '+(N>23?'MISIÓN SECRETA':'MISIÓN '+N)+': '+MNAME(N);
  toast((N>23?'Misión secreta':'Misión '+N)+': «'+MNAME(N)+'». Las anteriores están hechas y tenés todo desbloqueado. '+(M&&M.id==='final'?'Quedate en tu casa: a las 23:47 vienen.':'La misión aparece en el celular (C, Misiones) y su objetivo arriba.'),false,9000); }
window.__prueba={unlock,mision};
}
