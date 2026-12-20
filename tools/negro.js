/* ============ El negocio, parte 4: el negro (docs/el-negocio.md) ============
   Pedido de Facu (diciembre 2026): «poder decidir qué camino elegir (impresiones, proveedor, camino oscuro)». La rueda negra:
   encargos turbios y la línea trucha → plata negra → lavarla por la caja del negocio (con su costo y su riesgo) → contactos, máquinas sin
   factura y protección. Cuanto más se nota, más calor; con calor, las redadas escalan.
   - Plata negra: lo que pagan los encargos turbios (y los de El Capo) y lo que vende el puesto de la feria no entra a la caja: queda aparte
     (debajo de la plata, en violeta). No sirve para la Tienda ni para pagar el alquiler: hay que lavarla.
   - Lavar: se pasa por la caja como si fueran ventas. Hay un cupo por día (una parte de lo que vendiste en blanco); lo que pasa del cupo «se
     nota» y a la mañana puede venir una inspección de Rentas. Comisión del 30 % (15 % con Norma).
   - Contactos (se conocen con afinidad negra y se paga la presentación en negro): El Turco (el puesto de la feria y la línea trucha),
     Norma (la contadora: menos comisión, más cupo, y lava sola a la noche) y El Flaco (el mercado negro de máquinas).
   - Protección: Los Bichos (ningún chorro) o El Capo (además, menos redadas y casi siempre te avisan antes). Cuota semanal en negro;
     si no hay negra, te la cobran en blanco con recargo; si tampoco, represalia.
   - Calor (0 a 100): afinidad negra, sospecha, plata negra guardada, máquinas truchas y lo que hiciste hace poco. Con calor llegan las redadas
     (caminos.js: CAM.riesgo, CAM.redada) y escalan: se llevan la mitad de la negra, las máquinas truchas y, desde 80, el operativo grande.
   Estado: TY.nx = {neg plata negra, ct {turco, norma, flaco} contactos, pr protección ('bichos'|'capo'|''), prD día de la próxima cuota,
   mq {id: n} máquinas truchas, cx calor de lo que hiciste, auto lavado de Norma a la noche, v {puesto, mq, lav, com} acumulados,
   d {neg, lav, net, exc, ins} del día (se reinicia a la mañana), insp inspección pendiente}. */
{
const JL=(k,v)=>window.__jfLoss&&window.__jfLoss(k,v);   // el tablero del jefe (jefe.js): dónde se pierde plata
const NX=window.__negro={};
const S=()=>{ const s=TY.nx||(TY.nx={}); s.neg=s.neg||0; s.ct=Object.assign({turco:0,norma:0,flaco:0},s.ct||{}); s.pr=s.pr||''; s.mq=s.mq||{}; s.cx=s.cx||0;
  s.v=Object.assign({puesto:0,mq:0,lav:0,com:0},s.v||{}); s.d=Object.assign({neg:0,lav:0,net:0,exc:0},s.d||{}); return s; };
NX.S=S;
const NG=()=>window.__negocio, CAM=()=>window.__caminos;
const $$=v=>(v<0?'-$':'$')+Math.abs(Math.round(v)).toLocaleString('es-AR');
const rnd1=a=>a[Math.floor(Math.random()*a.length)];
const af=()=>{ const c=CAM(); return c&&c.af?c.af():{con:0,pro:0,neg:0}; };
const fama=(k,v)=>{ const c=CAM(); if(c&&c.fama) c.fama(k,v); };
const stage=()=>window.__empresa?window.__empresa.stage():0;
const negra=(v,why)=>{ const s=S(); s.neg+=v; s.d.neg+=v; };

/* ---------- la línea trucha: productos propios del negro ---------- */
const TRU=[
 {id:'reloj',lv:2,mat:5,shady:1,tru:1,name:'unos relojes "suizos"',price:70,h:.05,pts:[[0,0],[.08,0],[.085,.012],[.085,.032],[.07,.044],[.04,.05],[0,.05]]},
 {id:'medalla',lv:3,mat:6,shady:1,tru:1,gold:1,name:'unas medallas de maratón (que nadie corrió)',price:80,h:.13,pts:[[0,0],[.075,0],[.075,.018],[.065,.022],[.065,.03],[.075,.034],[.075,.05],[.02,.06],[.012,.1],[.024,.11],[.024,.125],[.012,.13],[0,.13]]},
 {id:'figura',lv:5,mat:8,shady:1,tru:1,name:'unas figuras de colección "originales"',price:110,h:.24,pts:[[0,0],[.07,0],[.07,.02],[.04,.03],[.05,.09],[.035,.15],[.04,.16],[.028,.17],[.045,.2],[.04,.225],[.02,.24],[0,.24]]}];
for(const p of TRU) if(!PRODUCTS.some(x=>x.id===p.id)){ PRODUCTS.push(p); SHADY.push(p); reg('p_'+p.id,geoLathe(p.pts,22)); }
NX.TRU=TRU;
const truP=()=>SHADY.filter(p=>(p.lv||1)<=SK.lv&&!p.gear);

/* ---------- la plata de lo turbio va a la negra ---------- */
{ const op=TYC.onPaid; TYC.onPaid=function(o,amt){ const r=op.apply(TYC,arguments); if(o&&o.shady&&amt>0&&!o.stk){ money-=amt; bump(); __DAY.earn-=amt; negra(amt); dirty=1; } return r; }; }

/* ---------- contactos ---------- */
const CT=[
 {id:'turco',n:'El Turco',r:'puesto en la feria',af:15,p:40,d:'Tiene un puesto en la feria que abre de 16 a 2. Te vende lo trucho que hagas: relojes, medallas, figuras. Paga en negro y no pide factura, ni nombre.'},
 {id:'norma',n:'Norma',r:'contadora',af:25,p:120,d:'«Yo no pregunto de dónde viene. Pregunto cuánto.» Lava al 15 % en vez del 30, te agranda el cupo y, si querés, lo pasa sola a la noche.'},
 {id:'flaco',n:'El Flaco',r:'depósito sin cartel',af:30,p:150,d:'Impresoras sin factura a poco más de la mitad del precio, y te compra las que tengas guardadas. No te pregunta de dónde. No le preguntes de dónde.'}];
NX.CT=CT;
const ctAf=c=>Math.max(5,c.af-5*rk('contactos'));
function conocer(id){ const s=S(), c=CT.find(x=>x.id===id); if(!c||s.ct[id]) return false;
  if(af().neg<ctAf(c)){ sfx.no(); toast(c.n+' no atiende a cualquiera: hace falta negro '+ctAf(c),true,2600); return false; }
  if(s.neg<c.p){ sfx.no(); toast('La presentación se paga en negro: '+$$(c.p),true,2600); return false; }
  s.neg-=c.p; s.ct[id]=1; s.cx+=4; fama('neg',2); sfx.p('billetes'); toast('Ya conocés a '+c.n+' ('+c.r+').',false,3000); TYC.save&&TYC.save(1); return true; }
NX.conocer=conocer;

/* ---------- lavar ---------- */
const COM=()=>S().ct.norma?.15:.3;
const cupo=()=>{ const s=S(); return Math.round(60+.5*Math.max(0,__DAY.earn-s.d.net)+(s.ct.norma?80:0)); };
const resto=()=>Math.max(0,cupo()-S().d.lav);
NX.cupo=cupo; NX.resto=resto; NX.com=COM;
function lavar(n,quiet){ const s=S(); n=Math.min(Math.round(n),s.neg); if(n<=0) return 0; const r=resto(), exc=Math.max(0,n-r), com=Math.round(n*COM()), net=n-com;
  JL('Lavado',com); s.neg-=n; s.d.lav+=n; s.d.net+=net; s.d.exc+=exc; s.v.lav+=n; s.v.com+=com; money+=net; bump(); __DAY.earn+=net; if(NG()&&NG().anota) NG().anota('lavado',net,0);
  if(exc>0){ s.cx+=exc/40; }
  if(!quiet){ sfx.p('caja_reg'); toast('Pasaste '+$$(n)+' por la caja: entran '+$$(net)+' (comisión '+$$(com)+')'+(exc?'. Pasaste el cupo por '+$$(exc)+': se nota.':''),!!exc,3600); }
  dirty=1; return net; }
NX.lavar=lavar;

/* ---------- el puesto de la feria (El Turco) ---------- */
const abierto=()=>CLK.min>=960&&CLK.min<1560;
const ptDt=()=>60*Math.pow(.85,rk('contactos'))*(TY.rep>3.5?1.1:1);
const ptPrecio=pr=>Math.round(pr.price*1.3*(1+.15*rk('contactos')));
const truKeys=()=>Object.keys(TY.inv||{}).filter(k=>TY.inv[k]>0&&(PRODUCTS.find(p=>p.id===k.split('|')[0])||{}).shady);
let ptT=20, ptN=0, ptV=0, ptAv=0;
function puesto(dt){ const s=S(); if(!s.ct.turco||!abierto()) return; ptT-=dt; if(ptT>0) return; ptT=ptDt()*(.6+Math.random()*.8);
  const K=truKeys(); if(!K.length) return; K.sort((a,b)=>TY.inv[b]-TY.inv[a]); const k=K[0], pr=PRODUCTS.find(p=>p.id===k.split('|')[0]);
  TY.inv[k]--; if(!TY.inv[k]) delete TY.inv[k]; const v=ptPrecio(pr); negra(v); s.v.puesto++; s.cx+=.5; fama('neg',.4); ptN++; ptV+=v;
  if(typeof invSync==='function') invSync(); if(typeof psSync==='function') psSync(); phSig=''; dirty=1; }
NX.puesto=puesto; NX.ptPrecio=ptPrecio; NX.ptDt=ptDt;
function avisos(dt){ ptAv-=dt; if(ptAv>0) return; ptAv=15; if(ptN){ toast('El Turco vendió '+ptN+' de lo trucho en la feria: +'+$$(ptV)+' en negro',false,2800); ptN=0; ptV=0; } }

/* ---------- el mercado negro de máquinas (El Flaco) ---------- */
const mqOk=m=>!m.st&&m.price>0&&m.id!=='cacharro'&&(!NG()||NG().tierOf(m)<=stage()+1);
const mqP=m=>Math.round(m.price*.55);
const mqV=m=>Math.round(m.price*.6);
const truchas=()=>Object.values(S().mq).reduce((a,b)=>a+(b||0),0);
NX.mqP=mqP; NX.truchas=truchas;
function comprarMq(id){ const s=S(), m=PRINTERS.find(p=>p.id===id); if(!m||!s.ct.flaco||!mqOk(m)) return false; const p=mqP(m);
  if(s.neg<p){ sfx.no(); toast('El Flaco cobra en negro: '+$$(p),true,2400); return false; }
  s.neg-=p; const T=TY.sto||(TY.sto={}); T[id]=(T[id]||0)+1; s.mq[id]=(s.mq[id]||0)+1; s.v.mq++; s.cx+=3; fama('neg',1.5); sus=Math.min(5,sus+(Math.random()<.4?1:0)); setSus();
  sfx.p('caja_deja'); toast('Llegó una '+m.name+' en una caja sin logo. Está guardada: la ubicás desde la Tienda. Sin garantía y buscada.',false,3800); TYC.save&&TYC.save(1); return true; }
NX.comprarMq=comprarMq;
function venderMq(id){ const s=S(), T=TY.sto||{}, m=PRINTERS.find(p=>p.id===id); if(!m||!s.ct.flaco||!(T[id]>0)) return false; const v=mqV(m);
  T[id]--; if(!T[id]) delete T[id]; if(s.mq[id]){ s.mq[id]--; if(!s.mq[id]) delete s.mq[id]; } negra(v); fama('neg',1); sfx.p('billetes');
  toast('El Flaco se llevó la '+m.name+': +'+$$(v)+' en negro. No preguntó nada.',false,3200); return true; }
NX.venderMq=venderMq;
/* en un allanamiento, las truchas son lo primero que buscan */
function secuestraTruchas(){ const s=S(), T=TY.sto||{}, L=[]; let n=0;
  for(const id of Object.keys(s.mq)){ let q=s.mq[id]; while(q>0){ q--; if(T[id]>0){ T[id]--; if(!T[id]) delete T[id]; n++; continue; }
      const f=FURN.find(f=>f.def.unit&&f.def.unit.id===id&&f.u&&f.u.st==='idle'&&!(placing&&placing.obj===f)); if(f){ rmFurn(f); if(typeof setComf==='function') setComf(); n++; } } delete s.mq[id]; }
  if(n){ const f=Math.round(40*n*SKF.fine()); JL('Redadas',f); money-=f; bump(); __DAY.spent+=f; L.push('Se llevaron '+n+(n>1?' impresoras':' impresora')+' sin factura (las del Flaco) y te multaron con '+$$(f)+'. Esas no vuelven.'); }
  return L; }

/* ---------- la protección ---------- */
const PRT={bichos:{n:'Los Bichos',p:35,af:20,d:'Los de las pintadas. Por una cuota, ningún chorro se acerca al taller.',vivo:()=>!(TY.gk&&TY.gk.m>=3)},
  capo:{n:'El Capo',p:110,af:45,d:'Ningún chorro, las redadas llegan bastante menos y casi siempre te avisan antes. El Capo no regala nada: cobra puntual.',ok:()=>TY.capo>=3,vivo:()=>!(TY.st&&TY.st.dead&&TY.st.dead.capo)}};
const prVivo=id=>{ const P=PRT[id]; return !!P&&(!P.vivo||P.vivo()); };   /* a una banda que ya no existe no se le paga */
NX.PRT=PRT;
const prOk=id=>{ const P=PRT[id]; return af().neg>=P.af||(P.ok&&P.ok()); };
function proteger(id){ const s=S(), P=PRT[id]; if(!P||!prVivo(id)) return false; if(!prOk(id)){ sfx.no(); toast(P.n+' no te conoce todavía',true,2400); return false; }
  if(s.neg<P.p){ sfx.no(); toast('La primera semana se paga por adelantado, en negro: '+$$(P.p),true,2600); return false; }
  s.neg-=P.p; s.pr=id; s.prD=CLK.day+7; fama('neg',2); sfx.p('billetes'); toast(P.n+' te cuida desde hoy. La próxima cuota, el día '+s.prD+'.',false,3200); TYC.save&&TYC.save(1); return true; }
NX.proteger=proteger;
function dejar(){ const s=S(); if(!s.pr) return; const P=PRT[s.pr]; s.pr=''; s.prD=0; sfx.p('toque'); toast('Le avisaste a '+P.n+' que no necesitás más nada. Te miraron largo.',true,3000); }
NX.dejar=dejar;
function cuota(){ const s=S(); if(s.pr&&!prVivo(s.pr)){ const n=PRT[s.pr].n; s.pr=''; s.prD=0; return n+' ya no cobra: no queda nadie para cuidarte.'; } if(!s.pr||CLK.day<s.prD) return null; const P=PRT[s.pr];
  if(s.neg>=P.p){ s.neg-=P.p; s.prD=CLK.day+7; return P.n+' pasó a cobrar la cuota: -'+$$(P.p)+' de la negra.'; }
  const b=Math.round(P.p*1.5); if(money>=b){ JL('Recargo de la protección',b-P.p); money-=b; bump(); __DAY.spent+=b; s.prD=CLK.day+7; return P.n+' pasó a cobrar y no tenías negra: se la llevaron en blanco, con recargo. -'+$$(b)+'.'; }
  const I=TY.inv||{}, n=Math.ceil(Object.values(I).reduce((a,b)=>a+b,0)/2); let q=n; for(const k of Object.keys(I)){ if(q<=0) break; const t=Math.min(I[k],q); I[k]-=t; q-=t; if(!I[k]) delete I[k]; }
  if(typeof invSync==='function') invSync(); s.pr=''; s.prD=0; s.cx+=8;
  return '<b>Represalia.</b> No tenías para la cuota de '+P.n+'. Entraron de noche y se llevaron '+n+' piezas del depósito. Ya no te cuidan.'; }
NX.cuota=cuota;

/* ---------- mientras no estabas: el Turco sigue vendiendo, a la mitad ---------- */
{ const ng=NG(); if(ng&&ng.offline){ const of=ng.offline; ng.offline=function(sec){ const r=of.apply(this,arguments), s=S(); r.nx=null; if(!s.ct.turco) return r;
    const n=Math.floor(sec*.5/ptDt()*10/24); let q=0, v=0; for(let i=0;i<n;i++){ const K=truKeys(); if(!K.length) break; K.sort((a,b)=>TY.inv[b]-TY.inv[a]); const k=K[0], pr=PRODUCTS.find(p=>p.id===k.split('|')[0]); TY.inv[k]--; if(!TY.inv[k]) delete TY.inv[k]; q++; v+=ptPrecio(pr); }
    if(q){ s.neg+=v; s.v.puesto+=q; r.nx={q,v}; } return r; };
    const rs=ng.resumen; ng.resumen=function(r){ const x=r&&r.nx; if(!x) return rs.apply(this,arguments); const m=TYC.modal;
      TYC.modal=function(t,h,b){ TYC.modal=m; const kv='<div class="kv"><span>El puesto del Turco</span><span>'+x.q+' truchas · '+$$(x.v)+' en negro</span></div>';
        return m.call(TYC,t,h.replace(/(<div class="kv"><span>Gastos)/,kv+'$1'),b); };
      try{ return rs.apply(this,arguments); } finally{ TYC.modal=m; } }; } }

/* ---------- el calor ---------- */
function calor(){ const s=S(), a=af(); return Math.max(0,Math.min(100,Math.round(a.neg*.45+sus*7+Math.min(25,s.neg/40)+5*truchas()+s.cx))); }
NX.calor=calor;
const CALN=c=>c<20?'tranqui':c<40?'se habla':c<60?'te miran':c<80?'te buscan':'te tienen fichado';
{ const C=CAM(); if(C){ const r0=C.riesgo, d0=C.redada;
    C.riesgo=function(){ const b=r0(), c=calor(), s=S(); let x=c>=40?(c-35)/130:0; if(TY.red>=CLK.day) x*=.3; let p=Math.max(b,x);
      if(s.pr==='capo') p*=.35; else if(s.pr==='bichos') p*=.85; return Math.min(.6,p); };
    C.redada=function(t){ const s=S(), c=calor(), L=[];
      if(s.pr==='capo'&&Math.random()<.6){ L.push('<b>Te avisaron una hora antes.</b> El Capo cumple: escondiste la plata negra y lo trucho.'); L.push(...d0('multa')); return L; }
      if(c>=80&&!t){ L.push('<b>Operativo grande.</b> Vinieron dos patrulleros y un fiscal con chaleco. Se llevaron todo lo que olía raro.'); L.push(...d0('allana'),...d0('clausura'));
        if(s.neg>0){ JL('Redadas',s.neg); L.push('Encontraron la plata negra: -'+$$(s.neg)+'.'); s.neg=0; } L.push(...secuestraTruchas()); s.cx=Math.max(0,s.cx-25); return L; }
      const R=d0(t); L.push(...R);
      if(c>=55&&s.neg>0){ const q=Math.round(s.neg/2); JL('Redadas',q); s.neg-=q; L.push('Encontraron plata sin papeles en un cajón: se llevaron '+$$(q)+' de la negra.'); }
      if(R.length&&/Allanamiento/.test(R[0])) L.push(...secuestraTruchas());
      return L; };
    NX.redada0=d0; } }
/* el calor se calma solo, de a poco */
function calma(){ const s=S(); s.cx=Math.max(0,s.cx*.85-1); }

/* ---------- cada mañana ---------- */
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const r=dc.apply(TYC,arguments), s=S(), d=s.d;
    if(d.neg) r.rows.push(['Plata negra del día','+'+$$(d.neg)+' (aparte de la caja)',false]);
    if(d.lav) r.rows.push(['Lavado','pasaste '+$$(d.lav)+', entraron '+$$(d.net),false]);
    if(s.neg) r.rows.push(['Negra sin lavar',$$(s.neg)+' · calor '+calor(),false]);
    return r; }; }
{ const nd=TYC.newDay; TYC.newDay=function(){ const s=S();
    /* Norma lava sola lo que entra en el cupo, antes de cerrar el día */
    let nl=0; if(s.ct.norma&&s.auto&&s.neg>0&&TUT.done) nl=lavar(Math.min(s.neg,resto()),true);
    const exc=s.d.exc;
    const r=nd.apply(TYC,arguments); if(!TUT.done) return r; const L=[];
    if(nl) L.push('Norma pasó plata negra por la caja a la noche: entraron '+$$(nl)+'.');
    if(exc>0&&Math.random()<Math.min(.85,exc/(cupo()+80))){ const m=Math.round(exc*.6); JL('Rentas',m); money-=m; bump(); __DAY.spent+=m; TYC.rep(-.1); s.cx+=10;
      L.push('<b>Inspección de Rentas.</b> «Mucha venta para tan poco movimiento, ¿no?». Ayer pasaste '+$$(exc)+' de más por la caja. Multa: -'+$$(m)+'.'); }
    const q=cuota(); if(q) L.push(q);
    calma(); s.d={neg:0,lav:0,net:0,exc:0};
    if(L.length){ const el=$('dayl'); if(el) el.insertAdjacentHTML('beforeend',L.map(t=>'<p>'+t+'</p>').join('')); }
    return r; }; }

/* ---------- el tic ---------- */
let dirty=1, hT=0;
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started) return; const s=S();
    if(TUT.done){ puesto(dt); avisos(dt); if(s.pr) TY.prot=1; }
    hT-=dt; if(hT<=0||dirty){ hT=.5; dirty=0; hud(); } }; }
function hud(){ const m=$('money'); if(!m) return; let e=$('negra'); const s=S();
  if(!e){ e=document.createElement('small'); e.id='negra'; m.appendChild(e); }
  e.textContent=s.neg>0?'+ '+$$(s.neg)+' en negro':''; e.hidden=!(s.neg>0); }

/* ---------- en el árbol: lo nuevo del camino Negro ---------- */
{ const c=CAM(); if(c&&c.FX){ const f=c.FX.neg; c.FX.neg=a=>f(a).concat([[10,'La trastienda en la compu: plata negra, lavado, contactos'],[0,'Plata negra sin lavar'+(S().neg?' ('+$$(S().neg)+')':'')+': sube el calor',S().neg>0,1],
    [0,'Protección de '+(S().pr?PRT[S().pr].n:'los capos'),!!S().pr],[0,'Máquinas sin factura: buscadas en los allanamientos',truchas()>0,1]]); } }

/* ---------- la pestaña Trastienda de la compu ---------- */
const vis=()=>{ const s=S(); return af().neg>=10||s.neg>0||s.ct.turco||s.ct.norma||s.ct.flaco||!!s.pr; };
NX.vis=vis;
const pnm=n=>n.replace(/^(un|una|unos|unas) /,'').replace(/^./,m=>m.toUpperCase());
function html(){ const s=S(), a=af(), c=calor(), r=resto(); let h='';
  /* la plata negra y el lavado */
  h+='<div class="po emp-wide nx"><div class="poh"><span>Plata negra</span><span>negro '+Math.round(a.neg)+'</span></div><div class="nxtop"><div class="nxneg"><small>Sin lavar</small><b>'+$$(s.neg)+'</b><small>Hoy entraron '+$$(s.d.neg)+'</small></div>'+
    '<div class="nxcal"><small>Calor · '+CALN(c)+'</small><div class="nxbar"><i style="width:'+c+'%"></i><b>'+c+'</b></div><small>Con calor llegan redadas'+(c>=55?': se llevan la mitad de la negra':'')+(c>=80?' y desde 80, el operativo grande':'')+'.</small></div></div>';
  h+='<p class="eqtip">La negra no sirve para la Tienda ni para el alquiler: pasala por la caja como si fueran ventas. Cupo de hoy: '+$$(cupo())+' (te quedan '+$$(r)+') · comisión '+Math.round(COM()*100)+'%. Lo que pasa del cupo se nota: a la mañana puede venir Rentas.</p>';
  h+='<div class="nxlav"><button type="button" data-x="nxlav" data-v="50"'+(s.neg>0?'':' disabled')+'>Lavar $50</button><button type="button" data-x="nxlav" data-v="200"'+(s.neg>0?'':' disabled')+'>Lavar $200</button>'+
    '<button type="button" data-x="nxlav" data-v="cupo"'+(s.neg>0&&r>0?'':' disabled')+'>Lavar hasta el cupo · '+$$(Math.min(r,s.neg))+'</button>'+
    (s.ct.norma?'<button type="button" class="alt" data-x="nxauto">Norma lava sola a la noche: '+(s.auto?'sí':'no')+'</button>':'')+'</div>';
  h+='<small class="nxk">Lavado en total: '+$$(s.v.lav)+' · comisiones '+$$(s.v.com)+'</small></div>';
  /* contactos */
  h+='<div class="po emp-wide nx"><div class="poh"><span>Contactos</span><span>la presentación se paga en negro</span></div><div class="ngc">';
  for(const ct of CT){ const ya=s.ct[ct.id], need=ctAf(ct), ok=a.neg>=need;
    h+='<div class="'+(ya?'nxya':ok?'':'off')+'"><b>'+ct.n+' · '+ct.r+'</b><small>'+ct.d+'</small>'+(ya?'<small class="ngk">Ya lo conocés.</small>':
      '<small class="ngk">'+(ok?'Te recibe.':'Con negro '+need+'.')+' Presentación: '+$$(ct.p)+' en negro.</small><button type="button" data-x="nxct" data-v="'+ct.id+'"'+(ok&&s.neg>=ct.p?'':' disabled')+'>Conocer · '+$$(ct.p)+'</button>')+'</div>'; }
  h+='</div></div>';
  /* la línea trucha y el puesto */
  if(s.ct.turco){ const Pn=NG(), P=Pn?Pn.S().plan:{}, pc=Pn?Pn.S().pc:{}, COLS=SHELFA();
    h+='<div class="po emp-wide nx"><div class="poh"><span>Línea trucha · el puesto del Turco</span><span>'+(abierto()?'abierto':'abre a las 16')+'</span></div><p class="eqtip">Lo trucho entra al plan de producción como lo demás: se imprime, se guarda en el depósito y el Turco lo vende de 16 a 2, uno cada '+Math.round(ptDt())+' s, en negro. Por la vidriera y la web no sale. Cada venta suma un poco de calor.</p><div class="ngp">';
    for(const pr of truP()){ const c=pc[pr.id]&&COLS.includes(pc[pr.id])?pc[pr.id]:COLS[0], k=pr.id+'|'+c, w=P[k]||0, hay=(TY.inv||{})[k]||0;
      h+='<div><button type="button" class="ngsw" data-x="ngcol" data-v="'+pr.id+'" style="background:'+c+'" title="Cambiar color"></button><span>'+pnm(pr.name)+'<small>'+$$(ptPrecio(pr))+' en negro · hay '+hay+'</small></span><button type="button" class="mini" data-x="ngmn" data-v="'+k+'"'+(w?'':' disabled')+'>−</button><b>'+w+'</b><button type="button" class="mini" data-x="ngmas" data-v="'+k+'">+</button></div>'; }
    h+='</div><small class="nxk">Vendidas en la feria: '+s.v.puesto+'</small></div>'; }
  /* el mercado negro */
  if(s.ct.flaco){ const T=TY.sto||{}, M=PRINTERS.filter(mqOk);
    h+='<div class="po emp-wide nx"><div class="poh"><span>El depósito del Flaco</span><span>sin factura</span></div><p class="eqtip">A poco más de la mitad del precio, en negro, y hasta un escalón antes de que se abra en la Tienda. Sin garantía y buscadas: suben el calor y en un allanamiento son lo primero que se llevan.</p><div class="nxmq">';
    for(const m of M) h+='<div><span><b>'+m.name+'</b><small>Tienda '+$$(m.price)+(NG()&&!NG().tierOk(m)?' · todavía no se vende':'')+'</small></span><button type="button" data-x="nxmq" data-v="'+m.id+'"'+(s.neg>=mqP(m)?'':' disabled')+'>'+$$(mqP(m))+'</button></div>';
    h+='</div>'; const G=Object.keys(T).filter(id=>T[id]>0&&PRINTERS.find(p=>p.id===id));
    if(G.length) h+='<p class="eqtip">Te compra las que tengas guardadas, al 60 %, en negro:</p><div class="nxmq">'+G.map(id=>{ const m=PRINTERS.find(p=>p.id===id); return '<div><span><b>'+m.name+'</b><small>guardadas: '+T[id]+(s.mq[id]?' · '+s.mq[id]+' truchas':'')+'</small></span><button type="button" class="alt" data-x="nxvm" data-v="'+id+'">Vender · '+$$(mqV(m))+'</button></div>'; }).join('')+'</div>';
    h+='<small class="nxk">Compradas: '+s.v.mq+' · truchas que tenés: '+truchas()+'</small></div>'; }
  /* protección */
  h+='<div class="po emp-wide nx"><div class="poh"><span>Protección</span><span>'+(s.pr?PRT[s.pr].n+' · cuota el día '+s.prD:'nadie te cuida')+'</span></div><div class="ngc">';
  for(const id in PRT){ if(!prVivo(id)&&s.pr!==id) continue; const P=PRT[id], ok=prOk(id), on=s.pr===id;
    h+='<div class="'+(on?'nxya':ok?'':'off')+'"><b>'+P.n+' · '+$$(P.p)+' por semana</b><small>'+P.d+'</small><small class="ngk">'+(on?'Te cuida. Si no hay negra para la cuota, te la cobran en blanco con recargo; si tampoco hay, represalia.':ok?'Te atienden.':'Con negro '+P.af+(P.ok?' o con tres trabajos para El Capo':'')+'.')+'</small>'+
      (on?'<button type="button" class="alt" data-x="nxdej">Dejar de pagar</button>':'<button type="button" data-x="nxpr" data-v="'+id+'"'+(ok&&s.neg>=P.p&&!s.pr?'':' disabled')+'>Arreglar · '+$$(P.p)+'</button>')+'</div>'; }
  h+='</div></div>';
  return h; }
NX.html=html;
const P=window.__PCB=window.__PCB||{};
P.nxlav=v=>{ const s=S(); lavar(v==='cupo'?Math.min(s.neg,resto()):+v); };
P.nxauto=()=>{ const s=S(); s.auto=s.auto?0:1; sfx.p('toque'); };
P.nxct=id=>conocer(id);
P.nxmq=id=>comprarMq(id);
P.nxvm=id=>venderMq(id);
P.nxpr=id=>proteger(id);
P.nxdej=()=>dejar();

/* la pestaña, al lado de Ventas */
{ const TB=document.querySelector('#phone .phtabs'), tab=document.createElement('button'); tab.type='button'; tab.id='ptTra'; tab.dataset.pt='tra'; tab.textContent='Trastienda'; tab.hidden=true;
  const ven=$('ptVen'); if(ven&&ven.nextSibling) TB.insertBefore(tab,ven.nextSibling); else TB.appendChild(tab);
  const pc=()=>!!(window.__pcx&&window.__pcx.on);
  const dp=drawPhone; drawPhone=function(){ const on=pc()&&TUT.done&&vis(), want=phTab==='tra'&&on; if(phTab==='tra'&&!on) phTab='ped'; if(want) phTab='neg'; dp(); if(want) phTab='tra';
    tab.hidden=!on;
    if(want){ for(const b of TB.querySelectorAll('button')) b.classList.toggle('on',b===tab); $('phbody').innerHTML=html(); } else tab.classList.remove('on'); };
  NX.tab=tab; }
setInterval(()=>{ if(phOpen&&phTab==='tra'&&!document.querySelector('#phbody :focus')) drawPhone(); },3000);

{ const st=document.createElement('style'); st.textContent=`
#money #negra{display:block;margin-top:-2px;font-size:13px;font-weight:700;letter-spacing:0;color:#d7b8ff;text-shadow:var(--gts)}#money #negra[hidden]{display:none}
#phbody .nx .poh{background:#2b1d3a;color:#f3e8ff}
#phbody .nx .nxtop{display:grid;grid-template-columns:minmax(150px,1fr) 2fr;gap:10px;margin-top:6px}
#phbody .nx .nxneg{background:#3c2752;color:#f3e8ff;border:2.5px solid var(--ink);border-radius:var(--r1);padding:6px 10px;box-shadow:3px 3px 0 var(--ink)}
#phbody .nx .nxneg b{display:block;font:400 26px/1.1 var(--display);letter-spacing:1px;color:#d7b8ff}#phbody .nx .nxneg small{display:block;font-size:11px;font-weight:600;opacity:.85}
#phbody .nx .nxcal small{display:block;font-size:11px;font-weight:700;color:var(--gris)}
#phbody .nx .nxbar{position:relative;height:20px;border:2.5px solid var(--ink);border-radius:var(--r1);background:var(--paper2);overflow:hidden;margin:3px 0}
#phbody .nx .nxbar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#ffd23f,#ff8c42 50%,#e4572e);border-right:2.5px solid var(--ink)}
#phbody .nx .nxbar b{position:absolute;left:8px;top:0;font:400 16px/1.2 var(--display);color:#fff;text-shadow:var(--tk2)}
#phbody .nx .nxlav{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#phbody .nx .nxlav button{font-size:12px;padding:5px 9px}
#phbody .nx .nxk{display:block;font-size:11px;font-weight:600;color:var(--gris);margin-top:4px}
#phbody .nx .ngc>div.nxya{background:#efe2ff}
#phbody .nx .nxmq{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin-top:6px}
#phbody .nx .nxmq>div{display:flex;align-items:center;gap:8px;padding:5px 8px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper);font-size:12.5px}
#phbody .nx .nxmq span{flex:1}#phbody .nx .nxmq small{display:block;font-size:10.5px;font-weight:600;color:var(--gris)}#phbody .nx .nxmq button{font-size:12px;padding:4px 8px}`; document.head.appendChild(st); }
}
