/* ============ combate: vida de los enemigos, clic y E, escudo levantado, munición, mejoras, enemigos distintos, fin del día ============ */
/* Pedido de Facu (diciembre 2026), después del análisis de las mecánicas: «Lo de la vida de los enemigos arreglalo. Agregá todo».
   - La vida de los enemigos ya no depende del arma que tenés en la mano (antes `secDps` la calculaba con el daño y la cadencia de tu arma:
     con la minigun eran esponjas). Ahora crece con los días (`secDps`), y la ola del final no se triplica con la ametralladora.
   - Con el arma afuera: el clic tira y la E usa lo que tengas cerca (si no hay nada, la E también tira). El escudo se levanta con el
     clic derecho: protege mucho más, pero no tirás y caminás más lento.
   - Munición: las armas de fuego (menos el trabuco y la ametralladora de tuercas) tienen cargador y balas de reserva. R recarga, y se
     recarga sola al vaciarse. Las balas se imprimen en el Banco de armas (Tab › Banco de armas, en el taller) con filamento, y a
     veces los enemigos que caen dejan algunas.
   - Mejoras imprimibles en el Banco de armas: mira, cañón reforzado, cargador ampliado, gatillo liviano (y filo y mango para el machete);
     refuerzos para las armaduras y su reparación (ver `inventario.js`).
   - Enemigos distintos en los tiroteos de la ciudad: el que tira de lejos (el de siempre, con más puntería), el que corre a pegarte de
     cerca y el que viene con un escudo (un cartel de PARE): de frente casi no le entra nada, hay que flanquearlo o romperle el escudo.
   - Fin del día: además de la plata, cuántos enemigos bajaste, las balas gastadas, el daño recibido y las armaduras rotas. */
{
const CB=window.__combate={};
const MO=()=>window.__mochila;
/* ---------- 1. la vida de los enemigos ---------- */
secDps=function(){ return clamp(.75+.1*((CLK.day||1)-1),.75,1.6); };
{ const fw=f47Wave; f47Wave=function(){ const w=window.__GUNW; window.__GUNW=Object.assign({},w,{id:'_vida'}); try{ return fw.apply(this,arguments); } finally{ window.__GUNW=w; } }; }
/* ---------- 2. mejoras y daño efectivo del arma ---------- */
const MAG={revolver:6,escopeta:2,glock:15,ak47:30,minigun:150};
const RLT={revolver:1.7,escopeta:1.5,glock:1.1,ak47:1.9,minigun:3.2};
const START={revolver:18,escopeta:8,glock:30,ak47:60,minigun:300};
const UPW={mira:{n:'Mira impresa',d:'Menos dispersión: las balas van más justo al punto.',p:40,f:4,ok:g=>!g.melee},canon:{n:'Cañón reforzado',d:'+25 % de daño.',p:60,f:6,ok:g=>!g.melee},
  carg:{n:'Cargador ampliado',d:'+50 % de balas por cargador.',p:50,f:5,ok:g=>!!MAG[g.id]},gat:{n:'Gatillo liviano',d:'Tira un 15 % más rápido.',p:50,f:5,ok:g=>!g.melee},
  filo:{n:'Filo templado',d:'+30 % de daño.',p:40,f:3,ok:g=>!!g.melee},grip:{n:'Mango con grip',d:'Golpea un 15 % más rápido.',p:30,f:3,ok:g=>!!g.melee}};
const WU=id=>{ const U=TY.wu||(TY.wu={}); return U[id]||(U[id]={}); };
let DMK=1; const UC=new Map();
{ const gw=gunW; gunW=function(){ let g=gw(); const u=TY.wu&&TY.wu[g.id];
    if(u){ const k=Object.keys(u).filter(x=>u[x]).sort().join(); if(k){ let e=UC.get(g); if(!e||e._k!==k){ e=Object.assign({},g,{_k:k}); if(u.mira) e.cone=Math.min(.99,g.cone+.04); if(u.canon) e.dmg=g.dmg*1.25; if(u.filo) e.dmg=g.dmg*1.3; if(u.gat||u.grip) e.cool=g.cool*.85; UC.set(g,e); } g=e; } }
    return DMK!==1?Object.assign({},g,{dmg:g.dmg*DMK}):g; }; }
CB.withDmg=(k,f)=>{ const o=DMK; DMK=k; try{ return f(); } finally{ DMK=o; } };
/* ---------- 3. munición ---------- */
const DS={k0:0,sh:0,dm:0};
const magOf=id=>MAG[id]?Math.round(MAG[id]*(TY.wu&&TY.wu[id]&&TY.wu[id].carg?1.5:1)):0;
function amOf(id){ if(!MAG[id]) return null; const A=TY.am||(TY.am={}); if(!A[id]) A[id]={m:magOf(id),r:START[id]}; return A[id]; }
const RL={t:0,id:null,T:1}; let emptyT=0;
function reload(){ const g=gunW(), a=amOf(g.id); if(!a||RL.t>0) return false; const need=magOf(g.id)-a.m; if(need<=0) return false;
  if(a.r<=0){ noAmmo(); return false; } RL.t=RL.T=RLT[g.id]||1.5; RL.id=g.id; tone(300,.05,'square',.05,.7); tone(220,.08,'square',.04,.8,.12); return true; }
function reloadEnd(){ const a=amOf(RL.id); RL.t=0; if(!a) return; const n=Math.min(magOf(RL.id)-a.m,a.r); a.m+=n; a.r-=n; tone(620,.04,'square',.05,1.2); tone(900,.05,'square',.05,1,.06); }
let clickT=0;
function noAmmo(){ if(time>clickT){ clickT=time+.3; tone(1200,.02,'square',.04,1); } if(time>emptyT){ emptyT=time+4; toast('Sin balas: imprimí munición en el Banco de armas (Tab, en el taller). El machete no se gasta.',true,3600); } }
CB.reload=reload; CB.amOf=amOf; CB.magOf=magOf; CB.RL=RL; CB.MAG=MAG; CB.START=START;
/* el escudo levantado (clic derecho) */
const SH={want:0,k:0}; CB.SH=SH;
const shEq=()=>{ const m=MO(); return !!(m&&m.shield()); };
CB.raised=()=>SH.k>.5&&GUN.on&&shEq();
{ const b0=bang; bang=function(){ if(!GUN.on) return b0(); if(SH.k>.3&&shEq()) return; const g=gunW(), a=amOf(g.id);
    if(!a) return b0(); if(RL.t>0||GUN.cool>0||GUN.k<.8) return;
    if(a.m<=0){ if(!reload()) noAmmo(); return; }
    const c0=GUN.cool; b0(); if(GUN.cool>c0){ a.m--; DS.sh++; if(a.m<=0&&a.r>0) reload(); } }; }
/* ---------- 4. el clic tira, la E usa (con el arma afuera) ---------- */
const modal=()=>{ const M=window.__menu&&window.__menu.MNU; return (M&&M.open)||(window.__intro&&window.__intro.on)||shopOpen||mapOpen||cpOpen||dayOpen||skOpen||phOpen||(MO()&&MO().on); };
let NG=0;
function actNoGun(){ if(!started||!GUN.on||placing) return null; GUN.on=false; NG=1; try{ return actionNow(); } finally{ GUN.on=true; NG=0; } }
function useNoGun(){ const z=ZONE; GUN.on=false; try{ doAction(); } finally{ if(ZONE===z&&!placing) GUN.on=true; labels(); } }
CB.actNoGun=actNoGun;
addEventListener('keydown',e=>{ if(e.repeat||!started||modal()) return;
  if((e.code==='KeyE'||e.code==='Enter')&&GUN.on&&!placing&&actNoGun()){ e.preventDefault(); e.stopImmediatePropagation(); useNoGun(); return; }
  if(e.code==='KeyR'&&GUN.on&&!placing){ reload(); } },true);
{ const a=$('act'); if(a) a.addEventListener('pointerdown',e=>{ if(GUN.on&&!placing&&actNoGun()){ e.stopImmediatePropagation(); e.preventDefault(); useNoGun(); } },true); }
/* clic derecho: levantar el escudo */
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{ if(e.button===2&&e.pointerType!=='touch'){ SH.want=1; e.stopImmediatePropagation(); e.preventDefault(); } },true);
addEventListener('pointerup',e=>{ if(e.button===2) SH.want=0; }); addEventListener('blur',()=>{ SH.want=0; });
{ const sp=SKF.spd; SKF.spd=()=>sp()*(1-.45*SH.k); }
/* el letrero del botón: «Clic Disparar», o la E con lo que se puede usar */
{ const h0=hud; hud=function(dt){ if(!(GUN.on&&!placing&&started)) return h0(dt);
    const act=$('act'); let lab=null; GUN.on=false; try{ h0(dt); lab=act.hidden?null:act.innerHTML; } finally{ GUN.on=true; }
    for(const id of ['no','rot','sell','mv']){ const el=$(id); if(el) el.hidden=true; }
    const K=k=>isTouch?'':'<kbd>'+k+'</kbd>', g=gunW(), a=amOf(g.id), up=SH.k>.3&&shEq();
    const html=lab?lab:(up?'Escudo arriba':RL.t>0?'Recargando…':a&&a.m<=0&&a.r<=0?'Sin balas':(isTouch?'Disparar':K('Clic')+(g.melee?'Golpear':'Disparar')));
    act.hidden=false; act.classList.toggle('off',!lab&&(up||RL.t>0||!!(a&&a.m<=0&&a.r<=0))); if(act.dataset.k!==html){ act.innerHTML=html; act.dataset.k=html; } }; }
/* ---------- 5. el tic: recarga, escudo arriba, el contador de balas ---------- */
const amEl=document.createElement('div'); amEl.id='amm'; amEl.hidden=true; document.body.appendChild(amEl);
{ const st=document.createElement('style'); st.textContent=`#amm{position:fixed;right:18px;bottom:40px;z-index:4;pointer-events:none;font:800 13px system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 #15101f,0 0 6px #15101f;text-align:right;line-height:1.05}
#amm b{font-size:30px;letter-spacing:1px}#amm i{font-style:normal;font-size:16px;opacity:.85}#amm .rl{display:block;height:4px;margin-top:4px;background:#ffffff33;border-radius:3px;overflow:hidden}#amm .rl span{display:block;height:100%;background:#ffd23f}
#amm.low b{color:#ff8c42}#amm.out b{color:#ff4d6d}#amm small{display:block;font-size:11px;opacity:.85;margin-top:2px}`; document.head.appendChild(st); }
let amK='';
{ const gt=gunTick; gunTick=function(dt){ gt(dt);
    if(RL.t>0){ if(!GUN.on||gunW().id!==RL.id){ RL.t=0; } else { RL.t-=dt; if(RL.t<=0) reloadEnd(); } }
    const want=SH.want&&GUN.on&&shEq()&&!placing&&!modal(); SH.k=damp(SH.k,want?1:0,10,dt);
    /* con el escudo arriba: el escudo al medio, el arma abajo */
    if(SH.k>.01){ const s=SH.k, ease=s*s*(3-2*s); wpG.p[1]-=.35*ease; wpG.p[0]+=.05*ease;
      for(const n of [typeof shG!=='undefined'?shG:null,MO()&&MO().tapaG]){ if(!n||!n.vis) continue; n.p[0]=lerp(n.p[0],-.04,ease); n.p[1]=lerp(n.p[1],-.16,ease); n.p[2]=lerp(n.p[2],-.5,ease); n.r[1]=lerp(n.r[1],.05,ease); n.r[0]=lerp(n.r[0],.02,ease); } }
    FPV.I.rl=RL.t>0&&GUN.on?1-RL.t/RL.T:-1;                                  // cada arma hace su recarga (cargador, tambor, caños que se quiebran)
    const g=gunW(), a=GUN.on?amOf(g.id):null; amEl.hidden=!a||!started; if(!a) { amK=''; return; }
    const k=a.m+'|'+a.r+'|'+(RL.t>0?Math.round((1-RL.t/RL.T)*20):-1);
    if(k!==amK){ amK=k; amEl.className=a.m<=0?'out':a.m<=Math.ceil(magOf(g.id)/4)?'low':''; amEl.innerHTML='<b>'+a.m+'</b> <i>/ '+a.r+'</i>'+(RL.t>0?'<span class="rl"><span style="width:'+Math.round((1-RL.t/RL.T)*100)+'%"></span></span>':'<small>'+(isTouch?'':(a.m<magOf(g.id)?'R recarga':''))+'</small>'); } }; }
/* ---------- 6. enemigos distintos ---------- */
const CERCA_L=['¡Vení que te acomodo!','¡Tomá!','¡Quieto ahí!','¡Ahora vas a ver!'];
function walkTo(c,x,z,leash){ if(!BARRIO.walkable(x-CX,z)) return false; if(c.home&&leash&&Math.hypot(x-c.home[0],z-c.home[1])>leash) return false; c.path=[[x,0,z]]; return true; }
function approach(c,dx,dz,dd,len,leash){ for(const a of [0,.6,-.6,1.2,-1.2]){ const ca=Math.cos(a), sa=Math.sin(a), ux=(dx*ca-dz*sa)/dd, uz=(dx*sa+dz*ca)/dd; if(walkTo(c,c.root.p[0]+ux*len,c.root.p[2]+uz*len,leash)) return true; } return false; }
function fire(c,dd,dmg){ shotFx(c); const moving=time-SR.mv<.3, pa=c.pa||0, p=clamp(.44+pa-dd*.022-(moving?.16:0),.06,.44+pa); return Math.random()<p?vitHurt(dmg,c):false; }
function aiFoe(c,dt){ const T=c.ety||'lejos', dx=cam.p[0]-c.root.p[0], dz=cam.p[2]-c.root.p[2], dd=Math.hypot(dx,dz)||1;
  if(!ZONE||dd>34){ c.aim=0; c.held=false; return false; }
  c.faceYaw=Math.atan2(dx,dz); c.rpT=(c.rpT||0)-dt;
  if(T==='cerca'){
    if(dd>1.5&&c.rpT<=0){ c.rpT=.3; approach(c,dx,dz,dd,Math.min(2.4,dd-1.1),c.leash||30); } else if(dd<=1.5) c.path=[];
    if(!c.path.length) c.yaw=dampAng(c.yaw,c.faceYaw,10,dt);
    c.meT=(c.meT==null?1:c.meT)-dt;
    if(dd<2.2){ if(c.meT<=.45&&!c.aim){ c.aim=1; c.held=true; if(Math.random()<.5) say(c,pick(CERCA_L),.8); }
      if(c.meT<=0){ c.meT=1.15+Math.random()*.5; c.aim=0; c.held=false; c.jolt=.6; tone(170,.08,'square',.06,.5); if(dd<2.4&&vitHurt(c.dmg||13,c)) return true; } }
    else { c.meT=Math.max(c.meT,.55); c.aim=0; c.held=false; }
    return false; }
  const want=T==='escudo'?6:10;
  if(c.rpT<=0){ c.rpT=.7; if(dd>want+2) approach(c,dx,dz,dd,Math.min(2,dd-want),c.leash||14); else if(T==='lejos'&&dd<5) approach(c,-dx,-dz,dd,1.6,c.leash||14); }
  if(!c.path.length) c.yaw=dampAng(c.yaw,c.faceYaw,8,dt);
  if(dd>20||!trSee(c,dt)){ c.aim=0; c.held=false; return false; }
  c.fireT=(c.fireT==null?2:c.fireT)-dt; if(c.fireT<=.7&&!c.aim){ c.aim=1; c.held=true; if(Math.random()<.35) say(c,pick(c.fl||FOEL),.9); }
  if(c.fireT<=0){ c.fireT=c.rt?c.rt[0]+Math.random()*(c.rt[1]-c.rt[0]):(T==='escudo'?2.8+Math.random()*1.2:2.2+Math.random()*1.4); c.aim=0; c.held=false; if(fire(c,dd,c.dmg||(T==='escudo'?12:14))) return true; }
  return false; }
CB.ai=aiFoe; CB.walkTo=walkTo; CB.approach=approach; CB.fire=fire;
/* el escudo del enemigo: un cartel de PARE */
function shieldNode(c){ const g=node(c.root,{p:[.16,0,.34]}), L=[g];
  L.push(node(g,{g:'box',p:[0,1.0,0],s:[.52,.62,.035],c:hex('#c0392b')}),node(g,{g:'box',p:[0,1.0,-.02],s:[.4,.12,.01],c:hex('#f4f1e8'),ol:0}),node(g,{g:'box',p:[0,.62,.02],s:[.04,.3,.04],c:hex('#6b7078')}));
  if(Array.isArray(c.nodes)) c.nodes.push(...L); return g; }
const TYPES=['lejos','cerca','escudo'];
function setType(c,t){ c.ety=t; c.home=c.home||[c.root.p[0],c.root.p[2]];
  if(t==='cerca'){ c.fierro=0; c.mach=1; c.ai=(c,dt)=>aiFoe(c,dt); c.hp=c.hp0=Math.max(1,Math.round((c.hp||2)*.75)); c.spK=1.55; c.dmg=13; c.leash=30; c.meT=1.4; }
  else if(t==='escudo'){ c.ai=(c,dt)=>aiFoe(c,dt); c.shHp=Math.round(4*secDps()); c.shN=shieldNode(c); c.spK=.8; c.leash=20; }
  else { c.pa=(c.pa||0)+.06; c.rt=c.rt||[2.6,3.6]; }
  return c; }
CB.setType=setType; CB.TYPES=TYPES;
/* de frente, el escudo para casi todo: hay que rodearlo o rompérselo */
CB.hitK=function(c){ if(c.ety!=='escudo'||c.shOff) return 1; const fx=Math.sin(c.yaw), fz=Math.cos(c.yaw), dx=cam.p[0]-c.root.p[0], dz=cam.p[2]-c.root.p[2], dd=Math.hypot(dx,dz)||1;
  if((fx*dx+fz*dz)/dd<.35) return 1; const g=gunW(); c.shHp=(c.shHp==null?4:c.shHp)-g.dmg; tone(1500,.05,'triangle',.05,.6); tone(420,.06,'square',.04,.7); floatText('¡CLANG!',c,false);
  if(c.shHp<=0){ c.shOff=1; if(c.shN) c.shN.vis=false; say(c,'¡Mi cartel!',1.3); } return g.melee?.5:.2; };
{ const ch=cfHit; cfHit=function(c){ const k=CB.hitK(c); return k===1?ch(c):CB.withDmg(k,()=>ch(c)); }; }
{ const cs=cfStart; cfStart=function(S){ cs(S); const F=TR.cf; if(!F) return; let i=0; for(const c of F.foes){ if(c.boss||c.ai||c.van) continue; setType(c,TYPES[i++%3]); }
    const n=F.foes.filter(c=>c.ety==='escudo').length; if(n) setTimeout(()=>toast('Uno viene con un cartel de PARE de escudo: de frente casi no le entra nada. Rodealo o rompéselo.',false,4600),1600); }; }
/* los que caen a veces dejan balas */
{ const td=trDrop; trDrop=function(c){ td(c); if(!c||!c.foe) return; const L=Object.keys(MAG).filter(id=>(TY.guns&&TY.guns[id])||(window.__armas&&window.__armas.own(id))); if(!L.length||Math.random()>.6) return;
    const id=L.includes(TY.gun)?TY.gun:pick(L), a=amOf(id), n=Math.max(2,Math.round(magOf(id)*(.3+Math.random()*.4))); a.r=Math.min(a.r+n,magOf(id)*8); floatText('+'+n+' balas',c,false); }; }
/* ---------- 7. el fin del día ---------- */
{ const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.apply(TYC,arguments); DS.k0=(TY.stats&&TY.stats.kills)||0; DS.sh=0; DS.dm=0; return r; }; }
{ const ap=TYC.apply; TYC.apply=function(s){ const r=ap.call(TYC,s); DS.k0=(TY.stats&&TY.stats.kills)||0; DS.sh=0; DS.dm=0; return r; }; }
{ const vh=vitHurt; vitHurt=function(n,by){ const b=TY.hp; const r=vh(n,by); DS.dm+=Math.max(0,b-TY.hp); return r; }; }
CB.rows=[];
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const d=dc.apply(TYC,arguments); const k=((TY.stats&&TY.stats.kills)||0)-DS.k0, R=d.rows;
    if(k>0) R.push(['Enemigos que bajaste',String(k)]); if(DS.sh) R.push(['Balas que gastaste',String(DS.sh)]); if(DS.dm>=1) R.push(['Daño que recibiste',Math.round(DS.dm)+' de vida',true]);
    const m=MO(); if(m&&m.rotas){ const L=m.rotas(); if(L.length) R.push(['Armaduras rotas',L.join(', '),true]); }
    for(const f of CB.rows){ try{ const r=f(); if(r) R.push(r); }catch(e){} } return d; }; }
CB.DS=DS;
/* ---------- 8. el Banco de armas: munición, mejoras, refuerzos y reparaciones (con filamento, en el taller) ---------- */
const fil=()=>FILA.reduce((s,c)=>s+(STOCK[c]||0),0);
function useFil(n){ let left=n; while(left>0){ let best=null; for(const c of FILA) if((STOCK[c]||0)>0&&(!best||STOCK[c]>STOCK[best])) best=c; if(!best) return false; const k=Math.min(left,STOCK[best]); STOCK[best]-=k; left-=k; } return true; }
CB.fil=fil; CB.useFil=useFil;
const ownG=id=>id==='trabuco'||!!(TY.guns&&TY.guns[id])||!!(window.__armas&&window.__armas.own(id));
const fTag=f=>' Gasta '+f+' de filamento (tenés '+fil()+').';
/* se imprime en la impresora, sin pagar (Facu, diciembre 2026: «al imprimir balas, esto se hace directo desde la impresora, y se
   imprimen las partes de armadura también desde la impresora, no se paga y listo, se hace»): cada cosa del Banco es un trabajo
   «Para vos» de tantas piezas como filamento gasta (`CB.job`); va primero en la impresora y, si estás al lado y está libre, arranca
   en el acto. Al sacar la última pieza se aplica solo (cargador, mejora, reparación o refuerzo: `CB.GA`). `TY.gj` = pedido → trabajo. */
const GJ=()=>TY.gj||(TY.gj={});
const GPR={bala:{id:'g_bala',name:'balas impresas',h:.12,pts:[[0,0],[.032,0],[.032,.012],[.028,.016],[.028,.075],[.022,.09],[.014,.11],[0,.12]]},
  pieza:{id:'g_pieza',name:'una pieza de arma',h:.12,pts:[[0,0],[.065,0],[.065,.022],[.036,.032],[.036,.088],[.052,.098],[.052,.12],[0,.12]]},
  placa:{id:'g_placa',name:'una placa de armadura',h:.05,seg:6,pts:[[0,0],[.105,0],[.105,.018],[.088,.036],[.05,.048],[0,.05]]}};
for(const k in GPR){ const p=Object.assign({lv:99,mat:1,price:0,gear:1},GPR[k]); PRODUCTS.push(p); reg('p_'+p.id,geoLathe(p.pts,p.seg||22)); GPR[k]=p; }
const GA=CB.GA={};
const jobs=()=>PH.list.filter(o=>o.gear&&o.state!=='gone');
const jobOf=key=>jobs().find(o=>o.gear.key===key);
const colFor=n=>{ if(LOAD&&FILA.includes(LOAD)&&(STOCK[LOAD]||0)>=n) return LOAD; let b=null; for(const c of FILA) if((STOCK[c]||0)>=n&&canMat(PM,c)&&(!b||STOCK[c]>STOCK[b])) b=c; return b; };
const jobOk=n=>!ZONE&&!!colFor(n);
function job(g){ const col=colFor(g.n); if(!col) return null; const pr=GPR[g.pr]||GPR.pieza;
  const o={ph:1,id:PH.n++,nick:'Para vos',sp:CLIENTS[0],pr,col,col2:col,state:'acc',left:1e9,max:1e9,tut:false,shady:false,qty:g.n,done:0,inp:0,stk:1,val:0,gear:g};
  PH.list.push(o); GJ()[o.id]=g; phSig='';
  if(typeof nearPrinter==='function'&&nearPrinter()&&P.state==='idle'&&!P.order&&(!LOAD||LOAD===col)){ beginPrint(o); toast(g.t+': arrancó en la impresora ('+g.n+' pieza'+(g.n>1?'s':'')+')',false,2600); }
  else toast(g.t+': en la cola de la impresora ('+g.n+' pieza'+(g.n>1?'s':'')+', va primero)',false,2800);
  sfx.place&&sfx.place(); return o; }
Object.assign(CB,{job,jobOf,jobs,jobOk,GPR,next:()=>nextPh(),printing:()=>P.state!=='idle'?P.order:null});
/* la impresora arranca por lo tuyo */
{ const np=nextPh; nextPh=function(){ const g=PH.list.find(o=>o.gear&&o.state==='acc'&&!o.made&&pend(o)>0&&!(P.order===o&&P.state!=='idle')&&canMat(PM,o.col)&&(!LOAD||o.col===LOAD||(STOCK[LOAD]||0)<1)); return g||np(); }; }
/* cada pieza que sale suma; con la última, se aplica */
{ const pd=pieceDone; pieceDone=function(o){ if(!o||!o.gear) return pd(o); const g=o.gear; o.inp=Math.max(0,(o.inp||0)-1); o.done=(o.done||0)+1; phSig='';
    if(o.done>=o.qty){ const i=PH.list.indexOf(o); if(i>=0) PH.list.splice(i,1); o.state='gone'; delete GJ()[o.id]; try{ GA[g.k]&&GA[g.k](g); }catch(e){ console.error(e); } toast('Listo: '+g.t,false,2600); sfx.coin&&sfx.coin(1); }
    else toast(g.t+': '+o.done+' de '+o.qty+' piezas',false,1600); }; }
{ const cn=TYC.cancel; TYC.cancel=function(o){ if(o&&o.gear) delete GJ()[o.id]; return cn.apply(TYC,arguments); };
  const ap=TYC.apply; TYC.apply=function(sv){ ap.apply(TYC,arguments); const G=GJ(), keep={}; for(const o of PH.list) if(G[o.id]&&o.stk){ o.gear=G[o.id]; o.pr=GPR[o.gear.pr]||o.pr; keep[o.id]=o.gear; } TY.gj=keep; };
  const cd=TYC.card; TYC.card=function(o,sw){ if(!o.gear) return cd.apply(TYC,arguments); const q=o.qty, d=o.done||0;
    return '<div class="po"><div class="poh"><span>Para vos · impresora</span><span>'+d+'/'+q+'</span></div><p>'+o.gear.t+' · '+sw(o.col)+'</p><div class="bars"><i style="width:'+Math.round(d/q*100)+'%"></i></div><div class="pob"><button type="button" class="alt" data-rej="'+o.id+'">Cancelar</button></div></div>'; }; }
if(MO()&&MO().gear) Object.assign(GA,MO().gear);
GA.bala=g=>{ const a=amOf(g.id); if(a) a.r=Math.min(magOf(g.id)*8,a.r+magOf(g.id)); };
GA.up=g=>{ WU(g.id)[g.u]=1; UC.clear(); if(g.u==='carg'){ const a=amOf(g.id); if(a) a.m=Math.min(a.m,magOf(g.id)); } };
const fTag2=(f,key)=>{ const o=jobOf(key); return o?' En la impresora: '+(o.done||0)+' de '+o.qty+' piezas.':' Se imprime: '+f+' pieza'+(f>1?'s':'')+' ('+f+' de filamento, tenés '+fil()+'). Gratis.'; };
CB.fTag2=fTag2;
PANELS.banco3d={t:'BANCO DE ARMAS',h:[0,48],sub:()=>ZONE?'Esto se imprime en el taller: volvé a casa.':'Se imprime en la impresora con tu filamento, sin pagar: elegís y arranca. Tenés '+fil()+' de filamento.',items:()=>{ const L=[], home=!ZONE;
  for(const g of GUNS){ if(!ownG(g.id)||!MAG[g.id]) continue; const a=amOf(g.id), n=magOf(g.id), cap=n*8, key='bala:'+g.id, w=jobOf(key);
    L.push({n:'Balas · '+(g.t||g.n),d:'Un cargador más ('+n+' balas). Tenés '+a.m+' + '+a.r+'.'+fTag2(2,key),p:0,done:!!w,dn:'En la impresora',ok:()=>home&&jobOk(2)&&a.r<cap&&!jobOf(key),btn:'Imprimir',run:()=>job({k:'bala',key,id:g.id,n:2,pr:'bala',t:'Cargador para '+(g.art||'el')+' '+(g.n||g.t)})}); }
  for(const g of GUNS){ if(!ownG(g.id)) continue; for(const k in UPW){ const u=UPW[k]; if(!u.ok(g)) continue; if(g.id==='trabuco'&&k==='carg') continue; const has=!!WU(g.id)[k], key='up:'+g.id+':'+k, w=jobOf(key);
    L.push({n:u.n+' · '+(g.t||g.n),d:u.d+fTag2(u.f,key),p:0,done:has||!!w,dn:has?'Puesta':'En la impresora',ok:()=>home&&jobOk(u.f)&&!jobOf(key),btn:'Imprimir',run:()=>job({k:'up',key,id:g.id,u:k,n:u.f,pr:'pieza',t:u.n+' para '+(g.art||'el')+' '+g.n})}); } }
  const m=MO(); if(m&&m.bancoItems) for(const it of m.bancoItems(home)) L.push(it);
  return L; }};
CB.open=()=>{ if(MO()&&MO().on) MO().open(false); openCP('banco3d'); };
/* también desde la impresora, si no hay nada que hacer ahí */
{ const an=actionNow; actionNow=function(){ const a=an(); if(a||GUN.on||NG||placing) return a; if(started&&TUT.done&&!ZONE&&!WEB.carry&&nearPrinter()&&P.state==='idle'&&!CARRY) return 'cb_banco'; return a; }; }
Object.assign(TYC.lab,{cb_banco:()=>'Banco de armas: balas y mejoras'});
{ const pa=phAct; phAct=function(a){ if(a==='cb_banco'){ CB.open(); return true; } return pa(a); }; }
Object.assign(CB,{secDps:()=>secDps(),UPW,WU,aiFoe,modal,useNoGun});

/* ---------- 9. la mira, el rayo y la bala ---------- */
/* Pedido de Facu (diciembre 2026): «añadir punto central como mira y dibujar la bala cuando se dispara, va hacia ese punto; actualmente se
   muere cualquiera aunque no esté en el punto de mira». Antes se acertaba con mirar más o menos para el lado (solo el giro, con un cono
   de 20° a 30° y sin la altura). Ahora cada tiro es un rayo desde los ojos hacia el centro de la pantalla (giro e inclinación), con una
   dispersión chica según el arma (`cone`: la minigun dispersa más; la mira impresa y la mira de feria, menos); pega en el primer cuerpo
   que cruza (un cilindro a la altura real de cada personaje) y solo si no hay una pared en el medio. La bala se dibuja desde el caño
   hasta donde pegó (o hasta el piso o la pared). El machete pega a lo que tengas adelante y cerca (`MELEE`). */
const RAY={cur:null,inBang:0,lastT:null};
function eyeY(){ return cam.p[1]+(typeof MOV!=='undefined'?MOV.y||0:0); }
function spreadOf(g){ let s=Math.max(0,.97-(g.cone||.88))*.32; if(TY.mira) s*=.7; return s; }
function newRay(){ const g=gunW(), sp=g.melee?0:spreadOf(g), a=Math.random()*TAU, r=Math.sqrt(Math.random())*sp, yaw=cam.yaw+Math.cos(a)*r, pit=cam.pitch+Math.sin(a)*r, cp=Math.cos(pit);
  return {o:[cam.p[0],eyeY(),cam.p[2]],d:[-Math.sin(yaw)*cp,Math.sin(pit),-Math.cos(yaw)*cp],melee:!!g.melee,pel:g.id==='escopeta'?.22:0,at:time}; }
function curRay(){ if(RAY.cur&&RAY.cur.at===time) return RAY.cur; RAY.cur=newRay(); return RAY.cur; }
const MELEE_R=1.9;
/* el cuerpo de un personaje: un cilindro parado desde el piso hasta arriba de la cabeza */
function body(c){ const s=c.root.s?c.root.s[1]||1:1, sp=c.sp||{}, top=((c.hipY||.62)+(sp.tH||.44)+(sp.hH||.44)*.95)*s, r=(c.van||c.ride?.75:.26+(sp.tW||.37)*.12)*s; return {x:c.root.p[0],z:c.root.p[2],y0:(c.root.p[1]||0)+.02,y1:(c.root.p[1]||0)+top,r}; }
/* distancia a lo largo del rayo donde entra al cuerpo, o null */
function rayT(R,c,max){ const B=body(c), o=R.o, d=R.d;
  if(R.melee){ const dx=B.x-o[0], dz=B.z-o[2], dd=Math.hypot(dx,dz); if(dd>MELEE_R+B.r) return null; const h=Math.hypot(d[0],d[2])||1; return (dd<.7||(dx*d[0]+dz*d[2])/(dd*h)>.75)?dd:null; }
  const r=B.r+(R.pel||0), hx=d[0], hz=d[2], hh=hx*hx+hz*hz; let t1, t2;
  if(hh<1e-6){ if(Math.hypot(B.x-o[0],B.z-o[2])>r) return null; t1=0; t2=max; }
  else { const t=((B.x-o[0])*hx+(B.z-o[2])*hz)/hh, px=o[0]+hx*t-B.x, pz=o[2]+hz*t-B.z, q=px*px+pz*pz; if(q>r*r) return null; const dl=Math.sqrt((r*r-q)/hh); t1=t-dl; t2=t+dl; }
  if(t2<0) return null; t1=Math.max(t1,0);
  /* en el tramo dentro del cilindro, ¿la altura del rayo cae dentro del cuerpo? */
  const ya=o[1]+d[1]*t1, yb=o[1]+d[1]*t2; if(Math.max(ya,yb)<B.y0||Math.min(ya,yb)>B.y1) return null;
  let te=t1; if(ya>B.y1&&d[1]<0) te=t1+(B.y1-ya)/d[1]; else if(ya<B.y0&&d[1]>0) te=t1+(B.y0-ya)/d[1];
  return te<=max?te:null; }
/* el primero que cruza el rayo, de una lista, con una prueba de pared */
function pick(L,max,ok,wall){ const R=curRay(); let best=null, bt=1e9; for(const c of L){ if(ok&&!ok(c)) continue; const t=rayT(R,c,max); if(t==null||t>=bt) continue; if(wall&&!wall(c)) continue; best=c; bt=t; }
  if(best&&(!RAY.lastT||bt<RAY.lastT)) RAY.lastT=bt; return best; }
CB.ray=curRay; CB.rayT=rayT; CB.pick=pick; CB.body=body; CB.RAY=RAY; CB.spreadOf=spreadOf;
/* la casa: el que está en la mira (y nadie más) */
aimHit=function(c){ const t=rayT(curRay(),c,7.5); if(t==null) return 0; if(!RAY.lastT||t<RAY.lastT) RAY.lastT=t; return 100-t; };
/* la ciudad: los de la historia, la persecución y los civiles */
const lineOk=c=>trLos(cam.p[0],cam.p[2],c.root.p[0],c.root.p[2]);
cfShot=function(){ const F=TR.cf, H=TR.ch, L=(F?F.foes:[]).concat(H&&H.c&&!H.over?[H.c]:[]);
  const hit=pick(L,22,c=>c.state!=='shot',lineOk);
  if(!RAY.inBang) tracer();
  if(hit) cfHit(hit); else if(!F&&!H){ if(wnShot()) return; for(const c of PEDS){ if(c.sp.role!=='poli'||c.state==='shot'||c.wn||trDist(c)>14) continue; say(c,'¡Tiros en la calle! Multa: $100.',3); fineMoney(100,c); sus=Math.min(5,sus+1); setSus(); break; } } };
wnShot=function(){ if(!ZONE||TR.cf||TR.ch) return false; const hit=pick(PEDS,20,wnCiv,lineOk); wnScare(); if(!hit) return false; wnHit(hit); return true; };
/* dónde termina la bala si no pegó en nadie: el piso, una pared o lejos */
function endT(R,max){ let t=max; if(R.d[1]<-1e-3) t=Math.min(t,-R.o[1]/R.d[1]);
  if(ZONE){ const h=Math.hypot(R.d[0],R.d[2]); if(h>1e-3) for(let s=.6;s<t;s+=.45){ if(!BARRIO.walkable(R.o[0]+R.d[0]*s-CX,R.o[2]+R.d[2]*s)){ t=s; break; } } }
  else t=Math.min(t,6); return t; }
/* la bala: unos puntitos que salen del caño y llegan rápido al lugar del impacto, y un chispazo ahí */
const TRC=[]; const TRH=hex('#fff1a8'), TRF=hex('#ffb347');
function tracer(){ const R=RAY.cur||curRay(); if(R.melee) return; const t=RAY.lastT!=null?RAY.lastT:endT(R,ZONE?28:7.5), par=ZONE?cscene:scene;
  const rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw), m=FPV.muzzle()||[R.o[0]+R.d[0]*.55+rx*.13,R.o[1]+R.d[1]*.55-.13,R.o[2]+R.d[2]*.55+rz*.13], e=[R.o[0]+R.d[0]*t,R.o[1]+R.d[1]*t,R.o[2]+R.d[2]*t];
  const g=node(par,{}), dots=[]; for(let i=0;i<6;i++){ const z=i?.05-.005*i:.065; dots.push(node(g,{g:'sph',s:[z,z,z],c:i<2?TRH:TRF,ol:0,unlit:1})); }
  const sp=node(par,{g:'sph',p:e.slice(),s:[.001,.001,.001],c:TRF,ol:0,unlit:1,vis:false});
  TRC.push({g,sp,dots,m,e,t:0,T:Math.max(.08,Math.min(.22,t/90)),par}); RAY.lastT=null; }
function tracerTick(dt){ for(let i=TRC.length-1;i>=0;i--){ const q=TRC[i]; q.t+=dt; const k=q.t/q.T;
    q.dots.forEach((n,j)=>{ const f=clamp(k-j*.045,0,1); n.vis=k-j*.045>0&&k<1.12; n.p=[lerp(q.m[0],q.e[0],f),lerp(q.m[1],q.e[1],f),lerp(q.m[2],q.e[2],f)]; });
    if(k>=1){ q.sp.vis=true; const u=clamp((q.t-q.T)/.18,0,1), sz=.16*(1-u)+.02; q.sp.s=[sz,sz,sz]; }
    if(q.t>q.T+.2){ for(const n of [q.g,q.sp]){ const a=q.par.kids.indexOf(n); if(a>=0) q.par.kids.splice(a,1); } for(const n of [q.sp,...q.dots]){ const a=DL.indexOf(n); if(a>=0) DL.splice(a,1); } TRC.splice(i,1); } } }
CB.tracer=tracer; CB.TRC=TRC;
/* cada tiro: un rayo nuevo (con su dispersión); si salió el tiro, se dibuja la bala */
{ const b0=bang; bang=function(){ const c0=GUN.cool, on=GUN.on; RAY.cur=newRay(); RAY.cur.at=time; RAY.lastT=null; RAY.inBang=1;
    try{ b0(); } finally{ RAY.inBang=0; } if(on&&GUN.cool>c0) tracer(); else RAY.lastT=null; }; }
{ const gt=gunTick; gunTick=function(dt){ gt(dt); tracerTick(dt); miraTick(); }; }
/* el punto de mira en el centro de la pantalla */
const mira=document.createElement('div'); mira.id='mira'; mira.hidden=true; mira.innerHTML='<i></i>'; document.body.appendChild(mira);
{ const st=document.createElement('style'); st.textContent=`#mira{position:fixed;left:50%;top:50%;z-index:3;pointer-events:none;transform:translate(-50%,-50%);width:6px;height:6px}
#mira i{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px #15101f}
#mira.ring{width:var(--d);height:var(--d);border:1.5px solid #ffffffb0;border-radius:50%;box-shadow:0 0 0 1px #15101f66}
#mira.mel i{width:14px;height:14px;margin:-7px 0 0 -7px;background:none;border:2px solid #fff;box-shadow:0 0 0 1.5px #15101f}
#mira.hit i{background:#ff4d6d}`; document.head.appendChild(st); }
let miraK='';
function miraTick(){ const show=started&&GUN.on&&GUN.k>.6&&!placing&&!modal()&&!(SH.k>.3&&shEq()); if(!show){ if(!mira.hidden) mira.hidden=true; miraK=''; return; }
  const g=gunW(), sp=g.melee?0:spreadOf(g), fov=(canvas.width<canvas.height?78:66)*PI/180, d=Math.round(2*Math.tan(sp)/Math.tan(fov/2)*(canvas.clientHeight/2));
  const cls=g.melee?'mel':d>9?'ring':'', k=cls+d; if(k!==miraK){ miraK=k; mira.className=cls; mira.style.setProperty('--d',d+'px'); } mira.hidden=false; }
Object.assign(CB,{mira,miraTick});
}
