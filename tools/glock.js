/* ============ la historia de la Glock: tres misiones ============ */
/* Pedido de Facu (diciembre 2026): «la Glock podrías agregarle una historia, con 3 misiones para encontrarla, las misiones estilo GTA,
   que abarquen más allá de ir de un punto a otro, que involucre ir en sigilo, investigar, robar, matar, etc.» (el AK-47 queda como está).
   Desde el día 3 (con la riñonera de Marta), en la parada del colectivo, La Tota tiene un «!» arriba:
   1. «La pintada» (investigar y seguir en sigilo): tres pintadas de Los Bichos por la ciudad (E para mirarlas: cada una es una pista) y
      después seguir a El Grafa desde la juguetería hasta donde paran, sin que te vea cuando se da vuelta ni acercarte de más (barra de
      sospecha). Si te ve o lo perdés, se cae la misión.
   2. «El corte de ruta» (sigilo y robar): Los Bichos cortaron la ruta norte con gomas. Tres guardias que patrullan, cada uno con lo que
      ve dibujado en el piso. Se puede entrar sin que te vean, reducirlos por la espalda (E o el machete) y robar la caja del Pintor. Si te
      ven o tirás, se arma: ahí son enemigos de verdad (de lejos, de cerca y con escudo). Hay que salir con la caja.
   3. «El Pintor» (matar y perseguir): en el cartel de la ruta oeste. Pelea con sus guardaespaldas; herido, el Pintor sale corriendo
      hacia su moto: hay que bajarlo antes de que llegue. Suelta la Glock, que se agarra con E.
   La misión en curso vive en memoria (si te bajan, volvés a casa o salís del juego, se vuelve a empezar desde su «!»); lo hecho se guarda
   en `TY.gk.m` (0 a 3). Las partidas viejas que ya tenían la Glock (estaba tirada en la parada) quedan con la historia hecha. */
{
const GK=window.__glock={};
const CB=()=>window.__combate, AR=()=>window.__armas;
const S=()=>TY.gk||(TY.gk={m:0});
const W=(x,z)=>[CX+x,z];
const dist=(p)=>Math.hypot(cam.p[0]-p[0],cam.p[2]-p[1]);
/* las rutas que salen del pueblo: la del norte (el final de Sabattini) y la del oeste (el final de Misiones). Todo lo de las misiones se mide desde ahí */
const RN=BARRIO.spot.rutas.N2, RW=BARRIO.spot.rutas.W1, roadN=z=>RN.x+(z-RN.z)*RN.ox/RN.oz, roadW=x=>RW.z+(x-RW.x)*RW.oz/RW.ox, ZB=RN.z-40;
let M=null;
GK.M=()=>M;
/* ---------- piezas del mundo ---------- */
const ENTS=[]; // nodos sueltos de cscene que hay que sacar
function put(o){ const n=node(cscene,o); ENTS.push(n); return n; }
function clearEnts(){ for(const n of ENTS){ const k=cscene.kids.indexOf(n); if(k>=0) cscene.kids.splice(k,1); n.vis=false; if(typeof vehDrop==='function') vehDrop(n); const st=[n]; while(st.length){ const q=st.pop(); const i=DL.indexOf(q); if(i>=0) DL.splice(i,1); st.push(...q.kids); } } ENTS.length=0; }
const yel=hex('#ffd23f');
/* el «!» de las misiones y la flecha que marca el objetivo */
const MK=(()=>{ const g=node(cscene,{vis:false}), a=node(g,{p:[0,3.1,0]}); node(a,{g:'box',p:[0,.32,0],s:[.16,.5,.16],c:yel}); node(a,{g:'box',p:[0,-.06,0],s:[.16,.16,.16],c:yel});
  const ring=node(g,{g:'cyl',p:[0,.02,0],s:[1.6,.01,1.6],c:yel,ol:0}); return {g,a,ring}; })();
const AW=(()=>{ const g=node(cscene,{vis:false}), a=node(g,{p:[0,2.6,0]}); node(a,{g:'cone',r:[PI,0,0],s:[.45,.6,.45],c:yel}); return {g,a}; })();
function mark(n,p,y){ n.g.vis=!!p; if(!p) return; n.g.p=[p[0],YO+(y||0),p[1]]; n.a.r[1]=time*2.2; n.a.p[1]=(n===MK?3.1:2.6)+Math.sin(time*3)*.15; if(n.ring){ const k=1.4+.25*Math.sin(time*4); n.ring.s=[k,.01,k]; } }
/* buscar un lugar junto a una pared (para las pintadas), cerca de un punto */
function wallSpot(x,z){ let best=null; for(let r=0;r<=8&&!best;r+=.5) for(let a=0;a<16&&!best;a++){ const px=x+Math.cos(a/16*TAU)*r, pz=z+Math.sin(a/16*TAU)*r; if(!BARRIO.walkable(px,pz)) continue;
    for(let k=0;k<8;k++){ const ux=Math.cos(k/8*TAU), uz=Math.sin(k/8*TAU); if(!BARRIO.walkable(px+ux*.9,pz+uz*.9)&&!BARRIO.walkable(px+ux*1.4,pz+uz*1.4)&&BARRIO.walkable(px-ux*.8,pz-uz*.8)){ best={x:px+ux*.5,z:pz+uz*.5,ux,uz,sx:px-ux*.5,sz:pz-uz*.5}; break; } } }
  return best||{x,z,ux:0,uz:1,sx:x,sz:z-1}; }
/* una pintada: el bicho con corona de Los Bichos */
function pintada(q,col){ const g=put({p:[CX+q.x,0,q.z],r:[0,Math.atan2(-q.ux,-q.uz),0]}), C=hex(col);
  node(g,{g:'box',p:[0,1.25,0],s:[1.5,1.05,.02],c:hex('#efe6d2'),ol:0}); node(g,{g:'sph',p:[0,1.15,.02],s:[.62,.42,.03],c:C}); node(g,{g:'sph',p:[0,1.42,.025],s:[.3,.26,.03],c:C});
  for(const s of [-1,1]){ node(g,{g:'box',p:[s*.33,1.02,.03],s:[.34,.04,.01],r:[0,0,s*.5],c:hex('#15101f'),ol:0}); node(g,{g:'box',p:[s*.08,1.62,.03],s:[.03,.18,.01],r:[0,0,s*.4],c:hex('#15101f'),ol:0}); }
  for(const s of [-1,0,1]) node(g,{g:'cone',p:[s*.1,1.68,.03],s:[.09,.14,.02],c:yel});
  node(g,{g:'box',p:[0,.84,.03],s:[.9,.07,.01],c:hex('#15101f'),ol:0}); return g; }
function cyl(x,z,r,h,c,y){ return put({g:'cyl',p:[CX+x,(y||0)+h/2,z],s:[r*2,h,r*2],c:hex(c)}); }
function box(x,z,w,h,d,c,y,ry){ return put({g:'box',p:[CX+x,(y||0)+h/2,z],s:[w,h,d],r:[0,ry||0,0],c:hex(c)}); }
/* colisiones propias (la ruta cortada, la camioneta) y lo que frena a los autos */
const DYNM=[]; let OBS=[];
{ const bt=BARRIO.tick; BARRIO.tick=function(dt,obs){ const D=BARRIO.dyn; for(const c of DYNM){ const i=D.indexOf(c); if(i>=0) D.splice(i,1); } if(obs) for(const o of OBS) obs.push(o); const r=bt.call(BARRIO,dt,obs); for(const c of DYNM) D.push(c); return r; }; }
function solid(x,z,r){ const c=[x,z,r]; DYNM.push(c); BARRIO.dyn.push(c); }
function clearSolid(){ const D=BARRIO.dyn; for(const c of DYNM){ const i=D.indexOf(c); if(i>=0) D.splice(i,1); } DYNM.length=0; OBS=[]; }
/* ---------- personajes ---------- */
const PEOP=[];
function npc(spec,x,z,yaw){ const c=mkIdle(spec,x,z,yaw||0,0); c.chat=1e9; c.ped=true; c.home=[CX+x,z]; TR.own.add(c); PEOP.push(c); return c; }
function rmPeople(){ for(const c of PEOP){ TR.own.delete(c); if(PEDS.includes(c)) TYC.killPed(c); } PEOP.length=0; }
const CHELA=VAR('Doña Chola',{name:'La Tota',top:'#9b5de5',pants:'#3d3d5c',hair:'#8a3324',skin:'#c98b5e',ex:'skirt purse'});
const GRAFA=VAR('La Punki',{name:'El Grafa',top:'#2b9348',pants:'#15101f',hat:'cap',hatc:'#15101f'});
const BICHOS=[VAR('El Rata',{name:'El Chino',top:'#2b9348',pants:'#15101f',hat:'beanie',hatc:'#2b9348'}),VAR('El Barreta',{name:'El Turco',top:'#15101f',pants:'#2b2d42',hat:'cap',hatc:'#2b9348'}),VAR('La Flaca',{name:'La Rubia',top:'#2b9348',pants:'#3d3d5c'})];
const PINTOR=VAR('El Sombra',{name:'El Pintor',top:'#f2f2f2',pants:'#2b9348',hat:'beanie',hatc:'#ffd23f'});
const GUARD3=[VAR('Yoni',{name:'El Gordo Bicho',top:'#2b9348'}),VAR('Brian',{name:'El Flaco Bicho',top:'#15101f',hat:'cap',hatc:'#2b9348'}),VAR('Nahuel',{name:'El Bicho Chico',top:'#2b9348',pants:'#15101f'})];
/* lo que ven los guardias: un abanico en el piso que sigue a cada uno */
function cone(c,R,ha){ const g=node(c.root,{p:[0,.04,0]}), L=[g], col=yel;
  for(const s of [-1,1]){ const a=s*ha; L.push(node(g,{g:'box',p:[Math.sin(a)*R/2,0,Math.cos(a)*R/2],r:[0,a,0],s:[.05,.01,R],c:col,ol:0})); }
  const n=7; for(let i=0;i<n;i++){ const a0=-ha+2*ha*i/n, a1=-ha+2*ha*(i+1)/n, am=(a0+a1)/2, len=2*R*Math.sin((a1-a0)/2); L.push(node(g,{g:'box',p:[Math.sin(am)*R*Math.cos((a1-a0)/2),0,Math.cos(am)*R*Math.cos((a1-a0)/2)],r:[0,am+PI/2,0],s:[.05,.01,len],c:col,ol:0})); }
  if(Array.isArray(c.nodes)) c.nodes.push(...L); c.coneN=g; c.coneL=L.slice(1); return g; }
function coneCol(c,hx){ if(!c.coneL) return; const k=hex(hx); for(const n of c.coneL) n.c=k; }
const fwd=c=>[Math.sin(c.yaw),Math.cos(c.yaw)];
function sees(c,R,cosA){ const dx=cam.p[0]-c.root.p[0], dz=cam.p[2]-c.root.p[2], dd=Math.hypot(dx,dz); if(dd>R) return 0; const f=fwd(c);
  if(dd>1.1&&(f[0]*dx+f[1]*dz)/dd<cosA) return 0; if(!trLos(c.root.p[0],c.root.p[2],cam.p[0],cam.p[2])) return 0; return dd||.01; }
function sawBody(c,o){ const dx=o.root.p[0]-c.root.p[0], dz=o.root.p[2]-c.root.p[2], dd=Math.hypot(dx,dz); if(dd>6) return false; const f=fwd(c); if(dd>1&&(f[0]*dx+f[1]*dz)/dd<.3) return false; return trLos(c.root.p[0],c.root.p[2],o.root.p[0],o.root.p[2]); }
const behind=c=>{ const f=fwd(c), dx=cam.p[0]-c.root.p[0], dz=cam.p[2]-c.root.p[2], dd=Math.hypot(dx,dz)||1; return (f[0]*dx+f[1]*dz)/dd<-.15; };
/* ---------- la pantalla: objetivo, distancia, sospecha y tiempo ---------- */
const hudEl=document.createElement('div'); hudEl.id='gkh'; hudEl.hidden=true; document.body.appendChild(hudEl);
{ const st=document.createElement('style'); st.textContent=`#gkh{position:fixed;left:50%;top:38px;transform:translateX(-50%);z-index:4;pointer-events:none;text-align:center;font:700 14px var(--body);color:#fff;text-shadow:var(--tk);max-width:min(580px,80vw)}
#gkh .t{display:inline-block;font:400 15px/1 var(--display);letter-spacing:1.6px;color:var(--ink);text-shadow:none;background:var(--sun);border:2px solid var(--ink);border-radius:4px 6px 4px 6px;padding:2px 9px 1px;transform:rotate(-1.5deg);box-shadow:2px 3px 0 var(--ink)}
#gkh .o{font-size:17px;line-height:1.25;margin-top:5px}#gkh .d{display:inline-flex;align-items:center;gap:7px;margin-top:4px;font-size:14px}
#gkh .d i{display:inline-block;width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:16px solid var(--sun);filter:drop-shadow(0 2px 0 var(--ink)) drop-shadow(0 -1.5px 0 var(--ink)) drop-shadow(1.5px 0 0 var(--ink)) drop-shadow(-1.5px 0 0 var(--ink))}
#gkh .su{width:230px;height:13px;margin:7px auto 0;background:var(--rayab),var(--ink2);border:2.5px solid var(--ink);border-radius:4px;overflow:hidden;transform:skewX(-16deg);box-shadow:2.5px 3px 0 var(--ink)}#gkh .su span{display:block;height:100%;background:linear-gradient(90deg,var(--sun),var(--hot));border-right:2px solid var(--ink)}
#gkh .ti{font:400 34px/1 var(--display);letter-spacing:1.5px;color:var(--naranja);text-shadow:var(--tk2);margin-top:4px}#gkh small{display:block;font-size:12.5px;font-weight:600}`; document.head.appendChild(st); }
let hudK='';
function hudSet(){ if(!M||!ZONE||!started){ if(!hudEl.hidden){ hudEl.hidden=true; hudK=''; } return; }
  const tg=M.tgt&&M.tgt(); let d='';
  if(tg){ const dx=tg[0]-cam.p[0], dz=tg[1]-cam.p[2], dd=Math.hypot(dx,dz), fx=-Math.sin(cam.yaw), fz=-Math.cos(cam.yaw), rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw), a=Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz);
    d='<div class="d"><i style="transform:rotate('+Math.round(a*180/PI/10)*10+'deg)"></i>'+Math.round(dd)+' m</div>'; }
  const su=M.sus!=null?'<div class="su"><span style="width:'+Math.round(clamp(M.sus,0,1)*100)+'%"></span></div>':'';
  const ti=M.timer!=null?'<div class="ti">'+Math.max(0,Math.ceil(M.timer))+' s</div>':'';
  const html='<div class="t">MISIÓN '+(M.i+1)+' DE 3 · '+MIS[M.i].t.toUpperCase()+'</div><div class="o">'+M.obj+'</div>'+(M.sub?'<small>'+M.sub+'</small>':'')+d+su+ti;
  if(html!==hudK){ hudK=html; hudEl.innerHTML=html; } hudEl.hidden=false; }
/* ---------- marcha de la misión ---------- */
function brief(html,btn,cb){ trOv('<div class="tc">'+html+'</div>',btn||'Vamos',cb); }
function reward(n){ money+=n; bump(); if(window.__DAY) __DAY.earn+=n; sfx.coin&&sfx.coin(1); }
function end(){ rmPeople(); clearEnts(); clearSolid(); if(M&&M.boss) bossHide(); if(M&&(M.boss||M.alarm||M.fight)) musStop(); M=null; mark(AW,null); hudSet(); }
function fail(why){ if(!M) return; const i=M.i; end(); sfx.mal(); toast((why||'Se cayó la misión.')+' Volvé a intentarla desde el «!».',true,5200); GK.lastFail={i,why}; }
function done(i,html,cash){ end(); S().m=Math.max(S().m,i+1); reward(cash); sfx.done&&sfx.done(); brief('<b>MISIÓN CUMPLIDA · '+MIS[i].t+'</b><br><br>'+html+'<br><br><b>+$'+cash+'</b>','Seguir'); TYC.save&&TYC.save(1); }
/* quién y dónde da cada misión */
function BUS(){ const b=BARRIO.spot&&BARRIO.spot.bus; return b?{x:b.x+b.ux*3.1+b.nx*.6,z:b.z+b.uz*3.1+b.nz*.6,yaw:Math.atan2(-b.nx,-b.nz)}:{x:60,z:2,yaw:0}; }
const START=[()=>{ const b=BUS(); return [b.x,b.z]; },()=>[roadN(RN.z-16)-2,RN.z-16],()=>[RW.x-12,roadW(RW.x-12)-1]];
/* arranca recién con la riñonera de Marta (misión 5: el arma afuera) y desde el día 3; si ya la empezaste, sigue */
const abre=()=>S().m>0||(CLK.day>=3||!!window.__pruebaEmp)&&!!(TY.st&&TY.st.pk&&TY.st.pk.rin);   // en la versión de prueba (día 2) ya está
const avail=()=>started&&TUT.done&&abre()&&S().m<3&&!M;
/* ---------- misión 1: La pintada ---------- */
/* El Grafa sale de la juguetería, va por la vereda de Misiones hasta Sabattini y sube por ahí hasta la ruta norte */
const JUG=(()=>{ const j=PLACES.find(p=>p.k==='jugue'); return j?[j.x,j.z]:[-12,-6]; })();
const TAIL=(()=>{ const N=BARRIO.plan.ND, A=[[JUG[0],JUG[1]+6]].concat(['B','X','D','n2','N2'].map(k=>N[k]),[[RN.x+RN.ox*14,RN.z+RN.oz*14]]), O=5.6, dir=(a,b)=>{ const dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz)||1; return [dx/l,dz/l]; }, out=[];
  for(let i=0;i<A.length;i++){ const d0=i?dir(A[i-1],A[i]):dir(A[0],A[1]), d1=i<A.length-1?dir(A[i],A[i+1]):d0, n0=[d0[1],-d0[0]], n1=[d1[1],-d1[0]]; let mx=n0[0]+n1[0], mz=n0[1]+n1[1]; const k=O/Math.max(.45,(mx*n0[0]+mz*n0[1])); out.push([A[i][0]+mx*k,A[i][1]+mz*k]); } return out; })();
function m1(){ const b0=BARRIO.spot.bus, nB=BARRIO.plan.ND.B, P=[wallSpot(b0.x-b0.ux*8+b0.nx*2.2,b0.z-b0.uz*8+b0.nz*2.2),wallSpot(nB[0]-13,nB[1]-6.4),wallSpot(JUG[0]+6.5,JUG[1]-.5)], cols=['#2b9348','#ff4d6d','#3a86ff'];
  M={i:0,st:'pistas',seen:[0,0,0],P,obj:'Encontrá las pintadas de Los Bichos (0 de 3)',sub:'Acercate y mirá cada una con E'};
  P.forEach((q,k)=>pintada(q,cols[k]));
  M.tgt=()=>{ const L=P.map((q,k)=>M.seen[k]?null:W(q.x,q.z)).filter(Boolean); if(!L.length) return null; L.sort((a,b)=>dist(a)-dist(b)); return L[0]; }; }
const CLUES=['Un bicho con corona y una flecha que apunta al norte. Abajo dice «LOS BICHOS · ZONA NORTE». La pintura todavía está fresca.',
  'La misma corona, más grande. Al lado alguien escribió «EL PINTOR NO PERDONA» y «JUGUE 6 PM». ¿La juguetería?',
  'Esta está firmada: «GRAFA». El dueño de la juguetería se asoma: «Un pibe de gorrita verde viene todos los días a comprar aerosoles. Ahí está, mirá, ese que sale». '];
function m1Look(k){ M.seen[k]=1; sfx.pop&&sfx.pop(); const n=M.seen.filter(Boolean).length;
  brief('<b>PISTA '+n+' DE 3</b><br><br>'+CLUES[n-1],n<3?'Seguir buscando':'Seguirlo',()=>{ if(!M||M.i!==0) return; if(n<3){ M.obj='Encontrá las pintadas de Los Bichos ('+n+' de 3)'; return; } m1Tail(); }); }
function m1Tail(){ const p0=TAIL[0], c=npc(GRAFA,p0[0],p0[1],0); c.spK=.95; c.wi=1; c.lookT=7+Math.random()*3; c.look=0;
  M.st='seguir'; M.g=c; M.sus=0; M.obj='Seguí a El Grafa sin que te vea'; M.sub='Cuando se da vuelta, que no te encuentre mirando. Ni muy cerca ni muy lejos.'; M.tgt=()=>[c.root.p[0],c.root.p[2]];
  say(c,'Uh, me quedé sin verde…',2.4); }
function m1Tick(dt){ if(M.st!=='seguir'&&M.st!=='busted') return; const c=M.g; if(!c||!PEDS.includes(c)){ fail('El Grafa se fue.'); return; }
  const dd=Math.hypot(cam.p[0]-c.root.p[0],cam.p[2]-c.root.p[2]);
  if(M.st==='busted'){ M.bt-=dt; if(M.bt<=0) fail('El Grafa te vio y salió corriendo.'); return; }
  if(c.look>0){ c.look-=dt; c.path=[]; const t=TAIL[Math.max(0,c.wi-1)], back=Math.atan2(t[0]+CX-c.root.p[0],t[1]-c.root.p[2]); c.faceYaw=back+Math.sin(time*1.3)*.45; c.yaw=dampAng(c.yaw,c.faceYaw,5,dt);
    const s=sees(c,14,.6); if(s) M.sus+=dt*(.45+1.5*(1-s/14)); if(c.look<=0) c.lookT=8+Math.random()*5; }
  else { const t=TAIL[c.wi]; if(!t){ done(0,'El Grafa se metió en un corte de ruta, en la ruta norte pasando la veterinaria: gomas, fuego y tres más de Los Bichos cuidando algo. «La caja del Pintor no la toca nadie», dice uno.<br><br>Ahora sabés dónde guardan las cosas del Pintor.',40); return; }
    const x=CX+t[0], z=t[1]; if(Math.hypot(x-c.root.p[0],z-c.root.p[2])<.5) c.wi++; else c.path=[[x,0,z]]; c.lookT-=dt; if(c.lookT<=0){ c.look=2.6; say(c,pick(['¿Eh?','…','¿Quién anda ahí?','Mmm.']),1.2); } }
  if(dd<3.4) M.sus+=dt*1.1; else if(!(c.look>0)) M.sus=Math.max(0,M.sus-dt*.12);
  if(dd<24) M.near=1; if(dd>30&&M.near){ fail('Lo perdiste de vista.'); return; }
  if(M.sus>=1){ M.st='busted'; M.bt=2.2; say(c,'¡Eh! ¡Me están siguiendo!',2.2); c.spK=2.4; const last=TAIL[TAIL.length-1]; c.path=[[CX+last[0],0,last[1]]]; sfx.at('grito',c.root.p); } }
/* ---------- misión 2: El corte de ruta ---------- */
const Z2=ZB-6, X2=z=>roadN(z);
function m2(){ const zb=ZB, xc=X2(zb); M={i:1,st:'sigilo',sus:0,obj:'Robá la caja del Pintor sin que te vean',sub:'Los guardias ven lo que tienen dibujado adelante. Por la espalda, E los reduce sin ruido.',foes:[],alarm:0,loot:0};
  /* las gomas cortan la ruta: dejan un paso por la banquina del este */
  for(let x=xc-5.6;x<=xc+3.4;x+=.85){ const h=[.25,.5,.75][Math.floor(Math.abs(Math.sin(x*7))*3)]; for(let y=0;y<h;y+=.25) cyl(x-xc+xc,zb,.4,.24,'#1d1d22',y); solid(x-0,zb,.45); }
  OBS=[]; for(let x=xc-5;x<=xc+5;x+=1.2){ OBS.push([x,zb+2]); OBS.push([x,zb-20]); }
  box(xc-3.2,(ZB-3.5),1.1,.08,1.0,'#a9744f',.0); for(let y=.1;y<.6;y+=.15) box(xc-3.2,(ZB-3.5),1.1,.04,1.0,'#a9744f',y);
  const bar=cyl(xc-2.4,(ZB-5.2),.32,.9,'#6b7078'); M.fire=put({g:'cone',p:[CX+xc-2.4,1.05,(ZB-5.2)],s:[.5,.6,.5],c:hex('#ff8c42'),ol:0}); solid(xc-2.4,(ZB-5.2),.4);
  /* la camioneta vieja: tapa */
  const vx=xc+2.6, vz=(ZB-11); vehNew('pick',put({p:[CX+vx,0,vz]}),{col:'#7a8b99',s:.3});
  for(const t of [-1.6,-.6,.4,1.4]) solid(vx,vz+t,1.05);
  /* la caja del Pintor sobre unos cajones */
  const lx=xc-3.6, lz=(ZB-14); box(lx,lz,.9,.6,.6,'#8b5a2b'); M.box=box(lx,lz,.55,.32,.4,'#3a86ff',.6); M.lp=[CX+lx,lz]; solid(lx,lz,.5);
  /* los guardias */
  const g1=guard(BICHOS[0],xc-4,(ZB-2.2),[[xc-4.5,(ZB-2.2),0,2.4],[xc+2.5,(ZB-2.2),0,2.4]]), g2=guard(BICHOS[1],xc+.8,(ZB-8),[[xc+.8,(ZB-7.5)],[xc+.8,(ZB-18)],[xc-3,(ZB-18),0,2],[xc-3,(ZB-9)]]), g3=guard(BICHOS[2],xc-1.2,(ZB-13.5),null,.4);
  M.foes=[g1,g2,g3]; M.tgt=()=>M.loot?null:M.lp; }
function guard(spec,x,z,wp,look){ const c=npc(spec,x,z,look||0); c.foe=1; c.fierro=1; c.wp=wp?wp.map(w=>[w[0],w[1],w[2],w[3]]):null; c.wi=0; c.wait=0; c.look=look; c.ph=Math.random()*6; c.sus=0; c.spK=.85;
  c.hp=c.hp0=Math.max(2,Math.round(2.2*secDps())); cone(c,11,.85); return c; }
function m2Tick(dt){ const pl=[cam.p[0],cam.p[2]]; let top=0;
  if(M.fire){ const k=.9+.25*Math.sin(time*13)+.1*Math.sin(time*31); M.fire.s=[.5*k,.6*k+.1,.5*k]; }
  for(const c of M.foes){ if(c.state==='shot') continue;
    if(M.alarm){ if(CB().aiFoe(c,dt)) return; continue; }
    patrol(c,dt);
    const s=sees(c,11,Math.cos(.85)); if(s){ c.sus+=dt*(.5+2.2*(1-s/11)); if(c.sus>.35&&!c.q){ c.q=1; say(c,'¿Eh? ¿Quién anda ahí?',1.6); } if(c.sus>.35){ c.path=[]; c.wait=Math.max(c.wait,.5); c.faceYaw=Math.atan2(cam.p[0]-c.root.p[0],cam.p[2]-c.root.p[2]); c.yaw=dampAng(c.yaw,c.faceYaw,4,dt); } }
    else { c.sus=Math.max(0,c.sus-dt*.2); if(c.sus<.2) c.q=0; }
    /* un compañero tirado en el piso también los pone en alerta */
    for(const o of M.foes) if(o!==c&&o.state==='shot'&&!o.seenBy&&sawBody(c,o)){ o.seenBy=c; say(c,'¡Le dieron a '+(o.sp.name||'uno')+'!',2); alarm(); return; }
    coneCol(c,c.sus>.35?'#ff4d6d':'#ffd23f'); if(c.sus>=1){ alarm(c); return; } top=Math.max(top,c.sus); }
  if(!M.alarm) M.sus=top;
  if(M.loot&&Math.hypot(pl[0]-CX-X2(Z2),pl[1]-Z2)>38){ done(1,'En la caja: aerosoles, un cuaderno lleno de bocetos y una foto de una Glock pintada con la corona de Los Bichos. Atrás, con letra de imprenta: <i>«Mural del cartel de la ruta oeste: jueves. Que nadie me moleste. — EL PINTOR»</i>.<br><br>Ya sabés dónde va a estar El Pintor.',60); return; }
  if(M.alarm&&M.foes.every(c=>c.state==='shot')&&!M.allDown){ M.allDown=1; M.obj=M.loot?'Alejate del corte con la caja':'Agarrá la caja del Pintor'; M.sub=''; } }
function patrol(c,dt){ if(c.wait>0){ c.wait-=dt; c.path=[]; if(c.look!=null){ c.faceYaw=c.look+Math.sin(time*.8+c.ph)*.55; c.yaw=dampAng(c.yaw,c.faceYaw,3,dt); } return; }
  const Wp=c.wp; if(!Wp){ c.path=[]; c.faceYaw=(c.look||0)+Math.sin(time*.45+c.ph)*1.0; c.yaw=dampAng(c.yaw,c.faceYaw,2,dt); return; }
  const t=Wp[c.wi], x=CX+t[0], z=t[1]; if(Math.hypot(x-c.root.p[0],z-c.root.p[2])<.45){ c.wi=(c.wi+1)%Wp.length; if(t[2]!=null){ c.wait=t[3]||2.5; c.look=t[2]; } else c.look=null; return; } c.path=[[x,0,z]]; }
function alarm(by){ if(!M||M.alarm||M.i!==1) return; M.alarm=1; M.sus=null; M.fight=1; sfx.p('silbato'); musStart&&musStart();
  M.obj=M.loot?'¡Te vieron! Alejate del corte con la caja':'¡Te vieron! Agarrá la caja y rajá'; M.sub='Uno tira de lejos, otro viene a pegarte y otro tiene un cartel de escudo: rodealo.';
  const T=['lejos','cerca','escudo']; M.foes.forEach((c,k)=>{ if(c.state==='shot') return; if(c.coneN) c.coneN.vis=false; c.home=[c.root.p[0],c.root.p[2]]; CB().setType(c,T[k%3]); c.fireT=1.2+k*.6; });
  if(by) say(by,'¡Ahí! ¡Agárrenlo!',2); toast('¡Te vieron! Ahora es a los tiros.',true,2600); }
/* ---------- misión 3: El Pintor ---------- */
const X3=RW.x-46, Z3=()=>roadW(X3);
function m3(){ const z0=Z3(); M={i:2,st:'llegar',obj:'Encontrá a El Pintor en el cartel de la ruta oeste',sub:'',foes:[],fight:0};
  /* el cartel de la ruta, a medio pintar */
  const bz=z0-5.6; for(const s of [-1,1]) box(X3+s*2.2,bz,.18,4.2,.18,'#5c5f66'); box(X3,bz,5.4,2.2,.12,'#efe6d2',2.1); box(X3-1.4,bz+.07,1.6,1.3,.02,'#2b9348',2.5); box(X3+.4,bz+.07,1.2,.9,.02,'#ffd23f',2.8); box(X3+1.6,bz+.07,.9,1.5,.02,'#ff4d6d',2.3);
  for(const s of [-1,0,1]) put({g:'cone',p:[CX+X3+s*.35,4.05,bz+.08],s:[.3,.4,.04],c:yel});
  box(X3+.9,bz+.6,.5,.05,.06,'#8d9094',1.2); for(let y=.2;y<2.8;y+=.35) box(X3+.9,bz+.55,.5,.04,.04,'#8d9094',y); for(const s of [-1,1]) box(X3+.9+s*.25,bz+.55,.05,3,.05,'#8d9094');
  solid(X3-2.2,bz,.35); solid(X3+2.2,bz,.35);
  /* la moto para escaparse */
  M.esc=[X3-19,roadW(X3-19)+1]; const mg=put({p:[CX+M.esc[0],0,M.esc[1]],r:[0,PI/2,0]}); trMoto(mg,'#2b9348');
  const p=npc(PINTOR,X3-.4,bz+1.4,PI); p.foe=1; p.fierro=1; p.boss=true; p.who='El Pintor'; p.hp=p.hp0=Math.max(8,Math.round(6*secDps())); p.dmg=18; p.pa=.06; p.rt=[1.6,2.4]; p.fl=['¡Me arruinaste el mural!','¡Esto es arte, gil!','¡Los Bichos no perdonan!']; p.paint=1;
  const T=['escudo','cerca','lejos'], at=[[X3+4,z0-1.5],[X3-3,z0+3.5],[X3-6.5,z0-2.5]]; at.forEach((q,k)=>{ const c=npc(GUARD3[k],q[0],q[1],-PI/2); c.foe=1; c.fierro=1; c.hp=c.hp0=Math.max(2,Math.round(2.4*secDps())); c.idleT=k; M.foes.push(c); M.ty=T; });
  M.foes.unshift(p); M.p=p; M.tgt=()=>[p.root.p[0],p.root.p[2]]; }
function m3Start(){ if(M.fight) return; M.fight=1; M.st='pelea'; M.obj='Bajá a El Pintor'; M.sub='Herido, va a querer escaparse en su moto.'; const p=M.p; p.paint=0; say(p,'¡¿Vos sos [[el/la/le]] del corte?! ¡Denle!',2.4);
  M.foes.forEach((c,k)=>{ c.home=[c.root.p[0],c.root.p[2]]; if(c!==p) CB().setType(c,M.ty[k-1]); else { c.ety='lejos'; c.leash=12; } c.fireT=1.2+k*.5; }); M.boss=p; bossShow(p); musStart&&musStart(); sfx.rob&&sfx.rob(); }
function m3Tick(dt){ const p=M.p;
  if(!M.fight){ if(p.paint){ p.path=[]; p.faceYaw=PI; p.yaw=dampAng(p.yaw,PI,4,dt); if(Math.random()<dt*.25) say(p,pick(['Un poquito más de verde…','Esto es arte.','Cuando lo termine, todo el barrio lo va a ver.']),1.8); }
    for(const c of M.foes) if(c!==p&&Math.random()<dt*.12) c.yaw=dampAng(c.yaw,c.yaw+(Math.random()-.5)*2,1,1);
    if(Math.hypot(cam.p[0]-p.root.p[0],cam.p[2]-p.root.p[2])<20) m3Start(); return; }
  for(const c of M.foes){ if(c.state==='shot') continue; if(c===p&&p.flee){ if(fleeTick(p,dt)) return; continue; } if(CB().aiFoe(c,dt)) return; }
  if(p.state!=='shot'&&!p.flee&&p.hp<=p.hp0*.45){ p.flee=1; M.timer=24; M.obj='¡Que no llegue a la moto!'; M.sub='Bajalo antes de que se escape.'; say(p,'¡Me voy, me voy!',2); p.spK=1.4; p.fwp=[]; for(let x=p.root.p[0]-CX-6;x>M.esc[0];x-=6) p.fwp.push([x,roadW(x)+(Math.random()-.5)*3]); p.fwp.push(M.esc); }
  if(M.timer!=null&&p.state!=='shot'){ M.timer-=dt; if(M.timer<=0){ fail('El Pintor se escapó en la moto.'); return; } } }
function fleeTick(p,dt){ const t=p.fwp[0]; if(!t){ fail('El Pintor llegó a la moto y se fue.'); return true; } const x=CX+t[0], z=t[1];
  if(Math.hypot(x-p.root.p[0],z-p.root.p[2])<.6){ p.fwp.shift(); return false; } p.path=[[x,0,z]];
  p.fireT=(p.fireT==null?2:p.fireT)-dt; if(p.fireT<=0){ p.fireT=2.4+Math.random(); const dd=Math.hypot(cam.p[0]-p.root.p[0],cam.p[2]-p.root.p[2]); if(dd<16&&trLos(p.root.p[0],p.root.p[2],cam.p[0],cam.p[2])&&CB().fire(p,dd,10)) return true; } return false; }
function m3Down(){ const p=M.p; M.timer=null; bossHide(); musStop&&musStop(); M.boss=null; const A=TY.arm||(TY.arm={});
  A.gp=[p.root.p[0]+.6,p.root.p[2]+.4]; M.st='glock'; M.obj='Agarrá la Glock'; M.sub='Se le cayó a El Pintor.'; M.tgt=()=>A.gp; say(p,'Mi… Glock…',2);
  for(const c of M.foes) if(c.state!=='shot'&&c!==p){ say(c,'¡Rajemos!',1.5); c.flee2=1; } }
GK.got=function(){ if(S().m!==2&&!(M&&M.i===2)) return; const wasM=M&&M.i===2; end(); S().m=3; reward(100); sfx.done&&sfx.done(); brief('<b>MISIÓN CUMPLIDA · El Pintor</b><br><br>La Glock pintada, con la corona de Los Bichos en la empuñadura. Pesa poco y tira rápido: un tiro cada vez que apretás.<br><br>La Tota, cuando te ve pasar: «¿Viste? Te dije que esos pibes no eran de acá».'+'<br><br><b>+$100</b>','Seguir'); TYC.save&&TYC.save(1); };
/* ---------- tiros y golpes contra los de la misión ---------- */
function silentKill(c){ c.state='shot'; c.t=0; c.path=[]; c.down=0; c.say=''; c.sayT=0; if(c.bub) c.bub.hidden=true; c.jolt=1; c.held=false; c.aim=0; c.panicked=true; if(c.coneN) c.coneN.vis=false;
  TY.stats.kills=(TY.stats.kills||0)+1; floatText('Reducido',c,false); sfx.at('golpe_carne',c.root.p,{v:.6}); sfx.at('cae_cuerpo',c.root.p,{d:.25}); }
function hitFoe(c){ const g=gunW();
  if(M.i===1&&!M.alarm&&g.melee&&behind(c)){ silentKill(c); return; }
  const k=CB().hitK(c); c.hp-=g.dmg*k; c.jolt=1; if(c.boss) bossUpd(c);
  if(c.hp>0){ sfx.at('golpe_carne',c.root.p); c.fireT=Math.max(c.fireT||0,1); if(M.i===1&&!M.alarm) alarm(c); if(M.i===2&&!M.fight) m3Start(); else if(Math.random()<.35) say(c,pick(['¡Ay!','¡Me diste!','¡La puta madre!']),1.2); return; }
  trDrop(c); if(c.coneN) c.coneN.vis=false; if(M.i===1&&!M.alarm&&!g.melee) alarm(); if(M.i===2){ if(!M.fight) m3Start(); if(c===M.p) m3Down(); } }
function noise(){ if(!M) return; const g=gunW(); if(g.melee) return;
  if(M.i===0&&M.g&&M.st==='seguir'&&Math.hypot(cam.p[0]-M.g.root.p[0],cam.p[2]-M.g.root.p[2])<30) M.sus=1;
  if(M.i===1&&!M.alarm&&Math.hypot(cam.p[0]-CX-X2(Z2),cam.p[2]-Z2)<40) alarm();
  if(M.i===2&&!M.fight&&Math.hypot(cam.p[0]-M.p.root.p[0],cam.p[2]-M.p.root.p[2])<40) m3Start(); }
{ const cs=cfShot; cfShot=function(){ if(!M) return cs(); noise(); const L=M.foes||[]; if(!L.length) return cs();
    const hit=CB().pick(L,24,c=>c.state!=='shot',c=>trLos(cam.p[0],cam.p[2],c.root.p[0],c.root.p[2]));
    if(hit||M.fight||M.i===1){ if(!CB().RAY.inBang) CB().tracer(); if(hit) hitFoe(hit); return; } return cs(); }; }
/* te bajaron en la misión: se cae, aparecés en tu casa y volvés a empezarla */
{ const vd=vitDown; vitDown=function(){ if(!M||!(M.fight||M.alarm)) return vd(); VIT.dn=4; const loss=Math.min(60,Math.max(0,Math.round(money*.1))); money-=loss; bump(); GUN.on=false; labels();
    const f=$('fade'); f.classList.add('on'); setTimeout(()=>f.classList.remove('on'),900); TY.hp=70; TY.en=Math.max(TY.en,30); fail('Te bajaron: -$'+loss+'.'); dieHome(); }; }
/* ---------- acciones en la ciudad ---------- */
function nearFoeBack(){ if(!M||M.i!==1||M.alarm) return null; for(const c of M.foes){ if(c.state==='shot') continue; const d=Math.hypot(cam.p[0]-c.root.p[0],cam.p[2]-c.root.p[2]); if(d<1.8&&behind(c)) return c; } return null; }
{ const za=TYC.zoneAct; TYC.zoneAct=function(){ if(M){ if(M.i===0&&M.st==='pistas'){ for(let k=0;k<3;k++) if(!M.seen[k]&&Math.hypot(cam.p[0]-CX-M.P[k].x,cam.p[2]-M.P[k].z)<2.4) return 'gk_ver'+k; }
      if(M.i===1){ if(!M.loot&&dist(M.lp)<1.7) return 'gk_robar'; const c=nearFoeBack(); if(c){ M.tk=c; return 'gk_reducir'; } } }
    const a=za.call(TYC); if(a) return a;
    if(avail()){ const p=START[S().m](), q=[CX+p[0],p[1]]; if(dist(q)<2.4) return 'gk_go'; }
    return a; }; }
Object.assign(TYC.lab,{gk_go:()=>S().m===0?'Hablar con La Tota':'Empezar: '+MIS[S().m].t,gk_ver0:()=>'Mirar la pintada',gk_ver1:()=>'Mirar la pintada',gk_ver2:()=>'Mirar la pintada',
  gk_reducir:()=>'Reducir a '+((M&&M.tk&&M.tk.sp.name)||'el guardia')+' en silencio',gk_robar:()=>'Robar la caja del Pintor'});
{ const pa=phAct; phAct=function(a){ if(typeof a!=='string'||a.slice(0,3)!=='gk_') return pa(a);
    if(a==='gk_go'){ startMis(S().m); return true; }
    if(a.slice(0,6)==='gk_ver'){ if(M&&M.i===0) m1Look(+a.slice(6)); return true; }
    if(a==='gk_reducir'){ if(M&&M.tk){ silentKill(M.tk); M.tk=null; } return true; }
    if(a==='gk_robar'){ if(M&&M.i===1&&!M.loot){ M.loot=1; if(M.box) M.box.vis=false; sfx.p('caja_agarra'); toast('Tenés la caja del Pintor.',false,2400); M.obj=M.alarm?'¡Alejate del corte con la caja!':'Alejate del corte sin que te vean'; M.sub=M.alarm?'':'Con la caja, lejos: 40 m.'; M.tgt=()=>[CX+X2(Z2),Z2+46]; } return true; }
    return false; }; }
const MIS=[{t:'La pintada',go:m1,brief:'<b>LA TOTA</b><br><br>«Vos sos [[el/la/le]] de las impresiones, ¿no? Mirá, te cuento porque sos de acá. Ayer unos pibes se agarraron a las trompadas en la parada y a uno se le cayó una pistola, una Glock toda pintada. La levantó el más grande, uno que le dicen <b>El Pintor</b>.<br><br>Son de una banda nueva, <b>Los Bichos</b>: pintan un bicho con corona por todos lados. Si querés saber dónde paran, seguí las pintadas. Pero yo no te dije nada.»',btn:'Buscar las pintadas'},
  {t:'El corte de ruta',go:m2,brief:'<b>EL CORTE DE RUTA</b><br><br>Los Bichos cortaron la ruta norte con gomas. Del otro lado tienen la <b>caja del Pintor</b>: ahí tiene que estar dónde para.<br><br>Son tres. Si te quedás fuera de lo que ven (lo que tienen dibujado en el piso), no se enteran. Por la espalda, <b>E</b> o el machete los reduce sin ruido. Un tiro y se arma.',btn:'Entrar'},
  {t:'El Pintor',go:m3,brief:'<b>EL PINTOR</b><br><br>Según el cuaderno, El Pintor está pintando el cartel de la ruta oeste, pasando el galpón de la salida. Anda con tres más de Los Bichos.<br><br>Tiene la Glock. Y una moto estacionada por las dudas: si se escapa, chau.',btn:'Ir a buscarlo'}];
function startMis(i){ if(M) return; if(TR.cf||TR.ch){ toast('Ahora no: primero terminá lo que tenés entre manos',true,2400); return; } const B=MIS[i]; brief(B.brief,B.btn,()=>{ if(M||!ZONE||TR.cf||TR.ch) return; B.go(); toast('Misión: '+B.t,false,2400); }); }
GK.start=startMis; GK.MIS=MIS; GK.fail=fail;
/* ---------- el tic ---------- */
let chela=null;
function tick(dt){ if(!started) return;
  /* La Tota en la parada, con el «!» */
  const want=ZONE&&started&&TUT.done&&abre()&&S().m<3, b=BUS();
  if(want&&!chela){ chela=mkIdle(CHELA,b.x,b.z,b.yaw,0); chela.chat=1e9; chela.ped=true; TR.own.add(chela); }
  else if(!want&&chela){ TR.own.delete(chela); if(PEDS.includes(chela)) TYC.killPed(chela); chela=null; }
  if(M&&!ZONE){ fail('Volviste a casa: la misión quedó para otro momento.'); return; }
  if(avail()&&ZONE){ const p=START[S().m](); mark(MK,[CX+p[0],p[1]],S().m===0?.4:0); } else mark(MK,null);
  if(M){ try{ if(M.i===0) m1Tick(dt); else if(M.i===1) m2Tick(dt); else m3Tick(dt); }catch(e){ console.error(e); }
    if(M){ const t=M.tgt&&M.tgt(); mark(AW,t||null); }
    /* los que caen se quedan un rato y después se van */
    if(M&&M.foes) for(const c of M.foes) if(c.state==='shot'){ c.downT=(c.downT||0)+dt; } }
  hudSet(); }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); tick(dt); }; }
/* partidas viejas: si ya tenían la Glock (estaba tirada en la parada), la historia queda hecha */
{ const ap=TYC.apply; TYC.apply=function(s){ const r=ap.call(TYC,s); if(M) end(); if(TY.arm&&TY.arm.glock&&!TY.gk) TY.gk={m:3}; return r; }; }
/* el día de resumen */
if(CB()) CB().rows.push(()=>{ const m=S().m; return m>0&&m<3?['Historia de la Glock',m+' de 3 misiones']:null; });
Object.assign(GK,{S,end,fail,hitFoe,silentKill,alarm,m3Start,m3Down,tick,TAIL,roadN,roadW,wallSpot,chela:()=>chela,X2,Z2,X3,Z3,ZB,RN,RW,start:i=>START[i]()});
}
