/* ============ El negocio, parte 5: de las manos a jefe (docs/el-negocio.md) ============
   Pedido de Facu (diciembre 2026): «Tu rol: de las manos a jefe. Al principio imprimís, despegás y entregás vos; después lo hacen las máquinas y
   la gente, y vos decidís, comprás, negociás y salís a las misiones. Siempre podés meter mano».
   - Más gente por puesto: Yamila, segunda impresora (con Kevin y el fondo): trabaja a la par de él, sin pisarse (los trabajos se reservan).
   - Kiara, empaque y tienda online (con la mesa de empaquetado): embala los envíos y los deja en el canasto del correo, y atiende la tienda
     online: lo que hay en el depósito sale en el día; lo que no, lo pone en cola para imprimir y le avisa al cliente que tarda un poco más.
   - Encargados por área (Patricia, producción, ya estaba): Ramiro, logística (con el taller de al lado: rollos 10% más baratos, compra los
     pellets de la extrusora solo, Kiara embala más rápido) y Lorena, ventas (con la oficina: acepta sola los pedidos, la vidriera y la
     web venden 20% más seguido y negocia 5% más por pedido).
   - El tablero del jefe (pestaña «Jefe» de la compu): qué hacés vos y qué hace tu gente (las áreas del negocio y tu título, de «hacés todo
     vos» a «dueño»), qué falta, dónde se traba (cuántas cosas esperan en cada paso y cuánto tardan en salir) y dónde se pierde la plata
     (hoy y los últimos 7 días, con qué hacer).
   Estado: TY.jf = {max el mejor título, h [{d día, c {categoría: $}}] los últimos 7 días, hoy {categoría: $}}. */
{
const JF=window.__jefe={};
const S=()=>{ const s=TY.jf||(TY.jf={}); s.max=s.max||0; s.h=s.h||[]; s.hoy=s.hoy||{}; return s; };
JF.S=S;
const NG=()=>window.__negocio, NX=()=>window.__negro, PV=()=>window.__proveedor;
const $$=v=>(v<0?'-$':'$')+Math.abs(Math.round(v)).toLocaleString('es-AR');
const stage=()=>window.__empresa?window.__empresa.stage():0;
const T_=()=>window.__ty;
const hired=id=>!!TY.emp[id];

/* ---------- la gente nueva ---------- */
const NUEVOS=[
 {id:'impre2',n:'Yamila, impresora',d:'Trabaja a la par de Kevin en las impresoras de la casa: cargan, imprimen y despegan los dos, sin pisarse. Escucha cumbia con un solo auricular, «para estar atenta».',w:18,at:[.9,-.35,-2.3],
  why:()=>!hired('impre')?'Trabaja con Kevin: contratalo primero.':stage()<1?'Necesita el fondo (Empresa: la primera obra).':'',
  sp:{name:'Yamila',role:'empleado',fem:1,S:.97,skin:'#c98a5e',top:'#ff8c42',pants:'#2b2d42',shoes:'#f4f0dc',hair:'#2a1a12',hat:'long',ex:'phones'}},
 {id:'empaq',n:'Kiara, empaque y tienda online',d:'Embala los envíos, los deja en el canasto del correo y atiende la tienda online: lo que hay en el depósito sale en el día; lo que no, lo manda a imprimir.',w:16,at:[-.5,1.75,3],
  why:()=>!FURN.some(f=>f.def.pack)?'Necesita la mesa de empaquetado (Tienda, muebles).':'',
  sp:{name:'Kiara',role:'empleado',fem:1,S:.95,skin:'#f2c9a0',top:'#4cc9f0',pants:'#3a3d4d',shoes:'#15101f',hair:'#b5523b',hat:'bun',ex:'apron'}},
 {id:'logis',n:'Ramiro, encargado de logística',d:'Negocia los rollos 10% más baratos, compra los pellets de la extrusora antes de que se acaben y organiza el empaque: Kiara embala el doble de rápido. Anda siempre con el celular en altavoz.',w:22,at:[-4.2,-4.2,1.57],
  why:()=>stage()<2?'Necesita el taller de al lado.':'',
  sp:{name:'Ramiro',role:'empleado',S:1.03,belly:.2,skin:'#e3a77c',top:'#5d8fc4',pants:'#2b2d42',shoes:'#3a2a1a',hair:'#5a3a22',hat:'sides',ex:'mustache'}},
 {id:'ventas',n:'Lorena, encargada de ventas',d:'Contesta sola los pedidos que entran, la vidriera y la web venden 20% más seguido y negocia: cada pedido paga 5% más. Trabaja en la oficina de arriba.',w:24,at:[-392.0,-.9,-1.57],
  why:()=>stage()<3?'Necesita la oficina de arriba.':'',
  sp:{name:'Lorena',role:'empleado',fem:1,S:1.0,skin:'#d9a07a',top:'#ff4d6d',pants:'#15101f',shoes:'#15101f',hair:'#15101f',hat:'long',ex:'glasses'}}];
for(const e of NUEVOS) if(!EMPS.some(x=>x.id===e.id)) EMPS.push(e);
JF.NUEVOS=NUEVOS;
Object.assign(ECHAT,{impre2:['Kevin dice que la impresora le habla. A mí no me dice nada.','Yo despego, él cuenta el anime. Equipo.','¿Esta pieza es de alguien o la adoptamos?'],
  empaq:['Cinta, caja, cinta. Mi vida.','Este cliente pidió que se lo envuelva con amor. Le puse cinta de más.','Si el correo no viene, lo llevo yo. Mentira.'],
  logis:['El rollo está 10% menos. No preguntes cómo.','Tengo un primo en Don Rollo. Tengo primos en todos lados.','Los pellets llegan mañana. O pasado. Llegan.'],
  ventas:['Le subí el precio y me dio las gracias.','Contesté doce pedidos y un insulto.','Vender es escuchar. Y cobrar.']});
/* en la Agencia: cada uno dice qué necesita */
{ const ci=PANELS.changa.items; PANELS.changa.items=function(){ const L=ci.apply(this,arguments);
    for(const e of NUEVOS){ const it=L.find(x=>x.n===e.n); if(!it||TY.emp[e.id]) continue; const w=e.why(); if(w){ it.d=e.d+' Cobra $'+wage(e)+' por día. '+w; it.ok=()=>false; } } return L; }; }

/* ---------- Yamila: lo mismo que Kevin ---------- */
function yamTick(){ const e=EMPS.find(x=>x.id==='impre2'), c=e&&e.c, SJ=T_().SJ; if(!hired('impre2')||!c||c.dead||!CH.includes(c)||e.away) return; const j=SJ[e.id]; if(j&&!j.home) return;
  T_().kevPick(e); }

/* ---------- Kiara: el empaque y la tienda online ---------- */
const KTIME=()=>hired('logis')?1.4:2.8;
function packSpot(){ const t=packT(); if(!t) return null; const th=t.g.r[1]; return {x:t.x+sin(th)*.72,z:t.z+cos(th)*.72,fx:t.x,fz:t.z}; }
const enCanasto=o=>{ WEB.box.push(o); mailT=Math.min(mailT,10); };
function kiaraTick(){ const e=EMPS.find(x=>x.id==='empaq'), c=e&&e.c, t=T_(), SJ=t.SJ; if(!hired('empaq')||!c||c.dead||!CH.includes(c)||e.away) return; const j=SJ[e.id]; if(j&&!j.home) return;
  const sp=packSpot(); if(!sp) return;
  /* 1) los envíos terminados (si no está el cadete, que los lleva él) */
  if(!hired('cadete')){ const o=packNext(); if(o&&!t.sjClaimed('pk'+o.id))
    return t.sjGo(e,'pk'+o.id,[Object.assign({},sp,{t:KTIME(),bend:1,fn:c=>{ if(o.boxed||o.sent||!PH.list.includes(o)) return; o.boxed=1; o.sent=1; enCanasto(o); sfx.at('embala',c.root.p,{v:.7}); phSig=''; if(typeof psSync==='function') psSync(); JF.n.env++; }})]); }
  /* 2) la tienda online: lo que hay en el depósito sale; lo que no, a imprimir */
  for(const o of WEB.list){ if((o.state!=='new'&&o.state!=='cola')||t.sjClaimed('wb'+o.id)) continue; const k=o.pr.id+'|'+o.col, I=TY.inv||{};
    if((I[k]||0)>0) return t.sjGo(e,'wb'+o.id,[Object.assign({},sp,{t:KTIME(),bend:1,fn:c=>{ const I=TY.inv||{}; if((o.state!=='new'&&o.state!=='cola')||!WEB.list.includes(o)||!(I[k]>0)) return; I[k]--; if(!I[k]) delete I[k];
        o.state='mailed'; const i=WEB.list.indexOf(o); if(i>=0) WEB.list.splice(i,1); enCanasto(o); sfx.at('embala',c.root.p,{v:.7}); if(typeof invSync==='function') invSync(); if(typeof psSync==='function') psSync(); phSig=''; JF.n.web++; }})]);
    if(o.state==='new'){ o.state='cola'; o.left=Math.max(o.left,700); o.max=Math.max(o.max,700); encolaStk(k); JF.n.cola++; } }
  return false; }
/* sin Kiara, lo que estaba en cola vuelve a esperar al jugador */
function colaSuelta(){ if(hired('empaq')) return; for(const o of WEB.list) if(o.state==='cola') o.state='new'; }
/* un pedido de depósito de una pieza (como los del plan de producción) */
function encolaStk(k){ const q=k.split('|'), pr=PRODUCTS.find(p=>p.id===q[0]); if(!pr) return;
  let o=PH.list.find(x=>x.stk&&x.pr===pr&&x.col===q[1]); if(o){ o.qty+=1; } else { o={ph:1,id:PH.n++,nick:'Depósito',sp:CLIENTS[0],pr,col:q[1],col2:q[1],state:'acc',left:1e9,max:1e9,tut:false,shady:false,qty:1,done:0,inp:0,stk:1,val:0}; PH.list.push(o); } phSig=''; }
JF.n={env:0,web:0,cola:0,acc:0,pel:0}; JF.kiara=()=>kiaraTick(); JF._confirm=()=>{ confirmPlace(); return !placing; }; JF.yam=()=>yamTick();

/* ---------- los encargados ---------- */
{ const m=SKF.mat; SKF.mat=function(){ return m.apply(SKF,arguments)*(hired('logis')?.9:1); };
  const p=SKF.pay; SKF.pay=function(o){ return p.apply(SKF,arguments)*(hired('ventas')&&o&&!(o.pr&&o.pr.shady)?1.05:1); };
  const ng=NG(); if(ng&&ng.CH){ for(const id of ['vid','web']){ const D=ng.CH[id], dt=D.dt; D.dt=function(){ return dt.apply(D,arguments)*(hired('ventas')?.8:1); }; } } }
let lorT=0;
function lorena(dt){ if(!hired('ventas')) return; lorT-=dt; if(lorT>0) return; lorT=3;
  const n=PH.list.find(o=>o.state==='new'&&!o.shady&&!o.tut&&!(o.need&&typeof machN==='function'&&machN()<o.need));
  if(n&&PH.list.filter(o=>o.state==='acc'&&!o.stk).length<10){ n.state='acc'; TYC.onAcc(n); phSig=''; JF.n.acc++; } }
let ramT=0;
function ramiro(dt){ if(!hired('logis')) return; ramT-=dt; if(ramT>0) return; ramT=5; const P=PV(); if(!P||!P.exF()) return; const s=P.S();
  if(s.pel<1&&s.scr<3&&(window.__PCB||{}).pvpel){ const m0=money; window.__PCB.pvpel(); if(money<m0) JF.n.pel++; } }

/* ---------- las áreas: quién hace qué ---------- */
const lnLv=()=>(TY.ln&&TY.ln.lv)||0;
const AR=[
 ['Imprimir',()=>hired('impre')||lnLv()>=2,'Kevin, o el brazo de carga de la línea'],
 ['Despegar y guardar',()=>hired('impre')||lnLv()>=1,'Kevin, o la cinta de la línea'],
 ['Contestar pedidos',()=>hired('vende')||hired('impre')||hired('ventas'),'Susana, Kevin o Lorena'],
 ['Entregar en la ventana',()=>hired('vende'),'Susana'],
 ['Comprar filamento',()=>hired('compras')||!!(TY.up&&TY.up.repo),'Raúl, o la reposición de Don Rollo'],
 ['Envíos',()=>hired('cadete')||hired('empaq'),'El Bocha o Kiara'],
 ['Tienda online',()=>hired('empaq'),'Kiara'],
 ['Llenar el depósito',()=>hired('impre')&&!!NG()&&Object.values(NG().S().plan).some(v=>v>0),'Kevin con un plan de producción (Ventas)'],
 ['Limpieza y mantenimiento',()=>hired('limpia')||hired('tecnico'),'Norma o Rubén'],
 ['Seguridad',()=>hired('sereno')||!!TY.prot,'Don Aníbal, o protección'],
 ['Las cuentas',()=>hired('conta')||!!(TY.nx&&TY.nx.ct&&TY.nx.ct.norma),'Graciela (o Norma, la de la trastienda)']];
JF.AR=AR;
const TIT=[[0,'Hacés todo vos'],[2,'Tenés quien te dé una mano'],[5,'Encargado'],[8,'Jefe'],[10,'Dueño: el taller anda solo']];
const cubiertas=()=>AR.filter(a=>a[1]()).length;
const titulo=n=>{ let t=0; TIT.forEach((x,i)=>{ if(n>=x[0]) t=i; }); return t; };
JF.cubiertas=cubiertas; JF.titulo=()=>TIT[titulo(cubiertas())][1];
function ascenso(){ const s=S(), t=titulo(cubiertas()); if(t>s.max){ s.max=t; if(t>=1){ toast('Ahora sos: '+TIT[t][1]+'. Mirá el tablero en la compu (pestaña Jefe).',false,4200); sfx.n('marimba',[0,4,7],.12,{v:.8}); } } }

/* ---------- qué falta ---------- */
function falta(){ const L=[], A=PH.list.filter(o=>o.state==='acc'&&!o.made&&!o.tut&&pend(o)>0), add=(lv,t,f)=>L.push({lv,t,f});
  const nf={}; for(const o of A) if((STOCK[o.col]||0)<needF(o)) nf[o.col]=(nf[o.col]||0)+1;
  for(const c in nf) add(2,'Falta filamento '+COLN[c].toLowerCase()+' para '+nf[c]+(nf[c]>1?' pedidos':' pedido'),hired('compras')?'Raúl lo va a buscar si hay plata':'Comprá en la Tienda, o contratá a Raúl (Agencia)');
  const late=PH.list.filter(o=>o.late&&o.state==='acc').length; if(late) add(2,late+(late>1?' pedidos atrasados: pagan menos':' pedido atrasado: paga menos'),'Más impresoras, o alguien que imprima mientras no estás');
  const nw=PH.list.filter(o=>o.state==='new'&&!o.tut).length+WEB.list.filter(o=>o.state==='new').length; if(nw) add(1,nw+(nw>1?' pedidos esperan respuesta':' pedido espera respuesta'),'Contestalos en la compu, o que lo haga Susana, Kevin o Lorena');
  const U=FURN.filter(f=>f.u&&f.u.m), fl=U.filter(f=>f.u.st==='fail').length+((P.state==='failed'||P.state==='waste')&&PR.vis?1:0), dn=U.filter(f=>f.u.st==='done').length+(P.state==='done'?1:0);
  if(fl) add(2,fl+(fl>1?' impresoras con espagueti':' impresora con espagueti'),'Limpiala, o que la limpie Kevin o Norma');
  if(dn) add(1,dn+(dn>1?' piezas terminadas sin despegar':' pieza terminada sin despegar'),'Despegala, o contratá a Kevin');
  const idle=U.filter(f=>f.u.st==='idle').length; if(idle&&A.length&&!hired('impre')) add(1,idle+(idle>1?' impresoras paradas':' impresora parada')+' con trabajo pendiente','Kevin las hace andar solo');
  const iv=T_().invN?T_().invN():0, ic=T_().invCap?T_().invCap():0; if(ic&&iv>=ic) add(1,'El depósito está lleno ('+iv+')','Más canales de venta (Ventas) o más estanterías de depósito');
  const env=PH.list.filter(o=>o.dlv!=null&&!o.story&&o.made&&o.state==='acc'&&!o.boxed&&!o.sent&&!o.cad).length; if(env&&!hired('cadete')&&!hired('empaq')) add(1,env+(env>1?' envíos para embalar':' envío para embalar'),'Embalalos en la mesa, o contratá a Kiara o al Bocha');
  const p=PV(); if(p&&p.exF&&p.exF()&&p.estado()==='sin pellets') add(1,'La extrusora está parada: sin pellets','Comprá pellets en Ventas, o que los compre Ramiro');
  const x=NX(); if(x){ const s=x.S(), c=x.calor(); if(c>=60) add(2,'Calor '+c+': te están buscando','Lavá la negra, bajá lo trucho o arreglá con El Capo (Trastienda)'); else if(s.neg>=300) add(1,'Tenés '+$$(s.neg)+' en negro sin lavar','Lavala de a poco en la Trastienda'); }
  if(money<TYC.costs()) add(2,'No llegás a los gastos de mañana ('+$$(TYC.costs())+')','Cobrá pedidos, vendé lo del depósito o achicá el equipo');
  if(sus>=3) add(1,'Sospecha '+sus+'/5','Menos encargos turbios, o un abogado');
  return L.sort((a,b)=>b.lv-a.lv); }
JF.falta=falta;

/* ---------- dónde se traba: lo que espera en cada paso ---------- */
function traba(){ const dentro=PH.list.filter(o=>!o.tut), mach=[]; if(PR.vis&&PM) mach.push(PM); for(const f of FURN) if(f.u&&f.u.m) mach.push(f.u.m); for(const u of (typeof FARM!=='undefined'?FARM:[])) if(u.m) mach.push(u.m);
  const at=hired('impre')||lnLv()>=2, ppm=mach.reduce((a,m)=>a+60/(PRINT_TIME*(m.time||1)),0)*(at?1:.5)*(hired('impre2')?1.15:1);
  const st=[
   ['Pedidos sin contestar',dentro.filter(o=>o.state==='new').length+WEB.list.filter(o=>o.state==='new').length,(hired('vende')||hired('impre')||hired('ventas'))?4:1.5,'Que conteste alguien: Susana, Kevin o Lorena'],
   ['Piezas por imprimir',dentro.filter(o=>o.state==='acc'&&!o.made).reduce((a,o)=>a+Math.max(0,pend(o)),0),Math.max(.1,ppm),'Más impresoras, o que estén siempre atendidas'],
   ['Para despegar o limpiar',FURN.filter(f=>f.u&&f.u.m&&(f.u.st==='done'||f.u.st==='fail')).length+(P.state==='done'||P.state==='failed'||P.state==='waste'?1:0),hired('impre')?6*(hired('impre2')?2:1):2,'Kevin (y Yamila) despegan solos'],
   ['Para entregar o enviar',dentro.filter(o=>o.state==='acc'&&o.made&&!o.stk&&!o.sent&&!o.cad).length,(hired('vende')?3:1.2)+((hired('cadete')||hired('empaq'))?3:0),'Susana en la ventana; Kiara o el Bocha con los envíos'],
   ['En el depósito para vender',T_().invN?T_().invN():0,(()=>{ const n=NG(); if(!n) return .5; let r=0; for(const id of ['vid','web']) if(n.CH[id].ok()) r+=60/n.CH[id].dt(); return Math.max(.2,r); })(),'Mejorá los canales o la publicidad (Ventas)']];
  const R=st.map(([n,q,r,f])=>({n,q,r:+r.toFixed(2),min:q/r,f})); let mx=null; for(const x of R) if(x.q>0&&(!mx||x.min>mx.min)) mx=x;
  return {R,mx}; }
JF.traba=traba;

/* ---------- dónde se pierde plata ---------- */
const TIPS={'Sueldos':'¿Hace falta todo el equipo? Cada uno tiene que pagar su sueldo con lo que hace.','Alquiler':'Comprar la casa (Inmobiliaria) lo saca para siempre.','Fallas':'Rubén (mantenimiento), Patricia o impresoras mejores fallan menos.',
  'Pedidos sin contestar':'Lorena o Susana los contestan antes de que se vayan.','Atrasos':'Más impresoras, o alguien que imprima cuando no estás.','Color equivocado':'Tené rollos de todos los colores: Raúl.',
  'Clientes que se fueron':'Que alguien atienda la ventana: Susana.','Multas':'Menos turbio; Graciela (contadora) y un abogado bajan las multas.','Redadas':'Menos calor, o El Capo.','Lavado':'Norma cobra la mitad de comisión.',
  'Pedidos web vencidos':'Kiara los manda a imprimir y les avisa a los clientes.','Luz':'Las industriales gastan más: que no estén paradas.','Contratos':'Tené rollos CAPA de sobra antes del día de entrega.','Garantías':'«Garantía en regla» (Proveedor).','Rentas':'No lavar más que el cupo del día.','Recargo de la protección':'Tené negra guardada para la cuota.'};
const catOf=l=>{ const s=String(l).replace(/\s*\(.*$/,'').trim(); if(/^Luz/.test(s)) return 'Luz'; if(/^Sueldo/.test(s)) return 'Sueldos'; if(/^Alquiler/.test(s)) return 'Alquiler'; return s; };
function pierde(cat,v){ v=Math.round(v); if(!(v>0)) return; const h=S().hoy; h[cat]=(h[cat]||0)+v; }
window.__jfLoss=pierde; JF.pierde=pierde;
/* fallas, atrasos, color equivocado, pedidos que se van, clientes que se van, multas */
let fl0=null;
const fallaC=()=>Math.round(rollP(10)/ROLL)+3;
function fallas(){ const n=(TY.stats&&TY.stats.fails)||0; if(fl0==null){ fl0=n; return; } if(n>fl0) pierde('Fallas',(n-fl0)*fallaC()); fl0=n; }
{ const op=TYC.onPaid; TYC.onPaid=function(o,amt){ const r=op.apply(TYC,arguments); if(o&&!o.stk&&!o.gear){ const v=TYC.val?TYC.val(o)*(o.qty||1):0; if(o.late) pierde('Atrasos',v*.5); else if(o.wrong) pierde('Color equivocado',v*.5); } return r; }; }
{ const lo=TYC.lost; TYC.lost=function(o){ if(o&&!o.shady&&!o.tut) pierde('Pedidos sin contestar',TYC.val(o)*(o.qty||1)); return lo.apply(TYC,arguments); }; }
{ const cw=cancelWeb; cancelWeb=function(o,why){ if(why&&o) pierde('Pedidos web vencidos',o.price||0); return cw.apply(this,arguments); }; }
{ const lc=loseCustomer; loseCustomer=function(c,line){ if(c&&c.order&&!c.order.shady) pierde('Clientes que se fueron',TYC.val?TYC.val(c.order):15); return lc.apply(this,arguments); }; }
{ const fm=fineMoney; fineMoney=function(n){ pierde('Multas',Math.round(n*SKF.fine())); return fm.apply(this,arguments); }; }
/* los gastos del día (sueldos, alquiler, luz…): se anotan al cerrar */
let lastRows=null;
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const r=dc.apply(TYC,arguments); lastRows=r.rows.slice(); if(r.rent>0) lastRows.push(['Alquiler','-$'+r.rent,true]); if(r.luz>0) lastRows.push(['Luz','-$'+r.luz,true]); return r; }; }
{ const nd=TYC.newDay; TYC.newDay=function(){ const s=S(), c=Object.assign({},s.hoy);
    if(lastRows) for(const w of lastRows){ if(!w[2]) continue; const v=+String(w[1]).replace(/[^\d]/g,''); if(v>0){ const k=catOf(w[0]); c[k]=(c[k]||0)+v; } }
    lastRows=null; s.h.push({d:CLK.day,c}); while(s.h.length>7) s.h.shift(); s.hoy={};
    const r=nd.apply(TYC,arguments);
    if(TUT.done){ const n=cubiertas(); const el=$('dayl'); if(el&&n) el.insertAdjacentHTML('beforeend','<p>Tu gente cubre '+n+' de '+AR.length+' áreas del negocio: <b>'+TIT[titulo(n)][1]+'</b>.</p>'); }
    return r; }; }
function perdidas(){ const s=S(), sem={}; for(const e of s.h) for(const k in e.c) sem[k]=(sem[k]||0)+e.c[k]; for(const k in s.hoy) sem[k]=(sem[k]||0)+s.hoy[k];
  return Object.keys(sem).map(k=>({k,hoy:s.hoy[k]||0,sem:sem[k],tip:TIPS[k]||''})).sort((a,b)=>b.sem-a.sem); }
JF.perdidas=perdidas;

/* ---------- el tic ---------- */
let jT=0, pT=0;
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return;
    lorena(dt); ramiro(dt);
    jT-=dt; if(jT<=0){ jT=.7; if(!FIGHT&&!G.on){ yamTick(); kiaraTick(); } }
    pT-=dt; if(pT<=0){ pT=1; fallas(); colaSuelta(); ascenso(); } }; }

/* ---------- la pestaña Jefe de la compu ---------- */
const LVC=['#2ec4b6','#ffb703','#ff4d6d'];
function html(){ const n=cubiertas(), t=titulo(n), F=falta(), TR=traba(), PD=perdidas(); let h='';
  /* quién hace qué */
  h+='<div class="po emp-wide jf"><div class="poh"><span>De las manos a jefe</span><span>'+n+' de '+AR.length+' áreas a cargo de tu gente</span></div>';
  h+='<div class="jftit">'+TIT.map((x,i)=>'<i class="'+(i<=t?'on':'')+(i===t?' cur':'')+'">'+x[1]+'</i>').join('')+'</div>';
  h+='<div class="jfar">'+AR.map(a=>{ const on=a[1](); return '<div class="'+(on?'on':'')+'"><b>'+a[0]+'</b><small>'+(on?'Lo hace tu gente':'Lo hacés vos · '+a[2])+'</small></div>'; }).join('')+'</div>';
  h+='<p class="eqtip">Siempre podés meter mano: lo que hagas vos se suma a lo que hace tu gente.</p></div>';
  /* qué falta */
  h+='<div class="po emp-wide jf"><div class="poh"><span>Qué falta</span><span>'+(F.length?F.length+(F.length>1?' cosas':' cosa'):'nada urgente')+'</span></div>';
  h+=F.length?'<ul class="jfal">'+F.map(a=>'<li style="--c:'+LVC[a.lv]+'"><b>'+a.t+'</b><small>'+a.f+'</small></li>').join('')+'</ul>':'<p class="eqtip">Todo en orden. Aprovechá para salir a hacer una misión.</p>';
  h+='</div>';
  /* dónde se traba */
  const mxm=Math.max(1,...TR.R.map(x=>x.min));
  h+='<div class="po emp-wide jf"><div class="poh"><span>Dónde se traba</span><span>'+(TR.mx?'el cuello de botella: '+TR.mx.n.toLowerCase():'no se traba nada')+'</span></div><div class="jftr">';
  for(const x of TR.R) h+='<div class="'+(TR.mx===x?'mx':'')+'"><span>'+x.n+'</span><b>'+x.q+'</b><i style="width:'+Math.max(x.q?4:0,Math.min(100,x.min/mxm*100)).toFixed(0)+'%"></i><small>'+(x.q?'sale en ~'+(x.min<1?'menos de 1':Math.round(x.min))+' min':'vacío')+'</small></div>';
  h+='</div>'+(TR.mx?'<p class="eqtip"><b>'+TR.mx.n+':</b> '+TR.mx.f+'.</p>':'')+'</div>';
  /* dónde se pierde plata */
  const tot=PD.reduce((a,x)=>a+x.sem,0);
  h+='<div class="po emp-wide jf"><div class="poh"><span>Dónde se pierde plata</span><span>últimos 7 días: '+$$(tot)+'</span></div>';
  if(PD.length){ const mx=Math.max(1,...PD.map(x=>x.sem)); h+='<div class="jfpl">'+PD.slice(0,8).map(x=>'<div><span>'+x.k+'<small>'+x.tip+'</small></span><i style="width:'+Math.max(3,x.sem/mx*100).toFixed(0)+'%"></i><b>'+$$(x.sem)+'</b><em>hoy '+$$(x.hoy)+'</em></div>').join('')+'</div>'; }
  else h+='<p class="eqtip">Todavía no hay números: se anotan día a día.</p>';
  h+='</div>';
  return h; }
JF.html=html;
{ const TB=document.querySelector('#phone .phtabs'), tab=document.createElement('button'); tab.type='button'; tab.id='ptJefe'; tab.dataset.pt='jefe'; tab.textContent='Jefe'; tab.hidden=true;
  const emp=$('ptEmp'); if(emp) TB.insertBefore(tab,emp); else TB.appendChild(tab);
  const pc=()=>!!(window.__pcx&&window.__pcx.on);
  const dp=drawPhone; drawPhone=function(){ const on=pc()&&TUT.done, want=phTab==='jefe'&&on; if(phTab==='jefe'&&!on) phTab='ped'; if(want) phTab='neg'; dp(); if(want) phTab='jefe';
    tab.hidden=!on; tab.classList.toggle('al',on&&!want&&falta().some(a=>a.lv===2));
    if(want){ for(const b of TB.querySelectorAll('button')) b.classList.toggle('on',b===tab); $('phbody').innerHTML=html(); } else tab.classList.remove('on'); };
  JF.tab=tab; }
setInterval(()=>{ if(phOpen&&phTab==='jefe'&&!document.querySelector('#phbody :focus')) drawPhone(); },3000);

{ const st=document.createElement('style'); st.textContent=`
#phone .phtabs #ptJefe.al{position:relative}#phone .phtabs #ptJefe.al::after{content:'!';position:absolute;right:-6px;top:-8px;width:18px;height:18px;border-radius:50%;background:var(--hot);color:#fff;border:2px solid var(--ink);font:400 13px/16px var(--display)}
#phbody .jf .jftit{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}
#phbody .jf .jftit i{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 9px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper2);opacity:.55}
#phbody .jf .jftit i.on{opacity:1;background:#e2f7d2}#phbody .jf .jftit i.cur{background:var(--sun);box-shadow:3px 3px 0 var(--ink);font:400 16px/1.1 var(--display);letter-spacing:.8px;transform:rotate(-1.5deg)}
#phbody .jf .jfar{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px}
#phbody .jf .jfar>div{padding:5px 8px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper2)}#phbody .jf .jfar>div.on{background:#e2f7d2}
#phbody .jf .jfar b{display:block;font-size:12.5px}#phbody .jf .jfar small{display:block;font-size:10.5px;font-weight:600;color:var(--gris)}
#phbody .jf .jfal{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:5px}
#phbody .jf .jfal li{border:2px solid var(--ink);border-left:9px solid var(--c);border-radius:var(--r1);background:var(--paper);padding:5px 9px}
#phbody .jf .jfal b{display:block;font-size:13px}#phbody .jf .jfal small{font-size:11px;font-weight:600;color:var(--gris)}
#phbody .jf .jftr{display:flex;flex-direction:column;gap:4px;margin-top:6px}
#phbody .jf .jftr>div{display:grid;grid-template-columns:170px 34px 1fr 110px;align-items:center;gap:8px;font-size:12px;font-weight:600;padding:2px 4px;border-radius:4px}
#phbody .jf .jftr>div.mx{background:#ffd9de;outline:2px solid var(--ink)}#phbody .jf .jftr b{text-align:right;font:400 17px/1 var(--display)}
#phbody .jf .jftr i{height:12px;border:2px solid var(--ink);border-radius:3px;background:var(--teal)}#phbody .jf .jftr .mx i{background:var(--hot)}#phbody .jf .jftr small{color:var(--gris)}
#phbody .jf .jfpl{display:flex;flex-direction:column;gap:5px;margin-top:6px}
#phbody .jf .jfpl>div{display:grid;grid-template-columns:minmax(180px,1.4fr) 1fr 70px 70px;align-items:center;gap:8px;font-size:12.5px;font-weight:700}
#phbody .jf .jfpl small{display:block;font-size:10.5px;font-weight:600;color:var(--gris)}#phbody .jf .jfpl i{height:12px;border:2px solid var(--ink);border-radius:3px;background:var(--hot)}
#phbody .jf .jfpl b{text-align:right}#phbody .jf .jfpl em{font-style:normal;font-size:11px;color:var(--gris);text-align:right}`; document.head.appendChild(st); }
}
