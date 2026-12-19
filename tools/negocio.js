/* ============ El negocio, parte 1: el motor (docs/el-negocio.md) ============
   Pedido de Facu (diciembre 2026): «el juego es un incremental, esa es su idea principal y fuerte». La rueda:
   máquinas → piezas → depósito → canales de venta → plata → más máquinas, gente, local.
   - Canales de venta del depósito (TY.inv): vidriera (en horario de local), tienda online (desde el día 2) y mayorista (desde el taller,
     una vez por día). Cada uno se mejora por niveles (TY.ng.c) y la publicidad los empuja a todos.
   - Plan de producción (TY.ng.plan: 'producto|color' → cuántas tener siempre): repone el depósito con pedidos de depósito; los imprime
     quien atienda las máquinas (Kevin, Mirta, la línea) o vos desde la pantallita de la impresora.
   - Escalones de impresoras: cada etapa de la empresa abre un escalón de la tienda.
   - Luz: cada impresora gasta por día (más las grandes).
   - Ritmo: cuánto entra por hora y por dónde (pestaña Ventas de la compu).
   - Mientras no estabas: al volver, el negocio produjo y vendió hasta 8 horas a la mitad del ritmo, con un resumen.
   Estado: TY.ng = {plan, pc (color elegido por producto), c: {vid, web, may, pub}, ts (cuándo se guardó), v: {vid, web, may} vendidas, mayD}. */
{
const NG=window.__negocio={};
const S=()=>{ const s=TY.ng||(TY.ng={}); s.plan=s.plan||{}; s.pc=s.pc||{}; s.c=Object.assign({vid:0,web:0,may:0,pub:0},s.c||{}); s.v=Object.assign({vid:0,web:0,may:0},s.v||{}); return s; };
const EMPR=()=>window.__empresa, stage=()=>EMPR()?EMPR().stage():0;
const $$=v=>(v<0?'-$':'$')+Math.abs(Math.round(v)).toLocaleString('es-AR');

/* ---------- escalones de impresoras ---------- */
const TIER={cacharro:0,fender:0,culebra:0,boron:0,neptuno:0,magma:1,bambula:1,prosa:2,carbon:2,ultima:3};
const TIERN=['Hogareñas','Prosumer','Profesionales','Industriales'], TIERE=['el cuarto','el fondo','el taller de al lado','la fábrica de la manzana'], TSTG=[0,1,2,4];
const tierOf=m=>TIER[m.id]==null?0:TIER[m.id];
NG.TIER=TIER; NG.tierOf=tierOf;
NG.tierOk=m=>m.owned||m.st||TSTG[tierOf(m)]<=stage();
{ const ds=drawShop; drawShop=function(){ ds.apply(this,arguments); if(shopMode==='web'||shopTab!=='imp') return;
    const cards=[...document.querySelectorAll('#cards .card')], vis=PRINTERS.filter(m=>!(m.st&&!m.owned));
    cards.forEach((c,k)=>{ const m=vis[k]; if(!m||c.querySelector('.ngt')) return; const t=tierOf(m), ok=NG.tierOk(m), h=c.querySelector('h3');
      if(h) h.insertAdjacentHTML('afterend','<p class="ngt t'+t+'">'+TIERN[t]+(ok?'':' · bloqueada')+'</p>'); if(ok) return;
      c.classList.add('nglk'); const b=c.querySelector('button'); if(b&&!b.dataset.so&&!b.dataset.sw){ b.removeAttribute('data-i'); b.disabled=true; b.textContent='Se abre con '+TIERE[t]; } }); }; }

/* ---------- la luz de cada máquina ---------- */
const LUZ=[.5,.8,1.2,2];
function luzDia(){ let v=0; for(const f of FURN) if(f.def.unit) v+=LUZ[tierOf(f.def.unit)]; return Math.round(v); }
NG.luz=luzDia;
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const r=dc.apply(TYC,arguments), v=luzDia(); if(v>0){ r.extra+=v; r.rows.push(['Luz de las impresoras ('+huN()+')','-$'+v,true]); } return r; };
  const co=TYC.costs; TYC.costs=function(){ return co.apply(TYC,arguments)+luzDia(); }; }

/* ---------- los canales de venta ---------- */
const CH={
  vid:{n:'Vidriera',d:'La gente que pasa por la puerta compra lo que tenés en el depósito. En horario de local, desde el día 2.',
    up:'Vidriera más linda: más gente se para a mirar.',max:5,p:l=>Math.round(60*Math.pow(2.2,l)),ok:()=>CLK.day>=2,why:'desde el día 2',
    k:1, dt:()=>40*Math.pow(.8,S().c.vid)/(1+.12*(TY.rep-2.5))/(TY.local?1.8:1)},
  web:{n:'Tienda online',d:'Vende de a una por el correo, a toda hora. Desde el día 2.',up:'Mejores fotos y envío más barato.',max:5,p:l=>Math.round(90*Math.pow(2.2,l)),
    ok:()=>CLK.day>=2,why:'desde el día 2',k:1.1, dt:()=>70*Math.pow(.8,S().c.web)*Math.pow(.8,rk('online'))*(TY.emp.cm?.75:1)},
  may:{n:'Mayorista',d:'Una distribuidora se lleva un lote grande por día, a 65% del precio. Vacía el depósito cuando producís mucho.',up:'Contratos más grandes: lotes más grandes.',
    max:4,p:l=>Math.round(500*Math.pow(2,l)),ok:()=>stage()>=2,why:'con el taller de al lado',k:.65,lote:()=>8+S().c.may*8}};
const PUB={n:'Publicidad',d:'Carteles, radio y redes: todos los canales venden más seguido y llegan más pedidos.',max:5,p:l=>Math.round(120*Math.pow(2.4,l))};
NG.CH=CH; NG.PUB=PUB;
const pubK=()=>1+.25*S().c.pub;
{ const ok=TYC.ordK; TYC.ordK=function(){ return ok.apply(TYC,arguments)/(1+.12*S().c.pub); }; }
/* cuánto paga una pieza por un canal */
function precio(pr,c,ch){ return Math.max(1,Math.round(pr.price*(c===LOCKC?1.15:1)*CH[ch].k*(1+.2*rk('slicer'))*(1+.06*(TY.rep-2.5))*(ch==='vid'?(1+.08*rk('labia'))*(TY.local?1.1:1):1)*(ch==='web'?(1+.2*rk('online')):1))-(ch==='web'?2:0)); }
NG.precio=precio;
/* lo trucho (shady) no sale por la vidriera ni por la web: lo vende el puesto del Turco (negro.js) */
const invKeys=()=>Object.keys(TY.inv||{}).filter(k=>TY.inv[k]>0&&!(prOf(k)||{}).shady);
const prOf=k=>PRODUCTS.find(p=>p.id===k.split('|')[0]);
/* el registro del ritmo: lo que entró en los últimos 10 minutos (tiempo de verdad) */
const RT=NG.RT=[]; const WIN=600;
function anota(ch,v,n){ RT.push([performance.now()/1000,ch,v,n||1]); const t0=performance.now()/1000-WIN; while(RT.length&&RT[0][0]<t0) RT.shift(); }
NG.anota=anota;
function vende(ch,n,quiet){ const I=TY.inv; if(!I) return 0; let tot=0, q=0;
  for(let i=0;i<n;i++){ const K=invKeys(); if(!K.length) break; K.sort((a,b)=>I[b]-I[a]); const k=K[0], pr=prOf(k); if(!pr){ delete I[k]; continue; }
    I[k]--; if(!I[k]) delete I[k]; tot+=precio(pr,k.split('|')[1],ch); q++; }
  if(!q) return 0; money+=tot; bump(); __DAY.earn+=tot; __DAY.sales+=q; TY.stats.earn+=tot; S().v[ch]+=q; gainXP(Math.round(tot*.35)); anota(ch,tot,q);
  invSync(); if(typeof psSync==='function') psSync(); phSig='';
  if(!quiet){ PEND[ch]=(PEND[ch]||0)+tot; PENDN[ch]=(PENDN[ch]||0)+q; }
  return tot; }
NG.vende=vende;
const PEND={}, PENDN={}; let pendT=0;
function avisos(dt){ pendT-=dt; if(pendT>0) return; pendT=12; for(const ch in PEND){ if(!PEND[ch]) continue; toast(CH[ch].n+': vendiste '+PENDN[ch]+' · +$'+PEND[ch],false,2600); PEND[ch]=0; PENDN[ch]=0; if(!ZONE) sfx.p('caja_reg',{v:.35}); } }
const T=NG.T={vid:8,web:12}; NG.S=S;
function canales(dt){ const s=S();
  if(isOpen()&&CH.vid.ok()){ T.vid-=dt*pubK(); if(T.vid<=0){ T.vid=CH.vid.dt()*(.6+Math.random()*.8); vende('vid',1); } }
  if(CH.web.ok()){ T.web-=dt*pubK(); if(T.web<=0){ T.web=CH.web.dt()*(.6+Math.random()*.8); vende('web',1); } }
  if(CH.may.ok()&&s.c.may>0&&CLK.min>=660&&s.mayD!==CLK.day){ s.mayD=CLK.day; const n=Math.min(CH.may.lote(),invN()); if(n>=3){ const v=vende('may',n,true); toast('La distribuidora se llevó '+n+' piezas: +$'+v,false,3600); sfx.p('billetes'); } } }

/* ---------- el plan de producción ---------- */
const COLS=()=>(typeof SHELFA==='function'?SHELFA():FILA).filter(c=>typeof colOn!=='function'||colOn(c));
const prods=()=>LEGAL.filter(p=>(p.lv||1)<=SK.lv);
NG.prods=prods;
const colDe=id=>{ const s=S(), L=COLS(); return s.pc[id]&&L.includes(s.pc[id])?s.pc[id]:L[0]; };
function encola(k,n){ const q=k.split('|'), pr=PRODUCTS.find(p=>p.id===q[0]); if(!pr||n<=0) return;
  let o=PH.list.find(x=>x.stk&&x.pr===pr&&x.col===q[1]); if(o) o.qty+=n; else { o={ph:1,id:PH.n++,nick:'Depósito',sp:CLIENTS[0],pr,col:q[1],col2:q[1],state:'acc',left:1e9,max:1e9,tut:false,shady:false,qty:n,done:0,inp:0,stk:1,val:0,plan:1}; PH.list.push(o); } phSig=''; }
function reponer(){ const s=S(); let free=invCap()-invN()-stkQ(); if(free<=0) return;
  for(const k in s.plan){ const want=s.plan[k]; if(!(want>0)) continue; const have=(TY.inv||{})[k]||0, q=k.split('|'), pr=PRODUCTS.find(p=>p.id===q[0]);
    const cola=PH.list.filter(o=>o.stk&&o.pr===pr&&o.col===q[1]).reduce((a,o)=>a+o.qty-(o.done||0),0), falta=Math.min(want-have-cola,free);
    if(falta>0){ encola(k,falta); free-=falta; } if(free<=0) break; } }
NG.reponer=reponer;
const planN=()=>Object.values(S().plan).reduce((a,b)=>a+(b||0),0);

/* ---------- quién atiende las máquinas (para el ritmo y para lo de cuando no estás) ---------- */
function atendidas(){ const L=[], ln=(TY.ln&&TY.ln.lv)||0, LN=window.__linea, nave=LN&&LN.naveU?LN.naveU():[];
  if(TY.emp.impre&&PR.vis&&PM) L.push(PM);
  for(const f of FURN) if(f.def.unit&&(TY.emp.impre||(ln>=2&&nave.includes(f)))) L.push((f.u&&f.u.m)||f.def.unit);
  if(TY.emp.opera&&TY.galpon) for(const u of FARM) if(u.m) L.push(u.m);
  return L; }
NG.atendidas=atendidas;
/* piezas por segundo que pueden salir de una máquina atendida */
const pps=m=>(1-Math.min(.6,failP(m)))*TYC.spdK()*SKF.spd()/(PRINT_TIME*(m.time||1));

/* ---------- el ritmo ---------- */
function ritmo(){ const now=performance.now()/1000, t0=now-WIN; let v=0, q=0; const by={};
  for(const r of RT) if(r[0]>=t0){ v+=r[2]; q+=r[3]; by[r[1]]=(by[r[1]]||0)+r[2]; }
  const span=Math.max(60,Math.min(WIN,now-(RT.length?RT[0][0]:now))), k=3600/span; const o={h:v*k,q:q*k,by:{}}; for(const c in by) o.by[c]=by[c]*k; return o; }
NG.ritmo=ritmo;
{ const op=TYC.onPaid; TYC.onPaid=function(o,amt){ const r=op.apply(TYC,arguments); if(!o.stk&&amt>0) anota(o.web?'pweb':'ped',amt,o.qty||1); return r; }; }

/* ---------- mientras no estabas ---------- */
const OFF_MAX=8*3600, OFF_K=.5;
function offline(sec){ const s=S(), M=atendidas(), plan=Object.entries(s.plan).filter(e=>e[1]>0), I=TY.inv||(TY.inv={}), r={sec,prod:0,vend:0,plata:0,fil:0,gasto:0,by:{}};
  const cap=Object.fromEntries(['vid','web'].map(c=>[c,CH[c].ok()?sec*OFF_K*pubK()/CH[c].dt()*(c==='vid'?11/24:1):0]));
  const vendible=Math.floor(cap.vid+cap.web);
  let fab=Math.floor(M.reduce((a,m)=>a+pps(m),0)*sec*OFF_K);
  if(!plan.length) fab=0;
  const rep=!!(TY.emp.compras||(TY.up&&TY.up.repo)), fil=Object.values(STOCK).reduce((a,b)=>a+(b||0),0);
  fab=Math.min(fab,vendible+Math.max(0,invCap()-invN()));
  if(!rep) fab=Math.min(fab,fil);
  /* lo fabricado entra al depósito repartido según el plan */
  const tot=plan.reduce((a,e)=>a+e[1],0); let puesto=0;
  for(let i=0;i<plan.length&&fab>0;i++){ const [k,w]=plan[i], n=i===plan.length-1?fab-puesto:Math.round(fab*w/tot); if(n<=0) continue; I[k]=(I[k]||0)+n; puesto+=n; }
  r.prod=puesto;
  /* el filamento: se gasta del estante y, si hay quien compre, se repone */
  let gastar=puesto; for(const c of Object.keys(STOCK)){ if(gastar<=0) break; const t=Math.min(STOCK[c]||0,gastar); STOCK[c]-=t; gastar-=t; }
  if(gastar>0&&rep){ r.fil=Math.round(gastar/ROLL*rollP(12)); }
  /* lo que se vende, canal por canal */
  for(const c of ['vid','web']){ const n=Math.floor(cap[c]); if(n<=0) continue; const ks=invKeys; let q=0, v=0;
    for(let i=0;i<n;i++){ const K=ks(); if(!K.length) break; K.sort((a,b)=>I[b]-I[a]); const k=K[0], pr=prOf(k); I[k]--; if(!I[k]) delete I[k]; if(!pr) continue; v+=precio(pr,k.split('|')[1],c); q++; }
    r.by[c]=[q,v]; r.vend+=q; r.plata+=v; s.v[c]+=q; }
  /* lo que se gastó: la mitad de lo de todos los días por el tiempo que pasó (un día del juego son 800 s) */
  r.gasto=Math.round(TYC.costs()*sec/800*OFF_K)+r.fil;
  r.neto=Math.max(0,r.plata-r.gasto);
  if(invN()>invCap()) for(const k of Object.keys(I)){ while(invN()>invCap()&&I[k]>0){ I[k]--; } if(!I[k]) delete I[k]; }
  money+=r.neto; TY.stats.earn+=r.neto; return r; }
NG.offline=offline;
const hm=s=>{ const h=Math.floor(s/3600), m=Math.floor(s%3600/60); return (h?h+' h ':'')+m+' min'; };
function resumen(r,real){ const L=[];
  L.push('<p>Estuviste afuera '+hm(real)+(real>OFF_MAX?' (el negocio trabaja solo hasta 8 horas)':'')+'. Sin vos, todo anduvo a media máquina.</p>');
  const kv=(a,b)=>'<div class="kv"><span>'+a+'</span><span>'+b+'</span></div>';
  L.push(kv('Máquinas atendidas',atendidas().length+(atendidas().length?'':' · contratá a Kevin para que imprima sin vos')));
  L.push(kv('Piezas fabricadas',r.prod+(planN()?'':' · armá el plan de producción en la compu, pestaña Ventas')));
  for(const c in r.by) L.push(kv(CH[c].n,r.by[c][0]+' vendidas · '+$$(r.by[c][1])));
  L.push(kv('Gastos (sueldos, luz, alquiler, filamento)','-'+$$(r.gasto)));
  L.push(kv('<b>Ganancia</b>','<b>'+$$(r.neto)+'</b>'));
  if(r.plata<r.gasto) L.push('<p>No alcanzó para cubrir los gastos: cerraron temprano y no perdiste nada.</p>');
  TYC.modal('MIENTRAS NO ESTABAS',L.join(''),'A trabajar'); }
NG.resumen=resumen;
/* al cargar la partida solo se anota cuánto pasó: se calcula recién cuando ya estás jugando (la mesa, la impresora y la gente armadas) */
let offDone=false, offPend=0, offReal=0, offT=0;
{ const sn=TYC.snap; TYC.snap=function(){ S().ts=Date.now(); return sn.apply(TYC,arguments); };
  const ap=TYC.apply; TYC.apply=function(sv){ ap.apply(TYC,arguments); const s=S(); if(offDone) return; offDone=true;
    const t=s.ts||(sv&&sv.t); if(!t) return; const real=(Date.now()-t)/1000; if(!(real>120)) return; offReal=real; offPend=Math.min(OFF_MAX,real); offT=0; }; }
function offTick(){ if(!offPend) return; const now=performance.now(); if(!offT) offT=now+1500; if(now<offT) return; const sec=offPend; offPend=0;
  try{ const r=offline(sec); bump(); invSync(); if(typeof psSync==='function') psSync(); if(r.prod||r.vend||atendidas().length) resumen(r,offReal); }catch(e){ console.error(e); } }
NG.offPend=()=>offPend;

/* ---------- el tic ---------- */
let rT=0;
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return; offTick(); canales(dt); avisos(dt); rT-=dt; if(rT<=0){ rT=2; reponer(); } }; }

/* ---------- comprar mejoras ---------- */
function mejora(id){ const s=S(), D=id==='pub'?PUB:CH[id], l=s.c[id]; if(!D||l>=D.max) return; if(D.ok&&!D.ok()){ sfx.no(); toast('Se abre '+D.why,true,2200); return; }
  const p=D.p(l); if(money<p){ sfx.no(); toast('Te faltan $'+(p-money),true,2000); return; }
  money-=p; bump(); __DAY.spent+=p; s.c[id]++; sfx.p('caja_reg'); toast(D.n+': nivel '+s.c[id],false,2400); TYC.save&&TYC.save(1); }
NG.mejora=mejora;

/* ---------- la pestaña Ventas de la compu ---------- */
function html(){ const s=S(), R=ritmo(), cap=invCap(), n=invN(), q=stkQ();
  const nm=c=>({vid:'Vidriera',web:'Tienda online',may:'Mayorista',ped:'Pedidos',pweb:'Pedidos web'})[c]||c;
  let h='<div class="po emp-wide"><div class="poh"><span>Ritmo del negocio</span><span>últimos 10 minutos</span></div><div class="ngr"><div><small>Por hora</small><b>'+$$(R.h)+'</b></div><div><small>Piezas por hora</small><b>'+Math.round(R.q)+'</b></div><div><small>Máquinas atendidas</small><b>'+atendidas().length+' / '+machN()+'</b></div><div><small>Depósito</small><b>'+n+(q?' +'+q:'')+' / '+cap+'</b></div></div>';
  const by=Object.entries(R.by).sort((a,b)=>b[1]-a[1]); if(by.length){ const mx=Math.max(...by.map(e=>e[1])); h+='<div class="ngby">'+by.map(([c,v])=>'<div><span>'+nm(c)+'</span><i style="width:'+Math.max(4,v/mx*100).toFixed(0)+'%"></i><b>'+$$(v)+'/h</b></div>').join('')+'</div>'; }
  else h+='<p class="eqtip">Todavía no vendiste nada en estos minutos. Llená el depósito: lo que tengas hecho se vende solo por los canales.</p>';
  h+='</div>';
  /* canales */
  h+='<div class="po emp-wide"><div class="poh"><span>Canales de venta</span><span>lo del depósito se vende solo</span></div><div class="ngc">';
  for(const id of ['vid','web','may']){ const D=CH[id], l=s.c[id], on=D.ok(), p=D.p(l);
    const rit=id==='may'?(l?'lote de '+D.lote()+' por día, a las 11':'sin contrato'):('una cada '+Math.round(D.dt()/pubK())+' s'+(id==='vid'?' (de 9 a 20)':''));
    h+='<div class="'+(on?'':'off')+'"><b>'+D.n+' · nivel '+l+'</b><small>'+D.d+'</small><small class="ngk">'+(on?rit+' · '+Math.round(D.k*100)+'% del precio':'Se abre '+D.why)+' · vendidas '+s.v[id]+'</small>'+
      (l<D.max?'<button type="button" data-x="ngup" data-v="'+id+'"'+(on&&money>=p?'':' disabled')+'>'+(id==='may'&&!l?'Firmar contrato':'Mejorar')+' · $'+p+'</button><small>'+D.up+'</small>':'<small>Al máximo.</small>')+'</div>'; }
  { const l=s.c.pub, p=PUB.p(l); h+='<div><b>'+PUB.n+' · nivel '+l+'</b><small>'+PUB.d+'</small><small class="ngk">'+(l?'+'+Math.round((pubK()-1)*100)+'% de ventas, +'+Math.round(12*l)+'% de pedidos':'sin publicidad')+'</small>'+(l<PUB.max?'<button type="button" data-x="ngup" data-v="pub"'+(money>=p?'':' disabled')+'>Invertir · $'+p+'</button>':'<small>Al máximo.</small>')+'</div>'; }
  h+='</div></div>';
  /* plan */
  const A=atendidas().length;
  h+='<div class="po emp-wide"><div class="poh"><span>Plan de producción</span><span>'+planN()+' piezas en el plan</span></div><p class="eqtip">Cuántas de cada una querés tener siempre en el depósito. Cuando falta, se pone en cola: '+(A?'la imprime quien atiende las máquinas ('+A+' atendidas)':'la imprimís vos desde la pantallita de la impresora, o contratá a Kevin en la Agencia para que lo haga solo')+'.</p><div class="ngp">';
  for(const pr of prods()){ const c=colDe(pr.id), k=pr.id+'|'+c, w=s.plan[k]||0, hay=(TY.inv||{})[k]||0;
    h+='<div><button type="button" class="ngsw" data-x="ngcol" data-v="'+pr.id+'" style="background:'+c+'" title="Cambiar color"></button><span>'+pnm(pr.name)+'<small>'+$$(precio(pr,c,'vid'))+' · hay '+hay+'</small></span><button type="button" class="mini" data-x="ngmn" data-v="'+k+'"'+(w?'':' disabled')+'>−</button><b>'+w+'</b><button type="button" class="mini" data-x="ngmas" data-v="'+k+'">+</button></div>'; }
  h+='</div>'+(cap-n-q<=0?'<p class="eqtip"><b>El depósito está lleno.</b> Sumá estanterías de depósito (Tienda, muebles) para tener más stock.</p>':'')+'</div>';
  /* escalones */
  const st=stage(); h+='<div class="po emp-wide"><div class="poh"><span>Impresoras por escalón</span><span>etapa '+(st+1)+'</span></div><div class="ngt2">'+TIERN.map((t,i)=>'<div class="'+(TSTG[i]<=st?'ok':'')+'"><b>'+t+'</b><small>'+PRINTERS.filter(m=>!m.st&&tierOf(m)===i).map(m=>m.name).join(', ')+'</small><small>'+(TSTG[i]<=st?'A la venta en la Tienda':'Se abre con '+TIERE[i])+' · luz $'+LUZ[i]+' por día cada una</small></div>').join('')+'</div></div>';
  return h; }
NG.html=html;
const P=window.__PCB=window.__PCB||{};
P.ngup=v=>mejora(v);
P.ngmas=k=>{ const s=S(); s.plan[k]=(s.plan[k]||0)+1; reponer(); sfx.p('tecla'); };
P.ngmn=k=>{ const s=S(); s.plan[k]=Math.max(0,(s.plan[k]||0)-1); if(!s.plan[k]) delete s.plan[k]; sfx.p('tecla'); };
P.ngcol=id=>{ const s=S(), L=COLS(), c=colDe(id), k0=id+'|'+c, w=s.plan[k0]||0, nc=L[(L.indexOf(c)+1)%L.length]; s.pc[id]=nc; if(w){ delete s.plan[k0]; s.plan[id+'|'+nc]=(s.plan[id+'|'+nc]||0)+w; } sfx.p('toque'); };

/* la pestaña, al lado de Empresa */
{ const TB=document.querySelector('#phone .phtabs'), tab=document.createElement('button'); tab.type='button'; tab.id='ptVen'; tab.dataset.pt='ven'; tab.textContent='Ventas'; tab.hidden=true;
  const emp=$('ptEmp'); if(emp&&emp.nextSibling) TB.insertBefore(tab,emp.nextSibling); else TB.appendChild(tab);
  const pc=()=>!!(window.__pcx&&window.__pcx.on);
  const dp=drawPhone; drawPhone=function(){ const want=phTab==='ven'&&pc()&&TUT.done; if(want) phTab='neg'; dp(); if(want) phTab='ven';
    tab.hidden=!(pc()&&TUT.done);
    if(want){ for(const b of TB.querySelectorAll('button')) b.classList.toggle('on',b===tab); $('phbody').innerHTML=NG.html(); } else tab.classList.remove('on'); };
  NG.tab=tab; }
/* con la pestaña abierta, que el ritmo se actualice */
setInterval(()=>{ if(phOpen&&phTab==='ven'&&!document.querySelector('#phbody :focus')) drawPhone(); },3000);

{ const st=document.createElement('style'); st.textContent=`
#phbody .ngr{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:4px}
#phbody .ngr div{background:var(--paper);border:2px solid var(--ink);border-radius:var(--r1);padding:6px 10px}#phbody .ngr small{display:block;font-size:11px;font-weight:600;color:var(--gris)}#phbody .ngr b{font:400 22px/1.1 var(--display);letter-spacing:.8px}
#phbody .ngr div:first-child{background:var(--sun);box-shadow:3px 3px 0 var(--ink)}
#phbody .ngby{margin-top:8px;display:flex;flex-direction:column;gap:4px}#phbody .ngby div{display:grid;grid-template-columns:110px 1fr 90px;align-items:center;gap:8px;font-size:12px;font-weight:600}
#phbody .ngby i{height:12px;border:2px solid var(--ink);border-radius:3px;background:var(--teal)}#phbody .ngby b{text-align:right}
#phbody .ngc{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-top:6px}
#phbody .ngc>div{display:flex;flex-direction:column;gap:3px;padding:7px 9px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper)}#phbody .ngc>div.off{opacity:.6}
#phbody .ngc small{font-size:11px;font-weight:600;color:var(--gris)}#phbody .ngc small.ngk{color:#127a4d}#phbody .ngc button{margin-top:4px;font-size:12px;padding:4px 8px}
#phbody .ngp{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin-top:6px}
#phbody .ngp>div{display:grid;grid-template-columns:24px 1fr 26px 26px 26px;align-items:center;gap:5px;padding:4px 6px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper);font-size:12.5px;font-weight:600}
#phbody .ngp small{display:block;font-size:10.5px;color:var(--gris)}#phbody .ngp b{text-align:center;font:400 17px/1 var(--display)}
#phbody .ngsw{width:22px;height:22px;border-radius:50%;border:2px solid var(--ink);padding:0;min-width:0;box-shadow:none}
#phbody .ngp .mini{padding:0;min-width:0;width:26px;height:24px;font-size:15px}
#phbody .ngt2{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;margin-top:6px}#phbody .ngt2>div{padding:6px 9px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper2);opacity:.7}
#phbody .ngt2>div.ok{background:#e2f7d2;opacity:1}#phbody .ngt2 small{display:block;font-size:11px;font-weight:600;color:var(--gris)}
#cards .ngt{margin:-2px 0 4px;font:700 11px/1 var(--body);letter-spacing:.5px;text-transform:uppercase;color:var(--gris)}#cards .ngt.t1{color:#127a4d}#cards .ngt.t2{color:#2a5fb0}#cards .ngt.t3{color:#b3202e}
#cards .card.nglk{opacity:.72}`; document.head.appendChild(st); }
}
