/* ============ inventario al estilo Minecraft: Tab ============ */
/* Pedido de Facu (diciembre 2026): «el inventario con Tab», y después: «debe aparecer al estilo Minecraft, y equipar y desequipar
   a gusto, armaduras y armas y escudo».
   - 36 casillas: la barra de abajo (9, la que se ve siempre en pantalla) y 27 de la mochila. En la mano va el arma de la casilla
     elegida de la barra (1 a 9 o la rueda del mouse); si esa casilla está vacía o no tiene un arma, la mano queda vacía.
   - Al lado del personaje: casco, pecho, piernas, pies y la otra mano (escudo). Cada pieza baja el daño que te hacen (se multiplica);
     el escudo para golpes mientras tenés el arma afuera. El personaje del inventario muestra lo puesto.
   - Como en Minecraft: clic agarra lo de la casilla y otro clic lo deja (si hay algo, lo cambia); Shift+clic lo manda de una
     (una armadura a su lugar, o de la barra a la mochila y al revés); con el mouse arriba de una casilla, un número la cambia
     con esa casilla de la barra. Lo que tenés agarrado al cerrar vuelve a su lugar.
   - Además de armas y armaduras están los objetos de las misiones, el filamento (un rollo por color, con la cantidad) y los
     muebles guardados: se pueden acomodar, pero no se equipan.
   - Armaduras nuevas en la armería: casco de moto, chaleco antibalas, rodilleras, botines y la tapa de tacho (escudo). El
     chaleco casero y el escudo impreso (misión del galpón) son los de siempre: ahora protegen solo si los tenés puestos. */
{
const MO=window.__mochila={on:false};
const AR=()=>window.__armas;
const NS=36, HB=9;
let held=null, held0=null, over=null, mx=0, my=0;
/* ---------- las cosas ---------- */
const ARM={casco:{slot:'head',n:'Casco de moto',d:'Rojo, con visera. Huele a nafta.',k:.85,p:90},
  chaleco:{slot:'chest',n:'Chaleco casero',d:'Guías telefónicas y cinta.',k:.75},
  antibalas:{slot:'chest',n:'Chaleco antibalas',d:'De verdad. No preguntes de dónde salió.',k:.6,p:260},
  rodilleras:{slot:'legs',n:'Rodilleras de skate',d:'Con stickers de una banda que ya no existe.',k:.9,p:50},
  botines:{slot:'feet',n:'Botines con punta de acero',d:'Para pisar fuerte.',k:.92,p:70},
  tapa:{slot:'shield',n:'Tapa de tacho',d:'Escudo de barrio: para un golpe de cada tanto.',k:.85,p:40},
  escudo:{slot:'shield',n:'Escudo impreso',d:'El del Pasante. Abre el galpón de AF PRINT.',k:.7}};
const SLOTS=[['head','Casco'],['chest','Pecho'],['legs','Piernas'],['feet','Pies']];
const OBJ=[['plano','Plano del AK-47','Imprimilo frente a tu impresora.',()=>TY.arm&&TY.arm.plano&&!(TY.guns&&TY.guns.ak47)],
  ['rin','Riñonera de Marta','El arma va con vos también afuera.',()=>ST().pk.rin],['tuercas','Bolsa de tuercas','Recargás más rápido.',()=>ST().pk.tuercas],
  ['mira','Mira de feria','Torcida, pero ayuda a apuntar.',()=>TY.mira],['permiso','Permiso de portación','El sello es de una pizzería.',()=>TY.permiso],
  ['collar','El collar de Marta','',()=>ST().pk.collar],['mate','Yerba','Todas las mañanas.',()=>ST().pk.mate],['map','Mapa del barrio','',()=>ST().pk.map],
  ['correo','Contacto del correo','Los rollos llegan más rápido.',()=>ST().pk.correo],['recic','Recicladora','Las fallas se vuelven rollo multicolor.',()=>ST().pk.recic]];
const armOwn=id=>id==='chaleco'?!!ST().pk.chaleco:id==='escudo'?!!ST().pk.escudo:!!(TY.arms&&TY.arms[id]);
const gunOwn=g=>AR()?AR().own(g.id):(g.id==='trabuco'||!!(TY.guns&&TY.guns[g.id]));
function owned(){ const L=[]; for(const g of GUNS) if(gunOwn(g)) L.push('w:'+g.id); for(const id in ARM) if(armOwn(id)) L.push('a:'+id);
  for(const o of OBJ){ let v=0; try{ v=o[3](); }catch(e){} if(v) L.push('o:'+o[0]); }
  if(typeof FILA!=='undefined') for(const c of FILA) if(STOCK[c]>0) L.push('f:'+c);
  const S=TY.ginv||{}; for(const k in S) if(S[k]>0&&FDEF.some(d=>d.id===k)) L.push('m:'+k);
  const Pz=TY.inv||{}; for(const k in Pz) if(Pz[k]>0) L.push('p:'+k); return L; }
const kind=id=>id&&id.slice(0,1), key=id=>id&&id.slice(2);
const count=id=>kind(id)==='p'?((TY.inv||{})[key(id)]||0):kind(id)==='f'?STOCK[key(id)]||0:kind(id)==='m'?((TY.ginv||{})[key(id)]||0):1;
const armOf=id=>kind(id)==='a'?ARM[key(id)]:null;
/* ---------- el estado (se guarda con la partida) ---------- */
function I(){ const s=TY.mc||(TY.mc={s:Array(NS).fill(null),e:{head:null,chest:null,legs:null,feet:null,shield:null},sel:0,seen:{}});
  if(!s.s||s.s.length!==NS) s.s=Array(NS).fill(null); if(!s.e) s.e={}; if(!s.seen) s.seen={}; if(s.sel==null) s.sel=0; return s; }
function free(from,to){ const s=I().s; for(let i=from;i<to;i++) if(!s[i]) return i; return -1; }
function sync(){ const S=I(), own=new Set(owned());
  for(let i=0;i<NS;i++) if(S.s[i]&&(!own.has(S.s[i])||S.s.indexOf(S.s[i])!==i)) S.s[i]=null; for(const k in S.e) if(S.e[k]&&!own.has(S.e[k])) S.e[k]=null;
  const here=new Set([...S.s,...Object.values(S.e),held].filter(Boolean)); if(held&&!own.has(held)) held=null;
  for(const id of own){ if(here.has(id)) continue; const a=armOf(id);
    if(a&&!S.seen[id]&&!S.e[a.slot]){ S.e[a.slot]=id; S.seen[id]=1; continue; } S.seen[id]=1;
    let i=kind(id)==='w'?free(0,HB):free(HB,NS); if(i<0) i=kind(id)==='w'?free(HB,NS):free(0,HB); if(i>=0) S.s[i]=id; } }

/* lo de la mano: el arma de la casilla elegida de la barra */
const hand=()=>{ const id=I().s[I().sel]; return kind(id)==='w'?key(id):null; };
let hold=0;
function apply(){ const g=hand(); MO.empty=!g; if(g&&TY.gun!==g){ hold=1; TY.gun=g; try{ gunLook(); } finally{ hold=0; } }
  if(!g&&GUN.on&&!FIGHT){ GUN.on=false; } labels(); hud(); }
/* si el arma cambia desde otro lado (la armería, Z, una misión): la barra la sigue */
{ const gl=gunLook; gunLook=function(){ gl(); if(hold||!started) return; const S=I(), id='w:'+TY.gun; sync(); let i=S.s.indexOf(id);
    if(i<0) return; if(i>=HB){ const j=S.s[S.sel]&&kind(S.s[S.sel])!=='w'?S.sel:(free(0,HB)>=0?free(0,HB):S.sel); [S.s[i],S.s[j]]=[S.s[j],S.s[i]]; i=j; } S.sel=i; MO.empty=false; hud(); }; }
function select(i){ const S=I(); S.sel=((i%HB)+HB)%HB; sfx.tick?sfx.tick():tone(880,.03,'square',.03,1); apply(); }
/* ---------- daño: armaduras y escudo ---------- */
const shield=()=>{ const id=I().e.shield; return id?key(id):null; };
function armK(){ let k=1; for(const [sl] of SLOTS){ const id=I().e[sl]; if(id) k*=ARM[key(id)].k; } return k; }
{ const vh=vitHurt; vitHurt=function(n,by){ const pk=ST().pk, c0=pk.chaleco, e0=pk.escudo, sh=shield(); let k=armK();
    pk.chaleco=0; pk.escudo=sh==='escudo'?e0:0; if(sh==='tapa'&&GUN.on){ k*=ARM.tapa.k; TR.tapJ=1; tone(300,.1,'square',.07,.6); tone(1400,.05,'triangle',.04,.6); }
    try{ return vh(n*k,by); } finally{ pk.chaleco=c0; pk.escudo=e0; } }; }
/* la tapa de tacho en la otra mano (el escudo impreso ya tenía su modelo: se ve solo si está puesto) */
const tapaG=node(WP,{p:[-.34,-.9,-.68],r:[.05,.42,.06],s:[.72,.72,.72],vis:false});
{ const M=hex('#9aa0a8'), D=hex('#6b7078'); node(tapaG,{g:'cyl',s:[.42,.03,.42],r:[PI/2,0,0],c:M,fp:1}); for(const r of [.32,.22,.12]) node(tapaG,{g:'cyl',p:[0,0,-.018],s:[r,.012,r],r:[PI/2,0,0],c:r===.22?M:D,fp:1,ol:0});
  node(tapaG,{g:'box',p:[0,0,.03],s:[.2,.04,.03],c:hex('#2b2d42'),fp:1}); node(tapaG,{g:'sph',p:[0,-.005,.065],s:[.115,.115,.12],c:hex('#f2b58a'),fp:1}); node(tapaG,{g:'cyl',p:[-.05,-.2,.24],s:[.1,.42,.1],r:[1.0,0,.22],c:hex('#6c4bd1'),fp:1}); }
{ const gt=gunTick; gunTick=function(dt){ gt(dt); const sh=shield();
    if(sh!=='escudo'&&typeof shG!=='undefined') shG.vis=false;
    const k=GUN.k; tapaG.vis=sh==='tapa'&&k>.02; if(tapaG.vis){ TR.tapJ=Math.max(0,(TR.tapJ||0)-dt*5); const j=TR.tapJ; tapaG.p[0]=-.4-sin(cam.ph)*.012*cam.bob; tapaG.p[1]=-.3-(1-easeOutBack(clamp(k,0,1)))*.6+Math.abs(cos(cam.ph))*.012*cam.bob; tapaG.p[2]=-.68+j*.07; tapaG.r[0]=.05-j*.22; }
    if(MO.empty&&GUN.on){ if(FIGHT){ const i=I().s.slice(0,HB).findIndex(x=>kind(x)==='w'); if(i>=0) select(i); } else GUN.on=false; } }; }
/* con la mano vacía no hay nada para sacar */
{ const tg=toggleGun; toggleGun=function(v){ if(MO.empty&&v!==false&&!GUN.on){ toast('Tenés la mano vacía: elegí un arma en la barra (1 a 9)',true,2600); sfx.no&&sfx.no(); return; } return tg(v); };
  const lb=labels; labels=function(){ lb(); const gb=$('gun'); if(gb&&MO.empty&&started) gb.textContent='Mano vacía'+(isTouch?'':' (1-9 elige)'); }; }
/* la armería vende las armaduras */
{ const it=PANELS.armas.items; PANELS.armas.items=function(){ const L=it.call(PANELS.armas).filter(x=>x.n!=='Chaleco casero');
    for(const id of ['casco','antibalas','rodilleras','botines','tapa']){ const a=ARM[id]; L.push({n:a.n,d:a.d+' Daño que recibís × '+String(a.k).replace('.',',')+(a.slot==='shield'?' (con el arma afuera)':'')+'.',p:armOwn(id)?0:a.p,done:armOwn(id),dn:'En el inventario',run:()=>{ (TY.arms||(TY.arms={}))[id]=1; sync(); toast(a.n+': ya está en tu inventario (Tab)',false,3000); }}); }
    if(!ST().pk.chaleco) L.push({n:'Chaleco casero',d:'Guías telefónicas y cinta. Daño que recibís × 0,75.',p:120,run:()=>{ ST().pk.chaleco=1; sync(); }}); return L; }; }
/* ---------- dibujos (pixel art de 16 × 16, como los ítems de Minecraft) ---------- */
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
function icon(id){ const k=kind(id), v=key(id);
  if(k==='w'){ const S=window.__mochila&&MO.SVG&&MO.SVG[v]; return '<svg viewBox="10 12 100 100"><g transform="rotate(-38 60 60) translate(0 33)">'+(S||'')+'</g></svg>'; }
  if(k==='a'||k==='o') return ICO[v]||ICO.plano; if(k==='f') return ICO.rollo(v); if(k==='m'){ const d=FDEF.find(x=>x.id===v); return ICO.mueble(d&&d.col||'#b9782a'); } if(k==='p') return ICO.pieza(v.split('|')[1]||'#ffd23f'); return ''; }
function info(id){ const k=kind(id), v=key(id);
  if(k==='w'){ const g=GUNS.find(x=>x.id===v); if(!g) return ['?',[]]; const r=1/(1.5*g.cool); return [g.t||g.n,['Daño '+String(g.dmg).replace('.',','),(r<10?r.toFixed(1).replace('.',','):Math.round(r))+(g.melee?' golpes':' tiros')+' por segundo',g.melee?'Cuerpo a cuerpo':g.auto?'Automática: dejá apretado':'Un tiro por vez','Va en la barra de abajo']]; }
  if(k==='a'){ const a=ARM[v]; return [a.n,[a.d,'Daño que recibís × '+String(a.k).replace('.',','),a.slot==='shield'?'Va en la otra mano · para golpes con el arma afuera':'Va en: '+SLOTS.find(s=>s[0]===a.slot)[1]]]; }
  if(k==='o'){ const o=OBJ.find(x=>x[0]===v); return [o[1],[o[2]||'Objeto de misión'].filter(Boolean)]; }
  if(k==='f') return ['Rollo de filamento',[count(id)+' rollos de este color','Se usa en la impresora']];
  if(k==='p'){ const pr=PRODUCTS.find(x=>x.id===v.split('|')[0]); return [pr?pr.name.replace(/^(una|un|unos|unas) /,m=>''):'Pieza',['Pieza impresa × '+count(id),'Para vender o entregar']]; }
  if(k==='m'){ const d=FDEF.find(x=>x.id===v); return [d?d.name:v,['Mueble guardado × '+count(id),'Se saca desde la compu (Inventario)']]; } return ['',[]]; }
/* ---------- el personaje con lo puesto ---------- */
function pj(){ const R=window.__menu&&window.__menu.RUN, P=Object.assign({piel:'#f2b58a',pelo:'#3a2a1a',buzo:'#6c4bd1'},R&&R.pj||{}), E=I().e, eq=s=>E[s]?key(E[s]):null;
  const r=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>', o=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="'+K+'" stroke-width=".6"/>';
  let s=r(10,2,12,12,P.piel)+r(10,2,12,4,P.pelo)+r(12,8,2,2,K)+r(18,8,2,2,K)+r(14,11,4,1,'#a0522d')+o(10,2,12,12);
  s+=r(10,14,12,14,P.buzo)+o(10,14,12,14)+r(5,14,5,13,P.buzo)+r(22,14,5,13,P.buzo)+r(5,27,5,3,P.piel)+r(22,27,5,3,P.piel)+o(5,14,5,16)+o(22,14,5,16);
  s+=r(10,28,6,14,'#2b2d42')+r(16,28,6,14,'#2b2d42')+o(10,28,6,14)+o(16,28,6,14)+r(10,42,6,3,'#15101f')+r(16,42,6,3,'#15101f');
  if(eq('head')==='casco') s+=r(9,1,14,8,'#e4572e')+r(9,7,14,4,'#3a5a8c')+r(9,11,14,1,'#e4572e')+o(9,1,14,11);
  const ch=eq('chest'); if(ch) s+=r(9,14,14,13,ch==='antibalas'?'#2b2d42':'#d9c27a')+r(11,17,10,1,ch==='antibalas'?'#4a4e5a':'#9aa0a8')+r(11,22,10,1,ch==='antibalas'?'#4a4e5a':'#9aa0a8')+o(9,14,14,13);
  if(eq('legs')) s+=r(10,33,6,4,'#ff4d6d')+r(16,33,6,4,'#ff4d6d')+r(12,34,2,2,'#ffd23f')+r(18,34,2,2,'#ffd23f')+o(10,33,6,4)+o(16,33,6,4);
  if(eq('feet')) s+=r(9,40,7,5,'#7a4a2b')+r(16,40,7,5,'#7a4a2b')+r(9,44,7,1,'#cfd2d6')+r(16,44,7,1,'#cfd2d6')+o(9,40,7,5)+o(16,40,7,5);
  const sh=eq('shield'); if(sh) s+='<circle cx="3.5" cy="24" r="5.6" fill="'+(sh==='escudo'?(ST().pk.escudoC||'#2ec4b6'):'#b8bec6')+'" stroke="'+K+'" stroke-width=".6"/>'+(sh==='tapa'?'<circle cx="3.5" cy="24" r="2.8" fill="none" stroke="#6b7078" stroke-width=".6"/>':'');
  const g=hand(); if(g) s+='<g transform="translate(23 16) scale(.13)">'+icon('w:'+g).replace('<svg viewBox="10 12 100 100">','').replace('</svg>','')+'</g>';
  return '<svg viewBox="-3 0 38 47" class="pj">'+s+'</svg>'; }
/* ---------- la ventana ---------- */
const st=document.createElement('style'); st.textContent=`
#mochila{position:fixed;inset:0;z-index:8;background:rgba(10,8,16,.55);display:grid;place-items:center;padding:10px;user-select:none;-webkit-user-select:none}
#mochila[hidden]{display:none}
#mochila .mc{--u:min(46px,calc((100vw - 60px)/9.6));position:relative;background:#c6c6c6;border:3px solid #000;border-radius:4px;box-shadow:inset 3px 3px 0 #fff,inset -3px -3px 0 #555;padding:calc(var(--u)*.3);font:700 14px/1.2 system-ui,sans-serif;color:#3f3f3f;max-height:calc(100vh - 20px);overflow:auto}
#mochila .mc h4{margin:2px 2px 6px;font-size:15px;color:#3f3f3f;display:flex;justify-content:space-between}
#mochila .mc h4 small{font-size:12px;opacity:.75}
#mochila .top{display:flex;gap:calc(var(--u)*.25);margin-bottom:calc(var(--u)*.3)}
#mochila .col{display:flex;flex-direction:column;gap:2px}
#mochila .pjw{width:calc(var(--u)*2.6);height:calc(var(--u)*4 + 6px);background:#000;border:2px solid;border-color:#373737 #fff #fff #373737;display:grid;place-items:center}
#mochila .pj{height:94%;width:auto}
#mochila .det{flex:1;min-width:0;background:#8b8b8b33;border:2px solid;border-color:#373737 #fff #fff #373737;padding:6px 8px;font-size:12px;color:#2b2b2b;display:flex;flex-direction:column;gap:3px}
#mochila .det b{font-size:13px}
#mochila .grid{display:grid;grid-template-columns:repeat(9,var(--u));gap:2px}
#mochila .hb{margin-top:calc(var(--u)*.25)}
#mochila .sl,#hotbar .sl{position:relative;width:var(--u);height:var(--u);background:#8b8b8b;border:2px solid;border-color:#373737 #fff #fff #373737;box-sizing:border-box;display:grid;place-items:center;cursor:pointer}
#mochila .sl:hover{background:#a6a6a6}
#mochila .sl svg,#hotbar .sl svg{width:82%;height:82%;pointer-events:none;image-rendering:pixelated}
#mochila .sl .gh{opacity:.22;filter:grayscale(1)}
#mochila .sl .n,#hotbar .sl .n{position:absolute;right:2px;bottom:0;color:#fff;font:800 13px system-ui,sans-serif;text-shadow:2px 2px 0 #3f3f3f;pointer-events:none}
#mochila .sl.sel{outline:3px solid #fff;outline-offset:-1px}
#mochila .sl.ok{background:#9fd79f}
#mochila .tt{position:fixed;z-index:9;pointer-events:none;background:#100010ee;border:2px solid #2a0a5e;outline:2px solid #100010;color:#fff;padding:5px 8px;font:600 13px/1.35 system-ui,sans-serif;max-width:260px}
#mochila .tt b{display:block;color:#fff;font-size:14px}
#mochila .tt span{display:block;color:#aaa}
#mochila .cur{position:fixed;z-index:10;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px}
#mochila .cur svg{width:100%;height:100%}
#mochila .ayu{margin-top:6px;font-size:11px;color:#555;font-weight:600}
#hotbar{--u:40px;position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:3;display:flex;gap:0;background:#00000055;border:2px solid #000;padding:1px}
#hotbar[hidden]{display:none}
#hotbar .sl{border-color:#555 #999 #999 #555;background:#8b8b8bcc}
#hotbar .sl.sel{outline:3px solid #fff;outline-offset:-2px;z-index:1;transform:scale(1.08)}
#hotbar .sl .k{position:absolute;left:2px;top:0;font:800 9px system-ui,sans-serif;color:#fff;text-shadow:1px 1px 0 #000;pointer-events:none}
body.hbar #hud #acts{bottom:58px!important}
@media (max-width:520px){#hotbar{--u:34px}body.hbar #hud #acts{bottom:48px!important}}`;
document.head.appendChild(st);
const el=document.createElement('div'); el.id='mochila'; el.hidden=true; document.body.appendChild(el);
const hb=document.createElement('div'); hb.id='hotbar'; hb.hidden=true; document.body.appendChild(hb);
const slotHTML=(id,cls,data,ghost)=>'<div class="sl'+(cls?' '+cls:'')+'" data-s="'+data+'">'+(id?icon(id)+(count(id)>1?'<span class="n">'+count(id)+'</span>':''):ghost?'<div class="gh" style="width:82%;height:82%">'+ghost+'</div>':'')+'</div>';
function draw(){ if(!MO.on) return; const S=I(), sel=S.sel, okFor=s=>held&&armOf(held)&&armOf(held).slot===s;
  const armCol='<div class="col">'+SLOTS.map(([s,t])=>slotHTML(S.e[s],okFor(s)?'ok':'','a:'+s,GHOST[s])).join('')+'</div>';
  const det=(()=>{ const g=hand(), k=armK(), sh=shield(); return '<div class="det"><b>En la mano</b>'+(g?(GUNS.find(x=>x.id===g)||{}).t:'Nada (mano vacía)')+'<b>Otra mano</b>'+(sh?ARM[sh].n:'Nada')+'<b>Protección</b>Daño que recibís × '+String(Math.round(k*100)/100).replace('.',',')+(sh?' · con el arma afuera × '+String(ARM[sh].k).replace('.',','):'')+'<b>Plata</b>$'+money+'</div>'; })();
  el.innerHTML='<div class="mc"><h4>Inventario <small>'+(isTouch?'Tocá para agarrar y tocá otra casilla para dejar':'Clic agarra y deja · Shift+clic manda de una · 1-9 con el mouse arriba · Tab cierra')+'</small></h4>'+
    '<div class="top">'+armCol+'<div class="pjw">'+pj()+'</div><div class="col" style="justify-content:flex-end">'+slotHTML(S.e.shield,okFor('shield')?'ok':'','a:shield',GHOST.shield)+'</div>'+det+'</div>'+
    '<div class="grid">'+S.s.slice(HB).map((id,i)=>slotHTML(id,'',i+HB)).join('')+'</div>'+
    '<div class="grid hb">'+S.s.slice(0,HB).map((id,i)=>slotHTML(id,i===sel?'sel':'',i)).join('')+'</div>'+
    '<div class="ayu">La barra de abajo es la que ves jugando: el arma de la casilla elegida es la que tenés en la mano.</div></div>'+
    (held?'<div class="cur" style="left:'+mx+'px;top:'+my+'px">'+icon(held)+'</div>':'')+tip(); }
function tip(){ if(held||over==null) return ''; const id=get(over); if(!id) return ''; const [n,L]=info(id); return '<div class="tt" style="left:'+(mx+16)+'px;top:'+(my+12)+'px"><b>'+n+'</b>'+L.map(x=>'<span>'+x+'</span>').join('')+'</div>'; }
function get(s){ const S=I(); return String(s).startsWith('a:')?S.e[s.slice(2)]:S.s[+s]; }
function put(s,id){ const S=I(); if(String(s).startsWith('a:')) S.e[s.slice(2)]=id; else S.s[+s]=id; }
const fits=(s,id)=>!id||!String(s).startsWith('a:')||(armOf(id)&&armOf(id).slot===s.slice(2));
function click(s,shift){ const S=I();
  if(shift&&!held){ const id=get(s); if(!id) return; const a=armOf(id);
    if(String(s).startsWith('a:')){ const i=free(HB,NS)>=0?free(HB,NS):free(0,HB); if(i<0) return; put(s,null); S.s[i]=id; }
    else if(a){ const cur=S.e[a.slot]; S.e[a.slot]=id; put(s,cur||null); }
    else { const i=+s<HB?free(HB,NS):free(0,HB); if(i<0) return; put(s,null); S.s[i]=id; }
    done(); return; }
  if(!held){ const id=get(s); if(!id) return; held=id; held0=s; put(s,null); done(); return; }
  if(!fits(s,held)){ sfx.no&&sfx.no(); return; } const cur=get(s); if(cur&&String(held0).startsWith('a:')&&!fits(held0,cur)){ /* lo de la casilla no entra en el lugar de la armadura: queda en la mano */ }
  put(s,held); held=cur||null; if(held) held0=s; done(); }
function drop(){ if(!held) return; const S=I(); if(!get(held0)&&fits(held0,held)) put(held0,held); else { const i=free(HB,NS)>=0?free(HB,NS):free(0,HB); if(i>=0) S.s[i]=held; } held=null; }
function done(){ tone(660,.03,'square',.03,1); apply(); draw(); }
el.addEventListener('pointerdown',e=>{ mx=e.clientX; my=e.clientY; const sl=e.target.closest('.sl'); if(sl){ e.preventDefault(); click(sl.dataset.s,e.shiftKey); return; } if(e.target===el){ if(held){ drop(); done(); } else open(false); } });
el.addEventListener('pointermove',e=>{ mx=e.clientX; my=e.clientY; const sl=e.target.closest('.sl'), o=sl?sl.dataset.s:null; const c=el.querySelector('.cur'); if(c){ c.style.left=mx+'px'; c.style.top=my+'px'; }
  if(o!==over){ over=o; const t=el.querySelector('.tt'); if(t) t.remove(); if(!held) el.insertAdjacentHTML('beforeend',tip()); } else { const t=el.querySelector('.tt'); if(t){ t.style.left=(mx+16)+'px'; t.style.top=(my+12)+'px'; } } });
el.addEventListener('contextmenu',e=>e.preventDefault());
function open(v){ v=v==null?!MO.on:v; if(v&&(!started||shopOpen||mapOpen||(typeof cpOpen!=='undefined'&&cpOpen)||(typeof dayOpen!=='undefined'&&dayOpen)||placing)) return;
  if(!v){ drop(); over=null; } MO.on=v; el.hidden=!v; if(v){ sync(); apply(); draw(); if(document.pointerLockElement) try{ document.exitPointerLock(); }catch(e){} tone(520,.05,'square',.04,1.3); } else { canvas.focus(); hud(); } }
/* ---------- la barra de abajo, siempre a la vista ---------- */
let hbK='';
function hud(){ const vis=!!started&&!MO.on&&!(window.__intro&&window.__intro.on)&&!(window.__menu&&window.__menu.MNU.open); hb.hidden=!vis; document.body.classList.toggle('hbar',vis); if(!vis) return;
  const S=I(), k=S.sel+'|'+S.s.slice(0,HB).map(id=>id+':'+count(id)).join(','); if(k===hbK) return; hbK=k;
  hb.innerHTML=S.s.slice(0,HB).map((id,i)=>'<div class="sl'+(i===S.sel?' sel':'')+'" data-h="'+i+'"><span class="k">'+(i+1)+'</span>'+(id?icon(id)+(count(id)>1?'<span class="n">'+count(id)+'</span>':''):'')+'</div>').join(''); }
hb.addEventListener('pointerdown',e=>{ const s=e.target.closest('[data-h]'); if(s){ e.preventDefault(); e.stopPropagation(); select(+s.dataset.h); } });
setInterval(()=>{ if(!started) { hud(); return; } sync(); const g=hand(); if(!MO.on&&!held){ if(!!g===!!MO.empty||(g&&TY.gun!==g)) apply(); } hud(); },300);
/* ---------- teclas ---------- */
addEventListener('keydown',e=>{ const M=window.__menu&&window.__menu.MNU; if(M&&M.open) return; if(window.__intro&&window.__intro.on) return;
  if(e.code==='Tab'){ if(!started) return; e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) open(); return; }
  const m=/^Digit([1-9])$/.exec(e.code);
  if(MO.on){ e.stopImmediatePropagation(); if(e.code==='Escape'){ e.preventDefault(); open(false); return; }
    if(m&&over!=null&&!held){ const S=I(), j=+m[1]-1, a=get(over), b=S.s[j]; if(String(over).startsWith('a:')&&!fits(over,b)) return; put(over,b); S.s[j]=a; done(); } return; }
  if(m&&started&&!shopOpen&&!mapOpen&&!placing&&!e.repeat){ select(+m[1]-1); } },true);
canvas.addEventListener('wheel',e=>{ if(!started||MO.on||(window.__ISO&&window.__ISO.on&&typeof isoNow==='function'&&isoNow())) return; if(Math.abs(e.deltaY)<4) return; select(I().sel+(e.deltaY>0?1:-1)); },{passive:true});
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
Object.assign(MO,{open,draw,sync,apply,select,click,I,ARM,SVG,hand,armK,shield});
Object.defineProperty(MO,'held',{get(){ return held; }});
}
