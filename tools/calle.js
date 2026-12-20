/* ============ la calle viva: acontecimientos de a ratos ============
   Pedido de Facu (diciembre 2026): «agregarle realidad a las calles: gente parada hablando, en una esquina chicos tomando y
   bailando, gente paseando sus perros, autos chocados; todo ocasional y no permanente». Sumó: mate y asado en la vereda,
   fútbol en la calle, mudanza, control policial, cartonero y vendedores, perro suelto; el choque, con la escena completa
   (balizas, los dos discutiendo, curiosos y la grúa que se lleva el auto).
   Un director (envoltorio de TYC.tick) arma cada tanto una escena cerca tuyo pero fuera de la vista, la deja un rato y la
   saca cuando no la mirás. Todo lo que pone (gente, cosas, autos, sólidos, obstáculos para el tránsito) se va con ella. */
(function(){
const CL=window.__calle={S:[],on:1,n:{},log:[],T:{prox:8,afuera:0},MAX:4};
const rnd=Math.random, pk=a=>a[Math.floor(rnd()*a.length)], R=(a,b)=>a+rnd()*(b-a), cl=(v,a,b)=>v<a?a:v>b?b:v;
const P=BARRIO.plan, FZ=BARRIO.FZ, SW=BARRIO.SW, TRAF=new Set((BARRIO.routes||[]).map(r=>r.si));
const hora=()=>(CLK.min/60)%24, lluvia=()=>WX.r>.3;
const trato=()=>{ let t; try{ t=(JSON.parse(localStorage.getItem('capa_run_v1')||'{}').pj||{}).trato; }catch(e){} return {o:0,a:1,e:2}[t||'o']||0; };
const gx=t=>t.replace(/\[\[([^\]]*)\]\]/g,(m,x)=>x.split('/')[trato()]);
const mdx=()=>cam.p[0]-CX, mdz=()=>cam.p[2];

/* ---------- marcos: un punto con su frente (local +Z) ---------- */
function frame(x,z,fx,fz){ const l=Math.hypot(fx,fz)||1; fx/=l; fz/=l; return {x,z,fx,fz,rx:fz,rz:-fx,yaw:Math.atan2(fx,fz)}; }
const W=(F,lx,lz)=>[F.x+F.rx*lx+F.fx*lz,F.z+F.rz*lx+F.fz*lz];
const yawTo=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const gy=(x,z)=>BARRIO.groundY(x,z);

/* ---------- nodos de cada escena (para sacarlos todos juntos) ---------- */
function sacaNodo(n){ const par=n.par||cscene, k=par.kids.indexOf(n); if(k>=0) par.kids.splice(k,1); n.vis=false; vehDrop(n); const st=[n]; while(st.length){ const q=st.pop(); const i=DL.indexOf(q); if(i>=0) DL.splice(i,1); st.push(...q.kids); } }
function grupo(E,F){ const g=node(cscene,{p:[CX+F.x,gy(F.x,F.z),F.z],r:[0,F.yaw,0]}); E.N.push(g); return g; }
function pega(E,par,o){ const n=node(par,o); n.par=par; E.N.push(n); return n; }      /* una cosa en la mano de alguien */
const H=c=>hex(c);
const MAD={mt:1}, MET={mt:2}, TEL={mt:3}, PLA={mt:4}, CAR={mt:7}, VID={mt:8}, GOM={mt:9};

/* ---------- gente ---------- */
const BASE={adulto:['El Licenciado','La Flaca','El Gordo Tito','La Tana','El Profe','La Gringa','El Tachero','La Jefa','Mora'],viejo:['Doña Chola','Don Anselmo'],joven:['El Pibe','Brian','Nahuel','El Colo','La Punki','Yoni'],
  chico:['Tomi','El Pibe','Brian','Nahuel','El Colo','Yoni'],poli:['Cabo Rosquilla','Sargento Mate','Oficial Bigote']};
const TOPS=['#e4572e','#2ec4b6','#ffd23f','#6c4bd1','#3d5a3a','#f4f0dc','#2f4aa8','#ff8c42','#b388eb','#8a5a34','#15101f','#ff4d6d','#8f9bb3','#5c8a3a'];
const PANTS=['#2b2d42','#15101f','#3b4a6b','#6b5a45','#2f4aa8','#4a3b52'];
function gente(k,o){ const s=VAR(pk(BASE[k]),Object.assign(k==='poli'?{}:{top:pk(TOPS),pants:pk(PANTS)},o||{})); s.name=k==='poli'?'Policía':k==='chico'||k==='joven'?'Pibe':'Vecino'; delete s.ask; delete s.thx; return s; }
function per(E,spec,x,z,yaw,act){ const c=mkIdle(spec,x,z,yaw,0); c.chat=1e9; c.ped=true; c.act=act||'parado'; c.poseF=poseF; c.calle=E; if(c.gz==null) c.gz=rnd()*9; E.P.push(c); return c; }
const vivo=c=>c&&PEDS.includes(c)&&!c.dead&&c.state!=='shot';
function ir(c,x,z,sp){ c.path=[[CX+x,0,z]]; c.spK=sp||1; c.state='idle'; }
function mirar(c,x,z){ c.faceYaw=Math.atan2(x-(c.root.p[0]-CX),z-c.root.p[2]); }
function dice(c,t,s){ if(vivo(c)&&c.root.vis) say(c,gx(t),s||3.2); }
const pos=c=>[c.root.p[0]-CX,c.root.p[2]];
const mano=(c,i)=>M4.pt(c.arm[i].el.w,0,-c.sp.armL,0);

/* las poses propias (gancho c.poseF de animChar) */
function poseF(c,o,dt,walk){ const a=c.act, t=time+c.gz;
  if(c.state!=='idle') return;
  if(walk){ if(a==='empuja'){ o.sh=[-1.25,-1.25]; o.el=[-.3,-.3]; o.lean=.22; o.shz=.02; }
    else if(a==='correa'){ o.sh[1]=-.55; o.el[1]=-.55; }
    else if(a==='vende'){ o.sh=[-.85,-.85]; o.el=[-1.05,-1.05]; o.shz=.05; }
    else if(a==='lleva'){ o.sh=[-1.15,-1.15]; o.el=[-.75,-.75]; o.shz=-.1; }
    return; }
  let r=null; const hab=(c.tk||0)>0;
  if(hab&&c.tk) c.tk-=dt;
  switch(a){
    case 'habla': case 'toma': case 'mate': case 'sienta': case 'mira': case 'vaso':
      if(a==='sienta'||a==='mate'){ o.hip=[-1.5,-1.5]; o.knee=[1.5,1.5]; o.hy=(c.sitY||0); o.lean=-.06; o.sh=[.1,.1]; o.el=[-.9,-.9]; o.sway=0; }
      if(hab){ const g=sin(t*5.3), h=sin(t*3.1+1); o.sh[0]=-.35-.4*Math.max(0,g); o.el[0]=-1.1-.3*g; if(a!=='toma'&&a!=='mate'&&a!=='vaso'){ o.sh[1]=-.2-.45*Math.max(0,h); o.el[1]=-.9-.4*h; } o.twist=.08*sin(t*1.7); r={mouth:.45+.55*Math.abs(sin(t*17))}; }
      else if(c.cruz&&a!=='sienta'&&a!=='mate'){ o.sh=[-.5,-.5]; o.el=[-1.95,-1.95]; o.shz=-.28; }
      if(a==='mira'&&!hab&&c.chin){ o.sh[1]=-.7; o.el[1]=-2.2; }
      if(a==='toma'||a==='mate'||a==='vaso'){ const per=a==='mate'?.12:.16, w=((t*per)%1)<(a==='mate'?.3:.18)?1:0; c.wk=damp(c.wk||0,c.tienemate===false?0:w,7,dt);
        const b0=a==='mate'?-.85:-.3, e0=a==='mate'?-1.25:-.6; o.sh[1]=lerp(b0,-1.3,c.wk); o.el[1]=lerp(e0,-1.95,c.wk); if(c.wk>.6&&!c.sorbo&&a==='mate'){ c.sorbo=1; sPlay('sorbo',{at:[c.root.p[0],1.3,c.root.p[2]],v:.5}); } if(c.wk<.3) c.sorbo=0; }
      break;
    case 'discute': { if(hab){ const sh=sin(t*9)*.35; o.sh=[-1.5+sh,-1.1-sh]; o.el=[-.6,-.9]; o.shz=.3; o.lean=.08; r={mouth:.6+.4*Math.abs(sin(t*19)),hop:.02*Math.abs(sin(t*9))}; c.angry=true; }
      else { o.sh=[.28,.28]; o.el=[-1.45,-1.45]; o.shz=.55; c.angry=false; } break; }
    case 'baila': { const b=sin(t*7.4), s2=sin(t*3.7); o.knee=[.25+.25*Math.max(0,b),.25+.25*Math.max(0,-b)]; o.hip=[-.18,-.18]; o.hy=-.05-.035*Math.abs(b); o.sway=.13*s2; o.twist=.28*s2;
      o.sh=[-1.1+.6*s2,-1.1-.6*s2]; o.el=[-1.4,-1.4]; o.shz=.32; if(c.botella){ o.sh[1]=-1.7+.2*s2; o.el[1]=-.5; } r={hop:.035*Math.abs(b)}; break; }
    case 'filma': o.sh[1]=-1.45; o.el[1]=-1.05; o.sh[0]=-.2; o.el[0]=-1.5; break;
    case 'asa': { const w=sin(t*2.2); o.lean=.18; o.sh=[-1.0,-1.15+.25*Math.max(0,w)]; o.el=[-.95,-.7]; o.shz=.08; if(hab) r={mouth:.4+.5*Math.abs(sin(t*15))}; break; }
    case 'para': o.sh[1]=-1.55; o.el[1]=-.12; o.shz=.2; break;
    case 'pasa': { const w=sin(t*6); o.sh[1]=-1.4; o.el[1]=-.4+.35*w; o.shz=.35+.25*w; break; }
    case 'patea': { const k=cl(c.kt||0,0,1); o.hip[0]=lerp(.3,-1.15,Math.sin(k*PI)); o.knee[0]=lerp(.6,.1,Math.sin(k*PI)); o.sh=[.4,-.5]; o.el=[-.3,-.6]; o.lean=-.1; c.kt=(c.kt||0)+dt*2.6; if(c.kt>1) c.act=c.act0||'juega'; break; }
    case 'juega': { const b=sin(t*4); o.knee=[.2+.1*b,.2-.1*b]; o.hip=[-.12,-.12]; o.lean=.12; o.hy=-.03; o.sh=[.25,.25]; o.el=[-.6,-.6]; if(hab) r={mouth:1}; break; }
    case 'agacha': o.lean=.55; o.sh=[-1.0,-1.0]; o.el=[-.2,-.2]; o.knee=[.4,.4]; o.hip=[-.35,-.35]; o.hy=-.06; break;
    case 'grita': { const w=((t*.2)%1)<.2?1:0; c.wk=damp(c.wk||0,w,8,dt); o.sh[0]=lerp(o.sh[0],-1.25,c.wk); o.el[0]=lerp(o.el[0],-2.0,c.wk); if(c.wk>.5) r={mouth:1}; break; }
  }
  return r; }

/* ---------- el perro (de nodos, como el gato de la casa) ---------- */
const PERROS=[['#c98a4b','#8a5a2a','#f4e6c8'],['#2b2328','#15101f','#c9b8a6'],['#f4f0dc','#c8b89a','#e3d6bd'],['#8a6a48','#4a3828','#d9c4a3'],['#d9a75a','#a0712e','#fff3d6'],['#5a5560','#2e2a33','#e9e2d6']];
const NOMBRES=['Firulais','Toby','Lola','Negro','Coco','Manchita','Rocco','Luna','Pancho','Chispa'];
function perro(E,sz){ const [c1,c2,c3]=pk(PERROS), C1=H(c1), C2=H(c2), C3=H(c3), s=sz||R(.75,1.1), g=node(cscene,{p:[0,0,0]}); E.N.push(g);
  const b=node(g,{p:[0,.36*s,0],s:[s,s,s]});
  node(b,{g:'sph',p:[0,0,-.04],s:[.25,.24,.56],c:C1,mt:3}); node(b,{g:'sph',p:[0,.01,.19],s:[.24,.27,.26],c:C1,mt:3}); node(b,{g:'sph',p:[0,-.07,.2],s:[.15,.12,.16],c:C3,ol:0,mt:3});
  const head=node(b,{p:[0,.15,.3]}); node(head,{g:'sph',s:[.19,.18,.21],c:C1,mt:3}); node(head,{g:'sph',p:[0,-.035,.13],s:[.1,.09,.16],c:C3,mt:3});
  node(head,{g:'sph',p:[0,-.005,.215],s:[.048,.036,.036],c:C.ink,ol:0}); for(const x of [-.05,.05]) node(head,{g:'sph',p:[x,.035,.085],s:[.036,.04,.03],c:C.ink,ol:0});
  const lop=rnd()<.6, ear=[-1,1].map(k=>lop?node(head,{g:'box',p:[k*.09,.04,-.02],s:[.045,.13,.08],r:[0,0,k*.25],c:C2,mt:3}):node(head,{g:'cone',p:[k*.06,.12,-.02],s:[.07,.1,.04],c:C2,mt:3}));
  node(b,{g:'cyl',p:[0,.1,.27],s:[.2,.03,.2],c:H(pk(['#ff4d6d','#2ec4b6','#ffd23f','#6c4bd1'])),ol:0});
  const tail=node(b,{p:[0,.07,-.3],r:[-.9,0,0]}); node(tail,{g:'cylS',p:[0,.1,0],s:[.045,.22,.045],c:C1,mt:3,rd:.02});
  const legs=[[-.08,.17],[.08,.17],[-.08,-.2],[.08,-.2]].map(([x,z])=>{ const l=node(b,{p:[x,-.05,z]}); node(l,{g:'cyl',p:[0,-.14,0],s:[.065,.28,.065],c:C1,mt:3}); node(l,{g:'sph',p:[0,-.3,.02],s:[.075,.05,.09],c:C3,ol:0}); return l; });
  return {g,b,head,tail,legs,ear,s,x:0,z:0,yaw:0,ph:0,v:0,ladra:0,olf:0,nom:pk(NOMBRES)}; }
function perroAnda(D,tx,tz,sp,dt){ const dx=tx-D.x, dz=tz-D.z, d=Math.hypot(dx,dz); let v=0;
  if(d>.15){ v=Math.min(sp,d*2.2); const st=Math.min(d,v*dt); D.x+=dx/d*st; D.z+=dz/d*st; D.yaw=dampAng(D.yaw,Math.atan2(dx,dz),8,dt); }
  D.v=damp(D.v,v,8,dt); return d; }
function perroPose(D,dt){ const t=time, k=Math.min(1,D.v/1.2); D.ph+=dt*(4+D.v*3.2);
  const sw=.55*k; D.legs[0].r[0]=sin(D.ph)*sw; D.legs[3].r[0]=sin(D.ph)*sw; D.legs[1].r[0]=-sin(D.ph)*sw; D.legs[2].r[0]=-sin(D.ph)*sw;
  D.b.p[1]=.36*D.s+.015*Math.abs(sin(D.ph))*k; D.tail.r[2]=sin(t*(D.v>2?16:9))*.6; D.tail.r[0]=-.9-.2*k;
  const lad=D.ladra>0; if(lad) D.ladra-=dt; const ol=D.olf>0; if(ol) D.olf-=dt;
  D.head.r[0]=lad?-.35+.25*Math.abs(sin(t*18)):ol?.6+.08*sin(t*14):.05*sin(t*2); D.head.r[1]=ol?.3*sin(t*3):0; D.head.r[2]=0;
  if(D.feliz>0){ D.feliz-=dt; D.tail.r[2]=sin(t*24)*.85; D.tail.r[0]=-1.25; if(!lad){ D.head.r[0]=-.22; D.head.r[2]=.28*sin(t*2.4); } D.b.p[1]+=.012*Math.abs(sin(t*12)); }
  D.g.p=[CX+D.x,gy(D.x,D.z),D.z]; D.g.r=[0,D.yaw,0]; }
function guau(D,n){ D.ladra=.9; const at=[CX+D.x,.55,D.z]; for(let i=0;i<(n||1);i++) sPlay('ladrido',{at,i:Math.floor(rnd()*4),d:i*R(.25,.4),v:.75,ref:5}); }
/* la correa: una caja fina entre la mano y el collar */
function correa(L,a,b){ const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2], l=Math.hypot(dx,dy,dz)||.01; L.p=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]; L.r=[Math.atan2(-dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0]; L.s=[.02,.02,l]; }

/* ---------- lugares ---------- */
function libre(x,z,r){ if(!BARRIO.walk(x,z)) return false; for(let k=0;k<6;k++){ const a=k*1.047; if(!BARRIO.walk(x+Math.cos(a)*r,z+Math.sin(a)*r)) return false; } return true; }
function otraCalle(x,z,g,m){ for(const s of P.SEGS){ if(s===g) continue; const px=x-s.P[0], pz=z-s.P[1], t=cl(px*s.u[0]+pz*s.u[1],0,s.len); if(Math.hypot(px-s.u[0]*t,pz-s.u[1]*t)<(m||FZ+1)) return true; } return false; }
function enVista(x,z,m){ const dx=x-mdx(), dz=z-mdz(), d=Math.hypot(dx,dz); if(d<(m||6)) return true; return (-dx*sin(cam.yaw)-dz*cos(cam.yaw))/d>.42&&d<110; }
const BB=BARRIO.bounds;
function lugarOk(x,z,o){ if(x<BB.x0||x>BB.x1||z<BB.z0||z>BB.z1) return false; const d=Math.hypot(x-mdx(),z-mdz());
  if(CL.forzar){ if(d>CL.fmax) return false; } else { if(d<(o.dmin||28)||d>(o.dmax||85)) return false; if(d<55&&enVista(x,z)) return false; }
  for(const E of CL.S) if(Math.hypot(E.x-x,E.z-z)<(o.lejos||24)) return false;
  for(const p of PLACES) if(Math.hypot(p.x-x,p.z-z)<(o.loc||6)) return false;
  const h=BARRIO.home; if(h&&Math.hypot(h.x-x,h.z-z)<10) return false;
  const sp=BARRIO.spot; if(sp.bus&&Math.hypot(sp.bus.x-x,sp.bus.z-z)<9) return false; if(sp.feria&&Math.hypot(sp.feria.x-x,sp.feria.z-z)<12) return false; if(sp.lomo&&Math.hypot(sp.lomo.x-x,sp.lomo.z-z)<6) return false;
  if(o.puertas!==false) for(const q of BARRIO.doors) if(Math.hypot(q.x-x,q.z-z)<(o.pr||2.6)) return false;
  return true; }
/* que no haya un auto estacionado (los del barrio) en esa franja */
const sinAutos=(pts,r)=>!BARRIO.parked.some(q=>pts.some(p=>Math.hypot(q.x-p[0],q.z-p[1])<(r||3.4)));
/* en la vereda: un tramo de calle, un lado y a qué distancia del eje */
function vereda(o){ o=o||{}; for(let k=0;k<90;k++){ const g=pk(P.SEGS); if(g.s0||g.s1) continue; if(o.calle&&!o.calle(g)) continue; const m=(o.largo||4)/2+FZ+3; if(g.len<2*m+1) continue;
    const t=m+rnd()*(g.len-2*m), s=o.lado||(rnd()<.5?1:-1), n=[-g.u[1]*s,g.u[0]*s], lat=o.lat==null?FZ-1.3:o.lat, x=g.P[0]+g.u[0]*t+n[0]*lat, z=g.P[1]+g.u[1]*t+n[1]*lat;
    if(!lugarOk(x,z,o)||otraCalle(x,z,g,FZ+1.5)) continue; if(o.autos){ let ok=true; for(const [dt,dl] of o.autos){ const q=[g.P[0]+g.u[0]*(t+dt)+n[0]*dl,g.P[1]+g.u[1]*(t+dt)+n[1]*dl]; if(!sinAutos([q],o.ra||3.6)){ ok=false; break; } } if(!ok) continue; } if(o.r!==0&&lat>SW&&!libre(x,z,o.r||Math.max(.25,Math.min(.9,FZ-.45-lat)))) continue;
    const F=frame(x,z,-n[0],-n[1]); F.g=g; F.t=t; F.s=s; F.n=n; F.u=g.u; return F; } return null; }
/* en una esquina de verdad (cruce con ochava): el punto de la vereda donde se juntan las dos cuadras */
function esquina(o){ o=o||{}; const L=P.SECS.filter(s=>s.rc&&s.N.kind==='x'&&!s.acute); for(let k=0;k<40;k++){ const s=pk(L), N=s.N.p, M=s.M, f=(FZ-1.8)/FZ, x=N[0]+(M[0]-N[0])*f, z=N[1]+(M[1]-N[1])*f;
    if(!lugarOk(x,z,Object.assign({pr:3.2},o))||!libre(x,z,1.1)) continue; const F=frame(x,z,N[0]-x,N[1]-z); F.sec=s; return F; } return null; }
/* delante de una puerta de casa (no de un local) */
function puerta(o){ o=o||{}; const L=BARRIO.doors.filter(q=>!q.gate||o.porton); for(let k=0;k<60;k++){ const q=pk(L); if(!q) break; let g=null, gd=1e9;
    for(const s of P.SEGS){ const px=q.x-s.P[0], pz=q.z-s.P[1], t=px*s.u[0]+pz*s.u[1]; if(t<0||t>s.len) continue; const d=Math.abs(-px*s.u[1]+pz*s.u[0]); if(d<gd){ gd=d; g=s; } }
    if(!g||gd>FZ+.3||g.s0||g.s1) continue; if(o.calle&&!o.calle(g)) continue;
    if(!lugarOk(q.x,q.z,Object.assign({},o,{puertas:false}))) continue; let cerca=0; for(const p of BARRIO.doors) if(p!==q&&Math.hypot(p.x-q.x,p.z-q.z)<2.4) cerca=1; if(cerca) continue;
    const F=frame(q.x,q.z,q.nx,q.nz); F.g=g; F.q=q; const px=q.x-g.P[0], pz=q.z-g.P[1]; F.t=px*g.u[0]+pz*g.u[1]; F.s=(-px*g.u[1]+pz*g.u[0])>0?1:-1; F.n=[-g.u[1]*F.s,g.u[0]*F.s]; F.u=g.u;
    if(otraCalle(q.x,q.z,g,FZ+3)) continue; if(!libre(...W(F,1.3,.9),.5)||!libre(...W(F,-1.3,.9),.5)) continue; if(o.chk&&!o.chk(F)) continue; return F; } return null; }
/* un punto sobre el tramo de la calle: t a lo largo, lat del eje (del lado s) */
const enCalle=(F,t,lat)=>{ const g=F.g; return [g.P[0]+g.u[0]*t+F.n[0]*lat,g.P[1]+g.u[1]*t+F.n[1]*lat]; };
const conTransito=g=>TRAF.has(g.si), sinTransito=g=>!TRAF.has(g.si), manoUnica=g=>!g.S.dm;

/* ---------- sólidos y obstáculos ---------- */
function solido(E,x,z,r){ const c=[x,z,r]; c.calle=1; E.D.push(c); }
function obstaculo(E,x,z){ const o=[x,z]; E.O.push(o); return o; }
{ const bt=BARRIO.tick; BARRIO.tick=function(dt,obs){ if(obs) for(const E of CL.S) for(const o of E.O) if(o.on!==false) obs.push(o); return bt.call(BARRIO,dt,obs); }; }

/* ---------- autos de las escenas ---------- */
const CHOC=['hatch','sedan','suv','ev','casc','pick'], COLS=['#c0392b','#2f4aa8','#e8e4da','#2b2d42','#7a8a99','#3d5a3a','#d9a441','#8a2d4f','#4cc9f0'];
function auto(E,id,x,z,yaw,o){ const V=vehNew(id,null,Object.assign({p:[CX+x,gy(x,z)*0,z],r:[0,yaw,0],still:1},o||{})); E.V.push(V); E.N.push(V.n); V.n.par=cscene; return V; }
function mueveAuto(V,x,z,yaw,y,pit){ V.n.p=[CX+x,y||0,z]; V.n.r=[pit||0,yaw,0]; V.px=x; V.pz=z; V.py=yaw; V.W.dirty=1; }
function balizas(V,on){ const p=V.o.pal||(V.o.pal={}); if(on){ p.piloto=['#ffb020',GMAT.luz]; p.faro=['#ffd27a',GMAT.luz]; } else { delete p.piloto; delete p.faro; } vehPaint(V); }

/* ---------- la música de la previa (cumbia hecha en el momento) ---------- */
const MU={on:0,beat:0,b:0,nb:null,vol:0,src:null};
function muInit(){ if(MU.on||typeof AC==='undefined'||!AC) return false; MU.on=1; MU.g=AC.createGain(); MU.g.gain.value=0; MU.lp=AC.createBiquadFilter(); MU.lp.type='lowpass'; MU.lp.frequency.value=3200;
  MU.pan=AC.createStereoPanner?AC.createStereoPanner():null; MU.g.connect(MU.lp); if(MU.pan){ MU.lp.connect(MU.pan); MU.pan.connect(master); } else MU.lp.connect(master);
  const sr=AC.sampleRate, n=sr, b=AC.createBuffer(1,n,sr), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=rnd()*2-1; MU.nb=b; return true; }
const mf=n=>440*Math.pow(2,(n-69)/12);
function tono(f,d,type,vol,f2,t,q){ const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(.012,d/4)); g.gain.exponentialRampToValueAtTime(.0005,t+d); let out=g;
  if(q){ const fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=q; g.connect(fl); out=fl; } o.connect(g); out.connect(MU.g); o.start(t); o.stop(t+d+.05); }
function ruido(d,vol,fq,t,typ){ const s=AC.createBufferSource(); s.buffer=MU.nb; const fl=AC.createBiquadFilter(); fl.type=typ||'bandpass'; fl.frequency.value=fq; fl.Q.value=1.2; const g=AC.createGain();
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0005,t+d); s.connect(fl); fl.connect(g); g.connect(MU.g); s.start(t,rnd()*.5); s.stop(t+d+.02); }
const CUM=[[57,60,64],[50,53,57],[55,59,62],[52,56,59]], LEAD=[69,72,71,69,67,69,64,0,69,72,74,72,71,67,69,0];
function cumbia(t,b){ const st=b%16, bar=Math.floor(b/16)%4, ch=CUM[bar];
  if(st===0||st===8) tono(120,.22,'sine',.5,48,t);                               // bombo
  if(st%4!==1) ruido(st%4===0?.05:.03,st%4===0?.13:.08,6200,t);                // güiro: chiqui-chiqui
  if(st===4||st===12) ruido(.12,.2,1900,t);                                     // timbal
  if(st===0||st===6||st===8||st===14) tono(mf(ch[0]-24+(st===6||st===14?7:0)),.26,'triangle',.32,0,t);   // bajo
  if(st%4===2) ch.forEach((n,i)=>tono(mf(n),.13,'square',.035,0,t+i*.004,2400)); // el teclado a contratiempo
  const m=LEAD[st]; if(m&&bar%2===1&&st%2===0) tono(mf(m+(bar===3?-2:0)),.2,'sawtooth',.045,0,t+.01,1800); }
/* el cuarteto (cordobés: el tunga-tunga, bajo en el tiempo y piano en el contratiempo, y el acordeón) */
const CUA=[[60,64,67],[65,69,72],[67,71,74],[60,64,67]], CLEAD=[72,0,74,76,77,76,74,72,71,0,72,74,72,0,67,0];
function cuarteto(t,b){ const st=b%16, bar=Math.floor(b/16)%4, ch=CUA[bar];
  if(st%4===0) tono(110,.16,'sine',.45,50,t);                                    // bombo en negras
  if(st%2===1) ruido(.03,.07,7000,t);                                            // güira
  if(st===4||st===12) ruido(.09,.16,2200,t);                                     // redoblante
  if(st%4===0) tono(mf(ch[0]-24+(st%8===4?7:0)),.18,'triangle',.34,0,t);         // tun-
  if(st%4===2) ch.forEach((n,i)=>tono(mf(n),.1,'square',.04,0,t+i*.003,2600));  // -ga
  const m=CLEAD[st]; if(m&&bar>=1) tono(mf(m+(bar===2?2:0)),.16,'square',.035,0,t+.01,2200); }
function muTick(){ const E=CL.S.find(e=>e.tipo==='previa'&&!e.roto), paused=!!(window.__menu&&window.__menu.MNU.paused);
  if(!E&&!MU.on) return; if(!muInit()&&!MU.on) return; const t=AC.currentTime; let v=0, pan=0, lp=3200;
  if(E&&ZONE&&!paused&&!muted){ const dx=E.x-mdx(), dz=E.z-mdz(), d=Math.hypot(dx,dz); v=.55/(1+d*d*.018)*(E.vk||1); pan=d>.5?cl((dx*cos(cam.yaw)-dz*sin(cam.yaw))/d,-1,1)*.8:0; lp=d<15?3200:Math.max(700,3200-(d-15)*40); }
  MU.vol=v; MU.g.gain.setTargetAtTime(v,t,.25); MU.lp.frequency.setTargetAtTime(lp,t,.3); if(MU.pan) MU.pan.pan.setTargetAtTime(pan,t,.2);
  const est=E&&E.est||0; MU.est=est;
  if(v>.004){ const sp=60/(est?122:98)/4; if(MU.beat<t) MU.beat=t+.05; while(MU.beat<t+.25){ (est?cuarteto:cumbia)(MU.beat,MU.b++); MU.beat+=sp; } } else MU.beat=0; }

/* ---------- textos ---------- */
const TX={
 charla:[['¿Viste que subió el colectivo otra vez?','Sí, ya te cobran el aire que respirás arriba.','Yo voy caminando. Ahorro y adelgazo.'],
  ['¿Y tu hijo? ¿Consiguió laburo?','Está con algo de criptomonedas.','Ah, desocupado, entonces.'],
  ['Anoche cortaron la luz otra vez.','Y la factura llega igual, eh. Puntualísima.','Lo único que funciona en este país.'],
  ['¿Supiste lo de la de enfrente?','No. Contame, despacito.','Después. Ahí viene.'],
  ['El perro del vecino ladró toda la noche.','El perro no, era el vecino.','Con ese vecino nunca se sabe.'],
  ['¿Ganó ayer el Club?','Empatamos con un gol en contra nuestro.','O sea, ganamos moralmente.'],
  ['Me robaron la bici.','¿Otra vez? ¿Y el candado?','Se llevaron el candado también. Era lindo.'],
  ['Mi suegra se viene a vivir con nosotros.','Uh. ¿Por cuánto tiempo?','Hasta que se arreglen las cosas. O sea, para siempre.'],
  ['La plaza quedó divina desde que la arreglaron.','¿La arreglaron? Cortaron el pasto y pusieron un cartel.','Bueno, para lo que hay…'],
  ['¿Viste el taller nuevo de impresión 3D?','Sí, le encargué una tapita para el lavarropas.','¿Y?','Ahora el lavarropas tiene más onda que yo.'],
  ['Este calor no es normal.','Dicen que el invierno se suspendió por falta de presupuesto.'],
  ['¿Vos hacés pan casero?','Sé comprarlo, que es casi lo mismo.']],
 hola:['Buenas.','¿Qué tal, [[vecino/vecina/vecine]]?','Buen día… o tarde, ya ni sé.','Adiós, [[vecino/vecina/vecine]].'],
 previa:['¡Pasame el fernet!','¿Quién trajo hielo? ¿Nadie? Típico.','¡Subile que es mi tema!','Mañana rindo. Por eso estoy acá: estudiando al grupo.','¿Vamos al boliche o nos quedamos?','Acá es gratis y el DJ es mi primo.','¡Esa, esa, esa!','No le digas a mi vieja que estoy acá.'],
 previaYo:['¡Ey! ¿Te sumás? Poné algo para la vaquita.','Tranqui que a las doce bajamos la música. Mentira.','¡Bailá, que no te ve nadie!'],
 perroYo:['No muerde, eh. Bueno, a veces.','Saludá, {n}.','Es bueno. El que muerde soy yo.','{n}, no le huelas los zapatos al vecino.'],
 perroTira:['¡{n}, dejá eso!','¡Vamos, {n}!','{n}, ¿otra vez el mismo árbol?'],
 choque:['¡Frenaste de golpe, animal!','¡Había un pozo! ¿Querés que lo salte?','¡Pasame los datos del seguro!','¿Seguro? Tengo un rosario colgado del espejo.','¡Voy a llamar a la policía!','Llamala, que yo espero sentado.','¡Mirá cómo me dejaste el paragolpes!','¡Si ya estaba así! Tenía más bollos que una panadería.','¡Vos venías mirando el celular!','¡Estaba viendo el GPS, que no es lo mismo!'],
 curioso:['Yo vi todo. Bueno, escuché.','Uh, eso sale caro.','Por lo menos nadie se lastimó.','¿Llamaron a la grúa?','Esa esquina es una trampa, siempre pasa.','Yo le daría la razón al de rojo. No sé por qué.'],
 grua:['¿Cuál me llevo? ¿El que está peor? Ah, los dos están peor.','Firme acá. Y acá. Y acá también.','Tranquilo, jefe, en el depósito lo cuidan. Más o menos.'],
 poli:['Buenas. Licencia y cédula verde.','¿Tomó algo? ¿Mate? Bueno, siga.','Tiene una luz quemada. Esta vez pasa.','Control de rutina. Siga, siga.','Abra el baúl… Bueno, no, ya fue. Siga.'],
 poliYo:['Buenas. Circule, nomás.','Control. Despacio por acá.','Todo en orden, siga.'],
 poliMal:['¡Eh! ¡Pare! …Anotá la patente, Rosquilla.','¡Más despacio, que esto no es una picada!'],
 autoPoli:['¿Qué pasó, oficial?','Recién lo lavé, no me lo ensucie.','Voy apurado, tengo un turno.'],
 mate:[['¿Está lavado, Chola?','Lavado está el cerebro de mi yerno. El mate está bien.'],['Pasá el mate, que se enfría.','Ya va, que estoy contando algo importante.'],
  ['¿Viste a la de la esquina? Se hizo las uñas de nuevo.','¿Con qué plata, digo yo?'],['Antes en este barrio nos conocíamos todos.','Ahora también, pero nos hacemos los que no.'],
  ['Este termo me lo regaló mi nieto.','¿El que no te visita?','Ese mismo. Por eso lo cuido.']],
 mateYo:['¿Gustás un mate, [[nene/nena/nene]]? Está recién cebado.','Saludá, que no mordemos.','Sentate un ratito, que no cobramos.'],
 asado:[['¿Cuánto le falta a la carne?','Cinco minutos.','Hace una hora que decís cinco minutos.'],['¡Un aplauso para el asador!','Aplaudan menos y traigan más carbón.'],['¿Quién trajo la ensalada?','Nadie. Somos gente seria.'],['¿El chori es de la carnicería de Rubén?','Es de donde sea. Pero está buenísimo.']],
 asadoYo:['¡Qué olorcito, eh! Pasá después, que sobra.','¿Un choripán? Para el barrio siempre hay.','No te quedes mirando, que se te pega el humo.'],
 futbol:['¡Pasala!','¡Acá, acá, solo!','¡Fue mano!','¡Ese no vale, pegó en la mochila!','¡Dale, que sigue!','¡Tirala, tirala!'],
 gol:['¡GOOOL!','¡Golazo, hermano!','¡Ese lo hubiera atajado mi abuela!'],
 auto:['¡Auto!','¡Correte, que viene uno!','¡Pará, pará, auto!'],
 mudanza:['¡Con cuidado, que es la tele!','¿Esta caja dice frágil o frágil-frágil?','¿Quién guardó las ollas con los platos?','Me mudo a dos cuadras y parece que me voy a Europa.','¡No la arrastres, que se raya!','Esto pesa como mi conciencia.'],
 mudanzaYo:['¿Me das una mano con la heladera? Es chiste. O no.','Ojo que pasamos, ¿eh?'],
 carton:['Buenas. ¿Tiene cartón para tirar?','Cartón, botellas, lo que sobre…','Si tenés cajas, guardámelas, eh.'],
 venta:{pastel:['¡Pastelitos, pastelitos calentitos!','¡Dulce de membrillo y de batata!'],chipa:['¡Chipá, chipá caliente!','¡Chipá recién salido!'],pocho:['¡Pochoclo, garrapiñada!','¡Maní con chocolate, garrapiñada!'],pan:['¡Pan casero, pan casero!','¡Bizcochitos de grasa!']},
 ventaYo:['¿Llevás algo? Dos por cinco.','Para vos, precio de amigo. O sea, el mismo.'],
 /* lo que pasa cuando te metés (E) */
 charlaYo:[['¡Mirá quién vino! [[El/La/Le]] de las impresiones.','¿Es verdad que imprimís cualquier cosa?','Mi nieto quiere un dinosaurio. Del tamaño de un dinosaurio.'],
  ['Justo hablábamos de vos.','Bien, eh. Casi todo bien.','Dicen que trabajás hasta tarde. Se escucha el zumbido desde la vereda.'],
  ['Sumate, que acá se arregla el país.','Hoy toca la inflación. Mañana, el fútbol.','Pasado, la inflación del fútbol.'],
  ['Acá a los nuevos los tratamos bien los primeros diez años.','Después ya sos de la familia y te criticamos como a todos.'],
  ['¿Vos sabés arreglar una canilla?','No le hagas caso, quiere que le arreglen la vida.','La canilla también, eh.'],
  ['¿Te enteraste de que el kiosco cierra a las nueve?','Y abre a las nueve también. El tipo no duerme.','Ni vende. Pero ahí está.']],
 pedidoYo:['Che, ¿me imprimís algo? Te lo mando a la compu.','Ya que estás: te paso un encargo, ¿dale?','Mi cuñada quiere una cosita. Te la pido por la compu.'],
 calma:['Tiene razón, nos estamos calentando al pedo.','Pasame tu número y que lo arreglen los seguros.','Disculpá lo de «animal», eh.','Tranqui, en mi casa me dicen cosas peores.','¿Vos no sos [[el/la/le]] del taller de impresiones? ¿Hacés paragolpes?','Si me imprimís el faro, quedamos a mano.'],
 calmaYo:['Tranquilos, que nadie se lastimó.','Muchachos, para eso están los seguros.','Che, no vale la pena pelearse por un paragolpes.'],
 papeles:['Muy bien. Todo en orden, circule.','Gracias por colaborar. Ojalá todos fueran así.','A ver… sí, sí. Siga, y cuidado por ahí.'],
 papelesSus:['Hmm… Bueno, por esta vez lo dejamos. Pórtese bien.','Su cara me suena… Pero los papeles están bien. Circule.'],
 mateDa:['Tomá, que está justo. Ni lavado ni hirviendo.','Está recién cebado. Tomalo despacio, que quema.','Agarrá. Y no lo revuelvas, que te echamos.'],
 mateChisme:[['Contale lo del carnicero.','Le fía a la de la esquina. A nadie más.','Y no es por la carne, ¿eh?'],['Vos que andás por todos lados, ¿viste algo raro?','Nada, ¿no? Bueno, nosotras sí. Pero no te podemos contar.'],['Nosotras estamos acá desde las tres.','Somos el noticiero del barrio, pero sin propaganda.']],
 chori:['¡Tomá, recién salido! Con chimi del bueno.','Cuidado que chorrea. Es parte de la experiencia.','El primero es gratis. El segundo también, no somos tan malos.'],
 aplauso:['¡Un aplauso para el asador!','¡Maestro! ¡Maestro!','¡Que lo dejen de asador en la selección!'],
 asadorOrg:['Gracias, gracias. Es un don.','Lo aprendí de mi viejo. Él quemaba todo, por eso sé lo que no hay que hacer.'],
 golYo:['¡GOLAZO [[DEL VECINO/DE LA VECINA/DE LE VECINE]]!','¡Ese no lo ataja nadie!','¡Fichalo para el club, fichalo!','¡Qué zapatazo, loco!'],
 paseYo:['¡Tomá, [[vecino/vecina/vecine]]!','¡Pasala!','¡Ahí va, devolvela!'],
 patearYo:['¡Bien ahí!','¡Uh, se fue lejos!','¡Ahora andá a buscarla vos!'],
 mudAyuda:['¿En serio? ¡Gracias! Agarrá de esa pila.','¡Un héroe! Las cajas de libros pesan, avisaste.','¡Grande! Dejalas adentro, al lado de la puerta.'],
 mudPaga:['¡Gracias, [[vecino/vecina/vecine]]! Tomá, para una gaseosa.','Sos un sol. Tomá, aunque sea para el colectivo.','Si alguna vez te mudás, avisame. Bueno, no tanto.'],
 cartonGracias:['Gracias, [[maestro/maestra/maestre]]. Dios te lo devuelva. O el banco.','Muchas gracias. Hoy está flojo el cartón.','Gracias. Si tenés cajas, acordate de mí.'],
 compra:{pastel:'pastelitos',chipa:'chipá',pocho:'garrapiñada',pan:'bizcochitos'},
 compraYo:['Gracias. Volvé que mañana hay más.','Que lo disfrutes. Están de rechupete.','Gracias. Sos mi mejor cliente de hoy. Y el único.'],
 tema:['¡Cuarteto, loco! ¡Esto es Córdoba!','¡Volvió la cumbia!'],
 tomar:['¡Uh, se sumó [[el vecino/la vecina/le vecine]]! Tomá.','Fernet con coca, como Dios manda.','Está medio tibio. El hielo se lo tomó el Colo.'],
 bajarSi:['¡Uh, perdón, [[vecino/vecina/vecine]]! Ya le bajamos.','Tiene razón, mañana alguno labura. Creo.'],
 bajarNo:['¿Y vos quién sos, el inspector?','Tranqui, que a las cuatro nos vamos. O a las seis.'],
 caricia:['Le caíste bien. Eso no pasa nunca.','¡Mirá cómo mueve la cola! Te adoptó.','Ya está, ahora te va a seguir hasta tu casa.'],
 chapita:'La chapita del collar dice: «Soy {n}. Si me perdí, llevame a {a}».',
 dueno:['¡{n}! ¿Dónde te habías metido? ¡Gracias, [[vecino/vecina/vecine]]!','¡Ay, {n}! Me tenía loca. Tomá, una atención por traerlo.','¡{n}, sinvergüenza! Gracias, de verdad. Tomá algo.']};
const lin=(L,n)=>pk(L).replace('{n}',n||'');

/* ---------- las escenas ---------- */
const SC={};
/* gente parada hablando */
SC.charla={w:h=>h>=8&&h<22?3:.6,lluvia:0,dur:[80,150],
  mk(E){ const F=vereda({lat:FZ-R(1.1,1.6)}); if(!F) return false; E.F=F; const n=rnd()<.5?2:3, k=rnd()<.3?'viejo':'adulto';
    for(let i=0;i<n;i++){ const a=(i/n)*TAU+R(-.2,.2), lx=Math.cos(a)*.62, lz=Math.sin(a)*.55, p=W(F,lx,lz); const c=per(E,gente(i===0?k:pk(['adulto','adulto','viejo'])),p[0],p[1],yawTo(p,[F.x,F.z]),'habla'); c.cruz=rnd()<.4; if(rnd()<.25){ c.act='toma'; } }
    E.L=pk(TX.charla); E.li=0; E.lt=R(1,3); return true; },
  tick(E,dt){ E.lt-=dt; if(E.lt<=0){ const c=E.P[E.li%E.P.length]; const t=E.L[E.li%E.L.length]; dice(c,t,3.4); c.tk=3.2; E.li++; E.lt=3.6+R(0,1.2); if(E.li%E.L.length===0){ E.L=pk(TX.charla); E.lt=R(6,12); } } },
  cerca(E,c){ dice(c,lin(TX.hola),2.4); }};
/* chicos tomando y bailando en una esquina, de noche, con un parlante */
SC.previa={w:h=>h>=20.5||h<3?3.2:0,lluvia:0,dur:[150,260],
  mk(E){ const F=esquina({}); if(!F) return false; E.F=F; const G=grupo(E,F);
    const pl=pega(E,G,{p:[0,0,0]}); node(pl,{g:'box',p:[.55,.28,.15],s:[.38,.56,.3],c:H('#15101f'),...PLA}); for(const y of [.42,.2]) node(pl,{g:'cyl',p:[.55,y,.305],r:[PI/2,0,0],s:[y>.3?.16:.24,.02,y>.3?.16:.24],c:H('#3a3545'),ol:0});
    node(pl,{g:'box',p:[.55,.58,.15],s:[.24,.03,.05],c:H('#2b2d42')}); E.led=node(pl,{g:'box',p:[.55,.08,.305],s:[.3,.025,.01],c:H('#ff4d6d'),ol:0,mt:5});
    node(pl,{g:'box',p:[-.6,.16,.35],s:[.5,.32,.32],c:H('#2f4aa8'),...PLA}); node(pl,{g:'box',p:[-.6,.33,.35],s:[.52,.04,.34],c:H('#f4f0dc'),...PLA});     // la conservadora
    for(let i=0;i<5;i++) node(pl,{g:'l_botella',p:[-.95+i*.09,0,.6+(i%2)*.08],s:[1,1,1],c:H(i<3?'#5a3a1a':'#2b6e3a'),...VID});
    E.bot=[]; const n=4+(rnd()<.5?1:0);
    for(let i=0;i<n;i++){ const a=(i/n)*TAU+.3, p=W(F,Math.cos(a)*1.05,Math.sin(a)*.9-.2); const c=per(E,gente('joven'),p[0],p[1],yawTo(p,W(F,0,-.2)),i%2?'baila':'toma');
      if(c.act==='toma'||rnd()<.5){ const b=pega(E,c.arm[1].el,{g:rnd()<.5?'l_botella':'cyl',p:[0,-c.sp.armL-.02,.03],r:[PI,0,0],s:rnd()<.5?[.9,.9,.9]:[.07,.13,.07],c:H(pk(['#5a3a1a','#2b6e3a','#c0392b','#15101f'])),...VID}); c.botella=b; } }
    E.lt=R(1,3); return true; },
  tick(E,dt){ if(E.led) E.led.c=H(Math.floor(time*4)%2?'#ff4d6d':'#2ec4b6');
    E.lt-=dt; if(E.lt<=0){ const c=pk(E.P); dice(c,lin(TX.previa),2.8); if(c.act!=='baila') c.tk=2.6; E.lt=R(4,9); if(rnd()<.15){ for(const p of E.P) if(rnd()<.5) p.act=p.act==='baila'?'toma':'baila'; } } },
  cerca(E,c){ dice(c,lin(TX.previaYo),3); }};
/* gente paseando a sus perros */
SC.perro={w:h=>h>=7&&h<22?2.4:.6,lluvia:0,dur:[90,150],
  mk(E){ const F=vereda({lat:FZ-1.1,largo:30}); if(!F) return false; E.F=F; const g=F.g, dir=rnd()<.5?1:-1, t1=cl(F.t+dir*R(25,45),FZ+3,g.len-FZ-3);
    E.ruta=[enCalle(F,F.t,FZ-1.1),enCalle(F,t1,FZ-1.1)]; E.k=1; const c=per(E,gente(pk(['adulto','adulto','viejo','joven'])),E.ruta[0][0],E.ruta[0][1],0,'correa'); E.c=c;
    E.d=perro(E); E.d.x=E.ruta[0][0]+F.n[0]*-.5; E.d.z=E.ruta[0][1]+F.n[1]*-.5; E.L=node(cscene,{g:'box',s:[.02,.02,1],c:H('#ff4d6d'),ol:0}); E.N.push(E.L);
    ir(c,...E.ruta[1],.75); c.act='correa'; E.lt=R(4,8); return true; },
  tick(E,dt){ const c=E.c, D=E.d; if(!vivo(c)) return; const p=pos(c), F=E.F;
    if(!c.path.length&&!E.esp){ E.k=1-E.k; ir(c,...E.ruta[E.k],.75); c.act='correa'; }
    if(D.olf<=0&&rnd()<dt/9){ D.olf=R(2,4); }
    const hx=E.ruta[E.k][0]-p[0], hz=E.ruta[E.k][1]-p[1], hl=Math.hypot(hx,hz)||1, tx=p[0]+hx/hl*.9-F.n[0]*.55, tz=p[1]+hz/hl*.9-F.n[1]*.55;
    if(E.esT>0){ E.esT-=dt; if(!E.esp&&c.path.length){ E.sv=c.path; c.path=[]; E.esp=1; } perroAnda(D,D.x,D.z,0,dt); D.yaw=dampAng(D.yaw,Math.atan2(mdx()-D.x,mdz()-D.z),6,dt); }
    else if(D.olf>0){ if(!E.esp&&c.path.length){ E.sv=c.path; c.path=[]; E.esp=1; mirar(c,D.x,D.z); if(rnd()<.4) dice(c,lin(TX.perroTira,D.nom),2.4); } perroAnda(D,D.x,D.z,0,dt); }
    else { if(E.esp){ c.path=E.sv||[]; E.esp=0; } perroAnda(D,tx,tz,1.6,dt); }
    for(const k of BARRIO.cars) if(!k.off&&Math.hypot(k.x-D.x,k.z-D.z)<8&&k.v>3&&D.ladra<=0&&rnd()<dt*1.5) guau(D,2);
    perroPose(D,dt); if(!c.arm[1].el.w||!D.b.w) return; const h=mano(c,1), cy=D.b.w?M4.pt(D.b.w,0,.1,.3):[CX+D.x,.45,D.z]; correa(E.L,h,cy); },
  cerca(E,c){ dice(c,lin(TX.perroYo,E.d.nom),2.8); if(rnd()<.5) guau(E.d,1); }};
/* un perro suelto: da vueltas, les ladra a los autos y a veces te sigue */
SC.suelto={w:()=>1.1,lluvia:.6,dur:[70,130],
  mk(E){ const F=vereda({lat:FZ-1.2}); if(!F) return false; E.F=F; E.d=perro(E,R(.85,1.15)); E.d.x=F.x; E.d.z=F.z; E.tg=[F.x,F.z]; E.sigue=0; E.ya=0; return true; },
  tick(E,dt){ const D=E.d, F=E.F, md=Math.hypot(D.x-mdx(),D.z-mdz());
    if(E.q){ this.qTick(E,dt,md); perroPose(D,dt); E.x=D.x; E.z=D.z; return; }
    let car=null; for(const k of BARRIO.cars) if(!k.off&&k.v>2.5&&Math.hypot(k.x-D.x,k.z-D.z)<10){ car=k; break; }
    if(car&&!E.sigue){ const nx=car.x-car.hz*2.6, nz=car.z+car.hx*2.6; perroAnda(D,nx,nz,4.2,dt); if(D.ladra<=0) guau(D,2); }
    else if(ZONE&&md<6&&!E.ya){ E.ya=1; E.sigue=R(12,22); guau(D,1); }
    else if(E.sigue>0){ E.sigue-=dt; const a=cam.yaw, tx=mdx()+sin(a)*1.1+cos(a)*.9, tz=mdz()+cos(a)*1.1-sin(a)*.9; perroAnda(D,tx,tz,md>4?3.8:1.6,dt); if(E.sigue<=0) E.tg=enCalle(F,F.t+R(-20,20),FZ-1.2); }
    else { if(D.olf>0) perroAnda(D,D.x,D.z,0,dt); else if(perroAnda(D,E.tg[0],E.tg[1],1.2,dt)<.3){ D.olf=R(1.5,4); const lat=rnd()<.25?R(-SW+1,SW-1):FZ-R(.6,1.8), q=enCalle(F,cl(F.t+R(-22,22),FZ+2,F.g.len-FZ-2),lat); if(BARRIO.walk(q[0],q[1])||lat<SW) E.tg=q; } }
    if(E.sigue>0&&md>14) E.sigue=0;
    perroPose(D,dt); E.x=D.x; E.z=D.z; }};
/* un choque: balizas, los dos discutiendo, curiosos y la grúa que se lleva uno */
SC.choque={w:h=>h>=7&&h<23?1.3:.4,lluvia:2,dur:[95,140],
  mk(E){ const F=vereda({lat:SW-1.05,calle:manoUnica,largo:14,r:0,autos:[[-12,0],[-9,0],[-6,0],[-3,0],[0,0],[3,0],[6,0],[9,0],[12,0]],ra:3.2}); if(!F) return false; E.F=F; const g=F.g;
    let dir=pk([1,-1]); if(conTransito(g)){ const R0=BARRIO.routes.find(r=>r.si===g.si); if(R0&&R0.p&&R0.p.length>1){ const a=R0.p[0], b=R0.p[R0.p.length-1]; dir=((b[0]-a[0])*g.u[0]+(b[1]-a[1])*g.u[1])>0?1:-1; } }
    E.dir=dir; const fx=g.u[0]*dir, fz=g.u[1]*dir, yaw=Math.atan2(fx,fz), tA=F.t, tB=F.t-dir*4.6;
    const iA=pk(CHOC), iB=pk(CHOC.filter(x=>x!==iA)), pA=enCalle(F,tA,SW-1.05), pB=enCalle(F,tB,SW-1.35);
    E.A=auto(E,iA,pA[0],pA[1],yaw,{col:pk(COLS),s:rnd()}); E.B=auto(E,iB,pB[0],pB[1],yaw+F.s*dir*.2,{col:pk(COLS),s:rnd()}); E.yaw=yaw; E.f=[fx,fz];
    const LA=VSPEC[iA].L, LB=VSPEC[iB].L; E.LA=LA;
    for(const [V,L,yw] of [[E.A,LA,yaw],[E.B,LB,yaw+F.s*dir*.2]]) for(const s of [-.3,.3]) solido(E,V.px+Math.sin(yw)*L*s,V.pz+Math.cos(yw)*L*s,1.0);
    E.golpe={A:[pA[0]-fx*LA/2,pA[1]-fz*LA/2],B:[pB[0]+Math.sin(yaw+F.s*dir*.2)*LB/2,pB[1]+Math.cos(yaw+F.s*dir*.2)*LB/2]};
    const mid=enCalle(F,F.t-dir*2.3,FZ-1.4), u=[fx,fz];
    E.c1=per(E,gente('adulto'),mid[0]+u[0]*.5,mid[1]+u[1]*.5,0,'discute'); E.c2=per(E,gente(pk(['adulto','joven'])),mid[0]-u[0]*.5,mid[1]-u[1]*.5,0,'discute');
    E.c1.faceYaw=yawTo(pos(E.c1),pos(E.c2)); E.c2.faceYaw=yawTo(pos(E.c2),pos(E.c1)); E.c1.yaw=E.c1.faceYaw; E.c2.yaw=E.c2.faceYaw;
    const nc=2+Math.floor(rnd()*2); for(let i=0;i<nc;i++){ const q=enCalle(F,F.t-dir*R(-4,8),FZ-R(.4,.9)); const c=per(E,gente(pk(['adulto','viejo','joven'])),q[0],q[1],0,i===0&&rnd()<.6?'filma':'mira'); c.cruz=rnd()<.5; c.chin=rnd()<.3; mirar(c,mid[0]-F.n[0]*1.5,mid[1]-F.n[1]*1.5); c.yaw=c.faceYaw;
      if(c.act==='filma') pega(E,c.arm[1].el,{g:'box',p:[0,-c.sp.armL-.03,.02],s:[.075,.15,.012],c:H('#15101f'),ol:0}); E.cur=(E.cur||[]).concat([c]); }
    E.ph=0; E.bl=0; E.lt=1; E.li=0; E.tg=R(55,75); return true; },
  tick(E,dt){ const F=E.F;
    if(!E.boll&&E.A.W.g.w&&E.A.W.g.w[15]&&E.B.W.g.w&&E.B.W.g.w[15]&&window.__manejo&&__manejo.bollo){ E.boll=1; const g=E.golpe;
      __manejo.bollo(E.A,g.A[0],.62,g.A[1],E.f[0],E.f[1],7.5); __manejo.bollo(E.A,g.A[0]+F.n[0]*-.4,.55,g.A[1]+F.n[1]*-.4,E.f[0],E.f[1],6);
      __manejo.bollo(E.B,g.B[0],.6,g.B[1],-E.f[0],-E.f[1],8); __manejo.bollo(E.B,g.B[0]+F.n[0]*.35,.7,g.B[1]+F.n[1]*.35,-E.f[0],-E.f[1],6); }
    E.bl+=dt; const on=Math.floor(E.bl/.45)%2===0; if(on!==E.on){ E.on=on; if(E.ph<3) balizas(E.A,on); if(E.ph<4) balizas(E.B,on); }
    if(E.ph===0){ E.lt-=dt; if(E.lt<=0){ const c=E.li%2?E.c2:E.c1, L=E.calma?TX.calma:TX.choque; dice(c,L[E.li%L.length],3); c.tk=2.8; E.li++; E.lt=E.calma?4.2:3.4;
        if(rnd()<.35&&E.cur){ const q=pk(E.cur); dice(q,lin(TX.curioso),2.6); q.tk=2.4; } }
      if(E.age>E.tg) this.grua(E); }
    else if(E.ph===1){ /* la grúa llega por el carril */ const Gr=E.G; Gr.d=Math.min(Gr.fin,Gr.d+Gr.v*dt); Gr.v=Gr.fin-Gr.d<8?Math.max(1.2,(Gr.fin-Gr.d)*.9):7; this.gpos(E);
      if(Gr.d>=Gr.fin-.02){ E.ph=2; E.lt=0; Gr.t=0; dice(E.c1,'¡Al fin! Ya me estaba por hacer amigo de este.',3); sPlay('bocina',{at:[CX+Gr.x,1,Gr.z],v:.4,r:1.2}); } }
    else if(E.ph===2){ /* engancha el auto */ const Gr=E.G; Gr.t+=dt; if(Gr.t>1&&!Gr.dijo){ Gr.dijo=1; if(Gr.ch) dice(Gr.ch,lin(TX.grua),3.4); }
      const k=cl((Gr.t-4)/3,0,1); this.tira(E,k); if(k>=1){ E.ph=3; balizas(E.A,false); sPlay('golpe_metal',{at:[CX+Gr.x,.6,Gr.z],v:.5}); for(const c of [E.c1,E.c2]) if(vivo(c)){ c.act='parado'; } } }
    else if(E.ph===3){ const Gr=E.G; Gr.d+=Gr.v*dt; Gr.v=Math.min(8,Gr.v+dt*1.8); this.gpos(E); this.tira(E,1);
      if(!E.van){ E.van=1; const q=pos(E.c1); ir(E.c1,q[0]+E.f[0]*30,q[1]+E.f[1]*30,1); for(const c of E.cur||[]){ const p=pos(c), s=rnd()<.5?1:-1; ir(c,p[0]+E.f[0]*s*R(15,25),p[1]+E.f[1]*s*R(15,25),.9); c.act='parado'; } }
      if(Gr.d>Gr.fin+28&&!E.bsal){ E.bsal=1; E.ph=4; balizas(E.B,false); E.B.n.par=cscene; E.B.o.still=0; E.B.W.still=false; E.B.o.auto=1; E.bv=0; E.c2.bub.hidden=true; TYC.killPed(E.c2); } }
    else if(E.ph===4){ const Gr=E.G; Gr.d+=8*dt; this.gpos(E); this.tira(E,1); E.bv=Math.min(7,E.bv+dt*2); const V=E.B; let yw=V.py+ (E.yaw-V.py)*Math.min(1,dt*1.5); mueveAuto(V,V.px+Math.sin(yw)*E.bv*dt,V.pz+Math.cos(yw)*E.bv*dt,yw);
      if(E.age>E.T) E.fin=1; } },
  /* la grúa: una camioneta amarilla con baliza en el techo, la pluma atrás y la barra para enganchar */
  grua(E){ const F=E.F, g=F.g; E.ph=1; const Gn=node(cscene,{p:[0,0,0]}); E.N.push(Gn); const V=vehNew('pick',Gn,{p:[0,0,0],r:[0,0,0],col:'#f2b400',s:.3,auto:1}); E.V.push(V);
    const K=VHS.caja('pick'), top=K.hi[1], rear=K.lo[2], Y=H('#f2b400'), N=H('#15101f');
    node(Gn,{g:'box',p:[0,top+.07,-.2],s:[1.15,.1,.22],c:H('#ff8c1a'),mt:5}); node(Gn,{g:'box',p:[0,top+.015,-.2],s:[1.2,.03,.26],c:N,ol:0});
    for(const sx of [-.38,.38]) node(Gn,{g:'box',p:[sx,1.45,rear+.35],r:[-.55,0,0],s:[.1,1.25,.12],c:Y,...MET});
    node(Gn,{g:'box',p:[0,1.98,rear-.02],s:[.9,.12,.14],c:Y,...MET}); E.cab=node(Gn,{g:'box',p:[0,1.35,rear-.05],s:[.02,1.2,.02],c:N,ol:0}); node(Gn,{g:'box',p:[0,.74,rear-.05],s:[.12,.1,.08],c:N,...MET});
    node(Gn,{g:'box',p:[0,.42,rear-.35],s:[1.3,.12,.18],c:N,...MET}); for(const sx of [-.45,.45]) node(Gn,{g:'box',p:[sx,.45,rear-.15],s:[.1,.1,.45],c:N,...MET});
    const tA=F.t, a=-E.dir*55, b=E.dir*(E.LA/2+2.65+.2);
    E.G={n:Gn,V,d:0,fin:Math.abs(a-b),a,dir:E.dir,v:7,x:0,z:0,rear:-rear,t:0}; this.gpos(E);
    const q=enCalle(F,tA+b-E.dir*.6,FZ-1.1); E.G.ch=null; },
  gpos(E){ const Gr=E.G, F=E.F, t=F.t+Gr.a+Gr.dir*Gr.d, p=enCalle(F,t,SW-1.05); Gr.x=p[0]; Gr.z=p[1]; Gr.n.p=[CX+p[0],0,p[1]]; Gr.n.r=[0,E.yaw,0];
    if(E.ph>=2&&!Gr.ch&&vivo(E.c1)){ /* el chofer baja a hablar: uno de los que discuten le responde */ Gr.ch=per(E,gente('adulto',{top:'#f2b400',hat:'cap',hatc:'#15101f'}),p[0]-F.n[0]*1.6-E.f[0]*1.8,p[1]-F.n[1]*1.6-E.f[1]*1.8,0,'habla'); mirar(Gr.ch,...pos(E.c1)); }
    if(E.ph>=3&&Gr.ch&&vivo(Gr.ch)){ Gr.ch.bub.hidden=true; TYC.killPed(Gr.ch); Gr.ch=null; } },
  tira(E,k){ const Gr=E.G, f=E.f, L=E.LA, d=Gr.rear+.15+L/2-.25*k, x=Gr.x-f[0]*d, z=Gr.z-f[1]*d, a=.12*k; mueveAuto(E.A,x,z,E.yaw,Math.sin(a)*L/2,-a);
    if(E.D.length){ for(let i=0;i<2;i++){ const s=i?.3:-.3; E.D[i][0]=x+f[0]*L*s; E.D[i][1]=z+f[1]*L*s; } } }};
/* control policial: el patrullero con la baliza, conos y dos policías que paran el tránsito de a ratos */
SC.control={w:h=>h>=9||h<2?1.3:.4,lluvia:1,dur:[110,170],
  mk(E){ const F=vereda({lat:SW-1.05,calle:conTransito,largo:16,r:0,lejos:30,autos:[[-12,0],[-9,0],[-6,0],[-3,0],[0,0],[3,0],[6,0],[9,0],[12,0]],ra:3.2}); if(!F) return false; E.F=F; const g=F.g, R0=BARRIO.routes.filter(r=>r.si===g.si);
    let dir=1; { const r=R0.find(r=>{ if(!g.S.dm) return true; const a=r.p[0], b=r.p[r.p.length-1], dd=((b[0]-a[0])*g.u[0]+(b[1]-a[1])*g.u[1])>0?1:-1; return dd*F.s<0; })||R0[0]; if(r){ const a=r.p[0], b=r.p[r.p.length-1]; dir=((b[0]-a[0])*g.u[0]+(b[1]-a[1])*g.u[1])>0?1:-1; } }
    E.dir=dir; const fx=g.u[0]*dir, fz=g.u[1]*dir; E.f=[fx,fz]; const yaw=Math.atan2(fx,fz), pp=enCalle(F,F.t,SW-1.05);
    E.pat=auto(E,'patru',pp[0],pp[1],yaw+F.s*dir*.12,{s:rnd()}); for(const s of [-.3,.3]) solido(E,pp[0]+fx*4.4*s,pp[1]+fz*4.4*s,1.0);
    const lat=g.S.dm?BARRIO.LANE*.75:1.7, c1p=enCalle(F,F.t-dir*6,lat), c2p=enCalle(F,F.t-dir*4.5,SW-.2);
    E.c1=per(E,gente('poli'),c1p[0],c1p[1],Math.atan2(-fx,-fz),'para'); E.c2=per(E,gente('poli'),c2p[0],c2p[1],Math.atan2(-fx,-fz),'mira'); E.c2.cruz=1;
    E.ob=obstaculo(E,c1p[0],c1p[1]);
    const G=grupo(E,F); for(let i=0;i<4;i++){ const q=enCalle(F,F.t-dir*(8.5+i*1.3),SW-.6-i*.9), lq=[(q[0]-F.x)*F.rx+(q[1]-F.z)*F.rz,(q[0]-F.x)*F.fx+(q[1]-F.z)*F.fz];
      const cn=node(G,{p:[lq[0],0,lq[1]]}); node(cn,{g:'cone',p:[0,.27,0],s:[.26,.54,.26],c:H('#ff6a1a'),...PLA}); node(cn,{g:'cyl',p:[0,.3,0],s:[.17,.07,.17],c:H('#f4f0dc'),ol:0}); node(cn,{g:'box',p:[0,.015,0],s:[.34,.03,.34],c:H('#ff6a1a'),...PLA}); }
    E.cic=0; E.st='para'; E.bl=0; return true; },
  tick(E,dt){ const V=E.pat; E.bl+=dt; const fl=1+(Math.floor(E.bl*3.4)&1); if(V.fl!==fl||!V.on){ V.fl=fl; V.on=1; vehPaint(V); }
    if(rnd()<dt/14) sPlay('radio_poli',{at:[CX+V.px,1,V.pz],v:.45});
    E.cic+=dt; const c1=E.c1; if(!vivo(c1)) { E.ob.on=false; return; }
    if(E.st==='para'&&E.cic>7){ E.st='pasa'; E.cic=0; c1.act='pasa'; E.ob.on=false; const k=E.parado; if(k&&rnd()<.7){ dice(c1,lin(TX.poli),3); } E.parado=null; }
    else if(E.st==='pasa'&&E.cic>5.5){ E.st='para'; E.cic=0; c1.act='para'; E.ob.on=true; }
    if(E.st==='para'&&!E.parado){ for(const k of BARRIO.cars){ if(k.off) continue; const ax=E.ob[0]-k.x, az=E.ob[1]-k.z, f=ax*k.hx+az*k.hz; if(f>2&&f<9&&k.v<.4){ E.parado=k; if(rnd()<.6){ k.say=pk(TX.autoPoli); k.sayT=2.6; } break; } } }
    /* vos: a pie te saludan; en vehículo, si pasás despacio todo bien, si pasás volando silbato */
    const md=Math.hypot(E.ob[0]-mdx(),E.ob[1]-mdz()), mj=window.__manejo, rid=!!(TY.ride&&ZONE);
    if(rid&&md<12){ const sp=mj&&mj.C?Math.hypot(mj.C.vx||0,mj.C.vz||0):(MOV.sp||0); E.vmax=Math.max(E.vmax||0,sp); }
    if(rid&&md>14&&E.vmax!=null){ if(E.vmax>11&&!E.multa){ E.multa=1; sPlay('silbato',{at:[CX+E.ob[0],1.5,E.ob[1]],v:.8}); dice(c1,lin(TX.poliMal),3); sus=Math.min(5,sus+1); setSus(); } else if(E.vmax<=11) dice(c1,TX.poliYo[2],2.4); E.vmax=null; }
    if(E.st==='para'&&rid&&md<10&&!E.avisa){ E.avisa=1; dice(c1,TX.poliYo[1],2.4); } if(md>20) E.avisa=0; },
  cerca(E,c){ if(!TY.ride) dice(c,TX.poliYo[0],2.4); }};
/* mate en la vereda: sillas plegables al lado de la puerta */
function silla(par,x,z,yw,col){ const s=node(par,{p:[x,0,z],r:[0,yw,0]}), C1=H(col), M=H('#9aa0a8');
  node(s,{g:'box',p:[0,.45,0],s:[.42,.035,.4],c:C1,...TEL}); node(s,{g:'box',p:[0,.72,-.2],r:[-.12,0,0],s:[.42,.36,.03],c:C1,...TEL});
  for(const sx of [-.2,.2]){ node(s,{g:'box',p:[sx,.22,.05],r:[.42,0,0],s:[.022,.5,.022],c:M,...MET}); node(s,{g:'box',p:[sx,.22,-.05],r:[-.42,0,0],s:[.022,.5,.022],c:M,...MET}); node(s,{g:'box',p:[sx,.62,-.2],r:[-.12,0,0],s:[.022,.42,.022],c:M,...MET}); } return s; }
SC.mate={w:h=>h>=15&&h<20.5?2.6:h>=9&&h<12?.8:0,lluvia:0,dur:[110,180],
  mk(E){ const F=puerta({}); if(!F) return false; E.F=F; const G=grupo(E,F), n=rnd()<.5?2:3, xs=n===2?[-1.05,1.05]:[-1.2,1.2,1.95];
    xs.forEach((x,i)=>{ const z=.25+(i===2?.45:0), yw=(x<0?.45:-.45)+(i===2?-.5:0); silla(G,x,z,yw,pk(['#2f4aa8','#c0392b','#3d5a3a','#d9a441','#6c4bd1'])); const p=W(F,x+Math.sin(yw)*.06,z+Math.cos(yw)*.06);
      const c=per(E,gente(i===0||rnd()<.6?'viejo':'adulto'),p[0],p[1],F.yaw+yw,'sienta'); c.sitY=.48/c.sp.S-c.hipY+.03; c.root.p[1]=0; });
    const tm=node(G,{p:[xs[0]+.45,0,.55]}); node(tm,{g:'l_termo',s:[1,1,1],c:H(pk(['#3d5a3a','#c0392b','#2b2d42','#d9a441'])),...MET});
    E.mate=null; E.mi=0; this.pasa(E); E.L=pk(TX.mate); E.li=0; E.lt=R(2,4); E.pt=R(18,26); return true; },
  pasa(E){ if(E.mate) sacaNodo(E.mate); const c=E.P[E.mi%E.P.length]; for(const p of E.P) p.act='sienta'; if(!vivo(c)) return; c.act='mate';
    E.mate=pega(E,c.arm[1].el,{p:[0,-c.sp.armL-.02,.035]}); node(E.mate,{g:'l_mate',r:[PI,0,0],s:[1,1,1],c:H(pk(['#8a5a2a','#3d2a1a','#c99a5b'])),...MAD}); node(E.mate,{g:'cyl',p:[0,-.13,.0],s:[.008,.12,.008],c:H('#cfd3d8'),...MET}); },
  tick(E,dt){ E.pt-=dt; if(E.pt<=0){ E.mi++; this.pasa(E); E.pt=R(18,28); }
    E.lt-=dt; if(E.lt<=0){ const c=E.P[E.li%E.P.length]; dice(c,E.L[E.li%E.L.length],3.4); c.tk=3; E.li++; E.lt=3.8; if(E.li%E.L.length===0){ E.L=pk(TX.mate); E.lt=R(8,14); } } },
  cerca(E,c){ dice(c,lin(TX.mateYo),3); }};
/* asado en la vereda: parrilla de tacho, mesa plegable y humo */
SC.asado={w:h=>(h>=12&&h<15)||(h>=20&&h<23.5)?2.2:0,lluvia:0,dur:[130,200],
  mk(E){ const F=puerta({}); if(!F) return false; E.F=F; const G=grupo(E,F), K=H('#2b2d42'), M=H('#6f7378');
    const pr=node(G,{p:[1.25,0,1.05],r:[0,.2,0]}); node(pr,{g:'cyl',p:[0,.72,0],r:[0,0,PI/2],s:[.5,.85,.5],c:K,...MET}); node(pr,{g:'box',p:[0,.86,0],s:[.84,.03,.46],c:M,...MET});
    for(let i=0;i<5;i++) node(pr,{g:'box',p:[-.3+i*.15,.9,0],s:[.11,.035,.14],c:H(i%2?'#7a2d1a':'#a0522d'),...MAD});
    for(let i=0;i<3;i++) node(pr,{g:'cylS',p:[-.25+i*.2,.9,.14],r:[0,0,PI/2],s:[.035,.16,.035],c:H('#8a3a20'),...MAD});
    E.brasa=node(pr,{g:'box',p:[0,.8,0],s:[.7,.04,.36],c:H('#ff6a1a'),ol:0,mt:5});
    for(const [x,z] of [[-.35,-.18],[.35,-.18],[-.35,.18],[.35,.18]]) node(pr,{g:'box',p:[x,.25,z],s:[.04,.55,.04],c:K,...MET});
    const ms=node(G,{p:[-1.2,0,1.0]}); node(ms,{g:'box',p:[0,.74,0],s:[1.2,.04,.6],c:H('#f4f0dc'),...PLA}); for(const sx of [-.55,.55]) for(const sz of [-.25,.25]) node(ms,{g:'box',p:[sx,.37,sz],s:[.03,.74,.03],c:M,...MET});
    for(let i=0;i<4;i++) node(ms,{g:'l_botella',p:[-.45+i*.25,.76,-.1+(i%2)*.15],s:[1,1,1],c:H(['#5a3a1a','#15101f','#2b6e3a','#c0392b'][i]),...VID});
    node(ms,{g:'box',p:[.15,.8,.12],s:[.4,.08,.22],c:H('#d9a441'),...MAD}); node(ms,{g:'cyl',p:[-.25,.78,.15],s:[.22,.03,.22],c:H('#f4f0dc'),...PLA});
    solido(E,...W(F,1.25,1.05),.55); solido(E,...W(F,-1.2,1.0),.65);
    const pa=W(F,1.3,1.75), a=per(E,gente('adulto',{top:pk(['#f4f0dc','#3d5a3a','#2b2d42'])}),pa[0],pa[1],F.yaw+PI,'asa'); E.asa=a; pega(E,a.arm[1].el,{g:'box',p:[0,-a.sp.armL-.12,.04],s:[.025,.3,.025],c:H('#cfd3d8'),...MET});
    const n=2+Math.floor(rnd()*2); for(let i=0;i<n;i++){ const q=W(F,R(-1.6,.2),R(1.6,2.1)); const c=per(E,gente(pk(['adulto','adulto','viejo','joven'])),q[0],q[1],0,'vaso'); mirar(c,...W(F,.4,1.1)); c.yaw=c.faceYaw;
      pega(E,c.arm[1].el,{g:'cyl',p:[0,-c.sp.armL-.02,.03],s:[.07,.12,.07],c:H(pk(['#c0392b','#f4f0dc','#2f4aa8'])),...PLA}); }
    E.L=pk(TX.asado); E.li=0; E.lt=R(2,4); E.ht=0; return true; },
  tick(E,dt){ const F=E.F; E.ht-=dt; if(E.ht<=0&&E.vis){ E.ht=.28; const p=W(F,1.25+R(-.2,.2),1.05); fxPuffs([CX+p[0],gy(p[0],p[1])+1.0,p[1]],1,{s:.28,T:1.8,up:1.2,sp:.25,c:FXC.hu,dr:.8,wd:.6,tag:'asado'}); }
    if(E.brasa) E.brasa.c=H(Math.sin(time*7)>.3?'#ff6a1a':'#ff8c2a');
    E.lt-=dt; if(E.lt<=0){ const c=E.li%E.L.length===1?E.asa:pk(E.P); dice(c,E.L[E.li%E.L.length],3.2); c.tk=3; E.li++; E.lt=3.8; if(E.li%E.L.length===0){ E.L=pk(TX.asado); E.lt=R(8,14); } } },
  cerca(E,c){ dice(E.asa&&vivo(E.asa)?E.asa:c,lin(TX.asadoYo),3); }};
/* fútbol en la calle: mochilas de arco y una pelota que va y viene; se corren si viene un auto */
SC.futbol={w:h=>h>=10&&h<20?2.2:0,lluvia:0,dur:[120,190],
  mk(E){ const F=vereda({lat:0,calle:sinTransito,largo:22,r:0,lejos:30}); if(!F) return false; E.F=F; const g=F.g;
    E.A=frame(F.x,F.z,g.u[0],g.u[1]); const G=grupo(E,E.A); E.G=G;
    for(const z of [-9,9]) for(const x of [-1.1,1.1]) node(G,{g:'rbox',p:[x,.17,z],s:[.3,.34,.2],c:H(pk(['#2f4aa8','#c0392b','#15101f','#3d5a3a','#ffd23f'])),...TEL});
    E.bal=node(G,{p:[0,.11,0]}); node(E.bal,{g:'sph',s:[.22,.22,.22],c:H('#f4f0dc'),...GOM}); for(const r of [[0,0,0],[PI/2,0,0],[0,0,PI/2]]) node(E.bal,{g:'sph',r,s:[.223,.06,.223],c:H('#15101f'),ol:0});
    const n=4+Math.floor(rnd()*3); E.pos=[];
    for(let i=0;i<n;i++){ const lx=R(-2.6,2.6), lz=(i%2?1:-1)*R(1,7.5), p=W(E.A,lx,lz); const c=per(E,gente('chico'),p[0],p[1],0,'juega'); c.act0='juega'; c.hz=[lx,lz]; c.eq=i%2; c.spK=1.25; E.pos.push(c); }
    E.b={x:0,z:0,h:0,from:null,to:null,t:0,T:0,hold:E.P[0],ht:R(.6,1.4)}; E.pausa=0; E.libre=0; return true; },
  bw(E){ return W(E.A,E.b.x,E.b.z); },
  loc(E,x,z){ const A=E.A; return [(x-A.x)*A.rx+(z-A.z)*A.rz,(x-A.x)*A.fx+(z-A.z)*A.fz]; },
  tick(E,dt){ const A=E.A, b=E.b;
    /* ¿viene un auto? */ let viene=false; const pb=this.bw(E); for(const k of BARRIO.cars) if(!k.off&&Math.hypot(k.x-pb[0],k.z-pb[1])<22) viene=true;
    if(TY.ride&&ZONE&&Math.hypot(mdx()-pb[0],mdz()-pb[1])<20) viene=true;
    if(viene&&!E.pausa){ E.pausa=1; E.libre=0; dice(pk(E.P),lin(TX.auto),2.2); for(const c of E.P){ if(!vivo(c)) continue; const l=c.hz[0]>0?SW+1.1:-SW-1.1, q=W(A,l,c.hz[1]); ir(c,q[0],q[1],1.6); c.act='juega'; } b.hold=null; if(!b.yo) b.to=null; b.vx=0; b.fetch=null; }
    if(E.pausa){ if(!viene){ E.libre+=dt; if(E.libre>2){ E.pausa=0; for(const c of E.P){ const q=W(A,c.hz[0],c.hz[1]); ir(c,q[0],q[1],1.2); } b.x=0; b.z=0; b.hold=pk(E.P); b.ht=1.5; } } else E.libre=0; }
    else if(b.hold){ const c=b.hold; if(!vivo(c)){ b.hold=null; } else { const p=pos(c), l=[(p[0]-A.x)*A.rx+(p[1]-A.z)*A.rz,(p[0]-A.x)*A.fx+(p[1]-A.z)*A.fz], fy=c.yaw-A.yaw;
        b.x=l[0]+Math.sin(fy)*.38; b.z=l[1]+Math.cos(fy)*.38; b.h=0; b.ht-=dt;
        if(b.ht<=0){ /* patea: a un compañero o al arco */ const arco=rnd()<.22, tg=arco?[R(-.9,.9),c.eq?-9.3:9.3]:(()=>{ const o=E.P.filter(q=>q!==c&&vivo(q)); return o.length?(q=>{ const qp=pos(q); return [(qp[0]-A.x)*A.rx+(qp[1]-A.z)*A.rz+R(-.8,.8),(qp[0]-A.x)*A.fx+(qp[1]-A.z)*A.fz+R(-.8,.8)]; })(pk(o)):[0,0]; })();
          c.act='patea'; c.kt=0; b.from=[b.x,b.z]; b.to=tg; b.t=0; b.T=Math.max(.35,Math.hypot(tg[0]-b.x,tg[1]-b.z)/9); b.arco=arco; b.hold=null; c.faceYaw=A.yaw+Math.atan2(tg[0]-b.x,tg[1]-b.z);
          sPlay('golpe_piso',{at:[CX+pb[0],.2,pb[1]],v:.25,r:1.6}); if(rnd()<.3){ dice(c,lin(TX.futbol),1.8); c.tk=1.5; }
          const pl=this.loc(E,mdx(),mdz()); if(!arco&&!TY.ride&&ZONE&&Math.abs(pl[0])<SW+1&&Math.abs(pl[1])<9.5&&Math.hypot(pl[0]-b.x,pl[1]-b.z)<12&&rnd()<.3&&!E.pausa){ b.to=[pl[0]+R(-.4,.4),pl[1]+R(-.4,.4)]; b.T=Math.max(.35,Math.hypot(b.to[0]-b.x,b.to[1]-b.z)/9); b.aYo=1; c.faceYaw=A.yaw+Math.atan2(b.to[0]-b.x,b.to[1]-b.z); dice(c,lin(TX.paseYo),2); }
          else if(!arco){ let rc=null, rd=1e9; for(const q of E.P){ if(q===c||!vivo(q)) continue; const qp=pos(q), ql=[(qp[0]-A.x)*A.rx+(qp[1]-A.z)*A.rz,(qp[0]-A.x)*A.fx+(qp[1]-A.z)*A.fz], d=Math.hypot(ql[0]-tg[0],ql[1]-tg[1]); if(d<rd){ rd=d; rc=q; } }
            if(rc){ const q=W(A,cl(tg[0],-SW+.6,SW-.6),cl(tg[1],-8.5,8.5)); ir(rc,q[0],q[1],1.5); b.rc=rc; } } } } }
    if(b.to&&!b.hold){ b.t+=dt; const k=Math.min(1,b.t/b.T); b.x=lerp(b.from[0],b.to[0],k); b.z=lerp(b.from[1],b.to[1],k); b.h=Math.abs(Math.sin(k*PI))*Math.min(1.2,b.T*.9);
      if(k>=1&&(b.aYo||b.yo&&!b.arco)){ b.to=null; b.aYo=0; b.yo=0; b.lt=0; b.rc=null; }
      else if(k>=1){ b.to=null; if(b.arco&&b.yo){ b.yo=0; E.goles=(E.goles||0)+1; const c=pk(E.P.filter(vivo)); if(c){ dice(c,lin(TX.golYo),2.6); c.tk=2.2; } for(const q of E.P) if(vivo(q)&&rnd()<.6){ q.act='grita'; q.wk=1; setTimeout(()=>{ if(q.act==='grita') q.act='juega'; },2500); } if(E.goles===1) premio({rep:.06,xp:5,fama:1}); sPlay('golpe_piso',{at:[CX+pb[0],.2,pb[1]],v:.2}); b.x=0; b.z=0; b.hold=pk(E.P.filter(vivo))||null; b.ht=2.5; }
        else if(b.arco){ const c=pk(E.P); dice(c,lin(TX.gol),2.2); c.tk=2; sPlay('golpe_piso',{at:[CX+pb[0],.2,pb[1]],v:.2}); b.x=0; b.z=0; b.hold=pk(E.P.filter(vivo))||null; b.ht=2.5; }
        else { b.hold=b.rc&&vivo(b.rc)?b.rc:pk(E.P.filter(vivo))||null; b.ht=R(.5,1.6); } b.rc=null; } }
    if(!E.pausa&&!b.hold&&!b.to){ b.lt=(b.lt||0)+dt; if(b.lt>3&&!b.fetch){ let q=null, qd=1e9; for(const c of E.P){ if(!vivo(c)) continue; const p=pos(c), d=Math.hypot(p[0]-pb[0],p[1]-pb[1]); if(d<qd){ qd=d; q=c; } } if(q){ b.fetch=q; ir(q,pb[0],pb[1],1.8); } }
      if(b.fetch){ const p=pos(b.fetch); if(!vivo(b.fetch)) b.fetch=null; else if(Math.hypot(p[0]-pb[0],p[1]-pb[1])<.8){ b.hold=b.fetch; b.fetch=null; b.ht=R(.6,1.2); b.lt=0; b.fetch=null; } } }
    if(!E.pausa) for(const c of E.P){ if(!vivo(c)||c===b.hold||c===b.rc||c===b.fetch||c.path.length) continue; if(rnd()<dt/3.5){ c.hz=[cl(c.hz[0]+R(-1.5,1.5),-SW+.8,SW-.8),cl(c.hz[1]+R(-2,2),-8,8)]; const q=W(A,c.hz[0],c.hz[1]); ir(c,q[0],q[1],1.25); } else { const bp=this.bw(E); mirar(c,bp[0],bp[1]); } }
    E.bal.p=[b.x,.11+b.h,b.z]; E.bal.r=[time*(b.to?9:2),0,0]; }};
/* mudanza: un flete en la puerta y gente llevando cajas */
SC.mudanza={w:h=>h>=8&&h<18?1.4:0,lluvia:.2,dur:[140,220],
  mk(E){ const dir=pk([1,-1]), L=VSPEC.flete?VSPEC.flete.L:5.2, lat=SW-.95, dcOf=F=>(F.x-F.g.P[0])*F.g.u[0]+(F.z-F.g.P[1])*F.g.u[1];
    const F=puerta({porton:1,chk:F=>{ const ct=dcOf(F)+dir*(L/2-.8); return sinAutos([-.5,-.25,0,.25,.5].map(k=>enCalle(F,ct+k*L,lat)),3.0); }}); if(!F) return false; E.F=F; const G=grupo(E,F), g=F.g, dc=dcOf(F);
    const ct=dc+dir*(L/2-.8), cp=enCalle(F,ct,lat); E.fl=auto(E,'flete',cp[0],cp[1],Math.atan2(g.u[0]*dir,g.u[1]*dir),{s:rnd()}); for(const s of [-.33,0,.33]) solido(E,cp[0]+g.u[0]*L*s,cp[1]+g.u[1]*L*s,1.05);
    E.pa=[]; E.pb=[]; const box=(arr,x,z,i)=>{ const b=node(G,{g:'box',p:[x+(i%2)*.42-.21,.17+Math.floor(i/2)*.31,z],r:[0,R(-.15,.15),0],s:[.4,.3,.36],c:C.card,...CAR}); arr.push(b); return b; };
    const ax=((cp[0]-F.x)*F.rx+(cp[1]-F.z)*F.rz)-dir*(L/2-.6); E.ax=cl(ax,-1.6,1.6); for(let i=0;i<8;i++) box(E.pa,E.ax,1.75,i); E.G=G; E.box=box;
    node(G,{g:'rbox',p:[E.ax+(E.ax>0?-1.1:1.1),.95,1.55],s:[.85,1.9,.22],c:H(pk(['#8a2d4f','#2f4aa8','#3d5a3a'])),...TEL});        // el colchón parado
    node(G,{g:'box',p:[E.ax>0?-1.4:1.4,.5,.45],s:[.6,1.0,.55],c:H('#e8e4da'),...PLA});                                              // el lavarropas
    E.n=0; const n=2+(rnd()<.5?1:0); for(let i=0;i<n;i++){ const q=W(F,E.ax+R(-.4,.4),1.4+R(0,.4)); const c=per(E,gente(pk(['adulto','joven'])),q[0],q[1],0,'parado'); c.paso=i*2.2; c.st=0; }
    E.lt=R(3,6); return true; },
  tick(E,dt){ const F=E.F;
    for(const c of E.P){ if(!vivo(c)) continue; if(c.paso>0){ c.paso-=dt; continue; } if(c.path.length) continue;
      if(c.st===0){ if(!E.pa.length){ c.act='habla'; continue; } const b=E.pa.pop(); sacaNodo(b); c.held=true; c.carry.g='box'; c.carry.c=C.card; c.carry.lines=0; c.carry.bands=0; c.carryS=[.4,.3,.36]; c.carry.vis=true; c.act='lleva';
        const q=W(F,R(-.3,.3),.2); ir(c,q[0],q[1],.8); c.st=1; }
      else if(c.st===1){ c.held=false; c.carry.vis=false; E.box(E.pb,.95,.05,E.pb.length); sPlay('caja',{at:[c.root.p[0],.4,c.root.p[2]],v:.5}); c.act='parado'; const q=W(F,E.ax+R(-.4,.4),1.35); ir(c,q[0],q[1],.95); c.st=0; c.paso=R(.5,2); } }
    E.lt-=dt; if(E.lt<=0){ const c=pk(E.P); dice(c,lin(TX.mudanza),3); E.lt=R(6,11); } },
  cerca(E,c){ dice(c,lin(TX.mudanzaYo),2.8); }};
/* el cartonero con su carro, por la orilla de la calle */
SC.carton={w:h=>h>=17||h<1?1.7:h>=8?.7:.2,lluvia:.3,dur:[100,160],
  mk(E){ const F=vereda({lat:SW-2.1,largo:40,r:0,calle:manoUnica}); if(!F) return false; E.F=F; const g=F.g, dir=pk([1,-1]), t1=cl(F.t+dir*R(40,60),FZ+2,g.len-FZ-2);
    E.ruta=enCalle(F,t1,SW-2.1); E.dir=[g.u[0]*dir,g.u[1]*dir]; const c=per(E,gente('adulto',{top:pk(['#6b5a45','#3d5a3a','#8f9bb3']),hat:'cap',hatc:'#3a3545'}),F.x,F.z,Math.atan2(E.dir[0],E.dir[1]),'empuja'); E.c=c;
    const ca=node(cscene,{p:[0,0,0]}); E.N.push(ca); E.ca=ca; const Wd=H('#8a6a48'), K=H('#2b2d42');
    node(ca,{g:'box',p:[0,.55,0],s:[.95,.04,1.25],c:Wd,...MAD}); for(const sx of [-.47,.47]) node(ca,{g:'box',p:[sx,.75,0],s:[.03,.4,1.25],c:Wd,...MAD}); node(ca,{g:'box',p:[0,.75,-.62],s:[.95,.4,.03],c:Wd,...MAD});
    for(let i=0;i<6;i++) node(ca,{g:'box',p:[R(-.25,.25),.68+i*.11,R(-.35,.3)],r:[0,R(-.3,.3),0],s:[.6,.08,.7],c:i%2?C.card:H('#b88a50'),...CAR});
    node(ca,{g:'box',p:[0,1.0,.42],s:[.5,.5,.3],c:H('#e8e4da'),...TEL});
    E.rd=[-1,1].map(s=>{ const w=node(ca,{p:[s*.52,.3,-.15]}); node(w,{g:'cyl',r:[0,0,PI/2],s:[.6,.06,.6],c:K,...GOM}); return w; });
    for(const sx of [-.3,.3]) node(ca,{g:'box',p:[sx,.85,.82],r:[-.5,0,0],s:[.04,.04,.55],c:K,...MET}); node(ca,{g:'box',p:[0,.98,1.02],s:[.7,.04,.04],c:K,...MET});
    ir(c,...E.ruta,.62); E.stop=R(10,18); return true; },
  tick(E,dt){ const c=E.c; if(!vivo(c)) return; const p=pos(c), f=E.dir;
    E.stop-=dt; if(E.stop<=0&&c.path.length){ E.sv=c.path; c.path=[]; c.act='agacha'; E.par=R(3,5); E.stop=R(14,24); if(rnd()<.5) dice(c,lin(TX.carton),3); }
    if(E.par>0){ E.par-=dt; if(E.dio&&E.dio>time-3) mirar(c,mdx(),mdz()); if(E.par<=0){ c.path=E.sv||[]; c.act='empuja'; } }
    if(!c.path.length&&!(E.par>0)) E.fin=1;
    const x=p[0]+f[0]*1.15, z=p[1]+f[1]*1.15; E.ca.p=[CX+x,gy(x,z),z]; E.ca.r=[0,Math.atan2(f[0],f[1]),0]; const mv=c.path.length?.62*dt*1.4:0; for(const w of E.rd) w.r[0]+=mv/.3; E.x=p[0]; E.z=p[1]; },
  cerca(E,c){ dice(c,lin(TX.carton),2.8); }};
/* vendedores ambulantes: pastelitos, chipá, pochoclo o pan casero */
SC.venta={w:h=>h>=9&&h<20?1.5:0,lluvia:0,dur:[90,150],
  mk(E){ const F=vereda({lat:FZ-1.0,largo:40}); if(!F) return false; E.F=F; const g=F.g, dir=pk([1,-1]), t1=cl(F.t+dir*R(35,55),FZ+2,g.len-FZ-2); E.ruta=enCalle(F,t1,FZ-1.0);
    E.k=pk(Object.keys(TX.venta)); const c=per(E,gente(pk(['adulto','viejo']),{top:pk(['#f4f0dc','#ffd23f','#2ec4b6'])}),F.x,F.z,0,'vende'); E.c=c;
    if(E.k==='pocho'){ const ca=node(cscene,{}); E.N.push(ca); E.ca=ca; node(ca,{g:'box',p:[0,.95,0],s:[.6,.7,.5],c:H('#ff4d6d'),...PLA}); node(ca,{g:'box',p:[0,1.12,0],s:[.5,.35,.42],c:H('#fff3c2'),...VID}); node(ca,{g:'box',p:[0,1.34,0],s:[.62,.06,.52],c:H('#ffd23f'),...PLA});
      for(const sx of [-.32,.32]) node(ca,{g:'cyl',p:[sx,.18,0],r:[0,0,PI/2],s:[.34,.05,.34],c:H('#2b2d42'),...GOM}); node(ca,{g:'box',p:[0,1.75,0],s:[.03,.8,.03],c:H('#cfd3d8'),...MET}); node(ca,{g:'cone',p:[0,2.2,0],s:[1.1,.32,1.1],c:H('#2ec4b6'),...TEL}); c.act='empuja'; }
    else { const b=pega(E,c.root,{p:[0,.98/c.sp.S,.32/c.sp.S],s:[1/c.sp.S,1/c.sp.S,1/c.sp.S]}); node(b,{g:'box',s:[.5,.12,.34],c:H('#c99a5b'),...MAD}); node(b,{g:'box',p:[0,.07,0],s:[.46,.02,.3],c:H('#f4f0dc'),...TEL});
      for(let i=0;i<6;i++) node(b,{g:E.k==='chipa'?'sph':'box',p:[-.16+(i%3)*.16,.1,-.07+Math.floor(i/3)*.14],s:E.k==='chipa'?[.08,.06,.08]:[.11,.04,.09],c:H(E.k==='pan'?'#d9a441':'#e8b45a'),...MAD}); }
    ir(c,...E.ruta,.7); E.gt=R(1,3); return true; },
  tick(E,dt){ const c=E.c; if(!vivo(c)) return; E.gt-=dt; if(E.gt<=0&&!(E.par>0)){ dice(c,lin(TX.venta[E.k]),3); c.tk=2.5; E.gt=R(7,11); }
    if(E.par>0){ E.par-=dt; mirar(c,mdx(),mdz()); if(E.par<=0) c.path=E.sv||[]; }
    if(!c.path.length&&!(E.par>0)) E.fin=1; const p=pos(c); E.x=p[0]; E.z=p[1];
    if(E.ca){ const y=c.yaw; E.ca.p=[CX+p[0]+Math.sin(y)*.75,gy(p[0],p[1]),p[1]+Math.cos(y)*.75]; E.ca.r=[0,y,0]; } },
  cerca(E,c){ dice(c,lin(TX.ventaYo),2.8); }};

/* ---------- vos en la escena: E para meterte (Facu, diciembre 2026: «más interacción») ----------
   Cada escena dice qué se puede hacer cerca tuyo (act: {lab, d}) y qué pasa (haz). Lo que se gana sale de premio(): la
   reputación y la fama de confianza que da la calle tienen tope por día, así no se vuelve una canilla libre. */
const dYo=(x,z)=>Math.hypot(x-mdx(),z-mdz());
function cerca1(E,r,f){ let b=null, bd=r; for(const c of E.P){ if(!vivo(c)||(f&&!f(c))) continue; const p=pos(c), d=dYo(p[0],p[1]); if(d<bd){ bd=d; b=c; } } return b?{c:b,d:bd}:null; }
function dia(){ if(!CL.dia||CL.dia.d!==CLK.day) CL.dia={d:CLK.day,rep:0,fama:0,ped:0}; return CL.dia; }
function premio(o){ const D=dia(), r={};
  if(o.rep){ const v=Math.min(o.rep,Math.max(0,.5-D.rep)); if(v>0){ TYC.rep(v); D.rep+=v; r.rep=v; } }
  if(o.fama&&window.__caminos&&__caminos.fama){ const v=Math.min(o.fama,Math.max(0,6-D.fama)); if(v>0){ __caminos.fama('con',v); D.fama+=v; r.fama=v; } }
  if(o.xp) gainXP(o.xp); if(o.plata){ money+=o.plata; bump(); sfx.coin(0); r.plata=o.plata; } if(o.hp||o.en) vitEat(o.hp||0,o.en||0);
  CL.log.push(['premio',JSON.stringify(o)]); return r; }
const yo=t=>toast('Vos: «'+gx(t)+'»',false,2600);
const encara=(E,c)=>{ for(const p of (c?[c]:E.P)) if(vivo(p)){ const q=pos(p); p.faceYaw=Math.atan2(mdx()-q[0],mdz()-q[1]); } };
function flecha(E){ const g=node(cscene,{vis:false}); E.N.push(g); const a=node(g,{p:[0,2.8,0]}), Y=H('#ffd23f'); node(a,{g:'box',p:[0,.36,0],s:[.16,.46,.16],c:Y}); node(a,{g:'cone',p:[0,0,0],r:[PI,0,0],s:[.42,.36,.42],c:Y}); return {g,a}; }
function flechaEn(f,x,z){ f.g.vis=x!=null; if(x==null) return; f.g.p=[CX+x,gy(x,z),z]; f.a.r[1]=time*2.2; f.a.p[1]=2.8+Math.sin(time*3)*.15; }

/* charla: te sumás; a veces te encargan algo */
SC.charla.act=function(E){ if(E.yo) return null; const n=cerca1(E,2.3); return n&&{lab:'Sumarte a la charla',d:n.d}; };
SC.charla.haz=function(E){ E.yo=1; encara(E); yo(lin(TX.hola)); E.L=pk(TX.charlaYo).slice(); E.li=0; E.lt=.6; E.tk2=E.L.length*3.6+1.5; premio({rep:.04,xp:3});
  const D=dia(); if(D.ped<1&&PH.list.length<6&&rnd()<.45){ D.ped++; E.ped=E.tk2; } };
/* previa: cambiar el tema, tomar algo o pedir que bajen */
SC.previa.act=function(E){ const dp=dYo(...W(E.F,.55,.15)), n=cerca1(E,2.3); if(dp<1||dp<1.9&&(!n||dp<n.d)) return {lab:'Pedir otro tema',k:'tema',d:dp}; if(!n) return null;
  const tarde=hora()<6; if(tarde&&!E.bajo) return {lab:'Pedir que bajen la música',k:'bajar',d:n.d,c:n.c}; if(!E.tomo) return {lab:'Tomar algo con los pibes',k:'tomar',d:n.d,c:n.c}; return null; };
SC.previa.haz=function(E,A){ if(A.k==='tema'){ if(time<(E.temaT||0)) return; E.temaT=time+3; E.est=1-(E.est||0); MU.b=0; const c=pk(E.P.filter(vivo)); if(c) dice(c,TX.tema[E.est?0:1],2.8); for(const p of E.P) if(vivo(p)&&rnd()<.75) p.act='baila'; sPlay('toque',{v:.5}); }
  else if(A.k==='tomar'){ E.tomo=1; encara(E,A.c); dice(A.c,lin(TX.tomar),3); premio({en:10,hp:-3,rep:.02}); toast('Un fernet con coca tibio: +10 de energía, −3 de vida',false,3200); }
  else { E.bajo=1; encara(E,A.c); yo('¿Le pueden bajar un poquito? Mañana se labura.'); if(rnd()<.6){ E.vk=.4; dice(A.c,lin(TX.bajarSi),3); premio({rep:.06,fama:1}); } else { E.vk=1.2; dice(A.c,lin(TX.bajarNo),3); } } };
/* paseo: acariciar al perro */
SC.perro.act=function(E){ if((E.acT||0)>time) return null; const D=E.d, d=dYo(D.x,D.z); return d<1.9?{lab:'Acariciar a '+D.nom,d}:null; };
SC.perro.haz=function(E){ const D=E.d; E.acT=time+8; D.feliz=3.5; D.olf=0; E.esT=3.5; guau(D,1); encara(E,E.c); dice(E.c,lin(TX.caricia),3); if(!E.acar){ E.acar=1; premio({en:4,rep:.02}); } };
/* perro suelto: la chapita dice dónde vive; si lo llevás, el dueño te lo agradece */
SC.suelto.act=function(E){ const D=E.d, d=dYo(D.x,D.z); if(d>1.9) return null; if(!E.q) return {lab:'Leer la chapita de '+D.nom,d}; if(E.q.perdio) return {lab:'Llamar a '+D.nom,d}; return (E.acT||0)>time?null:{lab:'Acariciar a '+D.nom,k:'acar',d}; };
SC.suelto.haz=function(E,A){ const D=E.d; D.feliz=3; guau(D,1); E.acT=time+6;
  if(!E.q){ const h=BARRIO.home, L=BARRIO.doors.filter(q=>!q.gate&&!(h&&Math.hypot(h.x-q.x,h.z-q.z)<12)&&Math.hypot(q.x-D.x,q.z-D.z)>25&&Math.hypot(q.x-D.x,q.z-D.z)<80);
    const q=pk(L); if(!q){ toast('La chapita está borrada. Solo se lee «'+D.nom+'».'); return; }
    E.q={door:q,t:0,f:flecha(E)}; toast(TX.chapita.replace('{n}',D.nom).replace('{a}',addrOf(q)),false,5200); CL.log.push(['chapita',D.nom]); }
  else if(E.q.perdio){ E.q.perdio=0; } };
SC.suelto.qTick=function(E,dt,md){ const D=E.d, q=E.q, dr=q.door, dp=[dr.x+dr.nx*1.1,dr.z+dr.nz*1.1]; q.t+=dt; E.T=Math.max(E.T,E.age+30);
  if(q.fin){ flechaEn(q.f); perroAnda(D,q.ow[0]+dr.nx*.4,q.ow[1]+dr.nz*.4,2.6,dt); q.ft+=dt; if(q.ft>12) E.fin=1; return; }
  flechaEn(q.f,dr.x,dr.z);
  const dd=Math.hypot(D.x-dp[0],D.z-dp[1]);
  if(dd<5&&md<7){ q.fin=1; q.ft=0; const w=dp; const o=per(E,gente(pk(['adulto','viejo','adulto'])),w[0],w[1],0,'habla'); mirar(o,D.x,D.z); o.yaw=o.faceYaw; q.ow=w; E.dueno=o; D.feliz=8; guau(D,2);
    dice(o,lin(TX.dueno,D.nom),4); const pl=Math.round(R(15,30)); premio({plata:pl,rep:.15,fama:2,xp:8}); toast('Le devolviste '+D.nom+' a su casa: +$'+pl+' y el barrio te tiene más confianza',false,4200); CL.log.push(['devuelto',D.nom]); return; }
  if(md>30){ if(!q.perdio){ q.perdio=1; toast(D.nom+' se quedó atrás. Volvé a buscarlo.',true,3000); } if(D.olf<=0) D.olf=2; perroAnda(D,D.x,D.z,0,dt); }
  else if(!q.perdio){ const a=cam.yaw, tx=mdx()+sin(a)*1.1+cos(a)*.9, tz=mdz()+cos(a)*1.1-sin(a)*.9; perroAnda(D,tx,tz,md>4?4.3:1.6,dt); }
  else perroAnda(D,D.x,D.z,0,dt);
  if(q.t>300){ toast(D.nom+' se cansó de dar vueltas y se fue solo para su casa.',false,3200); flechaEn(q.f); E.q=null; E.sigue=0; E.ya=1; E.fin=1; } };
/* choque: calmar los ánimos */
SC.choque.act=function(E){ if(E.ph!==0||E.calma) return null; const n=cerca1(E,2.4,c=>c===E.c1||c===E.c2); return n&&{lab:'Calmar los ánimos',d:n.d}; };
SC.choque.haz=function(E){ E.calma=1; yo(lin(TX.calmaYo)); E.li=0; E.lt=1.4; for(const c of [E.c1,E.c2]) if(vivo(c)){ c.act='habla'; c.angry=false; } premio({rep:.1,fama:2,xp:4}); toast('Se calmaron: el barrio lo vio',false,2600); };
/* control: mostrar los papeles (si te tenían en la mira, baja la sospecha) */
SC.control.act=function(E){ if(E.papeles) return null; const n=cerca1(E,2.4); return n&&{lab:'Mostrar los papeles',d:n.d,c:n.c}; };
SC.control.haz=function(E,A){ E.papeles=1; encara(E,A.c); yo('Buenas, oficial. Acá tiene.'); if(sus>0){ sus=Math.max(0,sus-1); setSus(); dice(A.c,lin(TX.papelesSus),3.4); toast('Colaboraste: bajó la sospecha',false,2600); } else { dice(A.c,lin(TX.papeles),3); premio({xp:2}); } };
/* mate: te convidan uno (es el buff del mate de tu casa, más corto) */
SC.mate.act=function(E){ if(E.yo) return null; const n=cerca1(E,2.4); return n&&{lab:'Aceptar un mate',d:n.d}; };
SC.mate.haz=function(E){ E.yo=1; const c=E.P.find(p=>p.act==='mate'&&vivo(p))||pk(E.P.filter(vivo)); encara(E); if(c){ dice(c,lin(TX.mateDa),3.2); c.tienemate=false; setTimeout(()=>{ c.tienemate=true; },4000); }
  sPlay('sorbo',{v:.7}); if(!buffOn('mate')||BUFF.mate<absMin()+90) setBuff('mate',90); premio({en:10,rep:.05,fama:1}); toast('Mate de vereda: imprimís más rápido un rato · +10 de energía',false,3400); E.L=pk(TX.mateChisme); E.li=0; E.lt=4; };
/* asado: un choripán y el aplauso para el asador */
SC.asado.act=function(E){ const n=cerca1(E,2.6); if(!n) return null; if(!E.yo) return {lab:'Aceptar un choripán',d:n.d}; if(!E.apl) return {lab:'Aplaudir al asador',k:'apl',d:n.d}; return null; };
SC.asado.haz=function(E,A){ const a=E.asa&&vivo(E.asa)?E.asa:pk(E.P.filter(vivo)); encara(E,a);
  if(A.k==='apl'){ E.apl=1; yo(lin(TX.aplauso)); for(const c of E.P) if(vivo(c)&&c!==a){ c.act='grita'; c.wk=1; setTimeout(()=>{ if(c.act==='grita') c.act='vaso'; },2600); } if(a) setTimeout(()=>dice(a,lin(TX.asadorOrg),3.4),900); premio({rep:.04}); return; }
  E.yo=1; if(a) dice(a,lin(TX.chori),3.2); sPlay('sorbo',{v:.3,r:.7}); premio({hp:25,en:15,rep:.04}); toast('Choripán de vereda: +25 de vida, +15 de energía',false,3200); };
/* fútbol: si la pelota te queda cerca, la pateás para donde mirás (hacia un arco es gol) */
SC.futbol.act=function(E){ const b=E.b; if(E.pausa||b.to) return null; const p=this.bw(E), d=dYo(p[0],p[1]); return d<1.7?{lab:E.goles?'Patear otra vez':'Patear la pelota',d}:null; };
SC.futbol.haz=function(E){ const A=E.A, b=E.b, a=cam.yaw, f=[-sin(a),-cos(a)], dx=f[0]*A.rx+f[1]*A.rz, dz=f[0]*A.fx+f[1]*A.fz, l=Math.hypot(dx,dz)||1, ux=dx/l, uz=dz/l;
  let tg=null, arco=false; if(Math.abs(uz)>.15){ const zg=uz>0?9:-9, t=(zg-b.z)/uz; if(t>0&&t<15){ const xg=b.x+ux*t; if(Math.abs(xg)<1.0){ arco=true; tg=[xg,zg+(uz>0?.3:-.3)]; } } }
  if(!tg) tg=[cl(b.x+ux*9,-SW+.6,SW-.6),cl(b.z+uz*9,-8.5,8.5)];
  if(b.hold){ b.hold=null; } b.fetch=null; b.from=[b.x,b.z]; b.to=tg; b.t=0; b.T=Math.max(.35,Math.hypot(tg[0]-b.x,tg[1]-b.z)/10); b.arco=arco; b.yo=1; b.rc=null; b.lt=0;
  const pb=this.bw(E); sPlay('golpe_piso',{at:[CX+pb[0],.2,pb[1]],v:.35,r:1.5}); if(!arco){ const c=pk(E.P.filter(vivo)); if(c&&rnd()<.6) dice(c,lin(TX.patearYo),2); } CL.log.push(['patea',arco?1:0]); };
/* mudanza: ayudar a llevar cajas (en la mano, como las tuyas); cada tres, una propina */
SC.mudanza.act=function(E){ if(TY.ride) return null; const F=E.F;
  if(!E.yoCaja){ if(!E.pa.length||(E.yoN||0)>=6) return null; const d=dYo(...W(F,E.ax,1.75)); return d<2?{lab:E.yoN?'Llevar otra caja':'Ayudar con la mudanza',k:'agarra',d}:null; }
  const d=dYo(...W(F,0,.25)); return d<2.1?{lab:'Dejar la caja en la puerta',k:'deja',d}:null; };
SC.mudanza.haz=function(E,A){ const F=E.F;
  if(A.k==='agarra'){ const b=E.pa.pop(); if(!b) return; sacaNodo(b); E.yoCaja=1; window.__CLBOX=1; sfx.p('caja_agarra'); if(!E.yoN){ const c=pk(E.P.filter(vivo)); if(c){ encara(E,c); dice(c,lin(TX.mudAyuda),3); } } return; }
  E.yoCaja=0; window.__CLBOX=0; E.box(E.pb,.95,.05,E.pb.length); sfx.p('caja_deja'); E.yoN=(E.yoN||0)+1;
  if(E.yoN%3===0){ const c=pk(E.P.filter(vivo)); if(c){ encara(E,c); dice(c,lin(TX.mudPaga),3.2); } premio({plata:15,rep:E.yoN===3?.12:.04,fama:E.yoN===3?2:0,xp:6}); toast('+$15 por ayudar con la mudanza',false,2600); } };
/* cartonero: unas monedas */
SC.carton.act=function(E){ if(E.dio||money<2) return null; const n=cerca1(E,2.4); return n&&{lab:'Darle unas monedas ($2)',d:n.d}; };
SC.carton.haz=function(E){ const c=E.c; E.dio=time; money-=2; bump(); sfx.coin(0); if(c.path.length){ E.sv=c.path; c.path=[]; } c.act='parado'; E.par=3; dice(c,lin(TX.cartonGracias),3.2); premio({rep:.05,fama:1}); };
/* vendedor: comprar (cada cosa con lo suyo) */
const COMPRA={pastel:{hp:8,en:12},chipa:{hp:10,en:10},pocho:{hp:4,en:16},pan:{hp:12,en:8}};
SC.venta.act=function(E){ if((E.compro||0)>=2) return null; const n=cerca1(E,2.4); return n&&{lab:'Comprar '+TX.compra[E.k]+' ($3)',d:n.d}; };
SC.venta.haz=function(E){ const c=E.c; if(money<3){ toast('No te alcanza: son $3',true); sfx.no(); return; } money-=3; bump(); sfx.coin(0); E.compro=(E.compro||0)+1;
  if(c.path.length){ E.sv=c.path; c.path=[]; } E.par=3; dice(c,lin(TX.compraYo),3); const q=COMPRA[E.k]; premio(Object.assign({},q,E.compro===1?{rep:.02}:{})); toast('Compraste '+TX.compra[E.k]+': +'+q.hp+' de vida, +'+q.en+' de energía',false,3000); };
/* la charla del mate y la de la charla con vos: el tic de cada una ya las dice; el pedido llega cuando terminan de hablar */
{ const t0=SC.charla.tick; SC.charla.tick=function(E,dt){ t0.call(this,E,dt); if(E.ped>0){ E.ped-=dt; if(E.ped<=0){ E.ped=0; const c=pk(E.P.filter(vivo)); if(c&&PH.list.length<6){ const o=mkPh(false); if(o){ dice(c,lin(TX.pedidoYo),3.4); phNew(o); CL.log.push(['pedido',o.nick]); } } } } }; }
{ const t0=SC.mudanza.tick; SC.mudanza.tick=function(E,dt){ t0.call(this,E,dt); if(E.yoCaja&&(TY.ride||dYo(E.F.x,E.F.z)>40)){ E.yoCaja=0; window.__CLBOX=0; toast('Dejaste la caja de la mudanza en el piso',true,2400); } }; }

/* el enganche con las acciones del juego (E) */
function miAct(){ CL.ac=null; if(!ZONE||!started||TY.ride||!TUT.done) return null; let best=null, bd=1e9;
  for(const E of CL.S){ if(E.roto||E.yendo) continue; const s=SC[E.tipo]; if(!s.act) continue; let a=null; try{ a=s.act.call(s,E); }catch(e){ a=null; } if(a&&a.d<bd){ bd=a.d; best=a; a.E=E; } }
  CL.ac=best; return best?'cl_act':null; }
{ const za=TYC.zoneAct; TYC.zoneAct=function(){ const a=za.call(TYC); if(a) return a; return miAct(); }; }
TYC.lab.cl_act=()=>CL.ac?CL.ac.lab:'';
{ const pa=phAct; phAct=function(a){ if(a!=='cl_act') return pa(a); const A=CL.ac; if(A&&CL.S.includes(A.E)&&!A.E.roto&&!A.E.yendo){ const s=SC[A.E.tipo]; try{ s.haz.call(s,A.E,A); }catch(e){ console.warn('calle',e); CL.log.push(['error','haz',String(e)]); } CL.hizo[A.E.tipo]=(CL.hizo[A.E.tipo]||0)+1; CL.log.push(['haz',A.E.tipo,A.k||'']); } return true; }; }
CL.est=()=>({money,sus,rep:+TY.rep.toFixed(3),hp:TY.hp,en:TY.en,mate:buffOn('mate'),ped:PH.list.length,caja:!!window.__CLBOX,dia:dia()}); CL.sus=n=>{ sus=n; setSus(); }; CL.vida=(h,e)=>{ TY.hp=h; TY.en=e; };
CL.hizo={}; CL.miAct=miAct; CL.haz=()=>phAct('cl_act'); CL.premio=premio;
CL.SC=SC;

/* ---------- el director ---------- */
function bloqueado(){ return !started||!ZONE||!TUT.done||(window.__intro&&__intro.on)||TR.cf||TR.ch||(window.__glock&&__glock.M&&__glock.M())||(typeof G!=='undefined'&&G.on); }
function elegir(){ const h=hora(), ll=lluvia(), L=[]; let tot=0;
  for(const k in SC){ const s=SC[k]; let w=s.w(h); if(ll) w*=s.lluvia||0; if(CL.S.some(E=>E.tipo===k)) w*=k==='charla'?.35:0; if(w>0){ L.push([k,w]); tot+=w; } }
  let r=rnd()*tot; for(const [k,w] of L){ r-=w; if(r<=0) return k; } return null; }
function arma(tipo,o){ const s=SC[tipo]; if(!s) return null; const E={tipo,P:[],N:[],V:[],D:[],O:[],age:0,T:R(...s.dur),x:0,z:0,ht:0,o:o||{}}; CL.forzar=!!(o&&o.forzar); CL.fmax=(o&&o.fmax)||45;
  let ok=false; try{ ok=s.mk(E); }catch(e){ console.warn('calle',tipo,e); CL.log.push(['error',tipo,String(e)]); ok=false; } CL.forzar=false;
  if(!ok){ saca(E); return null; } if(E.F&&!E.x&&!E.z){ E.x=E.F.x; E.z=E.F.z; } CL.S.push(E); CL.n[tipo]=(CL.n[tipo]||0)+1; CL.log.push(['arma',tipo,+E.x.toFixed(1),+E.z.toFixed(1)]); if(CL.log.length>60) CL.log.shift(); return E; }
function saca(E){ if(E.yoCaja){ E.yoCaja=0; window.__CLBOX=0; } for(const c of E.P){ if(c.bub) c.bub.hidden=true; if(PEDS.includes(c)) TYC.killPed(c); }
  for(const n of E.N) sacaNodo(n); for(const V of E.V){ const i=VHS.L.indexOf(V); if(i>=0) VHS.L.splice(i,1); }
  const D=BARRIO.dyn; for(const c of E.D){ const i=D.indexOf(c); if(i>=0) D.splice(i,1); } E.P.length=0; E.N.length=0; E.V.length=0; E.D.length=0; E.O.length=0;
  const k=CL.S.indexOf(E); if(k>=0){ CL.S.splice(k,1); CL.log.push(['saca',E.tipo]); } }
function irse(E){ if(E.yendo) return; E.yendo=1; const f=E.F&&E.F.u?E.F.u:[1,0];
  for(const c of E.P){ if(!vivo(c)) continue; const p=pos(c), s=rnd()<.5?1:-1, q=[p[0]+f[0]*s*R(22,32),p[1]+f[1]*s*R(22,32)]; if(c.held){ c.held=false; c.carry.vis=false; } c.act=c.act==='empuja'||c.act==='vende'?c.act:'parado'; c.sitY=0; ir(c,q[0],q[1],1); } }
function tick(dt){ if(!CL.on) return;
  if(!ZONE||!started){ CL.T.afuera+=dt; if(CL.T.afuera>4&&CL.S.length) for(const E of CL.S.slice()) saca(E); muTick(); return; } CL.T.afuera=0;
  if(!bloqueado()&&!CL.quieto){ CL.T.prox-=dt; if(CL.T.prox<=0){ CL.T.prox=R(16,32); if(CL.S.length<CL.MAX){ const k=elegir(); if(k) arma(k); } } }
  const mx=mdx(), mz=mdz();
  for(const E of CL.S.slice()){ E.age+=dt; const s=SC[E.tipo], d=Math.hypot(E.x-mx,E.z-mz); E.vis=d<95&&enVista(E.x,E.z,14);
    for(const c of E.D) if(!BARRIO.dyn.includes(c)) BARRIO.dyn.push(c);
    if(!E.roto&&E.P.some(c=>!vivo(c)&&c!==(E.G&&E.G.ch))){ E.roto=1; E.age=Math.max(E.age,E.T); for(const c of E.P) if(vivo(c)){ const p=pos(c), a=Math.atan2(p[0]-mx,p[1]-mz); ir(c,p[0]+Math.sin(a)*25,p[1]+Math.cos(a)*25,2.4); c.act='parado'; c.sitY=0; } for(const o of E.O) o.on=false; }
    if(!E.roto&&!E.yendo){ try{ s.tick&&s.tick.call(s,E,dt); }catch(e){ console.warn('calle',E.tipo,e); CL.log.push(['error',E.tipo,String(e)]); E.fin=1; E.age=E.T+999; } }
    if(!E.roto&&!E.yendo&&s.cerca&&d<4.5&&ZONE&&time>(E.ct||0)){ let c=null, cd=4; for(const p of E.P){ if(!vivo(p)) continue; const q=pos(p), dd=Math.hypot(q[0]-mx,q[1]-mz); if(dd<cd){ cd=dd; c=p; } } if(c&&(c.sayT||0)<=0){ s.cerca.call(s,E,c); E.ct=time+14; } }
    const vence=E.age>E.T||E.fin;
    if(vence&&!E.yendo&&!E.roto&&E.age>E.T+40&&d<25) irse(E);
    if((vence&&(!E.vis||d>60))||d>140||(E.age>E.T+150&&!E.vis)) saca(E); }
  muTick(); }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); tick(dt); }; }

/* ganchos para las pruebas */
CL.arma=(tipo,o)=>{ o=Object.assign({forzar:1},o||{}); return arma(tipo,o); };
CL.saca=saca; CL.limpia=()=>{ for(const E of CL.S.slice()) saca(E); }; CL.tick=tick; CL.MU=MU; CL.vereda=vereda; CL.esquina=esquina; CL.puerta=puerta; CL.lugarOk=lugarOk;
})();
