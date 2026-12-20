/* ============ El negocio, parte 2: los caminos (docs/el-negocio.md) ============
   Pedido de Facu (diciembre 2026): «en el árbol de habilidades elegir cierto camino te acerca a esos clientes y te aleja de otros, cada uno
   con sus pros y contras, que tenga profundidad: no simplemente "si perdés reputación te compran menos"; que involucre redadas policiales,
   o si sos muy bueno que la gente te salude en la calle y pague más, que te regalen cosas, que otras empresas quieran trabajar con vos».
   - Tres caminos en el árbol de habilidades (K): el taller de CONFIANZA, el PROVEEDOR y el NEGRO.
   - Afinidad de 0 a 100 por camino: 14 por cada punto de habilidad del camino + la fama de lo que hacés (hasta 40, se apaga 5% por día).
     El negro y la confianza se restan entre sí (la mitad de uno le baja al otro).
   - La afinidad cambia el mundo: cómo te tratan en la calle, qué clientes llegan, qué paga cada uno, la policía, los competidores.
   Estado: TY.cm = {a: {con, pro, neg} la fama, vm máquinas vendidas, dec impresoras secuestradas, cl clausura hasta el día,
   dd día del diario, dn próximo diario, sn próxima sociedad, fv próximo favor, rd última redada, gd día del último regalo, tl día de los talleres}. */
{
const JL=(k,v)=>window.__jfLoss&&window.__jfLoss(k,v);   // el tablero del jefe (jefe.js): dónde se pierde plata
const CAM=window.__caminos={};
const S=()=>{ const s=TY.cm||(TY.cm={}); s.a=Object.assign({con:0,pro:0,neg:0},s.a||{}); s.dec=s.dec||[]; s.vm=s.vm||0; return s; };
CAM.S=S;
const rnd1=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- las ramas nuevas del árbol ---------- */
const BR=[
 {id:'cf',n:'CONFIANZA',c:'#4cc9f0',cam:'con',s:[
  {id:'saludo',n:'Cara conocida',d:'El barrio te conoce: en el mostrador pagan 5% más por nivel.',m:2},
  {id:'honor',n:'Palabra de honor',d:'Cuando algo sale mal te perdonan: perdés 25% menos de reputación por nivel.',m:2},
  {id:'estado',n:'Proveedor del Estado',d:'La escuela, el club y la Municipalidad te llaman sin que nadie te recomiende.',m:1},
  {id:'diario',n:'Nota en el diario',d:'Con confianza 60, cada 7 días salís en el diario: ese día llegan el doble de pedidos.',m:1}]},
 {id:'pv',n:'PROVEEDOR',c:'#ff9f1c',cam:'pro',s:[
  {id:'rollos',n:'Reventa de rollos',d:'A las 15, los talleres del barrio te compran rollos del estante: 2 por día por nivel.',m:2},
  {id:'maquinas',n:'Vendedor de máquinas',d:'Vendés las impresoras guardadas a los vecinos con 25% de ganancia (35% en nivel 2). Ojo: el que compra no te encarga más.',m:2},
  {id:'import',n:'Importación directa',d:'Los rollos te salen 25% menos y Don Rollo deja de importarte.',m:1},
  {id:'garant',n:'Garantía en regla',d:'Los reclamos de garantía te salen la mitad y suman confianza.',m:1}]},
 {id:'ng',n:'NEGRO',c:'#9d4edd',cam:'neg',s:[
  {id:'contactos',n:'Contactos',d:'Te caen más encargos turbios solos (+10% por nivel) y pagan 15% más por nivel.',m:2},
  {id:'proteccion',n:'Protección',d:'Con negro 40, los muchachos te cuidan: ningún chorro entra al taller.',m:1},
  {id:'favores',n:'Favores',d:'Con negro 50, cada tanto te dejan una impresora «que se cayó de un camión». Suma sospecha.',m:1},
  {id:'abogado',n:'Abogado de la noche',d:'Las redadas se llevan 35% menos por nivel y la clausura dura un día menos.',m:2}]}];
for(const b of BR){ SKB.push(b); for(const x of b.s){ x.b=b; SKL[x.id]=x; } }
CAM.BR=BR;
const pts=b=>b.s.reduce((a,x)=>a+rk(x.id),0);
/* la afinidad en bruto y la que vale (negro y confianza se restan) */
function raw(){ const s=S(), o={}; for(const b of BR) o[b.cam]=Math.max(0,Math.min(100,pts(b)*14+Math.max(-20,Math.min(40,s.a[b.cam]||0)))); return o; }
function af(){ const r=raw(); return {con:Math.max(0,r.con-.5*r.neg),pro:r.pro,neg:Math.max(0,r.neg-.5*r.con)}; }
CAM.raw=raw; CAM.af=af; CAM.SKF=SKF;
function fama(k,v){ const s=S(); s.a[k]=Math.max(-20,Math.min(40,(s.a[k]||0)+v)); }
CAM.fama=fama;
const vip=c=>['esc','club','muni'].includes(c.id);
/* clientes.js pregunta acá quién no viene y quién viene sin recomendación */
window.__camVeto=c=>vip(c)&&af().neg>=30;
window.__camVip=c=>vip(c)&&(rk('estado')>0||af().con>=60);

/* ---------- lo que hacés suma fama ---------- */
{ const op=TYC.onPaid; TYC.onPaid=function(o,amt){ const r=op.apply(TYC,arguments); if(!o||o.stk||o.gear) return r;
    if(o.shady){ fama('neg',o.capo?4:2.5); }
    else if(o.late||o.wrong){ fama('con',-1.5); }
    else { fama('con',(o.cl||o.contract||o.bulk||o.lic||o.soc)?2:.5); }
    return r; }; }
{ const P0=PANELS.negro, it=P0.items; P0.items=function(){ const L=it.apply(this,arguments), a=af();
    return L.map(x=>{ if(x.n!=='Aceptar un encargo') return x;
      if(a.con>=40) return {n:'Acá no te conocemos',d:gxT('«Vos sos [[el/la/le]] del taller de confianza, ¿no? Andá, que acá no hay nada para vos.»'),p:0,done:true,dn:'Cerrado para vos'};
      const run=x.run; return Object.assign({},x,{d:x.d+(rk('contactos')?' Con tus contactos, paga '+(15*rk('contactos'))+'% más.':''),run:function(){ fama('neg',1); return run.apply(this,arguments); }}); }); }; }

/* ---------- lo que cambia cada camino en las cuentas ---------- */
{ const pay=SKF.pay; SKF.pay=o=>{ const a=af(); let k=pay(o);
    if(o&&o.pr&&o.pr.shady) k*=1+.15*rk('contactos');
    else if(o&&!o.web) k*=(1+.05*rk('saludo'))*(1+a.con/400);
    return k; };
  const mat=SKF.mat; SKF.mat=()=>mat()*(rk('import')?.75:af().pro>=30?1.15:1);
  const tk=TYC.tipK; TYC.tipK=function(){ return tk.apply(TYC,arguments)*(1+af().con/300); };
  const ok=TYC.ordK; TYC.ordK=function(){ const s=S(), a=af(); let k=ok.apply(TYC,arguments);
    if(s.dd===CLK.day) k*=.5;                                   // salió en el diario
    if(s.cl>=CLK.day) k*=1.6;                                   // clausurado: entra menos gente
    if(a.neg>=30) k*=1+a.neg/300;                               // la gente cruza de vereda
    k*=1+Math.min(.3,.03*s.vm);                                 // los que se compraron una máquina ya no encargan
    return k; };
  const rp=TYC.rep; TYC.rep=function(d){ if(d<0){ const a=af(); d*=(a.con>=40?2:1)*(1-.25*rk('honor')); } return rp.call(TYC,d); }; }
/* El Tano te tiene en la mira: con mucha confianza, los chorros vienen más seguido */
{ const rn=robNext; robNext=function(base){ rn(base); if(af().con>=40&&TY.robDay!=null) TY.robDay=CLK.day+Math.max(1,Math.round((TY.robDay-CLK.day)*.7)); }; }
/* los encargos turbios: con confianza no llegan; con contactos llegan más */
{ const g0=TYC.gen; TYC.gen=function(tut){ let o=g0.apply(TYC,arguments); if(tut||!TUT.done||CLK.day<2) return o; const a=af();
    if(o.shady&&a.con>=40){ for(let i=0;i<6&&o.shady;i++) o=g0.apply(TYC,arguments); if(o.shady){ const L=LEGAL.filter(p=>(p.lv||1)<=SK.lv); o.shady=false; o.pr=rnd1(L.length?L:LEGAL); o.sp=rnd1(CLIENTS); o.nick=o.sp.name; o.col=o.pr.gold?'#ffd23f':pickCol(); TYC.price(o); } }
    else if(!o.shady&&a.con<40&&Math.random()<.1*rk('contactos')+a.neg/400){ for(let i=0;i<8&&!o.shady;i++) o=g0.apply(TYC,arguments); }
    return o; }; }
/* clausura: la vidriera no vende */
{ const NG=window.__negocio; if(NG&&NG.CH){ const vo=NG.CH.vid.ok; NG.CH.vid.ok=()=>vo()&&!(S().cl>=CLK.day); } }

/* ---------- la calle: te saludan, te regalan cosas o cruzan de vereda ---------- */
const nombre=()=>{ try{ const r=JSON.parse(localStorage.getItem('capa_run_v1')||'null'); return ((r&&r.pj&&r.pj.nombre)||'').trim(); }catch(e){ return ''; } };
const HOLA=n=>[(n?'¡Buenas, '+n+'!':'¡Buenas, vecino!'),'¡Hola'+(n?', '+n:'')+'! ¿Cómo va el taller?',(n?n+', ':'')+'mi sobrina está chocha con lo que le imprimiste.','Ahí va la del taller... perdón, el... bueno, vos. ¡Saludos!',(n?'¡'+n+'!':'¡Eh!')+' Mi vieja te recomendó en el grupo del barrio.','Gracias por lo de la escuela. Los chicos no hablan de otra cosa.','Si algún día cerrás, me muero. ¿Me hacés precio igual?'];
const CRUZA=['Mejor cruzo...','No vi nada. No sé nada.','Buenas... digo, nada.','(se hace el que no te vio)','Mi vieja dice que no te hable.','¿Vos sos [[el/la/le]] del taller ese? No, nada, era una pregunta.','Ni me mires que no debo nada.'];
const REGALO=[
 [n=>'¡'+(n||'Eh')+'! Tomá, facturas de la panadería. Para el taller.','Te regalaron facturas: +20 de energía',()=>{ TY.en=Math.min(100,(TY.en||0)+20); }],
 [n=>'Me sobró un rollo de filamento de mi hijo. Es tuyo, yo no sé qué es.','Te regalaron un rollo de filamento',()=>{ const L=SHELFA(); addRoll(L[Math.floor(Math.random()*L.length)]); }],
 [n=>'Tomá, por la pieza del otro día. Me la cobraste barata.','Te dejaron una propina atrasada: +$12',()=>{ money+=12; bump(); TY.stats.earn+=12; }],
 [n=>'Un paquete de yerba, para que no te duermas con las máquinas.','Te regalaron yerba',()=>{ YERBA=(YERBA||0)+1; }]];
CAM.REGALO=REGALO;
function regalo(c){ const s=S(); if(s.gd===CLK.day) return false; s.gd=CLK.day; const g=rnd1(REGALO); if(c) say(c,g[0](nombre()),4); g[2](); toast(g[1],false,3200); sfx.p('marimba'); fama('con',.5); return true; }
CAM.regalo=regalo;
function calle(dt){ if(!ZONE||mapOpen||shopOpen||phOpen) return; const a=af(), aleja=a.neg>=30&&a.neg>a.con, saluda=a.con>=25; if(!aleja&&!saluda) return;
  for(const c of PEDS){ if(!c.loop||c.state!=='ped'||c.dead||!c.sp||c.sp.role==='poli'||c.sp.role==='chorro'||!c.root.vis) continue;
    const dx=c.root.p[0]-CW[0], dz=c.root.p[2]-CW[2], d=Math.hypot(dx,dz); if(d>3.4) continue;
    if(aleja){ if(d<2.8){ const k=(2.8-d)*dt*1.8/(d||1); c.root.p[0]+=dx*k; c.root.p[2]+=dz*k; c.faceYaw=Math.atan2(dx,dz); }
      if((c.ngS==null||c.ngS<time)&&!(c.sayT>0)){ say(c,c.sp.name==='Tomi'?'Mi mamá no me deja hablar más con vos.':rnd1(CRUZA),2.6); c.ngS=time+18; c.chat=16; CAM.n.cruza++; } }
    else if((c.ngS==null||c.ngS<time)&&!(c.sayT>0)){ c.ngS=time+30; c.chat=16; CAM.n.saludo++;
      if(a.con>=50&&Math.random()<.22&&regalo(c)) continue;
      say(c,rnd1(HOLA(nombre())),3.4); } } }
CAM.n={saludo:0,cruza:0}; CAM.calle=calle; CAM.cw=()=>CW;

/* ---------- la policía: redadas cuando el negro se nota ---------- */
function redada(t){ const s=S(), a=af(), k=1-.35*rk('abogado'), L=[];
  const tipo=t||rnd1(['allana','allana','clausura','multa']);
  if(tipo==='allana'){ const U=FURN.filter(f=>f.def.unit&&f.u&&f.u.st==='idle'&&!(placing&&placing.obj===f));
    if(U.length&&Math.random()<.65*k+.1){ const f=rnd1(U), m=f.def.unit; rmFurn(f); setComf(); s.dec.push([m.id,CLK.day+3]); L.push('<b>Allanamiento.</b> La policía entró de madrugada y se llevó la '+m.name+' «para peritaje». Dicen que la devuelven en 3 días.'); }
    const I=TY.inv||{}, n=Math.round(Object.values(I).reduce((a,b)=>a+b,0)*.5*k); let q=n; for(const key of Object.keys(I)){ if(q<=0) break; const t=Math.min(I[key],q); I[key]-=t; q-=t; if(!I[key]) delete I[key]; }
    if(n>0){ L.push('Del depósito se llevaron '+n+' piezas. «Pruebas».'); if(typeof invSync==='function') invSync(); }
    if(!L.length) L.push('<b>Allanamiento.</b> Revolvieron todo el taller y no encontraron nada. Te dejaron el desorden de regalo.'); }
  else if(tipo==='clausura'){ const d=Math.max(1,3-rk('abogado')); s.cl=CLK.day+d-1; L.push('<b>Clausura.</b> Te pusieron una faja en la puerta: '+d+(d>1?' días':' día')+' sin vidriera y con la mitad de la gente que entra.'); }
  else { const f=Math.min(Math.max(0,money),Math.round((60+a.neg*2)*SKF.fine()*k)); JL('Redadas',f); money-=f; bump(); __DAY.spent+=f; L.push('<b>Redada.</b> No encontraron nada, pero igual te hicieron una multa de $'+f+'. «Por las dudas».'); }
  s.rd=CLK.day; sus=Math.min(5,sus+1); setSus(); CAM.n.redadas++; return L; }
CAM.redada=redada; CAM.n.redadas=0;
/* la chance de una redada por mañana (negro.js la cambia según el calor) */
CAM.riesgo=()=>{ const a=af(); return a.neg>=35?(a.neg-30)/140*(TY.red>=CLK.day?.3:1):0; };

/* ---------- cada mañana ---------- */
{ const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.apply(TYC,arguments); if(!TUT.done) return r; const s=S(), L=[];
    for(const k in s.a) s.a[k]*=.95;
    const a=af();
    /* lo secuestrado vuelve */
    s.dec=s.dec.filter(e=>{ if(CLK.day<e[1]) return true; const m=PRINTERS.find(p=>p.id===e[0]); if(m){ const T=TY.sto||(TY.sto={}); T[m.id]=(T[m.id]||0)+1; L.push('Te devolvieron la '+m.name+' del peritaje. Está guardada: la sacás desde la Tienda.'); } return false; });
    /* negro: redadas, protección y favores */
    if(CLK.day-(s.rd||-9)>=3&&Math.random()<CAM.riesgo()) L.push(...CAM.redada());
    if(rk('favores')&&a.neg>=50&&CLK.day>=(s.fv||0)){ s.fv=CLK.day+4+Math.floor(Math.random()*3); const NG=window.__negocio, M=PRINTERS.filter(m=>!m.st&&m.id!=='cacharro'&&(!NG||NG.tierOk(m)));
      if(M.length){ const m=rnd1(M), T=TY.sto||(TY.sto={}); T[m.id]=(T[m.id]||0)+1; sus=Math.min(5,sus+1); setSus(); L.push('<b>Favor de los muchachos.</b> Amaneció una '+m.name+' en la puerta, con un moño. «Se cayó de un camión». Está guardada. La sospecha subió.'); } }
    /* confianza: regalos, el diario, sociedades, El Tano */
    if(a.con>=30&&Math.random()<.35){ const g=rnd1(REGALO); g[2](); s.gd=CLK.day; L.push('Te dejaron algo en la puerta, con una nota: «Gracias por todo». '+g[1]+'.'); }
    if(rk('diario')&&a.con>=60&&CLK.day>=(s.dn||0)){ s.dd=CLK.day; s.dn=CLK.day+7; L.push('<b>Saliste en el diario.</b> «El taller que el barrio quiere». Hoy llega el doble de pedidos.'); }
    if(a.con>=70&&CLK.day>=(s.sn||0)&&PH.list.filter(o=>!o.stk).length<TYC.cap()+2){ s.sn=CLK.day+6; const o=socio(); if(o) L.push('<b>'+o.nick+'</b> quiere trabajar con vos: te mandó un pedido grande a la compu. Si cumplís, vuelven.'); }
    if(a.con>=40&&!(TY.rv&&TY.rv.dead)&&Math.random()<.2){ TYC.rep(-.03); L.push('El Tano anda diciendo que tus piezas se rompen. Te tiene en la mira.'); }
    /* proveedor: competidores y garantías */
    if(a.pro>=50&&typeof rvOn==='function'&&rvOn()){ TY.rv.str=Math.min(100,TY.rv.str+4); if(CLK.day%3===0) L.push('PlastiMundo bajó los precios otra vez: te declaró la guerra.'); }
    for(let i=0;i<Math.min(6,s.vm);i++) if(Math.random()<.05){ const c=Math.round(40*(rk('garant')?.5:1)); JL('Garantías',c); money-=c; bump(); __DAY.spent+=c; if(rk('garant')) fama('con',1); else fama('pro',-1); L.push('Reclamo de garantía: una de las impresoras que vendiste vino con el extrusor tapado. Arreglo: -$'+c+'.'); }
    if(L.length){ const el=$('dayl'); if(el) el.insertAdjacentHTML('beforeend',L.map(t=>'<p>'+t+'</p>').join('')); }
    return r; }; }
function socio(){ let o=null; for(let i=0;i<8;i++){ o=TYC.gen(false); if(!o.shady) break; } if(!o||o.shady) return null; const q=6+Math.floor(Math.random()*5);
  Object.assign(o,{nick:rnd1(BIZ),qty:q,bulk:1,soc:1,bonus:1.25,left:260,max:260,state:'new'}); delete o.dlv; delete o.urg; delete o.big; delete o.fine; TYC.price(o); phNew(o); return o; }
CAM.socio=socio;

/* ---------- el tic: la calle, la protección, los talleres ---------- */
let lastMay=null;
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return; const s=S(), a=af();
    calle(dt);
    TY.prot=(TY.capo>=5)||(rk('proteccion')>0&&a.neg>=40)?1:0;
    const v=TY.ng&&TY.ng.v?TY.ng.v.may:0; if(lastMay!=null&&v>lastMay) fama('pro',2); lastMay=v;
    if(rk('rollos')&&CLK.min>=900&&CLK.min<1200&&s.tl!==CLK.day){ s.tl=CLK.day; talleres(); } }; }
const ROLLV=()=>Math.round(14*1.35);
function talleres(){ let n=0, v=0; const pv=window.__pvToma?window.__pvToma(2*rk('rollos')):0; n=pv; v=pv*ROLLV(); for(let i=pv;i<2*rk('rollos');i++){ const L=SHELFA().filter(c=>(STOCK[c]||0)>=ROLL+2).sort((x,y)=>STOCK[y]-STOCK[x]); if(!L.length) break; STOCK[L[0]]-=ROLL; n++; v+=ROLLV(); }
  if(!n){ toast('Los talleres del barrio vinieron a comprar rollos y no tenías: guardá más de 1 rollo por color',true,3600); return 0; }
  money+=v; bump(); __DAY.earn+=v; TY.stats.earn+=v; fama('pro',n); if(window.__negocio) window.__negocio.anota('rollos',v,n); toast('Los talleres del barrio te compraron '+n+(n>1?' rollos':' rollo')+': +$'+v,false,3200); sfx.p('billetes'); return n; }
CAM.talleres=talleres;
function venderMaq(id){ const T=TY.sto||{}, m=PRINTERS.find(p=>p.id===id); if(!m||!T[id]||!rk('maquinas')) return; const s=S(), p=Math.round((m.price||20)*(1.15+.1*rk('maquinas')));
  T[id]--; if(!T[id]) delete T[id]; money+=p; bump(); __DAY.earn+=p; TY.stats.earn+=p; s.vm++; fama('pro',3); if(window.__negocio) window.__negocio.anota('maquinas',p,1); sfx.p('caja_reg'); toast('Vendiste la '+m.name+' a un vecino: +$'+p+'. Ese ya no te va a encargar piezas.',false,3800); }
CAM.venderMaq=venderMaq;
(window.__PCB=window.__PCB||{}).cmvm=v=>venderMaq(v);

/* ---------- en la pestaña Ventas: lo del proveedor y la clausura ---------- */
{ const NG=window.__negocio; if(NG&&NG.html){ const h0=NG.html; NG.html=function(){ let h=h0.apply(this,arguments); const s=S(), a=af(), T=TY.sto||{};
    if(s.cl>=CLK.day) h='<div class="po emp-wide cmcl"><b>LOCAL CLAUSURADO</b> hasta el día '+s.cl+'. La vidriera no vende y entra la mitad de la gente.</div>'+h;
    if(!rk('rollos')&&!rk('maquinas')&&a.pro<1) return h;
    h+='<div class="po emp-wide"><div class="poh"><span>Proveedor</span><span>afinidad '+Math.round(a.pro)+'</span></div><div class="ngc">';
    h+='<div'+(rk('rollos')?'':' class="off"')+'><b>Talleres del barrio</b><small>'+(rk('rollos')?'A las 15 te compran hasta '+2*rk('rollos')+' rollos a $'+ROLLV()+' cada uno, de los colores de los que tengas más de un rollo.':'Se abre con «Reventa de rollos» (camino Proveedor, K).')+'</small><small class="ngk">Un rollo de Don Rollo te cuesta $'+rollP(14)+'.</small></div>';
    const M=PRINTERS.filter(m=>T[m.id]);
    h+='<div'+(rk('maquinas')?'':' class="off"')+'><b>Máquinas guardadas</b><small>'+(rk('maquinas')?'Se las vendés a un vecino. El que compra deja de encargarte piezas'+(s.vm?' (ya vendiste '+s.vm+')':'')+'.':'Se abre con «Vendedor de máquinas».')+'</small>'+
      (rk('maquinas')?(M.length?M.map(m=>'<button type="button" data-x="cmvm" data-v="'+m.id+'">'+m.name+(T[m.id]>1?' ×'+T[m.id]:'')+' · $'+Math.round((m.price||20)*(1.15+.1*rk('maquinas')))+'</button>').join(''):'<small>No tenés impresoras guardadas.</small>'):'')+'</div>';
    h+='</div></div>'; return h; }; } }

/* ---------- en el árbol de habilidades: los caminos con su afinidad y lo que te pasa ---------- */
/* [desde qué afinidad, qué pasa, condición extra, es una contra] */
const FX={
 con:a=>[[25,'Los vecinos te saludan por tu nombre'],[30,'Te regalan cosas: en la calle y en la puerta'],[1,'En el mostrador pagan +'+Math.round(a.con/4)+'% y dejan +'+Math.round(a.con/3)+'% de propina'],
   [40,'Los turbios no te encargan y la Puerta sin cartel se cierra',undefined,1],[40,'El Tano te tiene en la mira: más chorros y rumores',undefined,1],[40,'Cada error cuesta el doble de reputación',undefined,1],
   [0,'La escuela, el club y la Municipalidad llegan solos (60, o con «Proveedor del Estado»)',rk('estado')>0||a.con>=60],[60,'Con «Nota en el diario», salís cada 7 días',rk('diario')>0],[70,'Otras empresas te proponen trabajar juntos']],
 pro:a=>[[0,'Los talleres del barrio te compran rollos',rk('rollos')>0],[0,'Vendés tus máquinas guardadas',rk('maquinas')>0],[30,'Don Rollo pasa a ser competidor: rollos 15% más caros',!rk('import'),1],
   [50,'PlastiMundo te declara la guerra de precios',undefined,1],[0,'El que te compró una máquina ya no te encarga'+(S().vm?' (−'+Math.round(Math.min(30,3*S().vm))+'% de pedidos)':''),S().vm>0,1],[0,'Reclamos de garantía',S().vm>0,1]],
 neg:a=>[[0,'Te caen más encargos turbios',rk('contactos')>0||a.neg>=1],[30,'La gente cruza de vereda y los chicos no se acercan',undefined,1],[30,'La escuela, el club y la Municipalidad no te contratan',undefined,1],
   [35,'Redadas: allanamiento, clausura o multa',undefined,1],[40,'Con «Protección», ningún chorro entra',rk('proteccion')>0],[50,'Con «Favores», máquinas caídas de un camión',rk('favores')>0]]};
CAM.FX=FX;
const fxOn=(A,cam,e)=>A[cam]>=e[0]&&(e[2]===undefined||!!e[2]);
CAM.fxOn=fxOn;
function camHTML(b){ const A=af(), R=raw(), v=Math.round(A[b.cam]), r=Math.round(R[b.cam]), L=FX[b.cam](A);
  return '<div class="cmaf"><i style="width:'+v+'%"></i><b>'+v+'</b>'+(r!==v?'<small>de '+r+'</small>':'')+'</div><ul class="cmfx">'+L.map(e=>'<li class="'+(fxOn(A,b.cam,e)?'on':'')+(e[3]?' ct':'')+'">'+(e[0]>1?'<em>'+e[0]+'</em>':'')+e[1]+'</li>').join('')+'</ul>'; }
CAM.camHTML=camHTML;
{ const ds=drawSkills; drawSkills=function(){ ds.apply(this,arguments); const tree=$('sktree'); if(!tree) return; let box=$('skcam');
    if(!box){ box=document.createElement('div'); box.id='skcam'; tree.insertAdjacentElement('afterend',box); }
    const brs=[...tree.querySelectorAll(':scope > .br')].slice(-BR.length);
    box.innerHTML='<div class="cmh"><h3>CAMINOS</h3><p>Cada punto en un camino suma 14 de afinidad; lo que hacés también suma (hasta 40). La afinidad cambia cómo te trata el barrio. La confianza y el negro se restan entre sí.</p></div><div class="cmg"></div>';
    const g=box.querySelector('.cmg'); brs.forEach((el,i)=>{ el.classList.add('cam'); el.querySelector('h3').insertAdjacentHTML('afterend',camHTML(BR[i])); g.appendChild(el); }); }; }

{ const st=document.createElement('style'); st.textContent=`
#skcam{margin-top:4px}#skcam .cmh{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;border-top:3px dashed var(--ink);padding-top:10px}
#skcam .cmh h3{margin:0;font:400 28px/1 var(--display);letter-spacing:1.5px;color:var(--violet);text-shadow:var(--tk);transform:rotate(-1deg)}
#skcam .cmh p{margin:0;flex:1;min-width:260px;font-size:12.5px;font-weight:600;color:var(--gris)}
#skcam .cmg{display:grid;grid-template-columns:repeat(3,minmax(200px,1fr));gap:14px;margin-top:8px}
#skcam .cmaf{position:relative;height:22px;border:2.5px solid var(--ink);border-radius:var(--r1);background:var(--paper2);margin:0 0 6px;overflow:hidden}
#skcam .cmaf i{position:absolute;left:0;top:0;bottom:0;background:var(--c);border-right:2.5px solid var(--ink)}
#skcam .cmaf b{position:absolute;left:8px;top:1px;font:400 17px/1 var(--display);letter-spacing:1px;text-shadow:var(--tk2);color:#fff}
#skcam .cmaf small{position:absolute;right:8px;top:3px;font-size:11px;font-weight:700;color:var(--ink)}
#skcam .cmfx{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:3px}
#skcam .cmfx li{font-size:11.5px;font-weight:600;line-height:1.25;color:var(--gris);padding:2px 6px;border-radius:4px;opacity:.6}
#skcam .cmfx li em{font-style:normal;font-weight:800;margin-right:5px;font-size:10px;border:1.5px solid currentColor;border-radius:3px;padding:0 3px}
#skcam .cmfx li.on{opacity:1;color:var(--ink);background:#e2f7d2;border:1.5px solid var(--ink)}#skcam .cmfx li.on.ct{background:#ffd9de}
@media (max-width:760px){#skcam .cmg{grid-template-columns:1fr}}
#phbody .cmcl{background:var(--raya),#ffd9de;border:3px solid var(--ink);padding:8px 12px;font-size:13px;font-weight:600}#phbody .cmcl b{font:400 20px/1 var(--display);letter-spacing:1px;color:var(--hot);margin-right:8px}
#phbody .ngc button[data-x="cmvm"]{margin-top:4px}`; document.head.appendChild(st); }
}
