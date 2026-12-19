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
  if(!navigator.webdriver&&!TUT.done) return;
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
  done=true; toast('Versión de prueba: todo desbloqueado. Empresa (pestaña de la compu): las obras se pueden comprar sin las metas y terminan al día siguiente. La historia de la Glock está para jugar: Doña Chela, en la parada del colectivo. Tab: inventario y Banco de armas. X saca el arma, clic tira, clic derecho levanta el escudo, R recarga.',false,8000); }
const iv=setInterval(()=>{ if(!started) { done=false; return; } if(!done) unlock(); },400);
window.__prueba={unlock};
}
