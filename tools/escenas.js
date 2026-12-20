/* ============ escenas de misiones: los momentos grandes de la trama, con el motor de la llegada ============ */
/* Pedido de Facu (diciembre 2026): escenas hechas en el motor del juego, con subtítulos y Esc para saltar, en nueve momentos:
   la pared (3), el examen (9), el audio de marzo (11), los motochorros (13), fue El Tano (16), ahora Marta sos vos (17),
   vacío interior (20), la mudanza (21) y 23:47 (23). Cada una corre con window.__intro.run y, al terminar o al saltarla,
   hace lo mismo que hacía el paso (avanzar, arrancar la persecución, la pelea) y te devuelve adonde estabas. */
{
const ESC=window.__esc={log:[],n:{},on:'',track:null,tmp:[]}, I=window.__intro;
if(I&&I.run&&I.QUIEN){
const F=()=>ST().f, Q=I.QUIEN;
Object.assign(Q,{tano:['El Tano','#c77dff'],profe:['El Profe','#7bdff2'],viejo:['Un viejo','#b5e48c'],viejo2:['Otro viejo','#d4a373'],andre:['André','#4cc9f0'],facu:['Facu','#f4a261'],
  marta:['Marta (audio)','#ff7eb6'],rata:['El Rata','#ff6b6b'],brian:['Brian','#ff9f1c'],chola:['Doña Chola','#e9c46a'],capo:['El Capo','#e63946'],primo:['El Primo','#b185db'],mudo:['El Mudo','#9aa5b1']});
const S=()=>I.S, P0=()=>[cam.p[0],cam.p[1],cam.p[2],cam.yaw,cam.pitch];
/* hacia dónde mirar un punto desde (x, y, z) */
function mira(x,y,z,fx,fy,fz){ return [Math.atan2(-(x-fx),-(z-fz)),Math.atan2(y-fy,Math.hypot(x-fx,z-fz))]; }
function hacia(x,y,z){ const m=mira(x,y,z,cam.p[0],cam.p[1],cam.p[2]); return [cam.p[0],cam.p[1],cam.p[2],m[0],m[1]]; }
const cabeza=c=>[c.root.p[0],(c.root.p[1]||0)+1.55,c.root.p[2]];
/* un punto a d metros de (x, z) hacia donde está la cámara, a la altura y, mirando (x, ty, z) */
function cerca(x,z,d,y,ty){ let dx=cam.p[0]-x, dz=cam.p[2]-z; const L=Math.hypot(dx,dz)||1; dx/=L; dz/=L; const px=x+dx*d, pz=z+dz*d, m=mira(x,ty,z,px,y,pz); return [px,y,pz,m[0],m[1]]; }
/* gente de la escena (se va con la escena) */
function gente(spec,x,z,yaw){ const c=mkIdle(spec,x,z,yaw,0); c.chat=1e9; c.ped=true; ESC.tmp.push(['c',c]); return c; }
function gCasa(spec,x,z,yaw){ const c=mkChar(spec); CH.push(c); c.root.p=[x,0,z]; c.yaw=c.faceYaw=yaw; c.state='idle'; c.path=[]; c.greeted=true; c.patMax=c.patT=999; c.esc=1; ESC.tmp.push(['h',c]); return c; }
function pieza(par,o){ const n=node(par,o); ESC.tmp.push(['n',n,par]); return n; }
function limpia(){ for(const t of ESC.tmp){ if(t[0]==='c'){ if(PEDS.includes(t[1])) TYC.killPed(t[1]); } else if(t[0]==='h'){ const k=CH.indexOf(t[1]); if(k>=0) CH.splice(k,1); } else { const k=t[2].kids.indexOf(t[1]); if(k>=0) t[2].kids.splice(k,1); if(t[1].veh) vehDrop(t[1]); } } ESC.tmp=[]; ESC.track=null; }
/* la escena: guarda dónde estabas, corre el guion y al terminar (o al saltarla) hace lo del paso */
function escena(id,gen,fin,o){ o=o||{}; const p0=P0(); ESC.on=id; ESC.n[id]=(ESC.n[id]||0)+1; ESC.ult={id,fin:0};
  I.skipF=null; I.endF=()=>{ limpia(); ESC.on=''; if(!o.queda){ cam.p[0]=p0[0]; cam.p[1]=p0[1]; cam.p[2]=p0[2]; cam.yaw=p0[3]; cam.pitch=p0[4]; } MOV.vx=MOV.vz=0; MOV.gnd=null; I.el.classList.remove('dark','hit');
    ESC.ult.fin=1; ESC.log.push(id); try{ if(fin) fin(); }catch(e){ console.error(e); } };
  I.run(gen(),'esc_'+id); }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); if(I.on&&ESC.track) ESC.track(dt); }; }
/* en las escenas no brilla el objetivo de la misión */
{ const hf=hlFind; hlFind=function(){ return ESC.on?null:hf(); }; }
/* en las escenas no se ven las manos ni el arma en primera persona */
{ const h=FPV.hide, z=()=>!!ESC.on||h(), d=Object.getOwnPropertyDescriptor(FPV,'hide');   // manejo.js ya la convirtió en un get: el que la cambie después pasa por su set
  Object.defineProperty(FPV,'hide',{get:()=>z,set:f=>{ if(d&&d.set) d.set(f); },configurable:true}); }
/* el que habla en el paso deja de esperarte, como cuando habla con un globo */
function suelta(c,t){ if(c&&c===SR.npc&&SR.own){ SR.own=false; SR.npc=null; c.gone=time+(t||3); } }

/* ---------- 3. La pared ---------- */
function* gPared(){ const {wait,line,move}=S(), mp=(x,y,z,tx,ty,tz)=>{ const m=mira(tx,ty,tz,x,y,z); return [x,y,z,m[0],m[1]]; };
  I.el.classList.add('dark'); yield wait(.35);
  camSet0(mp(1.75,1.55,4.55,-.4,1.25,5.05)); I.el.classList.remove('dark'); move(mp(1.15,1.5,4.85,-.4,1.15,5.05),3.0);
  yield line('vos','(La mancha llega del piso al techo. Tiene forma de puerta.)');
  sfx.p('abrojo',{r:1.4,v:.5}); sfx.p('abrojo',{r:1.6,v:.4,d:.45}); yield line('vos','(El gato no para de rascar justo ahí. Como si supiera.)');
  yield line('vos','(Suena hueca. Esto no es una pared: es un tapón.)',2.4);
  move(mp(.45,1.5,5.0,-.4,1.2,5.05),.9); yield wait(.6);
  window.__ty.wdFind(); ESC.pared=1; try{ trTaller(); }catch(e){} MOV.pkV+=.6; sfx.p('martillazo',{v:.7});
  yield wait(.9);
  yield line('vos','(Cede. Era yeso pintado, nada más.)',2.2);
  move(mp(-.15,1.5,5.05,-2.6,1.4,5.05),1.6); yield wait(1.6);
  move(mp(-2.3,1.5,5.05,-4.0,1.4,4.8),2.4); yield wait(2.2);
  move(mp(-3.2,1.5,5.1,-5.6,1.4,2.6),2.2);
  yield line('vos','(Un taller entero. El tablero con siluetas vacías, las bicis colgadas, polvo de meses.)');
  yield line('vos','(El almanaque quedó en marzo. Nadie entró acá desde entonces.)');
  move(mp(-5.2,1.45,4.4,-7.55,.95,3.05),2.6);
  yield line('vos','(Y una máquina con una pieza a medio hacer. Marta no dejaba nada a medias.)');
  yield line('vos','(Alguien tapó todo esto con una pared. Para que nadie la buscara.)');
}
function camSet0(q){ cam.p[0]=q[0]; cam.p[1]=q[1]; cam.p[2]=q[2]; cam.yaw=q[3]; cam.pitch=q[4]; }
const yawTo2=(x,z,fx,fz)=>Math.atan2(-(x-fx),-(z-fz));
function escPared(){ ESC.pared=0; escena('pared',gPared,()=>{ if(!ESC.pared){ window.__ty.wdFind(); }
    try{ trTaller(); }catch(e){} cam.p[0]=-3.4; cam.p[1]=1.55; cam.p[2]=5.0; cam.yaw=yawTo2(-7.0,3.3,-3.4,5.0); cam.pitch=-.1; stAdv(); },{queda:1}); }

/* ---------- 9. El examen, en la plaza ---------- */
/* t: a lo largo de la mesa (del lado del tablero de la izquierda), n: hacia donde se sientan los viejos */
const TQ=()=>{ const g=TR.pr.plazaG; if(!g) return null; const x=g.x-g.nz*1.2+g.nx*.25, z=g.z+g.nx*1.2+g.nz*.25; return {x,z,nx:g.nx,nz:g.nz,yaw:Math.atan2(g.x-x,g.z-z)}; };
function* gExamen(){ const {wait,line,move}=S(), P=TR.pr, g=P.plaza, q=P.plazaG, cx=CX+q.x, cz=q.z, t=[q.nz,-q.nx], n=[q.nx,q.nz], y0=(g&&g.p&&g.p[1])||0;
  const W=(a,b)=>[cx+t[0]*a+n[0]*b,cz+t[1]*a+n[1]*b], mp=(a,b,y,ta,tb,ty)=>{ const P1=W(a,b), P2=W(ta,tb), m=mira(P2[0],y0+ty,P2[1],P1[0],y0+y,P1[1]); return [P1[0],y0+y,P1[1],m[0],m[1]]; };
  pieza(g,{g:'p_torre',p:[.08,.78,.52],s:[.6,.6,.6],c:hex('#b388eb')});
  if(P.torreTano&&!P.torreTano.hil){ P.torreTano.hil=1; for(let i=0;i<18;i++){ const a=i*2.4, r=.03+(i%3)*.018;   // los hilos: pelusa del mismo plástico colgando entre capas
      node(g,{g:'box',p:[.34+Math.cos(a)*r,.8+(i%6)*.028,.52+Math.sin(a)*r],s:[.0035,.05+(i%4)*.02,.0035],r:[.5*Math.sin(i*1.7),a,.6*Math.cos(i*1.3)],c:hex('#c9a7ee')}); } }
  camSet0(mp(3.2,2.2,1.75,0,0,.85)); move(mp(2.4,1.7,1.6,0,.2,.85),3.0); yield wait(.3);
  yield line('profe','Examen de torre. Sin soportes, sin trampas, delante de testigos.');
  yield line('viejo','Yo de esto no sé nada, pero de trampas sé.');
  move(mp(.95,.62,1.08,.08,.52,.9),1.8); yield wait(1.2);
  yield line('profe','La tuya: ni un hilo. Capas parejas, el puente limpio.');
  move(mp(.95,.62,1.08,.34,.52,.9),1.0);
  yield line('viejo2','¡Tano, eso es un plumero!');
  yield line('profe','La de él tiene más hilos que mi bufanda.');
  const e=TR.x.find(e=>e.k==='El Tano'), tc=e&&e.c;
  if(tc){ const h=cabeza(tc), Q=W(1.1,.9); const m=mira(h[0],h[1]-.05,h[2],Q[0],y0+1.5,Q[1]); move([Q[0],y0+1.5,Q[1],m[0],m[1]],1.4); }
  yield line('tano','¡Es el filamento! ¡Es la humedad de la plaza! ¡Esa máquina está trucha!');
  yield line('profe','Nunca aprobaste, Tano. El sello de tu diploma lo dibujaste vos. Entregá el plano.');
  yield line('vos','(El diploma dice APROBADO. Lo único que aprobó fue el sello.)');
}
function escExamen(){ escena('examen',gExamen,()=>{ const c=ESC.profe; if(c){ c.gone=time+3; ESC.profe=null; } }); }

/* ---------- 11. El audio de marzo, en el Café ---------- */
function* gAudio(){ const {wait,line,move}=S(), a=TR.npc.andre, f=TR.npc.facu;
  const ca=a?cabeza(a):[cam.p[0],1.5,cam.p[2]-1], cf=f?cabeza(f):ca;
  move(hacia((ca[0]+cf[0])/2,(ca[1]+cf[1])/2-.1,(ca[2]+cf[2])/2),1.2); yield wait(.4);
  yield line('andre','Sentate. Esto llegó el 12 de marzo, a la noche. No lo borramos nunca.');
  if(a) move(hacia(ca[0],ca[1]-.45,ca[2]),1.0);
  sfx.p('toque'); yield wait(.5); sfx.p('vibra',{v:.5});
  yield line('marta','«Chicos, necesito un favor. No es de plástico.»',3.6);
  yield wait(.6);
  if(f) move(hacia(cf[0],cf[1]-.05,cf[2]),1.0);
  yield line('facu','Le contestamos «lo vemos el lunes». El lunes no contestó más.');
  if(a) move(hacia(ca[0],ca[1]-.05,ca[2]),1.0);
  yield line('andre','Ese día nos mandó un paquete. Nunca llegó. Tomá: el código del envío.');
  yield line('vos','(«No es de plástico». ¿Qué les quería mandar que no podía decir por audio?)');
}
function escAudio(){ escena('audio',gAudio,()=>stAdv()); }

/* ---------- 13. Los motochorros ---------- */
/* una moto de la escena pasa al lado tuyo y se va para donde arranca la persecución; al terminar, la persecución de verdad */
function* gMoto(){ const {wait,line,move}=S(), p=P0(), M=ESC.mc; if(!M) return;
  const sig=k=>{ const m=mira(M.g.p[0],(M.g.p[1]||0)+1.0,M.g.p[2],cam.p[0],cam.p[1],cam.p[2]); cam.yaw+=Math.atan2(Math.sin(m[0]-cam.yaw),Math.cos(m[0]-cam.yaw))*Math.min(1,k); cam.pitch+=(m[1]-cam.pitch)*Math.min(1,k); };
  ESC.track=dt=>{ M.t+=dt; const k=Math.min(1,M.t/M.T), e=k*k*(3-2*k)*.35+k*.65, x=M.a[0]+(M.b[0]-M.a[0])*e, z=M.a[1]+(M.b[1]-M.a[1])*e, y=BARRIO.groundY(x,z)||0;
    M.g.p[0]=CX+x; M.g.p[1]=y; M.g.p[2]=z; M.g.r[1]=M.yaw-PI/2; M.R.forEach((c,i)=>{ const o=i?-.42:.2; c.root.p[0]=CX+x+Math.sin(M.yaw)*o; c.root.p[1]=0; c.root.p[2]=z+Math.cos(M.yaw)*o; c.yaw=c.faceYaw=M.yaw; c.path=[]; c.baseY=y; c.ride=i?2:1; }); sig(dt*5); };
  sfx.p('arranque',{v:.9}); sfx.p('grito',{d:.6,v:.6});
  yield line('rata','¡Gracias por la libreta, [[maestro/maestra/maestre]]!',2.4);
  move([p[0],p[1]+.3,p[2],cam.yaw,cam.pitch],.8);
  yield line('brian','¡Dale, Rata, acelerá, que viene!',2.2);
  yield line('vos','(¡La libreta de Marta! Si se la llevan, se pierde todo lo que anotó.)');
}
function escMoto(Sx){ const R=Sx.route(), px=cam.p[0]-CX, pz=cam.p[2]; let i0=0, bd=1e9; R.forEach((q,i)=>{ const d=Math.hypot(q[0]-px,q[1]-pz); if(d<bd){ bd=d; i0=i; } });
  let dx=R[i0][0]-px, dz=R[i0][1]-pz, L=Math.hypot(dx,dz); if(L<6){ const n=R[(i0+1)%R.length]; dx=n[0]-px; dz=n[1]-pz; L=Math.hypot(dx,dz)||1; } dx/=L; dz/=L;
  const sx=-dz, sz=dx, a=[px+sx*2.4-dx*7,pz+sz*2.4-dz*7], b=[px+sx*2.4+dx*Math.min(36,L+8),pz+sz*2.4+dz*Math.min(36,L+8)];
  const g=pieza(cscene,{p:[CX+a[0],0,a[1]]}); g.veh=1; trMoto(g,'#e4572e');
  ESC.mc={g,a,b,t:0,T:4.2,yaw:Math.atan2(dx,dz),R:[gente('El Rata',a[0],a[1],0),gente('Brian',a[0],a[1],0)]};
  escena('motochorros',gMoto,()=>{ ESC.mc=null; if(!TR.ch) chStart(Sx); }); }

/* ---------- 16. Fue El Tano ---------- */
function* gChola(){ const {wait,line,move}=S(), c=ESC.cho;
  if(c){ const h=cabeza(c); move(hacia(h[0],h[1]-.08,h[2]),1.0); } yield wait(.3);
  yield line('chola','¿La pared? Ahora que lo decís... Una noche de marzo, a las tres de la mañana, el Tano revocaba.');
  yield line('chola','Pensé: qué buen vecino, arreglándole la casa a la Marta. Y me volví a dormir.');
  const h=window.__capa.BARRIO.places.find(q=>q.k==='home'); if(h){ const y=cam.p[1]+1.6, m=mira(CX+h.x,3.0,h.z,cam.p[0],y,cam.p[2]); move([cam.p[0],y,cam.p[2],m[0],m[1]],1.8); }
  yield line('vos','(Doce placas de yeso, a nombre de PlastiMundo, sin pagar.)');
  yield line('vos','(La memoria de la máquina: 23:47 del 14 de marzo. Esa noche no pasó ningún 14.)');
  yield line('vos','(Marta no se fue a España, ni con un camionero, ni a Brasil. La pared la levantó El Tano.)');
}
function escChola(Sx){ ESC.cho=trSpk(Sx); escena('chola',gChola,()=>{ suelta(ESC.cho,4); ESC.cho=null; stAdv(); }); }

/* ---------- 17. Ahora Marta sos vos ---------- */
function* gCapo(){ const {wait,line,move}=S(), c=ESC.capo, p=P0();
  move([p[0],p[1],p[2],p[3]+.85,.05],1.6); yield wait(1.4);
  move([p[0],p[1],p[2],p[3]-.75,.05],2.0);
  yield line('capo','Mirá sin tocar. Cada cuadro de acá vale más que tu cuadra.');
  if(c){ const h=cabeza(c); move(hacia(h[0],h[1]-.05,h[2]),1.2); }
  yield line('vos','La pared, las placas, la memoria de la máquina. Fue El Tano.');
  yield line('capo','¿La mató el Tano? Una lástima: imprimía divino.');
  yield line('capo','A ese me lo guardo, que me debe los hilos. A mí no me importa quién la mató: me importan las fichas.');
  yield line('capo','Ella me hacía ocho por semana. Entonces ahora Marta sos vos.');
  yield line('vos','(Vine a buscar justicia y me voy con una cuota.)');
}
function escCapo(Sx){ ESC.capo=trSpk(Sx); escena('capo',gCapo,()=>{ suelta(ESC.capo,4); ESC.capo=null; stAdv(); }); }

/* ---------- 20. Vacío interior ---------- */
function* gVacio(){ const {wait,line,move}=S(), h=TR.pr.galMolde, P=TR.pr.galPlano;
  if(P&&P.p){ const m=mira(P.p[0],(P.p[1]||0)+1.3,P.p[2],cam.p[0],cam.p[1],cam.p[2]); move([cam.p[0],cam.p[1],cam.p[2],m[0],m[1]],1.2); }
  yield line('vos','(El plano de La Gorda, colgado en la pared como si fuera un cuadro.)');
  if(h&&h.p){ move(cerca(h.p[0],h.p[2],1.35,1.45,(h.p[1]||0)+1.12),2.0); yield wait(1.0); }
  yield line('vos','(Y en el medio, la escultura. «Vacío interior», dice la placa.)');
  if(h&&h.p){ move(cerca(h.p[0],h.p[2],.75,1.2,(h.p[1]||0)+1.12),1.6); yield wait(.8); }
  yield line('vos','(No es una escultura: es un molde. Y por dentro tiene una cara.)');
  yield line('vos','(La nariz, el bigote, la papada... Es el busto que El Capo le encargó a Marta. Su propia cabeza.)');
}
function escVacio(){ escena('vacio',gVacio,()=>stAdv()); }

/* ---------- 21. La mudanza ---------- */
function* gMudanza(){ const {wait,line,move}=S(), q=TR.pr.furgonQ;
  const x=CX+q.x, z=q.z, cx=x+q.nz*-5.5+q.nx*4.2, cz=z-q.nx*-5.5+q.nz*4.2, m=mira(x,1.1,z,cx,1.75,cz);
  const r=gente('El Rata',q.x+q.nz*-2.2+q.nx*1.0,q.z+q.nx*2.2+q.nz*1.0,Math.atan2(q.nx,q.nz)), b=gente('Brian',q.x+q.nz*-2.9+q.nx*.2,q.z+q.nx*2.9+q.nz*.2,Math.atan2(-q.nz,q.nx));
  I.el.classList.add('dark'); yield wait(.3); camSet0([cx,1.75,cz,m[0],m[1]]); I.el.classList.remove('dark');
  move([cx+q.nx*-1.2,1.6,cz+q.nz*-1.2,m[0],m[1]+.02],5);
  sfx.at('caja_deja',[x,1,z]); yield line('rata','Dale, Brian, que se hace de día. Lo de la Marta, todo adentro.');
  sfx.at('caja_agarra',[x,1,z]); yield line('brian','¿Y el delantal? ¿Lo tiro al agua, como lo otro?');
  yield line('rata','Todo al furgón. El Tano dijo que no quede nada de ella en el barrio.');
  yield line('vos','(Los rollos rosa flúor. Se llevan lo último que queda de Marta.)');
  yield line('brian','¡Rata! ¡Nos vieron!',1.8);
  sfx.p('arranque',{v:.8});
}
function escMudanza(Sx){ escena('mudanza',gMudanza,()=>{ if(!TR.ch) chStart(Sx); }); }

/* ---------- 23. 23:47 ---------- */
function* g2347(){ const {wait,line,move}=S(), mp=(x,y,z,tx,ty,tz)=>{ const m=mira(tx,ty,tz,x,y,z); return [x,y,z,m[0],m[1]]; };
  /* afuera, en la vereda de tu casa: los tres frente a la puerta */
  const t=gCasa(TANO,3.95,4.3,-Math.PI/2), pr=gCasa(F47.S.primo,4.55,3.45,-Math.PI/2+.35), mu=gCasa(F47.S.mudo,4.6,5.15,-Math.PI/2-.35);
  I.el.classList.add('dark'); yield wait(.4); camSet0(mp(9.4,2.3,7.6,3.4,1.4,4.3)); I.el.classList.remove('dark');
  move(mp(7.6,1.9,6.6,3.4,1.35,4.3),4.5);
  yield line('vos','(23:47. La hora que quedó grabada en la memoria de la máquina.)');
  sfx.p('golpes_puerta',{r:1.3,v:.8});
  yield line('tano','¡Marta! ¡Abrí, Marta, que sé que estás!');
  /* adentro: la puerta cerrada y los gritos del otro lado */
  camSet0(mp(.6,1.55,3.6,2.55,1.2,4.45)); move(mp(1.1,1.55,3.75,2.55,1.25,4.45),6);
  yield line('tano','Ah, no. Sos vos. La nueva Marta: con su máquina, sus rollos y su lugar.');
  yield line('tano','¡Ella quería salirse! ¡Nadie deja las fichas! ¡Le dije que no, y se me rió en la cara!');
  yield line('tano','Doce placas, [[pibe/piba/pibe]]. Las puse yo, a las tres de la mañana. Y a vos te voy a tapar igual.');
  yield line('primo','Tano, ¿pateo?',1.6);
  yield line('tano','Pateá. Primo, Mudo: la puerta.',2.0);
  yield wait(.4);
}
function* g2347fin(){ const {wait,line,move}=S(), b=ESC.jefe;
  GUN.on=false; try{ gunLook(); }catch(e){}
  if(b&&b.root){ move(cerca(b.root.p[0],b.root.p[2],1.6,1.25,.35),1.8); yield wait(.6); }
  yield line('tano','La pared... la levanté yo. Ella quería salirse...',3.0);
  yield line('vos','(Cayó al lado de una pared, como ella. La diferencia es que a él lo van a encontrar.)');
  move([cam.p[0],1.55,cam.p[2],yawTo2(-.45,5.05,cam.p[0],cam.p[2]),.0],2.0);
  yield line('vos','(Atrás de esa pared estaba su taller. Lo tapó para que nadie la buscara.)');
  I.el.classList.add('dark'); yield wait(.6);
  yield line('vos','(A la mañana, PlastiMundo bajó la persiana. En la vidriera quedó un cartel: «Próximamente».)');
  yield line('vos','(Nada se deja a medias. Marta tenía razón.)');
  yield wait(.4);
}
const finalOn=()=>{ const M=stM(); return M&&M.id==='final'; };
{ const fs=fightStart; fightStart=function(){ if(ESC.on==='2347'||ESC.on==='2347fin') return; if(!FIGHT&&!ROB&&!AMB&&!COUR&&finalOn()&&!F().esc_2347&&!I.on&&!ESC.on){ F().esc_2347=1; escena('2347',g2347,()=>{ fightStart(); },{queda:1}); return; } return fs(); };
  const fe=fightEnd; fightEnd=function(win){ if(ESC.on==='2347fin') return;   // la escena del final ya tiene la pelea: la cierra ella
    if(win&&FIGHT&&finalOn()&&!I.on){ ESC.jefe=FIGHT.foes.find(c=>c.boss)||null; escena('2347fin',g2347fin,()=>{ ESC.jefe=null; fe(true); },{queda:1}); return; }
    return fe(win); }; }

/* ---------- los ganchos: los pasos «go» e «in», la entrega del examen y las persecuciones ---------- */
const GO={pared_1:()=>escPared(),lunes_0:()=>escAudio(),placas_1:S=>escChola(S),capo_0:S=>escCapo(S),vacio_1:()=>escVacio()};
{ const sd=stDo; stDo=function(){ const Sx=stS(), M=stM(), s=ST(); if(Sx&&M&&!I.on&&(Sx.k==='go'||Sx.k==='in')){ const f=GO[M.id+'_'+s.s]; if(f){ f(Sx); return; } } return sd(); }; }
{ const pd=TYC.payDlv; TYC.payDlv=function(o,auto){ const Sx=stS(), M=stM(), s=ST(), ex=!!(o&&o.story&&M&&M.id==='titulo'&&o.story==='titulo'&&s.s===1&&Sx&&Sx.k==='ord'&&ZONE&&!I.on);
    if(!ex) return pd.call(TYC,o,auto);
    const c=trSpk(Sx), a=Sx.say, b=Sx.say2; Sx.say=Sx.say2=null; let r; try{ r=pd.call(TYC,o,auto); } finally{ Sx.say=a; Sx.say2=b; }
    if(c){ c.gone=1e9; ESC.profe=c; } escExamen(); return r; }; }
{ const ct=chTick; chTick=function(Sx,dt){ if(ESC.on==='mudanza'||ESC.on==='motochorros') return;
    const M=stM(); if(!TR.ch&&M&&(M.id==='motochorros'||M.id==='mudanza')&&!F()['esc_'+M.id]&&!I.on&&ZONE&&!dayOpen&&!(TR.rcool>0)&&(!Sx.night||trNight())){
      const T=SR.tgt, d=T?Math.hypot(cam.p[0]-CX-T.x,cam.p[2]-T.z):0;
      if(!T||d<(Sx.r0||26)){ F()['esc_'+M.id]=1; if(M.id==='motochorros') escMoto(Sx); else escMudanza(Sx); return; } }
    return ct(Sx,dt); }; }
/* El Tano rinde en la plaza, al lado de la mesa de ajedrez (antes esperaba frente a la Municipalidad) */
{ const M=STM.find(m=>m.id==='titulo'); if(M){ const en=()=>{ const q=TQ(); if(q) trX(TANO,q); }; M.steps[1].enter=en; M.steps[2].enter=en;
    M.steps[2].at={f:()=>{ const q=TQ(); if(!q) return trSide(trP('muni'),-7.6,2.2); return {x:q.x+q.nx*1.0,z:q.z+q.nz*1.0,nx:q.nx,nz:q.nz,yaw:Math.atan2(q.nx,q.nz)}; },id:'plaza2'}; } }
Object.assign(ESC,{do:()=>stDo(),ch:(Sx,dt)=>chTick(Sx,dt),fs:()=>fightStart(),fe:w=>fightEnd(w),pay:(o,a)=>TYC.payDlv(o,a),chStop:()=>chStop(),GO,escena,limpia,TQ,run:{pared:escPared,examen:escExamen,audio:escAudio,moto:escMoto,chola:escChola,capo:escCapo,vacio:escVacio,mudanza:escMudanza}});
}
}
