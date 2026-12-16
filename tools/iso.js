/* ============ vista isométrica (copia de prueba): cámara desde arriba que sigue al personaje, paredes cortadas a media altura, WASD según la pantalla y el mouse apunta ============ */
const ISO=window.__ISO={on:1,hy:PI/4,hyT:PI/4,pitch:-.86,dist:13,distT:13,fov:34*PI/180,cut:1.52,cutN:2.32,mx:-1,my:-1,eye:[0,0,0],ew:[0,0,0],ei:[0,0,0],up:[0,1,0],hit:null,av:null,avC:null,last:0,inMove:0};
window.__ISOC={mode:0,lo:1.52,hi:2.62,R:11,pc:[0,0,0],pw:[0,0,0],f:[0,1]};
function isoNow(){ return !!ISO.on&&!(typeof BI!=='undefined'&&BI.on); }
FPV.hide=()=>isoNow();                                    // desde arriba no van las manos ni el arma en primera persona
function SCX(){ return isoNow()&&ISO.mx>=0?ISO.mx:innerWidth/2; }
function SCY(){ return isoNow()&&ISO.my>=0?ISO.my:innerHeight/2; }
const isoWY=()=>ISO.hy+HM.th;   /* el giro de la cámara, en el sistema del barrio */
/* el ojo: atrás y arriba del personaje, siempre con el mismo ángulo */
function isoEye(eye){ const wy=isoWY(), cp=cos(ISO.pitch), sp=sin(ISO.pitch), ty=(ZONE?CW[1]-1.55:YO)+.95;
  eye[0]=CW[0]+sin(wy)*cp*ISO.dist; eye[1]=ty-sp*ISO.dist; eye[2]=CW[2]+cos(wy)*cp*ISO.dist;
  ISO.ew[0]=eye[0]; ISO.ew[1]=eye[1]; ISO.ew[2]=eye[2]; const q=w2i(eye[0],eye[2]); ISO.ei[0]=q[0]; ISO.ei[1]=eye[1]-YO; ISO.ei[2]=q[1];
  /* adentro (casa, nave, un local): se corta lo que queda del lado de la cámara y los techos cerca; afuera, solo lo que te tapa */
  const IC=window.__ISOC, inn=!ZONE||!!BARRIO.inShop(CW[0]-CX,CW[2]); IC.mode=inn?1:2; IC.lo=ISO.cut;
  IC.pc[0]=CW[0]-CX; IC.pc[1]=CW[1]; IC.pc[2]=CW[2]; IC.pw[0]=CW[0]; IC.pw[1]=CW[1]; IC.pw[2]=CW[2]; IC.f[0]=-sin(wy); IC.f[1]=-cos(wy); }
/* dónde cae el mouse en el piso: hacia ahí mira el personaje (y con eso apunta el arma) */
function isoAim(){ if(!isoNow()||ISO.mx<0||!started) return; if(ZONE&&TY.ride) return;
  const w=canvas.clientWidth||innerWidth, h=canvas.clientHeight||innerHeight, nx=ISO.mx/w*2-1, ny=1-ISO.my/h*2, t=Math.tan(ISO.fov/2), asp=w/h;
  const R=[VW[0],VW[4],VW[8]], U=[VW[1],VW[5],VW[9]], F=[-VW[2],-VW[6],-VW[10]], d=[F[0]+R[0]*nx*t*asp+U[0]*ny*t,F[1]+R[1]*nx*t*asp+U[1]*ny*t,F[2]+R[2]*nx*t*asp+U[2]*ny*t];
  const gy=ZONE?CW[1]-1.55:YO; if(d[1]>-1e-3) return; const k=(gy-ISO.ew[1])/d[1], hx=ISO.ew[0]+d[0]*k, hz=ISO.ew[2]+d[2]*k;
  let px=cam.p[0], pz=cam.p[2], ax=hx, az=hz; if(!ZONE){ const q=w2i(hx,hz); ax=q[0]; az=q[1]; }
  ISO.hit=[ax,az]; const dx=ax-px, dz=az-pz, dd=Math.hypot(dx,dz); if(dd<.12) return;
  cam.yaw=Math.atan2(-dx,-dz); cam.pitch=clamp(-Math.atan2(1.55,dd),-1.3,-.05); }
/* el personaje que ahora se ve: uno para adentro (casa y nave) y otro para la calle */
const ISOSP={name:'Vos',role:'jugador',skin:'#e0a57a',top:'#3a6ea5',pants:'#2b2d42',shoes:'#f4f0dc',hair:'#3a2a1a',hat:'cap',hatc:'#ff8c42',ex:'',walk:'normal'};
function isoMk(){ if(ISO.av) return; const a=ISO.av=mkChar(ISOSP), b=ISO.avC=mkCityChar(ISOSP);
  for(const c of [a,b]){ c.ped=1; c.foe=1; c.spK=60; c.state='idle'; c.root.vis=false; c.iso=1; c.greeted=true; }
  /* mkCityChar lo anota como peatón: afuera de PEDS, si no el jugador choca con su propio muñeco (y lo empuja sin parar), los tiros le pegan y la policía lo cuenta */
  { const i=PEDS.indexOf(b); if(i>=0) PEDS.splice(i,1); const j=CH.indexOf(a); if(j>=0) CH.splice(j,1); } }
function isoCarry(c){ const k=c.carry; let on=true;
  if(WEB.carry||CARRY==='printer'){ k.g='box'; k.c=C.card; k.lines=0; k.bands=0; c.carryS=[.36,.3,.32]; }
  else if(CARRY&&CARRY.col){ k.g='cyl'; k.c=hex(CARRY.col); k.lines=0; k.bands=0; c.carryS=[.2,.075,.2]; }
  else if(CARRY&&CARRY.piece){ const o=CARRY.piece; k.g='p_'+o.pr.id; k.c=hex(o.pc||o.col); k.lines=230; k.bands=0; c.carryS=[1.3,1.3,1.3]; }
  else on=false;
  c.held=on; k.vis=on; }
function isoAv(dt){ isoMk(); const show=isoNow()&&started&&!G.on, A=ISO.av, B=ISO.avC, c=ZONE?B:A, o=ZONE?A:B; o.root.vis=false; o.carry.vis=false;
  if(!show){ c.root.vis=false; c.carry.vis=false; ISO.was=0; return; }
  const tgt=[cam.p[0],0,cam.p[2]], far=!c.root.vis||!ISO.was||Math.hypot(c.root.p[0]-tgt[0],c.root.p[2]-tgt[2])>1.6||ISO.was!==(ZONE?2:1);
  c.root.vis=true; ISO.was=ZONE?2:1; if(far){ c.root.p[0]=tgt[0]; c.root.p[2]=tgt[2]; c.path=[]; } else if(Math.hypot(c.root.p[0]-tgt[0],c.root.p[2]-tgt[2])>.004) c.path=[tgt]; else c.path=[];
  c.faceYaw=cam.yaw+PI; if(far) c.yaw=c.faceYaw; c.fierro=GUN.on?1:0; c.aim=GUN.on&&GUN.k>.6?1:0; c.flash=GUN.bang>.8?.2:0; isoCarry(c);
  if(ZONE) c.baseY=BARRIO.groundY(c.root.p[0]-CX,c.root.p[2]); else c.baseY=0;
  const sv=c.state; c.state=c.path.length?'walk':'idle'; animChar(c,dt||.016); if(c.state!=='idle'&&c.state!=='walk') c.state=sv;
  if(GUN.on||!c.path.length){ c.yaw=dampAng(c.yaw,c.faceYaw,GUN.on?30:10,dt||.016); c.root.r[1]=c.yaw; } }
/* WASD según la pantalla: arriba es hacia donde mira la cámara */
{ const mp=movePlayer; movePlayer=function(dt){ if(!isoNow()||(ZONE&&TY.ride)) return mp(dt); const f=cam.yaw; cam.yaw=ZONE?isoWY():isoWY()-HM.th; ISO.inMove=1; try{ mp(dt); } finally{ ISO.inMove=0; cam.yaw=f; } }; }
{ const ac=animCity; animCity=function(dt){ if(isoNow()) isoAim(); ac(dt); isoAv(dt); if(Math.abs(ISO.hyT-ISO.hy)>1e-4) ISO.hy+=(ISO.hyT-ISO.hy)*(1-Math.exp(-9*(dt||.016))); ISO.dist+=(ISO.distT-ISO.dist)*(1-Math.exp(-10*(dt||.016))); }; }
/* el mouse ya no mira: apunta. Clic = la acción (o el disparo) */
lockReq=function(){ if(!isoNow()&&!isTouch&&canvas.requestPointerLock&&document.pointerLockElement!==canvas&&performance.now()>=ML.wait){ try{ const q=canvas.requestPointerLock(); if(q&&q.catch) q.catch(lockFail); }catch(_){ lockFail(); } } };
document.addEventListener('mousemove',e=>{ const r=canvas.getBoundingClientRect(); ISO.mx=e.clientX-r.left; ISO.my=e.clientY-r.top; });
window.addEventListener('pointerdown',e=>{ if(!isoNow()||!started||e.target!==canvas||e.pointerType==='touch') return; e.stopImmediatePropagation(); e.preventDefault(); canvas.focus(); audioInit();
  if(e.button===0){ const r=canvas.getBoundingClientRect(); ISO.mx=e.clientX-r.left; ISO.my=e.clientY-r.top; isoAim(); doAction(); } else if(e.button===2&&placing) rotPlace(); },true);
canvas.addEventListener('contextmenu',e=>{ if(isoNow()) e.preventDefault(); });
canvas.addEventListener('wheel',e=>{ if(!isoNow()) return; e.preventDefault(); ISO.distT=clamp(ISO.distT*(e.deltaY>0?1.12:1/1.12),7,24); },{passive:false});
addEventListener('keydown',e=>{ if(!isoNow()||!started||e.repeat||e.code!=='KeyQ'||(typeof LCD!=='undefined'&&LCD.on)||cpOpen||shopOpen||mapOpen||dayOpen) return; ISO.hyT+=PI/2; });
{ const sh=setHint; setHint=function(){ sh(); if(isoNow()&&!isTouch) hintBase='Mover: WASD. Apuntar: mouse. Acción: E o clic. Girar la cámara: Q. Zoom: rueda.'; }; setHint(); }
{ const st=document.createElement('style'); st.textContent='canvas#gl{cursor:crosshair}'; document.head.appendChild(st); }
/* con la cámara alta, la gente de la calle se ve alrededor, no solo adelante */
/* el estante del rack: arriba si el mouse está más alto que el medio del lugar */
function isoRackUp(x,z){ const q=proj(x,(RKY[0]+RKY[1])/2+.15,z); return q&&ISO.my>=0&&ISO.my<q[1]?1:0; }
Object.assign(window.__ty,{ISO,isoNow,isoAim,isoAv,isoEye});
/* desde arriba el taller de Marta existe desde el principio: se ve armado detrás de la pared, aunque todavía no se pueda entrar */
{ const rs=restatic; restatic=function(){ if(!ISO.on||window.__AMPL) return rs(); SB=[]; buildRoom(); buildBack(); if(window.__GALP) buildGalpon(); buildAmpl(); window.__pasillo();
    gl.bindBuffer(gl.ARRAY_BUFFER,sbuf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(SB),gl.STATIC_DRAW); SBN=SB.length/12; };
  const tt=trTaller; trTaller=function(){ const a=window.__AMPL; if(ISO.on&&!a) window.__AMPL=1; try{ tt(); } finally{ window.__AMPL=a; } };
  restatic(); trTaller(); }
