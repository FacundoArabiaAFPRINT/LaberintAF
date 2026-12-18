/* ============ inventario: Tab · el personaje en el medio y lo que tiene puesto ============ */
/* Pedido de Facu (diciembre 2026): «el inventario es únicamente para poner armadura entre las desbloqueadas, con el personaje en el
   medio, y solamente se toca en la pechera y se elige entre las desbloqueadas; al igual el arma; no hay debajo una barra de herramientas».
   - Tab abre la ventana: el personaje en el medio con lo puesto; a la izquierda casco, pecho, piernas y pies; a la derecha el arma
     y la otra mano (escudo). Se toca una casilla y abajo aparecen las piezas desbloqueadas para ese lugar (y «Nada», para sacarla);
     se toca una y queda puesta. El arma se elige igual, entre las desbloqueadas.
   - Cada armadura protege un porcentaje y se suman, con tope: nunca te sacan menos de la mitad del daño (con el escudo levantado,
     del cuarto). El escudo cuenta con el arma afuera. Se gastan: cada golpe que parás le saca un punto a una pieza; rota, no
     protege, y se repara con filamento en el Banco de armas (en el taller), donde también se imprimen refuerzos (`vitHurt`).
   - Armaduras nuevas en la armería: casco de moto, chaleco antibalas, rodilleras, botines y la tapa de tacho. El chaleco casero y el
     escudo impreso (misión del galpón, que sigue abriendo el galpón) protegen solo si están puestos. Lo nuevo se pone solo la primera
     vez si su lugar está libre. Los datos van en `TY.mc.e` (`TY.inv` es del juego: las piezas impresas). */
{
const MO=window.__mochila={on:false};
const AR=()=>window.__armas;
/* ---------- las piezas ---------- */
const ARM={casco:{slot:'head',n:'Casco de moto',d:'Rojo, con visera. Huele a nafta.',r:.15,dur:14,p:90},
  chaleco:{slot:'chest',n:'Chaleco casero',d:'Guías telefónicas y cinta.',r:.25,dur:10},
  antibalas:{slot:'chest',n:'Chaleco antibalas',d:'De verdad. No preguntes de dónde salió.',r:.4,dur:22,p:260},
  rodilleras:{slot:'legs',n:'Rodilleras de skate',d:'Con stickers de una banda que ya no existe.',r:.1,dur:10,p:50},
  botines:{slot:'feet',n:'Botines con punta de acero',d:'Para pisar fuerte.',r:.08,dur:12,p:70},
  tapa:{slot:'shield',n:'Tapa de tacho',d:'Escudo de barrio: para un golpe de cada tanto.',r:.15,dur:8,p:40},
  escudo:{slot:'shield',n:'Escudo impreso',d:'El del Pasante. Abre el galpón de AF PRINT.',r:.3,dur:18}};
for(const id in ARM) ARM[id].k=1-ARM[id].r;
const CAP=.5, CAPUP=.75;
const SLOTS=[['head','Casco'],['chest','Pecho'],['legs','Piernas'],['feet','Pies']];
const armOwn=id=>id==='chaleco'?!!ST().pk.chaleco:id==='escudo'?!!ST().pk.escudo:!!(TY.arms&&TY.arms[id]);
const gunOwn=g=>AR()?AR().own(g.id):(g.id==='trabuco'||!!(TY.guns&&TY.guns[g.id]));
const key=id=>id&&id.slice(2);
function I(){ const s=TY.mc||(TY.mc={}); if(!s.e) s.e={head:null,chest:null,legs:null,feet:null,shield:null}; if(!s.seen) s.seen={}; if(!s.d) s.d={}; if(!s.rf) s.rf={}; delete s.s; delete s.sel; return s; }
/* lo puesto tiene que estar desbloqueado; lo nuevo se pone solo la primera vez si su lugar está libre */
function sync(){ const S=I(); for(const k in S.e) if(S.e[k]&&!armOwn(key(S.e[k]))) S.e[k]=null;
  for(const id in ARM){ if(!armOwn(id)||S.seen[id]) continue; S.seen[id]=1; const sl=ARM[id].slot; if(!S.e[sl]) S.e[sl]='a:'+id; } }
/* ---------- daño: armaduras y escudo ---------- */
const shield=()=>{ const id=I().e.shield; return id?key(id):null; };
/* desgaste: `TY.mc.d[id]` = golpes que le quedan; los refuerzos (`TY.mc.rf[id]`) suman la mitad de aguante y 5 puntos de protección */
const rf=id=>!!(I().rf&&I().rf[id]);
const dmax=id=>Math.round(ARM[id].dur*(rf(id)?1.5:1));
function durOf(id){ const D=I().d; if(D[id]==null) D[id]=dmax(id); return D[id]; }
const rOf=id=>durOf(id)>0?ARM[id].r+(rf(id)?.05:0):0;
const raised=()=>!!(window.__combate&&window.__combate.raised());
function prot(gun,up){ let p=0; for(const [sl] of SLOTS){ const id=key(I().e[sl]); if(id) p+=rOf(id); } const sh=shield(); if(sh&&gun) p+=rOf(sh)*(up?2:1); return Math.min(up&&sh?CAPUP:CAP,p); }
function armK(){ return 1-prot(false,false); }
function wear(gun,up){ const sh=shield(), L=[]; for(const [sl] of SLOTS){ const id=key(I().e[sl]); if(id&&durOf(id)>0) L.push(id); }
  let id=null; if(sh&&gun&&durOf(sh)>0&&(up||Math.random()<.45)) id=sh; else if(L.length){ let t=0; for(const x of L) t+=ARM[x].r; let q=Math.random()*t; id=L.find(x=>(q-=ARM[x].r)<=0)||L[0]; }
  if(!id) return; I().d[id]=durOf(id)-1;
  if(id===sh){ if(sh==='tapa') TR.tapJ=1; else TR.escJ=1; tone(300,.1,'square',.07,.6); tone(1400,.05,'triangle',.04,.6); }
  if(I().d[id]<=0){ tone(160,.25,'sawtooth',.07,.4); toast(ARM[id].n+': se rompió. Ya no protege. Se repara con filamento en el Banco de armas (Tab, en el taller).',true,4800); } }
{ const vh=vitHurt; vitHurt=function(n,by){ const pk=ST().pk, c0=pk.chaleco, e0=pk.escudo, up=raised(), k=1-prot(GUN.on,up);
    if(!(VIT.dn>0||dayOpen)&&k<1) wear(GUN.on,up);
    pk.chaleco=0; pk.escudo=0; try{ return vh(n*k,by); } finally{ pk.chaleco=c0; pk.escudo=e0; } }; }
const pct=v=>Math.round(v*100)+' %';
function rotas(){ const L=[]; for(const id in ARM) if(armOwn(id)&&durOf(id)<=0) L.push(ARM[id].n); return L; }
/* lo que va en el Banco de armas: reparar y reforzar */
function bancoItems(home){ const CB=window.__combate, L=[]; if(!CB) return L; const f=CB.fil;
  for(const id in ARM){ if(!armOwn(id)) continue; const a=ARM[id], d=durOf(id), m=dmax(id), kr='rep:'+id, kf='rf:'+id;
    if(d<m){ const c=Math.max(1,Math.ceil((m-d)/m*4)), w=CB.jobOf(kr); L.push({n:'Reparar · '+a.n,d:(d<=0?'Rota.':'Le quedan '+d+' de '+m+' golpes.')+CB.fTag2(c,kr),p:0,btn:'Imprimir',done:!!w,dn:'En la impresora',ok:()=>home&&CB.jobOk(c)&&!CB.jobOf(kr),run:()=>CB.job({k:'rep',key:kr,id,n:c,pr:'placa',t:'Placas para reparar '+a.n.toLowerCase()})}); }
    const w=CB.jobOf(kf); L.push({n:'Refuerzo impreso · '+a.n,d:'Placas impresas: +5 puntos de protección y aguanta la mitad más.'+CB.fTag2(5,kf),p:0,done:rf(id)||!!w,dn:rf(id)?'Reforzado':'En la impresora',btn:'Imprimir',ok:()=>home&&CB.jobOk(5)&&!CB.jobOf(kf),run:()=>CB.job({k:'rf',key:kf,id,n:5,pr:'placa',t:'Refuerzo para '+a.n.toLowerCase()})}); }
  return L; }
MO.gear={rep:g=>{ I().d[g.id]=dmax(g.id); },rf:g=>{ (I().rf||(I().rf={}))[g.id]=1; I().d[g.id]=dmax(g.id); }};   // los aplica el Banco de combate.js (se carga después)
/* la tapa de tacho en la otra mano (el escudo impreso ya tenía su modelo: se ve solo si está puesto) */
const tapaG=node(WP,{p:[-.34,-.9,-.68],r:[.05,.42,.06],s:[.72,.72,.72],vis:false});
{ const M=hex('#9aa0a8'), D=hex('#6b7078'); node(tapaG,{g:'cyl',s:[.42,.03,.42],r:[PI/2,0,0],c:M,fp:1}); for(const r of [.32,.22,.12]) node(tapaG,{g:'cyl',p:[0,0,-.018],s:[r,.012,r],r:[PI/2,0,0],c:r===.22?M:D,fp:1,ol:0});
  node(tapaG,{g:'cyl',p:[0,0,.064],s:[.03,.17,.03],r:[0,0,PI/2],c:hex('#2b2d42'),fp:1}); for(const k of [-1,1]) node(tapaG,{g:'box',p:[k*.078,0,.038],s:[.022,.034,.05],c:hex('#2b2d42'),fp:1}); }
FPV.hold(tapaG,{pri:1,L:SHLD});
/* la parte de atrás de los escudos (Facu, diciembre 2026: «el escudo se ve volando»): la mano izquierda agarra la manija (el brazo es el del
   sistema de manos de la base), el antebrazo baja pegado al escudo y pasa por la correa; borde, remaches y líneas de impresión */
function brazo(g,fr,rim,lin){ const CU=hex('#3a2a20');
  node(g,{g:'box',p:[-.02,-.235,.148],s:[.15,.05,.008],c:CU,fp:1}); for(const x of [-.095,.055]){ node(g,{g:'box',p:[x,-.235,.082],s:[.008,.05,.14],c:CU,fp:1}); node(g,{g:'cyl',p:[x,-.235,.02],s:[.02,.012,.02],r:[PI/2,0,0],c:hex('#c8ccd4'),fp:1,ol:0}); }
  node(g,{g:'ring',s:[.452,.05,.452],r:[PI/2,0,0],c:hex(rim),fp:1});
  for(let i=0;i<8;i++){ const t=i/8*PI*2+PI/8; node(g,{g:'sph',p:[Math.cos(t)*.19,Math.sin(t)*.19,.017],s:[.018,.018,.012],c:hex('#c8ccd4'),fp:1,ol:0}); }
  if(lin) for(const r of [.15,.1]) node(g,{g:'ring',p:[0,0,.016],s:[r*2,.004,r*2],r:[PI/2,0,0],c:hex(lin),fp:1,ol:0}); }
if(typeof shG!=='undefined') brazo(shG,1,'#1d8f85','#25a89c'); brazo(tapaG,0,'#6b7078',null);
{ const gt=gunTick; gunTick=function(dt){ gt(dt); const sh=shield();
    if(sh!=='escudo'&&typeof shG!=='undefined') shG.vis=false;
    const k=GUN.k; tapaG.vis=sh==='tapa'&&k>.02; if(tapaG.vis){ TR.tapJ=Math.max(0,(TR.tapJ||0)-dt*5); const j=TR.tapJ; tapaG.p[0]=-.4-sin(cam.ph)*.012*cam.bob; tapaG.p[1]=-.3-(1-easeOutBack(clamp(k,0,1)))*.6+Math.abs(cos(cam.ph))*.012*cam.bob; tapaG.p[2]=-.68+j*.07; tapaG.r[0]=.05-j*.22; } }; }
/* la armería vende las armaduras */
{ const it=PANELS.armas.items; PANELS.armas.items=function(){ const L=it.call(PANELS.armas).filter(x=>x.n!=='Chaleco casero');
    for(const id of ['casco','antibalas','rodilleras','botines','tapa']){ const a=ARM[id]; L.push({n:a.n,d:a.d+' Protege '+pct(a.r)+(a.slot==='shield'?' con el arma afuera (el doble levantado)':'')+'. Aguanta '+a.dur+' golpes.',p:armOwn(id)?0:a.p,done:armOwn(id),dn:'En el inventario',run:()=>{ (TY.arms||(TY.arms={}))[id]=1; sync(); toast(a.n+': ya está en tu inventario (Tab)',false,3000); }}); }
    if(!ST().pk.chaleco) L.push({n:'Chaleco casero',d:'Guías telefónicas y cinta. Protege 25 %. Aguanta 10 golpes.',p:120,run:()=>{ ST().pk.chaleco=1; sync(); }}); return L; }; }
/* ---------- dibujos (pixel art de 16 × 16) ---------- */
function px(rows,pal){ let r=''; rows.forEach((row,y)=>{ for(let x=0;x<row.length;x++){ const c=pal[row[x]]; if(c) r+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02" fill="'+c+'"/>'; } }); return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges">'+r+'</svg>'; }
const K='#15101f';
const ICO={
  casco:px(['','     kkkkkk','   kkrrrrrrkk','  krrrrrrrrrrk','  krrrrrrrrrrk',' krrrrrrrrrrrrk',' krrwwwwwwwwrrk',' krwwbbbbbbwwrk',' krwbbbbbbbbwrk',' krwbbbbbbbbwrk',' krrwwwwwwwwrrk',' krrrrrrrrrrrrk','  krrrrrrrrrrk','   kkkkkkkkkk'],{k:K,r:'#e4572e',w:'#f4f0dc',b:'#3a5a8c'}),
  chaleco:px(['','  kkk    kkk',' kyyyk  kyyyk',' kyyyykkyyyyk',' kyyyyyyyyyyk','kyyyyyyyyyyyyk','kyyggyyyyggyyk','kyyyyyyyyyyyyk','kyyyyyyyyyyyyk','kyyggyyyyggyyk','kyyyyyyyyyyyyk','kyyyyyyyyyyyyk',' kyyyyyyyyyyk',' kkkkkkkkkkkk'],{k:K,y:'#d9c27a',g:'#9aa0a8'}),
  antibalas:px(['','  kkk    kkk',' kdddk  kdddk',' kddddkkddddk',' kddddddddddk','kddddddddddddk','kddssssssssddk','kddsddddddsddk','kddssssssssddk','kddddddddddddk','kddssssssssddk','kddddddddddddk',' kddddddddddk',' kkkkkkkkkkkk'],{k:K,d:'#2b2d42',s:'#4a4e5a'}),
  rodilleras:px(['','',' kkkk    kkkk','kppppk  kppppk','kpwwpk  kpwwpk','kpwwpk  kpwwpk','kppppk  kppppk','kpssp k kpssp k','kppppk  kppppk',' kppk    kppk',' kppk    kppk',' kppk    kppk',' kkkk    kkkk'],{k:K,p:'#ff4d6d',w:'#ffd23f',s:'#2ec4b6'}),
  botines:px(['','','',' kkkk    kkkk',' kbbk    kbbk',' kbbk    kbbk',' kbbk    kbbk',' kbbkk   kbbkk',' kbbbbk  kbbbbk',' kbbbbbk kbbbbbk',' kbbbbmk kbbbbmk',' kssssmk kssssmk',' kkkkkkk kkkkkkk'],{k:K,b:'#7a4a2b',s:'#3a2a1a',m:'#cfd2d6'}),
  tapa:px(['','     kkkkkk','   kkmmmmmmkk','  kmmddddddmmk','  kmddmmmmddmk',' kmdmmddddmmdmk',' kmdmdmmmmdmdmk',' kmdmdmkkmdmdmk',' kmdmdmkkmdmdmk',' kmdmdmmmmdmdmk',' kmdmmddddmmdmk','  kmddmmmmddmk','  kmmddddddmmk','   kkmmmmmmkk','     kkkkkk'],{k:K,m:'#b8bec6',d:'#6b7078'}),
  escudo:px(['','     kkkkkk','   kkttttttkk','  kttttttttttk','  kttyttttyttk',' kttttyttytttk',' ktttttyyttttk',' kttttttttttttk',' kttttyyyytttk',' ktttyttttytttk','  kttttttttttk','  kttttttttttk','   kkttttttkk','     kkkkkk'],{k:K,t:'#2ec4b6',y:'#ffd23f'}),
  plano:px(['','  kkkkkkkkkkkk','  kbbbbbbbbbbk','  kbwbbbbbbwbk','  kbwwwwwwwwbk','  kbbbbwbbbbbk','  kbbbbwwwwbbk','  kbbbbbbbwbbk','  kbwwwwbbwbbk','  kbwbbwbbwbbk','  kbwbbwwwwbbk','  kbbbbbbbbbbk','  kkkkkkkkkkkk'],{k:K,b:'#2f6fae',w:'#cfe8ff'}),
  rin:px(['','','','  kkkkkkkkkkkk',' kooooooooooook','kooggggggggggook','kooooooooooooook','kooooooooooooook',' kooooooooooook','  kkkkkkkkkkkk'],{k:K,o:'#ff8c42',g:'#cfd2d6'}),
  tuercas:px(['','','     kkkkk','    kbbbbbk','   kbbbbbbbk','   kbgggggbk','  kbgggggggbk','  kbggkkkggbk','  kbggkkkggbk','  kbgggggggbk','   kbgggggbk','    kbbbbbk','     kkkkk'],{k:K,b:'#7a4a2b',g:'#9aa0a8'}),
  mira:px(['','      kk','      kk','    kkkkkk','   k  kk  k','  k   kk   k','kkkkkkkkkkkkkk','kkkkkkkkkkkkkk','  k   kk   k','   k  kk  k','    kkkkkk','      kk','      kk'],{k:'#e4572e'}),
  permiso:px(['','  kkkkkkkkkkkk','  kwwwwwwwwwwk','  kwkkkkkwwwwk','  kwwwwwwwwwwk','  kwkkkkkkkwwk','  kwwwwwwwwwwk','  kwkkkkwwrrwk','  kwwwwwwrrrrk','  kwwwwwwwrrwk','  kkkkkkkkkkkk'],{k:K,w:'#f4f0dc',r:'#e4572e'}),
  collar:px(['','   kkkkkkkkk','  k         k',' k           k',' k           k','  k         k','   k       k','    k     k','     kpppk','     kpppk','      kpk'],{k:'#cfd2d6',p:'#ff4d6d'}),
  mate:px(['','      kk','       k','    kkkkkk','   kggggggk','  kmmmmmmmmk','  kmmmmmmmmk','  kmmmmmmmmk','  kmmmmmmmmk','   kmmmmmmk','    kkkkkk'],{k:K,g:'#9be564',m:'#a0522d'}),
  map:px(['',' kkkkkkkkkkkkk',' kyygyyyybyyyk',' kyggyyybbyyyk',' kyyyrrrrrryyk',' kbbyyyyyyrbyk',' kbyyyygyyryyk',' kyyyyggyyryyk',' kyyyyyyyyyyyk',' kkkkkkkkkkkkk'],{k:K,y:'#f4e6b3',g:'#9be564',b:'#4cc9f0',r:'#e4572e'}),
  correo:px(['','',' kkkkkkkkkkkkk',' kwkwwwwwwwkwk',' kwwkwwwwwkwwk',' kwwwkwwwkwwwk',' kwwwwkkkwwwwk',' kwwwwwwwwwwwk',' kwwwwwwwwwwwk',' kkkkkkkkkkkkk'],{k:K,w:'#f4f0dc'}),
  recic:px(['','      kk','     kggk','    kg  gk','   kg    gk','  kg  kk  gk','      kk','  kg  kk  gk','   kg    gk','    kggggk'],{k:K,g:'#2ec4b6'}),
  rollo:c=>px(['','     kkkkkk','   kkccccccck','  kcccccccccck','  kcccckkcccck',' kccckwwkccck',' kccckwwkccck','  kcccckkcccck','  kcccccccccck','   kkccccccck','     kkkkkk'],{k:K,c,w:'#f4f0dc'}),
  pieza:c=>px(['','','     kkkkkk','    kcccccck','   kccwcccccck','   kcwccccccck','    kcccccck','    kcccccck','   kccccccccck','  kccccccccccck','  kccccccccccck','  kccccccccccck','   kkkkkkkkkkk'],{k:K,c,w:'#ffffff'}),
  mueble:c=>px(['','','  kkkkkkkkkkkk','  kccccccccccck','  kckkkkkkkkck','  kccccccccccck','  kckkkkkkkkck','  kccccccccccck','  kckkkkkkkkck','  kccccccccccck','  kkkkkkkkkkkk','  kk        kk'],{k:K,c})};
const GHOST={head:ICO.casco,chest:ICO.chaleco,legs:ICO.rodilleras,feet:ICO.botines,shield:ICO.tapa};
const wIcon=g=>'<svg viewBox="10 12 100 100"><g transform="rotate(-38 60 60) translate(0 33)">'+(SVG[g]||SVG.trabuco)+'</g></svg>';
const icon=id=>id?(id[0]==='w'?wIcon(key(id)):ICO[key(id)]):'';
function pj(){ const R=window.__menu&&window.__menu.RUN, P=Object.assign({piel:'#f2b58a',pelo:'#3a2a1a',buzo:'#6c4bd1',pein:'corto'},R&&R.pj||{}), E=I().e, eq=s=>E[s]?key(E[s]):null;
  const T='stroke="'+K+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"', L='fill="none" '+T, sm='fill="'+K+'" opacity=".17"', F=(d,c,x)=>'<path d="'+d+'" fill="'+c+'" '+T+(x||'')+'/>';
  let s='<ellipse cx="60" cy="262" rx="44" ry="6" fill="'+K+'" opacity=".22"/>';
  /* piernas y zapatillas */
  s+=F('M40 126 L38 196 L40 252 L56 252 L58 200 L60 152 L62 200 L64 252 L80 252 L82 196 L80 126Z','#2b2d42')+'<path d="M60 152 L62 200 L64 252 L80 252 L82 196 L80 126 L60 126Z" '+sm+'/>';
  s+=F('M39 250 h18 v7 q0 5 -5 5 h-17 q-4 0 -4 -4 q0 -6 8 -8z','#f4f0dc')+F('M81 250 h-18 v7 q0 5 5 5 h17 q4 0 4 -4 q0 -6 -8 -8z','#f4f0dc');
  /* brazos, manos, torso */
  s+=F('M37 47 Q25 50 24 66 L20 122 L33 124 L38 80Z',P.buzo)+F('M83 47 Q95 50 96 66 L100 122 L87 124 L82 80Z',P.buzo)+'<path d="M83 47 Q95 50 96 66 L100 122 L87 124 L82 80Z" '+sm+'/>';
  s+='<ellipse cx="26.5" cy="131" rx="6.5" ry="8.5" fill="'+P.piel+'" '+T+'/><ellipse cx="93.5" cy="131" rx="6.5" ry="8.5" fill="'+P.piel+'" '+T+'/>';
  s+=F('M39 46 Q60 40 81 46 L84 62 L80 100 L81 132 L39 132 L40 100 L36 62Z',P.buzo)+'<path d="M62 43 Q72 43 81 46 L84 62 L80 100 L81 132 L64 132Z" '+sm+'/>';
  s+='<path d="M39 124 H81 M49 108 q11 5 22 0 M55 50 v14 M65 50 v14" '+L+'/>';
  /* cuello y cabeza */
  s+=F('M54 33 h12 v11 q-6 5 -12 0z',P.piel)+'<ellipse cx="60" cy="20" rx="13.5" ry="17" fill="'+P.piel+'" '+T+'/><path d="M62 4 Q74 6 73.5 20 Q73 32 64 36.5Z" '+sm+'/>';
  s+='<circle cx="54.5" cy="21" r="1.7" fill="'+K+'"/><circle cx="65.5" cy="21" r="1.7" fill="'+K+'"/><path d="M51.5 16.5 q3 -1.6 6 0 M62.5 16.5 q3 -1.6 6 0 M56 29.5 q4 2.6 8 0 M60 22 v4" fill="none" stroke="'+K+'" stroke-width="1.6" stroke-linecap="round"/>';
  const pein=P.pein;
  if(pein!=='rapado') s+=F(pein==='largo'?'M46.5 22 Q44 1 60 1.5 Q76 1 73.5 22 L75 40 L69 38 Q73 14 60 11 Q47 14 51 38 L45 40Z':pein==='rulos'?'M45 20 Q41 12 46 8 Q46 0 54 1 Q60 -4 66 1 Q74 0 74 8 Q79 12 75 20 Q72 10 60 10 Q48 10 45 20Z':'M46.5 19 Q45 1.5 60 2 Q75 1.5 73.5 19 Q70 9.5 60 9.5 Q50 9.5 46.5 19Z',P.pelo);
  if(pein==='rodete') s+='<circle cx="60" cy="0" r="6" fill="'+P.pelo+'" '+T+'/>';
  /* lo puesto */
  if(eq('head')==='casco') s+=F('M43.5 24 Q42 -4 60 -4 Q78 -4 76.5 24 L76 33 Q60 38 44 33Z','#e4572e')+F('M47 13 h26 v11 q-13 5 -26 0z','#3a5a8c')+'<path d="M50 16 h9" stroke="#bfe0ff" stroke-width="2.2" stroke-linecap="round"/><path d="M66 -2 Q77 2 76.5 24 L76 33 L70 35Z" '+sm+'/>';
  const ch=eq('chest'); if(ch){ const c1=ch==='antibalas'?'#3a3d52':'#d9c27a', c2=ch==='antibalas'?'#6b7088':'#9a8748';
    s+=F('M44 47 L52 45 Q60 54 68 45 L76 47 L80 72 L79 120 L41 120 L40 72Z',c1)+'<path d="M64 50 L76 47 L80 72 L79 120 L64 120Z" '+sm+'/><path d="M45 70 h30 M45 86 h30 M45 102 h30" fill="none" stroke="'+c2+'" stroke-width="3.2" stroke-linecap="round"/><path d="M52 45 v10 M68 45 v10" '+L+'/>'; }
  if(eq('legs')) s+=F('M38 186 q9 -5 19 0 v16 q-9 5 -19 0z','#ff4d6d')+F('M63 186 q10 -5 19 0 v16 q-10 5 -19 0z','#ff4d6d')+'<circle cx="47.5" cy="194" r="3.2" fill="#ffd23f" stroke="'+K+'" stroke-width="1.6"/><circle cx="72.5" cy="194" r="3.2" fill="#ffd23f" stroke="'+K+'" stroke-width="1.6"/>';
  if(eq('feet')) s+=F('M38 232 h20 v25 q0 5 -5 5 h-19 q-4 0 -4 -4 q0 -7 8 -9z','#7a4a2b')+F('M82 232 h-20 v25 q0 5 5 5 h19 q4 0 4 -4 q0 -7 -8 -9z','#7a4a2b')+'<path d="M31 258 h10 M89 258 h-10" stroke="#cfd2d6" stroke-width="3" stroke-linecap="round"/><path d="M40 240 h16 M80 240 h-16" '+L+'/>';
  const sh=eq('shield'); if(sh) s+='<circle cx="20" cy="116" r="24" fill="'+(sh==='escudo'?(ST().pk.escudoC||'#2ec4b6'):'#b8bec6')+'" '+T+'/><path d="M20 92 A24 24 0 0 1 20 140Z" '+sm+'/>'+(sh==='tapa'?'<circle cx="20" cy="116" r="12" fill="none" stroke="#6b7078" stroke-width="2.4"/><path d="M14 116 h12" stroke="'+K+'" stroke-width="3.4" stroke-linecap="round"/>':'<circle cx="20" cy="116" r="15" fill="none" stroke="'+K+'" stroke-width="1.6" opacity=".5"/><circle cx="20" cy="116" r="7" fill="none" stroke="'+K+'" stroke-width="1.6" opacity=".5"/>');
  const g=TY.gun; if(g) s+='<g transform="translate(79 110) scale(.56)">'+icon('w:'+g).replace('<svg viewBox="10 12 100 100">','').replace('</svg>','')+'</g>';
  return '<svg viewBox="-12 -10 156 280" class="pj">'+s+'</svg>'; }
/* ---------- la ventana ---------- */
const st=document.createElement('style'); st.textContent=`
#mochila{position:fixed;inset:0;z-index:8;background:var(--trama) 0 0/8px 8px,rgba(26,16,48,.7);display:grid;place-items:center;padding:10px;user-select:none;-webkit-user-select:none}
#mochila[hidden]{display:none}
#mochila .mc{--u:min(62px,calc((100vw - 40px)/8));position:relative;background:var(--hoja);border:4px solid var(--ink);border-radius:var(--r3);box-shadow:8px 9px 0 var(--ink);padding:12px 24px 22px 18px;font:600 14px/1.2 var(--body);color:var(--ink);max-height:calc(100vh - 20px);overflow:auto;width:min(680px,100%)}
#mochila .mc h4{margin:0 0 12px;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid var(--ink);padding-bottom:7px;font:400 34px/1 var(--display);letter-spacing:1.5px;text-transform:uppercase;color:var(--teal);text-shadow:var(--tk)}
#mochila .mc h4 small{font:700 12px var(--body);letter-spacing:0;text-transform:none;color:var(--gris);text-shadow:none}
#mochila .top{display:flex;justify-content:center;align-items:stretch;gap:18px}
#mochila .col{display:flex;flex-direction:column;gap:8px;justify-content:center}
#mochila .lab{font-size:11px;font-weight:700;text-align:center;color:var(--gris);margin-top:2px}
#mochila .pjw{width:calc(var(--u)*3.5);background:var(--trama) 0 0/8px 8px,linear-gradient(#7fe3d6 0 78%,#3fb9a9 78%);border:3px solid var(--ink);border-radius:var(--r2);box-shadow:4px 5px 0 var(--ink);display:grid;place-items:center;padding:8px 0 2px}
#mochila .pj{height:calc(var(--u)*4.5);width:auto;overflow:visible}
#mochila .sl{position:relative;width:var(--u);height:var(--u);background:var(--raya),var(--paper2);border:2.5px solid var(--ink);border-radius:var(--r1);box-shadow:3px 3px 0 var(--ink);display:grid;place-items:center;cursor:pointer;transition:transform .05s}
#mochila .sl:hover{background:var(--blanco);transform:translate(-1px,-1px)}
#mochila .sl.act{background:var(--sun);box-shadow:3px 3px 0 var(--violet),0 0 0 3px var(--violet)}
#mochila .sl svg{width:84%;height:84%;pointer-events:none}
#mochila .sl .gh{opacity:.22;filter:grayscale(1);width:84%;height:84%}
#mochila .det{margin-top:14px;background:var(--blanco);border:2.5px solid var(--ink);border-radius:var(--r1);padding:6px 12px;font-size:12.5px;display:flex;flex-wrap:wrap;gap:4px 16px}
#mochila .pick{margin-top:12px;border-top:2px dashed #d7c98f;padding-top:10px}
#mochila .pick h5{margin:0 0 8px;width:fit-content;font:400 16px/1 var(--display);letter-spacing:1px;text-transform:uppercase;background:var(--sun);border:2px solid var(--ink);border-radius:4px 6px 4px 6px;padding:2px 9px 1px;transform:rotate(-1deg)}
#mochila .ops{display:flex;flex-wrap:wrap;gap:9px;padding:0 4px 4px 0}
#mochila .op{display:flex;align-items:center;gap:9px;min-width:170px;flex:1 1 170px;max-width:300px;background:var(--blanco);border:2.5px solid var(--ink);border-radius:var(--r1);box-shadow:3px 3px 0 var(--ink);padding:4px 9px 4px 4px;cursor:pointer;color:var(--ink);text-align:left;font:inherit}
#mochila .op:hover{background:#fff3b8}
#mochila .op.on{background:#d8f7ee;box-shadow:3px 3px 0 var(--teal),0 0 0 3px var(--teal)}
#mochila .op .ic{width:44px;height:44px;flex:none;display:grid;place-items:center;background:var(--paper2);border:2px solid var(--ink);border-radius:7px 9px 7px 9px}
#mochila .op .ic svg{width:88%;height:88%}
#mochila .op b{display:block;font-size:13.5px}
#mochila .op span{display:block;font-size:11.5px;font-weight:600;color:var(--gris)}
#mochila .vac{font-size:12.5px;color:var(--gris)}
#mochila .du{position:absolute;left:6px;right:7px;bottom:5px;height:7px;background:var(--ink2);border:1.5px solid var(--ink);border-radius:2px;display:block;transform:skewX(-16deg);overflow:hidden}
#mochila .du i{display:block;height:100%;background:var(--lima)}
#mochila .du.lo i{background:var(--naranja)}
#mochila .du.x i{background:var(--hot)}
#mochila .sl.broke svg{filter:grayscale(1) brightness(.7)}
#mochila .rot{color:#c22a47;font-weight:700}
#mochila .bk{margin-top:12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#mochila .bk span{font-size:12.5px;color:var(--gris)}
#mochila .bb{background:var(--teal);color:var(--ink);border:2.5px solid var(--ink);border-radius:var(--r1);box-shadow:3px 3px 0 var(--ink);padding:6px 13px;font:700 13.5px var(--body);cursor:pointer}
#mochila .bb:hover:enabled{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--ink)}
#mochila .bb:disabled{background:var(--raya),#e6dcb4;color:var(--gris);box-shadow:none;cursor:default}`;
document.head.appendChild(st);
const el=document.createElement('div'); el.id='mochila'; el.hidden=true; document.body.appendChild(el);
let pickS=null;
const SLN={head:'Casco',chest:'Pecho',legs:'Piernas',feet:'Pies',shield:'Otra mano',weapon:'Arma'};
const fmt=v=>String(Math.round(v*100)/100).replace('.',',');
function gunLine(g){ const r=1/(1.5*g.cool); return 'Daño '+fmt(g.dmg)+' · '+(r<10?r.toFixed(1).replace('.',','):Math.round(r))+(g.melee?' golpes':' tiros')+'/s'+(g.melee?' · cuerpo a cuerpo':g.auto?' · automática':''); }
function slot(s){ const E=I().e, id=s==='weapon'?'w:'+TY.gun:E[s], gh=s==='weapon'?'':GHOST[s];
  let bar=''; if(id&&id[0]==='a'){ const k=key(id), d=durOf(k), m=dmax(k); bar='<i class="du'+(d<=0?' x':d/m<.34?' lo':'')+'"><i style="width:'+Math.round(clamp(d/m,0,1)*100)+'%"></i></i>'; }
  return '<div><div class="sl'+(pickS===s?' act':'')+(id&&id[0]==='a'&&durOf(key(id))<=0?' broke':'')+'" data-s="'+s+'">'+(id?icon(id):'<div class="gh">'+gh+'</div>')+bar+'</div><div class="lab">'+SLN[s]+'</div></div>'; }
function picker(){ if(!pickS) return '<div class="pick"><p class="vac">Tocá una casilla (la pechera, el casco, el arma…) para elegir entre lo que tenés desbloqueado.</p></div>';
  const E=I().e; let ops=[];
  if(pickS==='weapon') ops=GUNS.filter(gunOwn).map(g=>({v:'w:'+g.id,n:g.t||g.n,d:gunLine(g),on:TY.gun===g.id}));
  else { ops=Object.keys(ARM).filter(id=>ARM[id].slot===pickS&&armOwn(id)).map(id=>({v:'a:'+id,n:ARM[id].n,d:'Protege '+pct(rOf(id))+(pickS==='shield'?' con el arma afuera, el doble levantado (clic derecho)':'')+' · '+(durOf(id)<=0?'ROTA':durOf(id)+'/'+dmax(id)+' golpes'),on:E[pickS]==='a:'+id}));
    ops.unshift({v:'',n:'Nada',d:'Sacártelo',on:!E[pickS]}); }
  const none=pickS!=='weapon'&&ops.length===1;
  return '<div class="pick"><h5>'+SLN[pickS]+' · elegí entre lo desbloqueado</h5><div class="ops">'+ops.map(o=>'<button type="button" class="op'+(o.on?' on':'')+'" data-v="'+o.v+'"><span class="ic">'+(o.v?icon(o.v):'')+'</span><span><b>'+o.n+'</b><span>'+o.d+'</span></span></button>').join('')+'</div>'+
    (none?'<p class="vac" style="margin-top:8px">Todavía no desbloqueaste nada para este lugar. Se consiguen en la armería.</p>':'')+'</div>'; }
function draw(){ if(!MO.on) return; const sh=shield(), g=GUNS.find(x=>x.id===TY.gun)||{};
  el.innerHTML='<div class="mc"><h4>Inventario <small>Tab o Esc cierra</small></h4><div class="top"><div class="col">'+['head','chest','legs','feet'].map(slot).join('')+'</div><div class="pjw">'+pj()+'</div><div class="col">'+slot('weapon')+slot('shield')+'</div></div>'+
    '<div class="det"><span><b>Arma:</b> '+(g.t||g.n||'')+'</span><span><b>Protección:</b> '+pct(prot(false))+(sh?' · con el arma afuera '+pct(prot(true))+' · escudo arriba '+pct(prot(true,true)):'')+' (tope '+pct(CAP)+')</span>'+(rotas().length?'<span class="rot">Rota: '+rotas().join(', ')+'</span>':'')+'</div>'+
    '<div class="bk"><button type="button" class="bb"'+(ZONE?' disabled':'')+'>Banco de armas: balas, mejoras y reparaciones</button><span>'+(ZONE?'Solo en el taller.':'Con el filamento de tu estantería.')+'</span></div>'+picker()+'</div>'; }
function choose(v){ const E=I().e;
  if(pickS==='weapon'){ if(v&&v[0]==='w'){ TY.gun=key(v); gunLook(); } }
  else if(pickS){ E[pickS]=v||null; }
  tone(660,.04,'square',.04,1); labels(); draw(); }
el.addEventListener('pointerdown',e=>{ if(e.target.closest('.bb')){ e.preventDefault(); if(!ZONE&&window.__combate) window.__combate.open(); return; } const sl=e.target.closest('.sl'); if(sl){ e.preventDefault(); pickS=pickS===sl.dataset.s?null:sl.dataset.s; tone(520,.03,'square',.03,1); draw(); return; }
  const op=e.target.closest('.op'); if(op){ e.preventDefault(); choose(op.dataset.v); return; } if(e.target===el) open(false); });
el.addEventListener('contextmenu',e=>e.preventDefault());
function open(v){ v=v==null?!MO.on:v; if(v&&(!started||shopOpen||mapOpen||(typeof cpOpen!=='undefined'&&cpOpen)||(typeof dayOpen!=='undefined'&&dayOpen)||placing)) return;
  MO.on=v; el.hidden=!v; if(v){ sync(); pickS='chest'; draw(); if(document.pointerLockElement) try{ document.exitPointerLock(); }catch(e){} tone(520,.05,'square',.04,1.3); } else canvas.focus(); }
setInterval(()=>{ if(started) sync(); },500);
addEventListener('keydown',e=>{ const M=window.__menu&&window.__menu.MNU; if(M&&M.open) return; if(window.__intro&&window.__intro.on) return;
  if(e.code==='Tab'){ if(!started) return; e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) open(); return; }
  if(MO.on){ e.stopImmediatePropagation(); if(e.code==='Escape'){ e.preventDefault(); open(false); } } },true);
{ const k=document.getElementById('h2k'); if(k) k.textContent='Tab: inventario'; }
/* dibujos de las armas (de costado, mirando a la derecha) */
const SVG={
  machete:'<path d="M8 33 l24-4 2 7-24 4z" fill="#2a2b30"/><circle cx="12" cy="35" r="2" fill="#ddd"/><path d="M34 27 l6-2 2 9-6 2z" fill="#1c1d22"/><path d="M42 25 C70 20 95 14 114 9 C112 20 100 28 80 33 C62 37 50 37 43 35z" fill="#1c1d22"/><path d="M44 33 C62 35 84 32 100 25 C108 20 112 14 114 9 C112 20 100 30 80 35 C62 39 50 38 44 36z" fill="#c9ced6"/><path d="M48 25 l2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3" stroke="#1c1d22" stroke-width="2" fill="none"/><circle cx="102" cy="15" r="2.6" fill="#fff"/>',
  trabuco:'<path d="M14 26 h40 v10 h-40z" fill="#ff8c42"/><path d="M54 24 l46-4 v14 l-46-2z" fill="#ff8c42"/><circle cx="102" cy="27" r="9" fill="#ffd23f"/><path d="M14 30 l-8 14 h10 l8-10z" fill="#7a4a2b"/>',
  revolver:'<path d="M40 20 h56 v7 h-56z" fill="#4a4e5a"/><rect x="36" y="18" width="18" height="14" rx="4" fill="#4a4e5a"/><path d="M38 30 l-10 16 h12 l8-14z" fill="#7a4a2b"/><path d="M44 32 q4 8 10 0" stroke="#4a4e5a" stroke-width="3" fill="none"/>',
  escopeta:'<path d="M10 26 l30-4 v10 l-30 6z" fill="#7a4a2b"/><path d="M40 21 h62 v5 h-62z M40 27 h62 v5 h-62z" fill="#4a4e5a"/><path d="M48 32 q4 8 10 0" stroke="#4a4e5a" stroke-width="3" fill="none"/>',
  ametra:'<path d="M18 22 h58 v12 h-58z" fill="#4a4e5a"/><path d="M76 25 h34 v6 h-34z" fill="#2b2d42"/><path d="M36 34 l-4 14 h8 l4-14z" fill="#2b2d42"/><path d="M18 26 l-10 6 v8 l12-4z" fill="#4a4e5a"/>',
  glock:'<path d="M30 16 h66 v12 h-66z" fill="#b3202a"/><path d="M30 28 h58 v6 h-58z" fill="#b3202a"/><path d="M34 34 l-6 16 h14 l4-16z" fill="#b3202a"/><path d="M48 34 q3 9 12 0" stroke="#b3202a" stroke-width="3" fill="none"/><path d="M96 18 h6 v8 h-6z" fill="#ff8a1f"/><path d="M50 18 c10 4 18 -2 30 4 c-8 4 -18 2 -26 6z M36 40 c4 -2 6 2 4 6z" fill="#3ec8e0"/><path d="M60 16 h14 v3 h-14z" fill="#141419"/>',
  ak47:'<path d="M6 30 l26-6 v10 l-24 8z" fill="#b5532a"/><path d="M32 22 h36 v12 h-36z" fill="#1e1e24"/><path d="M68 23 h22 v10 h-22z" fill="#b5532a"/><path d="M68 20 h18 v4 h-18z" fill="#b5532a"/><path d="M90 26 h22 v4 h-22z" fill="#1e1e24"/><path d="M106 21 h3 v6 h-3z" fill="#1e1e24"/><path d="M112 25 h5 v6 h-5z" fill="#ff8a1f"/><path d="M52 34 c0 8 4 14 10 16 l4-5 c-4-2-6-6-6-11z" fill="#1e1e24"/><path d="M38 34 l-4 12 h6 l4-12z" fill="#1e1e24"/>',
  minigun:'<path d="M8 22 l14 -6 v24 l-14 4z" fill="#24251f"/><rect x="22" y="14" width="38" height="24" rx="8" fill="#3d3f3a"/><rect x="28" y="36" width="24" height="12" fill="#4a4b35"/><path d="M60 18 h52 v3 h-52z M60 23 h52 v3 h-52z M60 28 h52 v3 h-52z M60 33 h52 v3 h-52z" fill="#8d9094"/><path d="M66 15 h4 v24 h-4z M86 15 h4 v24 h-4z M106 14 h6 v26 h-6z" fill="#24251f"/><path d="M30 10 h22 v4 h-22z" fill="#24251f"/><rect x="40" y="18" width="4" height="3" fill="#ffd23f"/>'};
Object.assign(MO,{open,draw,sync,choose,I,ARM,SVG,armK,prot,shield,tapaG,durOf,dmax,rotas,bancoItems,pick:s=>{ pickS=s; draw(); }});
}
