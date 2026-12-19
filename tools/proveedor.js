/* ============ El negocio, parte 3: el proveedor (docs/el-negocio.md) ============
   Pedido de Facu (diciembre 2026): «expandís el rubro a vender filamentos y máquinas». La rueda de insumos:
   pellets (o tus fallas) → extrusora → rollos propios → tus impresoras, talleres, la web y contratos; y la marca propia de impresoras.
   - Extrusora HILÄ (mueble de la Tienda): hace un rollo cada tanto con pellets o reciclando las piezas fallidas. Primero llena tu estante
     (si querés) y si no guarda «rollos CAPA» para vender. Se mejora dos veces desde la pestaña Ventas. Gasta luz.
   - Rollos CAPA: se venden solos por la tienda online, los compran los talleres del barrio (con «Reventa de rollos») y van a los contratos.
   - Contratos de abastecimiento: talleres, escuelas y distribuidoras que se llevan rollos (o kits) cada tantos días a precio fijo, con premio
     al terminar. Si no llegás, multa y mala fama; dos veces, se cae.
   - Marca propia (con proveedor 15 o «Vendedor de máquinas»): kits CAPA-1 y CAPA-2, piezas impresas en tu impresora más motores y placa.
     Se venden a vecinos (que dejan de encargarte, como en la parte 2) y cada uno pide repuestos cada tanto: plata que sigue entrando.
   Estado: TY.pv = {up nivel de mejora 0..2, pel pellets (en rollos), scr fallas para reciclar, col color, t avance del rollo, own primero a tu
   estante, r {color: rollos CAPA}, v {web, taller, contr} vendidos, k {m1, m2} kits armados, kv kits vendidos, ct contratos, of ofertas, od día de
   las ofertas, fl fallas vistas, hecho rollos hechos}. */
{
const JL=(k,v)=>window.__jfLoss&&window.__jfLoss(k,v);   // el tablero del jefe (jefe.js): dónde se pierde plata
const PV=window.__proveedor={};
const S=()=>{ const s=TY.pv||(TY.pv={}); s.up=s.up||0; s.pel=s.pel||0; s.scr=s.scr||0; s.t=s.t||0; if(s.own==null) s.own=1; s.r=s.r||{}; s.v=Object.assign({web:0,taller:0,contr:0},s.v||{});
  s.k=Object.assign({m1:0,m2:0},s.k||{}); s.kv=s.kv||0; s.ct=s.ct||[]; s.of=s.of||[]; s.hecho=s.hecho||0; return s; };
PV.S=S;
const NG=()=>window.__negocio, CAM=()=>window.__caminos, CBj=()=>window.__combate;
const $$=v=>(v<0?'-$':'$')+Math.abs(Math.round(v)).toLocaleString('es-AR');
const rnd1=a=>a[Math.floor(Math.random()*a.length)];
const fama=(k,v)=>{ const c=CAM(); if(c&&c.fama) c.fama(k,v); };
const af=()=>{ const c=CAM(); return c&&c.af?c.af():{con:0,pro:0,neg:0}; };
const stage=()=>window.__empresa?window.__empresa.stage():0;
const cobra=(v,ch,n)=>{ money+=v; bump(); __DAY.earn+=v; TY.stats.earn+=v; const ng=NG(); if(ng&&ng.anota) ng.anota(ch,v,n||1); };

/* ---------- la extrusora: el mueble ---------- */
const EXC='#ff9f1c';
MUEB.extrusora=()=>{ const P=[], T=(g,p,s,c,o,r)=>[g,p,s,c,r||null,o||null], X=[0,0,PI/2], DK='#2b2d42', AL='#b8c0d8', GR='#8a93a8', INK='#15101f';
  const MET={mt:2}, PLA={mt:4};
  /* gabinete de chapa con patas de goma */
  P.push(T('box',[0,.36,0],[.94,.64,.46],'#3a6ea5',{mt:2,rd:.012}), T('box',[0,.69,0],[.98,.03,.5],DK,{mt:2,rd:.006}), T('box',[0,.06,0],[.9,.04,.42],DK,{mt:2,rd:.004}));
  for(const sx of [-1,1]) for(const sz of [-1,1]) P.push(T('cyl',[sx*.42,.02,sz*.19],[.06,.04,.06],INK,{mt:9,rd:.006}));
  P.push(T('box',[-.24,.38,.232],[.38,.5,.01],'#335f90',{mt:2,rd:.003}), T('box',[.12,.38,.236],[.02,.1,.02],AL,{mt:2,rd:.004}));
  for(let i=0;i<5;i++) P.push(T('box',[.3,.24+i*.06,.233],[.22,.012,.006],GR,{mt:2,rd:0,ol:0}));
  /* tablero: pantallita y luz */
  P.push(T('box',[.3,.58,.236],[.24,.12,.012],INK,{mt:4,rd:.006}), T('box',[.27,.58,.244],[.13,.07,.004],'#2ec4b6',{unlit:1,ol:0,scr:1}),
    T('box',[.39,.6,.244],[.022,.022,.006],'#3ddc97',{unlit:1,ol:0,led:1}), T('cyl',[.39,.555,.244],[.03,.014,.03],'#e4572e',{mt:4,rd:.003},[PI/2,0,0]));
  /* motor y reductor atrás a la izquierda */
  P.push(T('cyl',[-.38,.82,-.06],[.13,.16,.13],'#3a3d4d',MET,X), T('box',[-.27,.82,-.06],[.08,.13,.13],GR,{mt:2,rd:.008}));
  for(let i=0;i<5;i++) P.push(T('cyl',[-.43+i*.03,.82,-.06],[.142,.006,.142],DK,{mt:2,rd:0,ol:0},X));
  /* el cañón con sus resistencias */
  P.push(T('cyl',[-.02,.82,-.06],[.075,.42,.075],AL,MET,X));
  for(const x of [-.15,-.06,.03,.12]) P.push(T('cyl',[x,.82,-.06],[.1,.045,.1],'#e4572e',{mt:2,rd:.004},X));
  P.push(T('box',[-.02,.72,-.06],[.36,.04,.05],DK,{mt:2,rd:.004}));
  /* la tolva con los pellets */
  P.push(T('cyl',[-.2,.91,-.06],[.05,.1,.05],AL,MET), T('cone',[-.2,1.06,-.06],[.24,.2,.24],AL,MET,[PI,0,0]),
    T('cyl',[-.2,1.165,-.06],[.24,.03,.24],AL,{mt:2,rd:.004}), T('cyl',[-.2,1.152,-.06],[.2,.012,.2],EXC,{mt:4,rd:0,ol:0,fil:1}));
  /* boquilla, el hilo, la batea de agua y el tirador */
  P.push(T('cone',[.225,.82,-.06],[.06,.07,.06],AL,MET,[0,0,-PI/2]), T('cyl',[.33,.8,-.06],[.008,.2,.008],EXC,{mt:4,rd:0,ol:0,fil:1},X));
  P.push(T('box',[.33,.75,-.06],[.22,.06,.12],GR,{mt:2,rd:.004}), T('box',[.33,.775,-.06],[.2,.012,.1],'#4cc9f0',{mt:8,rd:0,ol:0}));
  P.push(T('box',[.44,.8,-.06],[.03,.12,.09],DK,{mt:2,rd:.004}), T('cyl',[.44,.82,-.06],[.04,.08,.04],INK,{mt:9,rd:.004},[PI/2,0,0]), T('cyl',[.44,.78,-.06],[.04,.08,.04],INK,{mt:9,rd:.004},[PI/2,0,0]));
  /* la bobinadora adelante: el rollo crece mientras se hace */
  P.push(T('box',[.28,.79,.13],[.03,.18,.03],DK,{mt:2,rd:.004}), T('box',[.42,.79,.13],[.03,.18,.03],DK,{mt:2,rd:.004}), T('cyl',[.35,.86,.13],[.016,.17,.016],AL,MET,X),
    T('cyl',[.35,.86,.13],[.2,.07,.2],EXC,{mt:4,rd:.006,fil:1,spool:1},X), T('cyl',[.31,.86,.13],[.21,.01,.21],'#22223b',PLA,X), T('cyl',[.39,.86,.13],[.21,.01,.21],'#22223b',PLA,X));
  return P; };
FDEF.push({id:'extrusora',short:'la extrusora',name:'Extrusora HILÄ',desc:'Hacé tus propios rollos: con pellets (más baratos) o reciclando las piezas que fallan. Lo que sobra se vende como «rollos CAPA» (compu, pestaña Ventas). Gasta luz.',
  price:160,w:.98,d:.5,comfort:0,extr:1,col:EXC,parts:MUEB.extrusora});
const exF=()=>FURN.find(f=>f.def.extr&&!(placing&&placing.obj===f));
PV.exF=exF;
const LV=['HILÄ','HILÄ con tornillo largo','HILÄ doble cabezal'], RAPIDO=[1,1.6,2.5], CAP=[10,20,40];
const UPP=[300,800], UPN=['Tornillo más largo: 60% más rápida y guarda 20 rollos','Doble cabezal: 2,5 veces más rápida y guarda 40 rollos'];
const PER=90;                                            // segundos de juego por rollo, sin mejoras (un día son unos 800)
const per=()=>PER/RAPIDO[S().up];
const capR=()=>CAP[S().up];
const propios=()=>Object.values(S().r).reduce((a,b)=>a+(b||0),0);
PV.propios=propios; PV.capR=capR; PV.per=per;
const PELP=()=>Math.round(25*(rk('import')?.75:1));   // la bolsa de pellets rinde 5 rollos
const PELN=5, SCRN=3;                                   // tres piezas fallidas = un rollo
const COLS=()=>typeof SHELFA==='function'?SHELFA():FILA;
const colDe=()=>{ const s=S(), L=COLS(); if(!L.includes(s.col)) s.col=L[0]; return s.col; };
const luzEx=()=>exF()?Math.round(1.5*(1+S().up)):0;
let estado='';
PV.estado=()=>estado;

/* ---------- la extrusora: lo que hace ---------- */
/* cada rollo gasta un rollo de pellets entero, al terminarlo (así una bolsa da justo 5) */
function insumo(){ const s=S(); if(s.pel>=1-1e-6) return true; if(s.scr>=SCRN){ s.scr-=SCRN; s.pel+=1; return true; } return false; }
function rollo(){ const s=S(), c=colDe(); s.hecho++;
  if(s.own&&typeof rollRoom==='function'&&rollRoom(c)){ addRoll(c); return 'a tu estante'; }
  if(propios()<capR()){ s.r[c]=(s.r[c]||0)+1; return 'a los rollos CAPA'; }
  if(typeof rollRoom==='function'&&rollRoom(c)){ addRoll(c); return 'a tu estante (los CAPA están llenos)'; }
  s.hecho--; return null; }
function exTick(dt){ const s=S(), f=exF(); if(!f){ estado='sin extrusora'; return; }
  if(propios()>=capR()&&!(s.own&&rollRoom(colDe()))&&!rollRoom(colDe())){ estado='lleno'; return; }
  if(!insumo()){ estado='sin pellets'; return; }
  estado='andando'; s.t+=dt/per();
  if(s.t>=1){ s.t=0; s.pel=Math.max(0,s.pel-1); const a=rollo(); if(a){ const c=colDe(); toast('La extrusora hizo un rollo '+COLN[c].toLowerCase()+': '+a,false,2600); if(!ZONE) sfx.at('bobina_deja',[f.x,.8,f.z],{v:.6}); }
    else { s.t=.999; s.pel+=1; estado='lleno'; } } }
PV.tick=exTick;
/* lo que falla se recicla */
let fl0=null;
function fallas(){ const n=(TY.stats&&TY.stats.fails)||0; if(fl0==null){ fl0=n; return; } if(n>fl0&&exF()){ S().scr+=n-fl0; } fl0=n; }
PV.fallas=fallas;

/* ---------- la extrusora en la casa: se mira, la E cambia el color ---------- */
function exNear(){ const f=exF(); if(!f||ZONE||placing) return false; const q=f.rect, dx=Math.max(q[0]-cam.p[0],0,cam.p[0]-q[1]), dz=Math.max(q[2]-cam.p[2],0,cam.p[2]-q[3]); return Math.hypot(dx,dz)<.75; }
PV.near=exNear;
{ const ha=TYC.houseAct; TYC.houseAct=function(){ const a=ha.call(TYC); if(a!==undefined) return a; if(TUT.done&&exNear()) return 'pvex'; return undefined; };
  const hd=TYC.houseDo; TYC.houseDo=function(a){ if(a!=='pvex') return hd.call(TYC,a); colorSig(); return true; };
  TYC.lab.pvex=()=>{ const s=S(); return 'Extrusora: rollo '+COLN[colDe()].toLowerCase()+' '+Math.round(s.t*100)+'% · cambiar color'+(estado==='sin pellets'?' (sin pellets)':estado==='lleno'?' (llena)':''); }; }
function colorSig(){ const s=S(), L=COLS(), c=colDe(); s.col=L[(L.indexOf(c)+1)%L.length]; sfx.p('perilla'); toast('Extrusora: ahora hace rollos '+COLN[s.col].toLowerCase(),false,1800); }
PV.colorSig=colorSig;
{ const ar=animRoom; animRoom=function(dt){ ar(dt); const f=exF(); if(!f) return; const s=S(), c=hex(colDe()), on=estado==='andando';
    for(const n of f.ns){ if(n.fil) n.c=c; if(n.spool){ n.s[0]=n.s[2]=.1+.1*s.t; }
      if(n.led) n.c=hex(on?'#3ddc97':estado==='sin pellets'?'#ff4d6d':'#ffd23f'); if(n.scr) n.c=hex(on?'#2ec4b6':'#22223b'); } }; }

/* ---------- vender los rollos CAPA ---------- */
const RPW=()=>Math.round(17*(1+.06*(TY.rep-2.5))*(1+.04*(NG()?NG().S().c.web:0)));   // precio en la web, menos envío
function toma(n,col){ const s=S(); let q=0;
  while(q<n){ let c=col; if(!c){ const L=Object.keys(s.r).filter(k=>s.r[k]>0).sort((a,b)=>s.r[b]-s.r[a]); c=L[0]; } if(!c||!(s.r[c]>0)) break; s.r[c]--; if(!s.r[c]) delete s.r[c]; q++; }
  return q; }
PV.toma=toma;
let webT=30;
const webDt=()=>{ const ng=NG(); return 110*(ng?Math.pow(.85,ng.S().c.web):1)/(ng?1+.25*ng.S().c.pub:1); };
function webTick(dt){ if(!propios()||CLK.day<2) return; webT-=dt; if(webT>0) return; webT=webDt()*(.6+Math.random()*.8);
  if(toma(1)){ const v=RPW(); cobra(v,'rollos'); S().v.web++; fama('pro',.3); pendW+=v; pendWn++; } }
PV.webTick=webTick; PV.webDt=webDt; PV.RPW=RPW;
let pendW=0, pendWn=0, pendT=0;
function avisos(dt){ pendT-=dt; if(pendT>0) return; pendT=14; if(pendWn){ toast('Rollos CAPA por la web: vendiste '+pendWn+' · +$'+pendW,false,2600); pendW=0; pendWn=0; } }
/* los talleres del barrio (camino Proveedor, «Reventa de rollos») se llevan primero los rollos CAPA */
window.__pvToma=n=>{ const q=toma(n); if(q) S().v.taller+=q; return q; };

/* ---------- contratos de abastecimiento ---------- */
const QUIEN=[
  {n:'Ferretería El Tornillo Flojo',q:2,c:0,cada:2,veces:4,p:16,pr:40,d:'Venden rollos sueltos en el mostrador, al lado de los tornillos.'},
  {n:'Escuela Técnica N.º 3',q:3,c:1,cada:3,veces:3,p:16,pr:60,d:'Para el taller de 4.º año. «Que sean todos del mismo color, que si no se pelean».',con:1},
  {n:'Makers del Centro',q:4,c:0,cada:2,veces:4,p:17,pr:70,d:'Un club de los sábados. Imprimen de todo y rompen más.'},
  {n:'Librería La Tinta',q:2,c:1,cada:2,veces:5,p:18,pr:50,d:'Los venden a los chicos de arquitectura. Quieren un color, siempre el mismo.'},
  {n:'Talleres Serranos (Córdoba)',q:6,c:0,cada:3,veces:4,p:16,pr:140,d:'Una cadena de talleres de la provincia. Si cumplís, hablan bien de vos.',up:1},
  {n:'Distribuidora del Litoral',q:1,kit:1,c:0,cada:4,veces:3,p:120,pr:150,d:'Se llevan kits CAPA-1 para vender en Santa Fe y Entre Ríos.',kitr:1}];
PV.QUIEN=QUIEN;
const ctMax=()=>2+(rk('import')?1:0)+(S().up>=2?1:0);
const puede=t=>(t.kit?kitOk():!!exF())&&(!t.up||S().up>=1)&&(!t.con||af().neg<30);
function ofertas(){ const s=S(), L=QUIEN.filter(t=>puede(t)&&!s.ct.some(c=>c.n===t.n)); s.of=[];
  for(let i=0;i<2&&L.length;i++){ const t=L.splice(Math.floor(Math.random()*L.length),1)[0], col=t.c?rnd1(COLS()):null;
    s.of.push({n:t.n,q:t.q,kit:t.kit||0,col,cada:t.cada,veces:t.veces,p:Math.round(t.p*(1+af().pro/200)),pr:t.pr,d:t.d}); }
  s.od=CLK.day; }
PV.ofertas=ofertas;
function aceptar(i){ const s=S(), o=s.of[i]; if(!o) return; if(s.ct.length>=ctMax()){ sfx.no(); toast('Ya tenés '+s.ct.length+' contratos: no das abasto con más',true,2600); return; }
  s.of.splice(i,1); s.ct.push(Object.assign({},o,{dia:CLK.day+1,hechas:0,mal:0})); sfx.p('caja_reg'); toast('Firmaste con '+o.n+': la primera entrega es mañana a las 10',false,3000); TYC.save&&TYC.save(1); }
PV.aceptar=aceptar;
/* a las 10 de cada día que toca, se llevan lo suyo */
function entrega(c){ const s=S(), L=[];
  let q=0;
  if(c.kit){ q=Math.min(c.q,s.k.m1); s.k.m1-=q; }
  else { q=toma(c.q,c.col); if(q<c.q){ const cols=c.col?[c.col]:COLS().slice().sort((a,b)=>(STOCK[b]||0)-(STOCK[a]||0)); for(const k of cols){ while(q<c.q&&(STOCK[k]||0)>=ROLL){ STOCK[k]-=ROLL; q++; } } } }
  const que=c.kit?(c.q>1?'kits':'kit'):'rollos'+(c.col?' '+COLN[c.col].toLowerCase():'');
  if(q>=c.q){ const v=c.p*c.q; cobra(v,'contr',c.q); s.v.contr+=c.kit?0:c.q; c.hechas++; fama('pro',1.5); c.dia=CLK.day+c.cada;
    if(c.hechas>=c.veces){ cobra(c.pr,'contr',0); fama('pro',3); fama('con',1); L.push('<b>'+c.n+'</b>: última entrega de '+que+' (+'+$$(v)+') y te pagaron el premio por cumplir: +'+$$(c.pr)+'.'); c.fin=1; }
    else L.push(c.n+' se llevó '+c.q+' '+que+': +'+$$(v)+'. Próxima entrega: día '+c.dia+'.'); }
  else { const m=Math.round(c.p*c.q*.25); JL('Contratos',m); if(q){ cobra(c.p*q,'contr',q); } money-=m; bump(); __DAY.spent+=m; c.mal++; fama('pro',-2); c.dia=CLK.day+c.cada;
    if(c.mal>=2){ TYC.rep(-.05); L.push('<b>'+c.n+'</b> rescindió el contrato: dos entregas incompletas. Multa: -'+$$(m)+'.'); c.fin=1; }
    else L.push('<b>'+c.n+'</b>: no llegaste ('+q+' de '+c.q+' '+que+'). Multa: -'+$$(m)+'. Una más y se cae el contrato.'); }
  return L; }
PV.entrega=entrega;
function contratos(){ const s=S(); if(CLK.min<600||CLK.min>=1440) return; const L=[];
  for(const c of s.ct) if(c.dia<=CLK.day&&c.ld!==CLK.day){ c.ld=CLK.day; L.push(...entrega(c)); }
  s.ct=s.ct.filter(c=>!c.fin);
  for(const t of L) toast(t.replace(/<[^>]+>/g,''),/Multa|rescindió/.test(t),4200);
  if(L.length) sfx.p(L.some(t=>/Multa|rescindió/.test(t))?'no':'billetes'); }
PV.contratos=contratos;

/* ---------- la marca propia: kits CAPA ---------- */
const KIT={m1:{n:'CAPA-1',piezas:6,partes:35,precio:95,d:'Hogareña, de cama chica. Para el que arranca.'},
  m2:{n:'CAPA-2',piezas:10,partes:70,precio:190,d:'Con cama caliente y sensor. Para talleres.',st:2}};
PV.KIT=KIT;
const kitOk=()=>af().pro>=15||rk('maquinas')>0;
const kitP=m=>Math.round(KIT[m].precio*(1+.1*rk('maquinas'))*(1+af().pro/300));
PV.kitOk=kitOk; PV.kitP=kitP;
{ const C=CBj(); if(C&&C.GPR){ const p={id:'g_kit',name:'piezas de un kit',h:.1,lv:99,mat:1,price:0,gear:1,pts:[[0,0],[.07,0],[.07,.03],[.05,.04],[.05,.07],[.07,.08],[.07,.1],[0,.1]]};
    PRODUCTS.push(p); reg('p_g_kit',geoLathe(p.pts,8)); C.GPR.kit=p;
    C.GA.kit=g=>{ const s=S(); s.k[g.m]=(s.k[g.m]||0)+1; toast('Armaste un kit '+KIT[g.m].n+': está en la compu, pestaña Ventas',false,3000); sfx.p('caja_deja'); }; } }
function armar(m){ const K=KIT[m], C=CBj(); if(!K||!C||!kitOk()) return; if(K.st&&stage()<K.st){ sfx.no(); toast('El '+K.n+' se arma con el taller de al lado',true,2600); return; }
  if(ZONE){ sfx.no(); toast('Los kits se imprimen en tu taller',true,2200); return; }
  const key='kit:'+m; if(C.jobOf(key)){ sfx.no(); toast('Ya hay un '+K.n+' en la impresora',true,2200); return; }
  if(!C.jobOk(K.piezas)){ sfx.no(); toast('No alcanza el filamento: hacen falta '+K.piezas+' impresiones de un mismo color',true,2800); return; }
  if(money<K.partes){ sfx.no(); toast('Te faltan $'+(K.partes-money)+' para los motores y la placa',true,2400); return; }
  money-=K.partes; bump(); __DAY.spent+=K.partes; C.job({k:'kit',key,m,n:K.piezas,pr:'kit',t:'Kit '+K.n}); }
PV.armar=armar;
function vender(m){ const s=S(), K=KIT[m]; if(!K||!(s.k[m]>0)) return; const p=kitP(m), c=CAM();
  s.k[m]--; s.kv++; if(c&&c.S) c.S().vm++; cobra(p,'maquinas'); fama('pro',3); sfx.p('caja_reg');
  toast('Vendiste un '+K.n+' a un vecino: +'+$$(p)+'. Ya no te va a encargar piezas, pero te va a pedir repuestos.',false,3800); }
PV.vender=vender;
/* repuestos: cada mañana, algunos de los que compraron un kit piden algo */
function repuestos(){ const s=S(); let n=0, v=0; for(let i=0;i<Math.min(40,s.kv);i++) if(Math.random()<.14){ n++; v+=6+Math.floor(Math.random()*6); }
  if(!n) return null; cobra(v,'repuestos',n); fama('pro',.2*n); return n+(n>1?' vecinos que tienen un kit CAPA pidieron repuestos':' vecino que tiene un kit CAPA pidió un repuesto')+': +'+$$(v)+'.'; }
PV.repuestos=repuestos;

/* ---------- cada día, el tic y la luz ---------- */
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const r=dc.apply(TYC,arguments), v=luzEx(); if(v>0){ r.extra+=v; r.rows.push(['Luz de la extrusora','-$'+v,true]); } return r; };
  const co=TYC.costs; TYC.costs=function(){ return co.apply(TYC,arguments)+luzEx(); }; }
{ const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.apply(TYC,arguments); if(!TUT.done) return r; const s=S(), L=[];
    const rp=repuestos(); if(rp) L.push(rp);
    if((exF()||kitOk())&&CLK.day-(s.od||-9)>=3) ofertas();
    if(s.of.length&&s.od===CLK.day) L.push('Hay '+s.of.length+(s.of.length>1?' ofertas':' oferta')+' de contratos de abastecimiento en la compu (Ventas).');
    if(L.length){ const el=$('dayl'); if(el) el.insertAdjacentHTML('beforeend',L.map(t=>'<p>'+t+'</p>').join('')); }
    return r; }; }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return; fallas(); exTick(dt); webTick(dt); avisos(dt); contratos(); }; }

/* ---------- mientras no estabas: la extrusora y la web siguen, a la mitad ---------- */
{ const ng=NG(); if(ng&&ng.offline){ const of=ng.offline; ng.offline=function(sec){ const r=of.apply(this,arguments), s=S(); r.pv=null; if(!exF()&&!propios()) return r;
    let hechos=0, vend=0, plata=0;
    if(exF()){ const n=Math.floor(Math.min(s.pel+Math.floor(s.scr/SCRN),sec*.5/per())); for(let i=0;i<n&&propios()<capR();i++){ if(s.pel>=1) s.pel-=1; else s.scr-=SCRN; const c=colDe(); s.r[c]=(s.r[c]||0)+1; hechos++; s.hecho++; } }
    if(CLK.day>=2){ const n=Math.floor(sec*.5/webDt()); for(let i=0;i<n;i++){ if(!toma(1)) break; vend++; plata+=RPW(); } s.v.web+=vend; }
    if(plata){ money+=plata; TY.stats.earn+=plata; r.neto+=plata; }
    r.pv={hechos,vend,plata}; return r; };
    const rs=ng.resumen; ng.resumen=function(r){ const x=r&&r.pv; if(!x||(!x.hechos&&!x.vend)) return rs.apply(this,arguments); const m=TYC.modal;
      TYC.modal=function(t,h,b){ TYC.modal=m; const kv='<div class="kv"><span>Extrusora y rollos CAPA</span><span>'+x.hechos+' rollos hechos · '+x.vend+' vendidos · '+$$(x.plata)+'</span></div>';
        return m.call(TYC,t,h.replace(/(<div class="kv"><span>Gastos)/,kv+'$1'),b); };
      try{ return rs.apply(this,arguments); } finally{ TYC.modal=m; } }; } }

/* ---------- en el árbol: lo nuevo del camino Proveedor ---------- */
{ const c=CAM(); if(c&&c.FX){ const f=c.FX.pro; c.FX.pro=a=>f(a).concat([[0,'Extrusora: hacés tus rollos y los vendés como rollos CAPA',!!exF()],[15,'Marca propia: armás y vendés kits CAPA (o con «Vendedor de máquinas»)',kitOk()],
    [0,'Repuestos de los kits que vendiste'+(S().kv?' ('+S().kv+')':''),S().kv>0],[0,'Contratos de abastecimiento: si no llegás, multa y mala fama',S().ct.length>0,1]]); } }

/* ---------- la pestaña Ventas: la fábrica de insumos ---------- */
const sw=c=>'<i class="pvsw" style="background:'+c+'"></i>';
function html(){ const s=S(), f=exF(), a=af(); let h='';
  h+='<div class="po emp-wide pv"><div class="poh"><span>Fábrica de insumos</span><span>proveedor '+Math.round(a.pro)+'</span></div><div class="ngc">';
  /* extrusora */
  if(!f) h+='<div class="off"><b>Extrusora</b><small>Hacé tus propios rollos con pellets (un rollo te sale $'+Math.round(PELP()/PELN)+' en vez de $'+rollP(10)+') o reciclando las piezas que fallan.</small><small class="ngk">Comprala en la Tienda, pestaña Muebles: Extrusora HILÄ, $160.</small></div>';
  else { const est={andando:'andando',lleno:'llena: vendé rollos CAPA o liberá el estante','sin pellets':'parada: sin pellets'}[estado]||estado;
    h+='<div><b>Extrusora '+LV[s.up]+'</b><small>Un rollo cada '+Math.round(per())+' s de juego · '+est+'.</small>'+
      '<div class="pvb"><i style="width:'+Math.round(s.t*100)+'%"></i></div>'+
      '<small class="ngk">Pellets para '+Math.floor(s.pel)+(Math.floor(s.pel)===1?' rollo':' rollos')+' · fallas para reciclar: '+s.scr+' (cada '+SCRN+', un rollo) · hechos: '+s.hecho+'</small>'+
      '<div class="pvr"><button type="button" class="ngsw" data-x="pvcol" style="background:'+colDe()+'" title="Cambiar color"></button><span>Color: '+COLN[colDe()].toLowerCase()+'</span></div>'+
      '<button type="button" data-x="pvpel"'+(money>=PELP()?'':' disabled')+'>Comprar pellets (5 rollos) · $'+PELP()+'</button>'+
      '<button type="button" class="alt" data-x="pvown">'+(s.own?'Primero a mi estante: sí':'Primero a mi estante: no')+'</button>'+
      (s.up<2?'<button type="button" data-x="pvup"'+(money>=UPP[s.up]?'':' disabled')+'>Mejorar · $'+UPP[s.up]+'</button><small>'+UPN[s.up]+'</small>':'<small>Al máximo.</small>')+'</div>'; }
  /* rollos CAPA */
  const R=Object.keys(s.r).filter(k=>s.r[k]>0);
  h+='<div'+(f||propios()?'':' class="off"')+'><b>Rollos CAPA · '+propios()+' / '+capR()+'</b><small>'+(R.length?R.map(k=>sw(k)+s.r[k]).join(' '):'Todavía no hiciste rollos para vender.')+'</small>'+
    '<small class="ngk">Web: uno cada '+Math.round(webDt())+' s a $'+RPW()+(CLK.day<2?' (desde el día 2)':'')+' · talleres del barrio'+(rk('rollos')?': a las 15':': con «Reventa de rollos» (K)')+' · contratos</small>'+
    '<small>Vendidos: '+s.v.web+' por la web, '+s.v.taller+' a talleres, '+s.v.contr+' por contrato.</small></div>';
  /* marca propia */
  if(!kitOk()) h+='<div class="off"><b>Marca propia</b><small>Armá y vendé tus propias impresoras: kits CAPA.</small><small class="ngk">Se abre con proveedor 15, o con «Vendedor de máquinas» (camino Proveedor, K).</small></div>';
  else { const C=CBj();
    h+='<div><b>Marca propia · kits CAPA</b><small>Se imprimen en tu impresora y les ponés motores y placa. El vecino que compra deja de encargarte piezas, pero pide repuestos.</small>';
    for(const m in KIT){ const K=KIT[m], lk=K.st&&stage()<K.st, w=C&&C.jobOf&&C.jobOf('kit:'+m);
      h+='<div class="pvk"><span><b>'+K.n+'</b> · tenés '+(s.k[m]||0)+'<small>'+K.d+' '+K.piezas+' piezas + $'+K.partes+' de partes.</small></span>'+
        (lk?'<small>Con el taller de al lado</small>':'<button type="button" data-x="pvkit" data-v="'+m+'"'+(w||money<K.partes?' disabled':'')+'>'+(w?'En la impresora '+(w.done||0)+'/'+w.qty:'Armar · $'+K.partes)+'</button>')+
        (s.k[m]>0?'<button type="button" data-x="pvsell" data-v="'+m+'">Vender · '+$$(kitP(m))+'</button>':'')+'</div>'; }
    h+='<small class="ngk">Vendidos: '+s.kv+(s.kv?' · piden repuestos cada tanto':'')+'</small></div>'; }
  h+='</div></div>';
  /* contratos */
  if(f||kitOk()){ h+='<div class="po emp-wide pv"><div class="poh"><span>Contratos de abastecimiento</span><span>'+s.ct.length+' / '+ctMax()+'</span></div>';
    h+='<p class="eqtip">Se llevan lo suyo a las 10 del día que toca: primero tus rollos CAPA y, si faltan, del estante. Si no llegás, multa y mala fama; con dos, se cae.</p><div class="ngc">';
    const qd=c=>c.q+' '+(c.kit?(c.q>1?'kits CAPA-1':'kit CAPA-1'):'rollos'+(c.col?' '+COLN[c.col].toLowerCase():''))+' cada '+c.cada+' días';
    for(const c of s.ct) h+='<div><b>'+c.n+'</b><small>'+qd(c)+' · $'+c.p+' c/u · premio '+$$(c.pr)+'</small><div class="pvb"><i style="width:'+Math.round(c.hechas/c.veces*100)+'%"></i></div><small class="ngk">Entregas: '+c.hechas+' de '+c.veces+' · próxima: día '+c.dia+(c.mal?' · ya fallaste una':'')+'</small></div>';
    s.of.forEach((o,i)=>{ h+='<div class="pvof"><b>'+o.n+'</b><small>'+o.d+'</small><small class="ngk">'+qd(o)+', '+o.veces+' veces · $'+o.p+' c/u · premio '+$$(o.pr)+'</small><button type="button" data-x="pvct" data-v="'+i+'"'+(s.ct.length>=ctMax()?' disabled':'')+'>Firmar</button></div>'; });
    if(!s.ct.length&&!s.of.length) h+='<div class="off"><small>Las ofertas llegan cada 3 días, a la mañana.</small></div>';
    h+='</div></div>'; }
  return h; }
PV.html=html;
{ const ng=NG(); if(ng&&ng.html){ const h0=ng.html; ng.html=function(){ return h0.apply(this,arguments)+html(); }; } }
const P=window.__PCB=window.__PCB||{};
P.pvcol=()=>colorSig();
P.pvpel=()=>{ const p=PELP(); if(money<p){ sfx.no(); return; } money-=p; bump(); __DAY.spent+=p; S().pel+=PELN; sfx.p('caja_deja'); toast('Llegó una bolsa de pellets: alcanza para 5 rollos',false,2200); };
P.pvown=()=>{ const s=S(); s.own=s.own?0:1; sfx.p('toque'); };
P.pvup=()=>{ const s=S(); if(s.up>=2) return; const p=UPP[s.up]; if(money<p){ sfx.no(); return; } money-=p; bump(); __DAY.spent+=p; s.up++; sfx.p('arregla'); toast('Extrusora mejorada: '+LV[s.up],false,2600); TYC.save&&TYC.save(1); };
P.pvct=v=>aceptar(+v);
P.pvkit=m=>armar(m);
P.pvsell=m=>vender(m);

{ const st=document.createElement('style'); st.textContent=`
#phbody .pv .pvb{height:8px;border:2px solid var(--ink);border-radius:3px;background:#fff;overflow:hidden;margin:3px 0}#phbody .pv .pvb i{display:block;height:100%;background:var(--naranja)}
#phbody .pv .pvsw{display:inline-block;width:11px;height:11px;border:1.5px solid var(--ink);border-radius:50%;vertical-align:-1px;margin:0 3px 0 6px}
#phbody .pv .pvr{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;margin-top:3px}
#phbody .pv .pvk{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;border-top:1.5px dashed var(--ink);padding-top:5px;margin-top:4px;font-size:12.5px}
#phbody .pv .pvk span{flex:1;min-width:140px}#phbody .pv .pvk small{display:block}
#phbody .pv .pvof{background:#fff3d6}`; document.head.appendChild(st); }
}
