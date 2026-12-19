/* ============ El negocio, parte 6: el final y volver a empezar (docs/el-negocio.md) ============
   Pedido de Facu (diciembre 2026): final con frase según el camino, y después seguir creciendo o empezar de nuevo con un legado.
   - La cima: la fábrica de la manzana lista, la línea entera (cinta, brazo y control), las cuatro metas de la última etapa y un ritmo
     grande ($1.500 por hora de juego). Con las cuatro, sale el final (una vez): la frase de tu camino (confianza, proveedor, negro o el
     tuyo propio), lo que hiciste y dos salidas:
     · Seguir creciendo: metas sin techo, de a rondas (pedidos, facturación y ritmo), cada una con premio y más difícil que la anterior.
     · Empezar de nuevo: se borra la partida y la próxima arranca con un legado permanente: imprime más rápido, arranca con una
       máquina mejor y con el camino del final ya iniciado. Los legados se suman (hasta tres finales).
   - Los objetivos viejos se unifican con la empresa: la fábrica de $8000 del parque industrial ya no está en la Inmobiliaria, la última
     meta de la lista es llegar a la cima y TYC.win es este final.
   Estado: TY.fin = {d día del final, cam el camino, r ronda sin techo, b {sales, earn} al empezar la ronda, seguir}; legado en
   localStorage capa_legado_v1 = {n finales, cams [caminos], r rondas sin techo} y, aplicado a una partida, en TY.leg. */
{
const FIN=window.__final={};
const LKEY='capa_legado_v1', NKEY='capa_legado_nuevo';
const S=()=>TY.fin||null;
const $$=v=>'$'+Math.round(v).toLocaleString('es-AR');
const EMP=()=>window.__empresa, NG=()=>window.__negocio, CAM=()=>window.__caminos, JF=()=>window.__jefe;
const lsR=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } };
const lsW=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
const legado=()=>lsR(LKEY)||{n:0,cams:[],r:0};
FIN.legado=legado;

/* ---------- la cima ---------- */
const RIT=1500;   // pesos por hora de juego
const ritmo=()=>{ const n=NG(); return n?Math.round(n.ritmo().h):0; };
const metas5=()=>{ const E=EMP(); if(!E) return 0; const g=(TY.biz&&TY.biz.g)||{}; return E.ST[4].g.filter(x=>g[x[0]]).length; };
const COND=[
 ['La fábrica de la manzana',()=>EMP()&&EMP().stage()>=4?1:0,1,'Las obras de la empresa (pestaña Empresa)'],
 ['La línea entera de la fábrica',()=>(TY.ln&&TY.ln.lv)||0,3,'Cinta, brazo de carga y control de calidad'],
 ['Las cuatro metas de la última etapa',metas5,4,'Pedidos, impresoras, el mejor día y la reputación'],
 ['Un ritmo grande',ritmo,RIT,'$'+RIT.toLocaleString('es-AR')+' por hora: el taller tiene que vender solo']];
FIN.COND=COND;
const cumple=()=>COND.every(c=>c[1]()>=c[2]);
FIN.cumple=cumple;

/* ---------- el camino y la frase ---------- */
const FR={
 con:{n:'Confianza',f:'Capa a Capa, el taller que el pueblo quiere',p:'La escuela te encarga los trofeos, el club las medallas y la Municipalidad las placas. En la vereda te saludan por el nombre y, cuando algo sale mal, te dan otra oportunidad. Hiciste un taller grande sin dejar de ser el del barrio.',c:'#4cc9f0'},
 pro:{n:'Proveedor',f:'Capa a Capa, el que abastece a todo el país',p:'Tus rollos están en talleres de Jujuy a Ushuaia, tus kits se arman en garajes que nunca vas a conocer y las impresoras que vendiste imprimen las piezas de otros. Ya no vendés macetas: vendés lo que hace falta para hacerlas.',c:'#2ec46b'},
 neg:{n:'Negro',f:'Capa a Capa, el que maneja todo desde las sombras',p:'De día, una fábrica prolija con cartel en la puerta. De noche, el puesto del Turco, las cuentas de Norma y las cuotas que se pagan sin recibo. Nadie dice tu nombre en voz alta, pero en el barrio no se mueve una pieza sin que te enteres.',c:'#9b5de5'},
 pro0:{n:'Tu camino',f:'Capa a Capa, de un colchón en el piso a la manzana entera',p:'Sin padrinos, sin socios raros y sin hacerte famoso: capa por capa, pedido por pedido. La cuadra es tuya y todavía te acordás de la primera maceta.',c:'#ffd23f'}};
function camino(){ const C=CAM(); if(!C) return 'pro0'; const a=C.af(); let k='pro0', m=19; for(const x of ['con','pro','neg']) if(a[x]>m){ m=a[x]; k=x; } return k; }
FIN.camino=camino; FIN.FR=FR;

/* ---------- el legado ---------- */
const BRK={con:'cf',pro:'pv',neg:'ng'};
const MAQ=['cacharro','fender','neptuno','bambula'];
const legK=L=>1+Math.min(.3,.1*(L.n||0))+Math.min(.1,.02*(L.r||0));
FIN.legK=legK;
function legTxt(L){ const out=[]; if(!L||!L.n) return out; out.push('Imprimís '+Math.round((legK(L)-1)*100)+'% más rápido');
  const m=PRINTERS.find(x=>x.id===MAQ[Math.min(3,L.n)]); if(m) out.push('Arrancás con una '+m.name);
  const c=L.cams[L.cams.length-1]; if(c&&FR[c]&&c!=='pro0') out.push('El camino '+FR[c].n.toLowerCase()+' ya empezado (un punto y fama)');
  return out; }
FIN.legTxt=legTxt;
/* la velocidad del legado vale toda la partida (queda en TY.leg) */
{ const sk=TYC.spdK; TYC.spdK=function(o){ return sk.apply(TYC,arguments)*(TY.leg?legK(TY.leg):1); }; }
function aplicarLegado(){ const L=legado(); if(!L.n||TY.leg) return false; TY.leg={n:L.n,cams:L.cams.slice(),r:L.r||0};
  const m=PRINTERS.find(x=>x.id===MAQ[Math.min(3,L.n)]); if(m&&PM&&PM.id==='cacharro'){ m.owned=true; setPrinter(m); }
  const c=L.cams[L.cams.length-1], C=CAM(); if(c&&BRK[c]&&C){ const b=C.BR.find(x=>x.id===BRK[c]); if(b){ const id=b.s[0].id; SK.r[id]=Math.max(SK.r[id]||0,1); } C.fama(c,15); }
  try{ localStorage.removeItem(NKEY); }catch(e){}
  TYC.banner('TU LEGADO',legTxt(L).join(' · ')); sfx.n&&sfx.n('campana',[0,7,12],.16,{v:.8}); phSig=''; TYC.save&&TYC.save(1); return true; }
FIN.aplicarLegado=aplicarLegado; FIN.pm=()=>PM&&PM.id;

/* ---------- el final ---------- */
const row=(a,b)=>'<div><span>'+a+'</span><span>'+b+'</span></div>';
function finHTML(){ const s=S(), k=s.cam, F=FR[k], St=TY.stats, L=legado(), nx={n:L.n+1,cams:L.cams.concat([k]),r:Math.max(L.r||0,s.r||0)};
  const imp=typeof machN==='function'?machN():0, af=CAM()?CAM().af():{con:0,pro:0,neg:0};
  return '<div class="fin" style="--fc:'+F.c+'"><div class="finr">El camino: '+F.n+'</div><h2>'+F.f+'</h2><p>'+F.p+'</p>'+
    '<div class="fins">'+row('Días',s.d)+row('Pedidos entregados',St.sales)+row('Facturado',$$(St.earn))+row('Impresoras',imp)+row('Empleados',empN())+row('Tu título',JF()?JF().titulo():'—')+
    row('Confianza · Proveedor · Negro',Math.round(af.con)+' · '+Math.round(af.pro)+' · '+Math.round(af.neg))+'</div>'+
    '<div class="finl"><b>Si empezás de nuevo, te llevás:</b><ul>'+legTxt(nx).map(t=>'<li>'+t+'</li>').join('')+'</ul></div>'+
    '<div class="finb"><button type="button" data-fin="nuevo" class="alt">Empezar de nuevo</button><small>Seguir creciendo: metas sin techo, con premio.</small></div></div>'; }
function show(){ const s=S(); if(!s) return; TYC.modal('CAPA A CAPA',finHTML(),'Seguir creciendo'); $('dayp').classList.add('pfin'); sfx.gran&&sfx.gran(); }
FIN.show=show;
function llegar(){ if(S()) return false; TY.fin={d:CLK.day,cam:camino(),r:1,b:{sales:TY.stats.sales,earn:TY.stats.earn},seguir:1}; TY.fab=1; TY.won=1; TYC.save&&TYC.save(1); show(); return true; }
FIN.llegar=llegar;
TYC.win=function(){ if(!llegar()) show(); };
$('dayx').addEventListener('click',()=>{ const p=$('dayp'); if(p.classList.contains('pfin')){ p.classList.remove('pfin'); toast('Seguís creciendo: las metas sin techo están en la pestaña Empresa de la compu.',false,4200); } });
$('dayl').addEventListener('click',e=>{ const b=e.target.closest('button[data-fin]'); if(!b) return;
  if(b.dataset.fin==='nuevo'){ b.dataset.fin='seguro'; b.textContent='¿Seguro? Se borra esta partida'; b.classList.remove('alt'); sfx.no&&sfx.no(); return; }
  if(b.dataset.fin==='seguro') nuevo(); });
/* empezar de nuevo: guarda el legado, borra la partida (también la de la nube) y vuelve al menú */
function nuevo(reload){ const s=S(); if(!s) return false; const L=legado(); L.n=(L.n||0)+1; L.cams=(L.cams||[]).concat([s.cam]); L.r=Math.max(L.r||0,s.r||0); lsW(LKEY,L); lsW(NKEY,1);
  TYC.save=()=>{}; try{ localStorage.removeItem(SKEY); }catch(e){}
  try{ if(cloud&&cloudId) cloud.collection('data/users/'+cloudId).doc('save').set({json:'null',t:Date.now(),day:0,money:0}); }catch(e){}
  if(reload!==false) setTimeout(()=>location.reload(),cloud?900:150); return true; }
FIN.nuevo=nuevo;

/* ---------- seguir creciendo: metas sin techo ---------- */
const META=r=>[['Entregá '+(40+20*r)+' pedidos más',()=>TY.stats.sales-S().b.sales,40+20*r],['Facturá '+$$(2000+1500*r)+' más',()=>TY.stats.earn-S().b.earn,2000+1500*r],['Llegá a un ritmo de '+$$(RIT+500*r)+' por hora',ritmo,RIT+500*r]];
const premio=r=>250*r;
FIN.META=META;
function ronda(){ const s=S(); if(!s||!s.seguir) return false; const M=META(s.r); if(!M.every(m=>m[1]()>=m[2])) return false;
  money+=premio(s.r); bump(); TYC.banner('¡RONDA '+s.r+' CUMPLIDA!','Sin techo · +'+$$(premio(s.r))); sfx.done&&sfx.done();
  s.r++; s.b={sales:TY.stats.sales,earn:TY.stats.earn}; phSig=''; TYC.save&&TYC.save(1); return true; }
FIN.ronda=ronda;

/* ---------- la pestaña Empresa ---------- */
const bar=(v,m)=>'<div class="bars"><i style="width:'+(Math.min(1,Math.max(0,v)/m)*100).toFixed(0)+'%"></i></div>';
const fmt=(v,m)=>m>=1000?$$(Math.max(0,v))+' / '+$$(m):Math.max(0,Math.floor(v))+' / '+m;
EMP()&&EMP().extra.push(()=>{ const s=S(), i=EMP().stage();
  if(!s){ if(i<2) return ''; const n=COND.filter(c=>c[1]()>=c[2]).length;
    return '<div class="po emp-wide fincima"><div class="poh"><span>La cima</span><span>'+n+'/4</span></div><p>Con las cuatro, el taller llega a lo más alto y se termina la historia del negocio (después se puede seguir o empezar de nuevo).</p>'+
      COND.map(c=>{ const v=c[1](), d=v>=c[2]; return '<div class="emg'+(d?' ok':'')+'"><div><span>'+c[0]+'</span><span>'+(d?'listo':c[3])+'</span></div>'+bar(v,c[2])+'<small>'+(c[2]===1?(d?'sí':'todavía no'):c[2]>=1000?$$(v)+' / '+$$(c[2])+' por hora':v+' / '+c[2])+'</small></div>'; }).join('')+'</div>'; }
  const F=FR[s.cam], M=META(s.r);
  return '<div class="po emp-wide fincima"><div class="poh"><span>Sin techo · ronda '+s.r+'</span><span>premio '+$$(premio(s.r))+'</span></div>'+
    M.map(m=>{ const v=m[1](), d=v>=m[2]; return '<div class="emg'+(d?' ok':'')+'"><div><span>'+m[0]+'</span><span>'+(d?'listo':'')+'</span></div>'+bar(v,m[2])+'<small>'+fmt(v,m[2])+'</small></div>'; }).join('')+
    '<p class="finmini" style="--fc:'+F.c+'">«'+F.f+'» · día '+s.d+'</p><div class="pob"><button type="button" data-x="finver">Ver el final</button><button type="button" class="alt" data-x="finnuevo">Empezar de nuevo</button></div></div>'; });
(window.__PCB=window.__PCB||{}).finver=()=>show();
window.__PCB.finnuevo=()=>{ show(); };

/* ---------- los objetivos viejos, unificados con la empresa ---------- */
{ const it=PANELS.inmo.items; PANELS.inmo.items=()=>it().filter(x=>!/Fábrica en el parque industrial/.test(x.n)); }
{ const g=GOALS[GOALS.length-1]; g[0]='Llegá a la cima: la fábrica de la manzana con todo andando'; g[1]=()=>!!TY.fin; }
{ const A=ACHS.find(a=>a[0]==='fab'); if(A) A[2]=()=>!!TY.fin; }

/* ---------- el tic ---------- */
let fT=2;
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return; fT-=dt; if(fT>0) return; fT=1.5;
    if(!TY.leg&&lsR(NKEY)) aplicarLegado();
    if(!S()){ if(!dayOpen&&!phOpen&&!G.on&&!FIGHT&&cumple()) llegar(); } else ronda(); }; }

/* ---------- el legado en el menú de inicio ---------- */
{ const mn=$('mnu'); if(mn){ const put=()=>{ const L=legado(), l=mn.querySelector('.mlist'); if(!l||!L.n||mn.querySelector('.mleg')) return; const d=document.createElement('div'); d.className='mleg';
      d.innerHTML='<b>Legado · '+L.n+(L.n>1?' finales':' final')+'</b><span>'+L.cams.map(c=>FR[c]?FR[c].n:c).join(' · ')+'</span><small>'+(lsR(NKEY)?'La próxima partida arranca con: ':'')+legTxt(L).join(' · ')+'</small>'; l.after(d); };
    new MutationObserver(put).observe(mn,{childList:true,subtree:true}); put(); } }

{ const st=document.createElement('style'); st.textContent=`
#dayp.pfin .dayb{width:min(780px,100%);overflow:auto}
#dayl .fin,#dayl .fin .finr,#dayl .fin .finl{display:block;border-bottom:0;padding:0}
#dayl .fin{text-align:center}
#dayl .fin .fins{display:grid}#dayl .fin .finb{display:flex;border:0}#dayl .fin .finr{display:inline-block}
#dayl .fin .finr{display:inline-block;font:400 15px/1 var(--display);letter-spacing:1.2px;padding:6px 14px;border:3px solid var(--ink);border-radius:var(--r1);background:var(--fc);box-shadow:3px 3px 0 var(--ink);transform:rotate(-2deg);margin:2px 0 10px}
#dayl .fin h2{font:400 clamp(28px,4.4vw,46px)/1.02 var(--display);letter-spacing:1.4px;margin:4px 6px 10px;color:var(--sun);text-shadow:var(--tk2),5px 5px 0 var(--ink);transform:rotate(-1deg)}
#dayl .fin>p{font-weight:600;font-size:14.5px;line-height:1.45;margin:0 8px 12px}
#dayl .fin .fins{display:grid;grid-template-columns:1fr 1fr;gap:3px 18px;text-align:left;margin:0 6px 12px}
#dayl .fin .fins>div{display:flex;justify-content:space-between;border-bottom:2px dotted rgba(21,16,31,.25);padding:3px 0;font-size:13px;font-weight:600}
#dayl .fin .fins span+span{font-weight:800}
#dayl .fin .finl{text-align:left;border:3px solid var(--ink);border-radius:var(--r2);background:var(--paper2);padding:8px 12px;margin:0 6px 10px;box-shadow:4px 4px 0 var(--ink)}
#dayl .fin .finl ul{margin:4px 0 0;padding-left:20px;font-size:13px;font-weight:600}
#dayl .fin .finb{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
#dayl .fin .finb small{font-size:12px;font-weight:600;color:var(--gris)}
#dayl .fin .finb button{font:400 18px/1 var(--display);letter-spacing:1px;padding:9px 18px;border:3px solid var(--ink);border-radius:var(--r1);background:var(--hot);color:#fff;box-shadow:3px 3px 0 var(--ink);cursor:pointer}
#dayl .fin .finb button.alt{background:var(--paper);color:var(--ink)}
#phbody .fincima .finmini{margin:8px 0 6px;font:400 17px/1.1 var(--display);letter-spacing:.8px;border-left:8px solid var(--fc);padding-left:8px}
#mnu .mleg{margin-top:12px;padding:8px 12px;border:3px solid var(--ink);border-radius:var(--r2);background:var(--sun);box-shadow:3px 3px 0 var(--ink);display:flex;flex-direction:column;gap:2px;max-width:340px}
#mnu .mleg b{font:400 17px/1 var(--display);letter-spacing:1px}#mnu .mleg span{font-size:12.5px;font-weight:700}#mnu .mleg small{font-size:11.5px;font-weight:600}`; document.head.appendChild(st); }
}
