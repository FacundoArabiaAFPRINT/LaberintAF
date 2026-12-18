/* ============ El equipo: puestos, experiencia y turno noche ============
   Pedido de Facu (diciembre 2026): «automatizar» con un «equipo con roles y turnos».
   - Cada empleado gana experiencia por día trabajado: Aprendiz → Oficial (5 días) → Experto (15 días). Kevin y Mirta, con más
     experiencia, imprimen más rápido.
   - Desde el taller de al lado se puede sumar el TURNO NOCHE a la impresión de la casa (lo cubre Lucas, que reemplaza a Kevin) y,
     con el galpón alquilado, al galpón (La Turca, que reemplaza a Mirta): mientras dormís, siguen imprimiendo los pedidos aceptados
     y a la mañana te cuentan cuántas piezas salieron. Cobran aparte (fila «Turno noche» en el fin del día).
   - Con la oficina de arriba se puede contratar a Patricia, encargada de producción (Agencia): todos imprimen 10% más rápido,
     fallan menos y el turno noche saca una pieza más por máquina. Trabaja en la oficina.
   Estado: TY.eq = {xp: {id: días}, n: {impre, opera: 1 si tienen turno noche}}. */
{
const EQ=window.__equipo={};
const Q=()=>TY.eq||(TY.eq={xp:{},n:{}});
const OB=()=>window.__obras, EMPR=()=>window.__empresa;
const LV=['Aprendiz','Oficial','Experto'], LVD=[0,5,15];
const lv=id=>{ const x=Q().xp[id]||0; return x>=LVD[2]?2:x>=LVD[1]?1:0; };
EQ.lv=lv;
const NOCHE={impre:{n:'Lucas',d:'imprime en las máquinas de la casa, el taller y la fábrica',ok:()=>!!(OB()&&OB().has('lado')),req:'Se abre con el taller de al lado.'},
  opera:{n:'La Turca',d:'imprime en las máquinas del galpón',ok:()=>!!TY.galpon&&!!(OB()&&OB().has('lado')),req:'Necesita el galpón alquilado y el taller de al lado.'}};
EQ.NOCHE=NOCHE;
const nWage=id=>{ const e=EMPS.find(x=>x.id===id); return e?Math.round(wage(e)*.8):0; };

/* Patricia, la encargada: va en la oficina de arriba */
EMPS.push({id:'encargada',n:'Patricia, encargada de producción',d:'Organiza el trabajo de todos: imprimen 10% más rápido, fallan menos y el turno noche rinde más. Tiene una planilla para todo, incluso para las planillas.',w:26,
  at:[-393.2,-.9,-1.57],sp:{name:'Patricia',role:'empleado',fem:1,S:1.0,skin:'#d9a07a',top:'#24477a',pants:'#2b2d42',shoes:'#15101f',hair:'#2a1a12',hat:'bun',ex:'glasses'}});
ECHAT.encargada=['Hoy rendimos 12% más. Lo anoté.','¿Quién dejó la impresora sin rollo? No contesten, ya sé.','Turno noche: cero quejas. Porque duermen de día.','Si algo no está en la planilla, no pasó.'];
{ const ci=PANELS.changa.items; PANELS.changa.items=function(){ const L=ci.apply(this,arguments), e=EMPS.find(x=>x.id==='encargada');
    for(const it of L) if(it.n===e.n){ const ok=!!(OB()&&OB().has('ofi')); if(!ok){ it.d=e.d+' Cobra $'+wage(e)+' por día. Necesita la oficina de arriba.'; it.ok=()=>false; } } return L; }; }

/* rinde: experiencia y encargada */
{ const sk=TYC.spdK; TYC.spdK=function(o){ return sk.call(TYC,o)*(1+.05*(lv('impre')*!!TY.emp.impre+lv('opera')*!!TY.emp.opera))*(TY.emp.encargada?1.1:1); };
  const fk=TYC.failK; TYC.failK=function(){ return fk.call(TYC)*(TY.emp.encargada?.85:1); }; }

/* el turno noche: lo que se imprime mientras dormís */
function nightRun(units,k){ let n=0; const done=new Set();
  for(const u of units){ if(!u.m||u.st==='print'||u.st==='fail') continue;
    for(let i=0;i<k;i++){ const o=TYC.autoNext(u); if(!o||pend(o)<=0) break; const need=needFm(o,u.m); if((STOCK[o.col]||0)<need) break;
      STOCK[o.col]-=need; if(o.payK==null) o.payK=u.m.pay*SKF.pay(o)*(o.bonus||1); const was=!!o.made; o.inp=(o.inp||0)+1; pieceDone(o); n++;   // pieceDone: lo del depósito y lo tuyo del Banco también
      if(o.made&&!was) done.add(o); } }
  return {n,done:done.size}; }
EQ.night=function(){ const q=Q(), L=[], k=2+(TY.emp.encargada?1:0);
  if(q.n.impre&&TY.emp.impre){ const r=nightRun(FURN.filter(f=>f.u&&f.u.m).map(f=>f.u),k+lv('impre')); L.push(r.n?'<b>Turno noche:</b> Lucas imprimió '+r.n+' pieza'+(r.n>1?'s':'')+(r.done?' y dejó '+r.done+' pedido'+(r.done>1?'s':'')+' listo'+(r.done>1?'s':''):'')+'.':'<b>Turno noche:</b> Lucas no tuvo qué imprimir (o faltó filamento). Se tomó tres cafés igual.'); }
  if(q.n.opera&&TY.emp.opera&&TY.galpon){ const r=nightRun(FARM.filter(u=>u.m),k+lv('opera')); if(r.n) L.push('<b>Turno noche en el galpón:</b> La Turca sacó '+r.n+' pieza'+(r.n>1?'s':'')+'.'); }
  if(L.length) phSig=''; return L; };

/* fin del día: experiencia, sueldo del turno noche y lo que imprimió */
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const r=dc.apply(TYC,arguments), q=Q(); let w=0; const nm=[];
    for(const id in NOCHE) if(q.n[id]&&TY.emp[id]){ w+=nWage(id); nm.push(NOCHE[id].n); }
    if(w>0){ r.extra=(r.extra||0)+w; r.rows.push(['Turno noche ('+nm.join(', ')+')','-$'+w,true]); } return r; };
  const nd=TYC.newDay; TYC.newDay=function(){ const L=EQ.night(), q=Q(), up=[];
    for(const e of EMPS) if(TY.emp[e.id]){ const a=lv(e.id); q.xp[e.id]=(q.xp[e.id]||0)+1; if(lv(e.id)>a) up.push(e.n.split(',')[0]+' ya es '+LV[lv(e.id)].toLowerCase()); }
    if(up.length) L.push('<b>El equipo crece:</b> '+up.join('; ')+'.');
    const r=nd.apply(TYC,arguments); if(L.length){ const d=$('dayl'); if(d) d.insertAdjacentHTML('beforeend',L.map(t=>'<p>'+t+'</p>').join('')); } return r; }; }
{ const fi=fire; fire=function(id){ fi(id); const q=Q(); delete q.n[id]; }; }

/* la sección «Equipo» de la pestaña Empresa */
EQ.html=function(){ const q=Q(), E=EMPS.filter(e=>TY.emp[e.id]); if(!E.length&&EMPR().stage()<2) return '';
  let h='<div class="po emp-wide"><div class="poh"><span>Equipo</span><span>'+E.length+' en la planilla</span></div>';
  if(!E.length) h+='<p>Todavía trabajás solo. Contratá en la Agencia (en el barrio) y acá vas a ver a cada uno con su puesto y su turno.</p>';
  h+='<div class="eqg">'+E.map(e=>{ const x=q.xp[e.id]||0, l=lv(e.id), nx=LVD[l+1], pc=nx?Math.min(1,(x-LVD[l])/(nx-LVD[l])):1, nm=e.n.split(', ');
    let t='<div class="eqr"><div><b>'+nm[0]+'</b><small>'+(nm[1]||'')+'</small></div><div><i class="eqlv l'+l+'">'+LV[l]+'</i><div class="bars"><i style="width:'+(pc*100).toFixed(0)+'%"></i></div><small>'+(nx?x+' / '+nx+' días':'al máximo')+'</small></div><div><small>Día</small><b>$'+wage(e)+'</b></div>';
    const N=NOCHE[e.id]; if(N){ const on=!!q.n[e.id]; t+='<div class="eqn">'+(N.ok()?'<button type="button" data-x="eqn" data-v="'+e.id+'" class="'+(on?'alt':'')+'">'+(on?'Sacar turno noche':'Sumar turno noche')+'</button><small>'+(on?N.n+' '+N.d+' · $'+nWage(e.id)+'/día':'De noche: '+N.n+', $'+nWage(e.id)+'/día')+'</small>':'<small>Turno noche: '+N.req+'</small>')+'</div>'; }
    else t+='<div class="eqn"><small>Turno día</small></div>';
    return t+'</div>'; }).join('')+'</div>';
  if(!TY.emp.encargada&&OB()&&OB().has('ofi')) h+='<p class="eqtip">En la Agencia ya podés contratar a <b>Patricia, encargada de producción</b>: todos rinden más y el turno noche saca una pieza más por máquina.</p>';
  return h+'</div>'; };
EMPR().extra.push(EQ.html);
(window.__PCB=window.__PCB||{}).eqn=v=>{ const q=Q(), N=NOCHE[v]; if(!N||!TY.emp[v]||!N.ok()) return; q.n[v]=q.n[v]?0:1;
  toast(q.n[v]?N.n+' arranca esta noche: '+N.d+'.':'Sin turno noche: '+N.n+' se queda en su casa.',false,3200); sfx.coin&&sfx.coin(1); TYC.save&&TYC.save(1); };

{ const st=document.createElement('style'); st.textContent=`
.eqg{display:flex;flex-direction:column;gap:7px;margin-top:6px}
.eqr{display:grid;grid-template-columns:1.3fr 1.1fr .5fr 1.4fr;gap:8px;align-items:center;background:var(--paper);border:2px solid var(--ink);border-radius:var(--r1);padding:6px 10px}
.eqr>div{display:flex;flex-direction:column;gap:2px;min-width:0} .eqr small{color:var(--gris);font-size:11px;font-weight:600}
.eqlv{font-style:normal;font-size:11px;font-weight:700;padding:0 7px;border:1.5px solid var(--ink);border-radius:5px 7px 5px 7px;align-self:flex-start;background:var(--paper2);color:var(--ink)} .eqlv.l1{background:var(--lima)} .eqlv.l2{background:var(--sun)}
.eqn button{font-size:12px;padding:4px 8px} .eqtip{margin-top:6px;font-size:12px}`; document.head.appendChild(st); }
}
