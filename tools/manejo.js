/* ============ manejo: la camioneta, la moto y la bici en tercera persona, con la física de DRIFT y bollos en los choques ============
   Pedido de Facu (diciembre 2026): «el personaje tiene un auto común: añadir del repositorio DRIFT las mecánicas de manejo en 3.ª persona,
   ya sobre los modelos existentes, las físicas de choque (sin interiores, no desprendimientos, solo bollos)».
   De DRIFT (FacundoArabiaAFPRINT/Drift) vienen: la goma con agarre combinado que sube, llega al máximo y cae al deslizar (eso es lo que deja derrapar),
   el motor con su curva, el embrague que patina o se traba, la caja automática con marcha atrás al frenar parado, el diferencial autoblocante,
   el freno de mano atrás, el ABS, el control de tracción que afloja con el auto cruzado, la ayuda que contravolantea sola, la dirección
   con Ackermann y menos volante a alta velocidad, y la cámara de persecución que sigue un poco hacia donde vas.
   Acá el auto es un cuerpo rígido en el plano (DRIFT arma una estructura de nodos y vigas): la carga sobre cada goma se pasa
   de un eje al otro y de un lado al otro con la aceleración, y la carrocería cabecea y se inclina con eso.
   Los choques: contra paredes, postes, árboles, autos estacionados y el tránsito; rebote con impulso y fricción, y un bollo en la chapa
   de cada uno (hasta 8 por auto; GEAR los hunde en el sombreador). No se desprende nada. */
(function(){
const MJ=window.__manejo={on:0,k:1,vista:'atras',log:[],n:{hit:0,dent:0}};   /* vista: 'atras' (tercera persona) o 'adentro' (primera, con el tablero y el volante); V la cambia */
const PI2=Math.PI*2, cl=(v,a,b)=>v<a?a:v>b?b:v;

/* ---- la goma (DRIFT, sim/tire.js): curva normalizada de deslizamiento combinado ---- */
const TIRE={mu:1.0,slide:.78,fall:1.1,kPeak:.11,aPeak:.13,Fz0:3800,loadSens:.09,vLow:1.5};
function curva(s,p){ return s<=1?s*(2-s):p.slide+(1-p.slide)*Math.exp(-(s-1)*p.fall); }
function goma(Fz,vx,vy,wR,p,o){ o.fx=0; o.fy=0; o.slip=0; o.ss=0; if(Fz<=0) return o;
  const vd=Math.max(Math.abs(vx),p.vLow), ka=(wR-vx)/vd, al=Math.atan2(vy,vd), sx=ka/p.kPeak, sy=al/p.aPeak, s=Math.hypot(sx,sy); o.slip=s; o.ss=Math.hypot(wR-vx,vy);
  if(s<1e-9) return o; const mu=p.mu*Math.max(.6,1-p.loadSens*(Fz/p.Fz0-1)), f=Fz*mu*curva(s,p); o.fx=f*sx/s; o.fy=-f*sy/s; return o; }
/* curva monótona (DRIFT, sim/curve.js) para el torque */
function curvaM(P){ const n=P.length, xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), d=[]; for(let i=0;i<n-1;i++) d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
  const m=new Array(n); m[0]=d[0]; m[n-1]=d[n-2]; for(let i=1;i<n-1;i++) m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){ if(d[i]===0){ m[i]=0; m[i+1]=0; continue; } const a=m[i]/d[i], b=m[i+1]/d[i], s=a*a+b*b; if(s>9){ const t=3/Math.sqrt(s); m[i]=t*a*d[i]; m[i+1]=t*b*d[i]; } }
  return x=>{ if(x<=xs[0]) return ys[0]; if(x>=xs[n-1]) return ys[n-1]; let lo=0, hi=n-1; while(hi-lo>1){ const mi=(lo+hi)>>1; if(xs[mi]>x) hi=mi; else lo=mi; }
    const h=xs[hi]-xs[lo], t=(x-xs[lo])/h, t2=t*t, t3=t2*t; return (2*t3-3*t2+1)*ys[lo]+(t3-2*t2+t)*h*m[lo]+(-2*t3+3*t2)*ys[hi]+(t3-t2)*h*m[hi]; }; }

/* ---- el motor y la caja (DRIFT, car/Drivetrain.js), con números de una camioneta naftera 2.0 de tracción trasera ---- */
const MOT={torque:[[0,0],[600,85],[1000,140],[1600,180],[2600,205],[4200,210],[5000,196],[5600,172],[6200,120]],idle:850,limiter:6000,upshift:5600,inertia:.2,
  gears:[3.9,2.25,1.48,1.06,.84],reverse:3.6,final:4.1,clutchMax:420,brakeF:1900,brakeR:900,handbrake:2600};
const TW=Math.PI*2, toRad=r=>r*TW/60;
class Caja{ constructor(s){ this.s=s; this.curve=curvaM(s.torque); this.wE=toRad(s.idle); this.gear=1; this.shiftT=0; this.clutch=0; this.locked=false; this.cut=false; this.lsd=true; this.roadW=0; }
  get rpm(){ return this.wE*60/TW; }
  ratio(g=this.gear){ return g===0?0:g<0?-this.s.reverse*this.s.final:this.s.gears[g-1]*this.s.final; }
  shift(d){ const ng=cl(this.gear+d,-1,this.s.gears.length); if(ng!==this.gear){ this.gear=ng; this.shiftT=.25; } }
  setGear(g){ if(g!==this.gear){ this.gear=g; this.shiftT=.25; } }
  step(dt,W,inp){ const s=this.s, rpm=this.rpm; if(this.shiftT>0) this.shiftT-=dt;
    let thr=inp.throttle; if(this.shiftT>0) thr=0; if(rpm<s.idle) thr=Math.max(thr,cl((s.idle-rpm)/250,0,.4));
    if(rpm>s.limiter) this.cut=true; else if(rpm<s.limiter-180) this.cut=false; if(this.cut) thr=0;
    const eb=s.eb||[9,.0048]; let Te=this.curve(rpm)*thr-(eb[0]+eb[1]*rpm)*(1-thr); if(rpm<50&&Te<0) Te=0; this.thr=thr;
    const G=this.ratio(); let N=0, ws=0; for(const w of W) if(w.driven){ N++; ws+=w.om; } const wb=N?ws/N:0;
    let tg; if(G===0||!N) tg=0; else { const wr=Math.abs(G*wb)*60/TW; if(this.shiftT>0||inp.handbrake>.5) tg=0; else if(wr>(s.lockR||1250)) tg=1; else tg=cl((rpm-(s.cl0||1000))/(s.clW||900),0,1)*(inp.throttle>.05?1:0); }
    this.clutch+=(tg-this.clutch)*Math.min(1,dt*(tg<this.clutch?30:10)); const cap=this.clutch*s.clutchMax;
    let tS=0; for(const w of W){ let t=-w.Fx*w.R; t-=.012*w.Fz*w.R*cl(w.om/2,-1,1); if(w.bt>0) t-=w.bt*cl(w.om/.6,-1,1); w.tau=t; if(w.driven) tS+=t; }
    const Ie=s.inertia; let Tc=0;
    if(cap>1&&N){ const Iw=W.find(w=>w.driven).I, tb=tS/N, sl=this.wE-G*wb, Tl=(Te/Ie-G*tb/Iw)/(1/Ie+G*G/(N*Iw));
      if((this.locked||Math.abs(sl)<4)&&Math.abs(Tl)<=cap){ Tc=Tl; this.locked=true; } else { this.locked=false; Tc=Math.abs(sl)>4?cap*Math.sign(sl):cap*Math.sign(Tl); } } else this.locked=false;
    this.wE+=(Te-Tc)/Ie*dt;
    for(const w of W){ const pr=w.om; let t=w.tau; if(w.driven&&N) t+=Tc*G/N; if(this.lsd&&w.driven&&w.mate) t+=cl((w.mate.om-w.om)*260,-900,900); w.om+=t/w.I*dt; if(w.bt>0&&pr*w.om<0) w.om=0; }
    if(this.locked&&N){ let q=0; for(const w of W) if(w.driven) q+=w.om; this.wE=G*q/N; }
    if(this.wE<0) this.wE=0; if(this.wE>toRad(s.limiter+600)) this.wE=toRad(s.limiter+600);
    /* no se cala: con el embrague suelto, el ralentí lo vuelve a levantar (en DRIFT se puede apagar; acá no hace falta) */
    if(this.rpm<s.idle*.75&&this.clutch<.35){ this.locked=false; this.wE+=(toRad(s.idle)-this.wE)*Math.min(1,dt*6); }
    if(this.shiftT<=0&&this.gear>=1&&N){ const road=Math.abs(this.roadW), rr=g=>road*this.ratio(g)*60/TW, up=s.upshift, lo=inp.throttle>.6?.4*s.limiter:.26*s.limiter, ng=s.gears.length;
      if(this.gear<ng&&this.rpm>up&&rr(this.gear)>.8*up&&rr(this.gear+1)>lo*1.05) this.shift(1); else if(this.gear>1&&rr(this.gear)<lo&&rr(this.gear-1)<.82*s.limiter) this.shift(-1); } } }

/* ---- la bici: las piernas (potencia casi pareja, con un tope de fuerza al arrancar); S parado es caminarla para atrás ---- */
class Pedales{ constructor(s){ this.s=s; this.gear=1; this.wE=0; this.shiftT=0; this.clutch=1; this.locked=false; this.roadW=0; this.cad=0; this.thr=0; }
  get rpm(){ return this.cad; }
  ratio(){ return 1; } shift(){} setGear(g){ this.gear=g; }
  step(dt,W,inp){ const s=this.s; this.thr=inp.throttle;
    for(const w of W){ let t=-w.Fx*w.R; t-=.008*w.Fz*w.R*cl(w.om/2,-1,1); if(w.bt>0) t-=w.bt*cl(w.om/.6,-1,1);
      if(w.driven){ if(this.gear>=1) t+=inp.throttle*Math.min(s.Tmax,s.P/Math.max(w.om,.5)); else t-=inp.throttle*s.Trev*cl(1+w.om*w.R/1.3,0,1); }
      const pr=w.om; w.om+=t/w.I*dt; if(w.bt>0&&pr*w.om<0) w.om=0; }
    const r=W.find(w=>w.driven); this.cad=inp.throttle>.05&&this.gear>=1?Math.max(0,r.om)*60/TW/2.4:0; } }

/* ---- el auto: cuerpo rígido en el plano, cuatro gomas con su carga ---- */
/* cada vehículo con sus números: la camioneta (3), la moto 110 con la caja de reparto (2) y la bici playera (1) */
const MOTO={torque:[[0,0],[1000,3.6],[2500,6.2],[4500,7.8],[6000,8.4],[7500,8],[8500,6.8],[9500,4]],idle:1400,limiter:9000,upshift:8300,inertia:.012,
  gears:[3.1,1.95,1.42,1.12],reverse:2.4,final:10.4,clutchMax:42,eb:[.45,.00011],lockR:1500,cl0:1600,clW:1400};
const SPEC={
  3:{m:1550,hcg:.62,cd:.92,I:1.6,two:0,mot:MOT,tire:TIRE,bF:MOT.brakeF,bR:MOT.brakeR,hb:MOT.handbrake,stMax:.6,assist:true,camD:7.2,camP:.2,camY:.9,eye:1.55},
  2:{m:180,hcg:.6,cd:.5,I:.5,two:1,mot:MOTO,tire:Object.assign({},TIRE,{Fz0:900}),bF:420,bR:220,hb:420,stMax:.5,vSt:5.5,assist:false,camD:4.6,camP:.24,camY:.55,eye:1.6,seat:[.06,-.12],rpmK:.62},
  1:{m:95,hcg:1,cd:.45,I:.12,two:1,ped:{P:260,Tmax:70,Trev:14},tire:Object.assign({},TIRE,{Fz0:450,mu:.95}),bF:150,bR:90,hb:110,stMax:.55,vSt:4.2,assist:false,camD:4.2,camP:.24,camY:.5,eye:1.6,seat:[.14,-.18]}};
const C={x:0,z:0,yaw:0,vx:0,vz:0,w:0,y:0,m:1550,Iz:2600,hcg:.62,cd:.92,vi:0,S:SPEC[3],two:0,nA:2,lean:0,leanV:0,stS:0,inp:{throttle:0,brake:0,handbrake:0},pedT:0,pedB:0,revH:0,
  aL:0,aT:0,pit:0,rol:0,pitV:0,rolV:0,spd:0,vF:0,slip:0,tc:1,abs:true,assist:true,caja:new Caja(MOT),Wh:[],L:4.6,W:1.8,wb:2.8,tr:1.5,rw:.33,cam:{yaw:0,h:0,p:.2,d:7.2,oy:0,op:0,e:null},sq:0,lastP:null,hitT:0};
MJ.C=C;
function armar(){ const vi=TY.veh||3; if(C.Wh.length&&C.vi===vi) return; const S=SPEC[vi], V=VPK.v[vi], vh=V.D.veh; C.vi=vi; C.S=S; C.Wh=[]; C.two=S.two; C.nA=S.two?1:2;
  C.m=S.m; C.hcg=S.hcg; C.cd=S.cd; C.assist=S.assist; C.caja=S.ped?new Pedales(S.ped):new Caja(S.mot); C.cam.d=S.camD; C.L=vh.L; C.W=vh.W; C.rw=vh.rw; C.wb=vh.wb;
  let zf=-1e9, zr=1e9; for(const q of vh.wh){ zf=Math.max(zf,q.c[2]); zr=Math.min(zr,q.c[2]); } const zc=zf*.53+zr*.47;   /* el centro de gravedad, apenas adelante del medio */
  C.zc=zc; C.ff=(zc-zr)/(zf-zr);
  for(const q of vh.wh){ const front=q.c[2]>(zf+zr)/2, w={lx:-q.c[0],lz:q.c[2]-zc,front,side:C.two?0:q.c[0]<0?1:-1,R:vh.rw,I:S.I,om:0,spin:0,Fx:0,Fy:0,Fz:0,bt:0,driven:!front,mate:null,slip:0,ss:0,on:1};
    C.tr=C.two?C.W:Math.abs(q.c[0])*2; C.Wh.push(w); }
  for(const w of C.Wh) w.mate=C.Wh.find(o=>o!==w&&o.front===w.front&&o.side!==w.side)||null;
  C.Iz=C.m*(C.L*C.L+C.W*C.W)/12; }
const STMAX=.6;
function angDir(){ const d=C.stS*C.S.stMax; if(C.two) return [d,d]; if(Math.abs(d)<1e-4) return [0,0]; const R=C.wb/Math.tan(Math.abs(d)), tw=C.tr, inn=Math.atan(C.wb/(R-tw/2)), out=Math.atan(C.wb/(R+tw/2)), mx=a=>a*.65+Math.abs(d)*.35, sg=Math.sign(d);
  return sg>0?[mx(out)*sg,mx(inn)*sg]:[mx(inn)*sg,mx(out)*sg]; }   /* [izquierda, derecha]; d > 0: dobla a la derecha */

/* los mandos: W/S o flechas pedales, A/D volante, Espacio freno de mano (y el joystick en pantalla) */
function mandos(dt){ const k=keys; let st=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0), th=k.KeyW||k.ArrowUp?1:0, br=k.KeyS||k.ArrowDown?1:0, hb=k.Space?1:0;
  if(stick){ st+=cl(stick.dx,-1,1); if(stick.dy<-.15) th=Math.max(th,cl(-stick.dy,0,1)); if(stick.dy>.15) br=Math.max(br,cl(stick.dy,0,1)); }
  if(MJ.auto){ const a=MJ.auto; st=a.st||0; th=a.th||0; br=a.br||0; hb=a.hb||0; }
  st=cl(st,-1,1); C.pedT+=Math.sign(th-C.pedT)*Math.min(Math.abs(th-C.pedT),dt*6); C.pedB+=Math.sign(br-C.pedB)*Math.min(Math.abs(br-C.pedB),dt*8);
  const cj=C.caja; cj.roadW=C.vF/C.rw; let T=C.pedT, B=C.pedB;
  if(cj.gear>=1&&C.vF<.7&&B>.1&&T<.05){ C.revH+=dt; if(C.revH>.35){ cj.setGear(-1); C.revH=0; } }
  else if(cj.gear===-1&&C.vF>-.7&&T>.1&&B<.05){ C.revH+=dt; if(C.revH>.2){ cj.setGear(1); C.revH=0; } } else C.revH=0;
  if(cj.gear===-1){ const q=T; T=B; B=q; if(C.two&&C.vF<-1.3) T=0; }
  /* volante: menos a alta velocidad salvo para contravolantear; la ayuda sigue la cola */
  const v=Math.abs(C.spd), cnt=st!==0&&Math.sign(st)===Math.sign(C.slip)&&Math.abs(C.slip)>.08, lim=cnt?1:C.two?cl(1/(1+(v/C.S.vSt)**2),.05,1):1-.55*cl((v-6)/30,0,1); let tg=st*lim;
  if(C.assist&&v>4&&Math.abs(C.slip)>.03&&(st===0||cnt)){ const want=cl(C.slip*1.15,-1,1); if(Math.abs(want)>Math.abs(tg)) tg=want; }
  if(C.tc&&cj.gear!==0){ let om=0, n=0; for(const w of C.Wh) if(w.driven){ om+=Math.abs(w.om); n++; } const ws=n?om/n*C.rw:0, vs=Math.abs(C.vF), ka=(ws-vs)/Math.max(vs,4), dr=Math.abs(C.slip)>.12||Math.abs(st)>.3||hb>.1;
    let f=cl(1-(ka-(dr?.32:.12))*3,.12,1); f*=cl(1-(Math.abs(C.slip)-.62)*2.2,.15,1); C.tc+=(f-C.tc)*Math.min(1,dt*12); T*=C.tc; }
  const rate=(Math.sign(tg-C.stS)===Math.sign(C.stS)||C.stS===0)?3.2:6; C.stS+=cl(tg-C.stS,-rate*dt,rate*dt);
  C.inp.throttle=T; C.inp.brake=B; C.inp.handbrake=hb;
  const S=C.S; for(const w of C.Wh){ w.bt=B*(w.front?S.bF:S.bR)+(!w.front?hb*S.hb:0); w.fb=B>.02; w.hb=!w.front&&hb>.1; } }

const TO={fx:0,fy:0,slip:0,ss:0};
function paso(h){ const sy=Math.sin(C.yaw), cy=Math.cos(C.yaw), fx=-sy, fz=-cy, rx=cy, rz=-sy, g=9.81, m=C.m, [dL,dR]=angDir();
  let Fx=0, Fz=0, Tq=0;
  for(const w of C.Wh){ const ox=rx*w.lx+fx*w.lz, oz=rz*w.lx+fz*w.lz;
    /* la carga: la del eje, más la que se pasa al acelerar o frenar y al doblar */
    const nA=C.nA; let Fn=m*g*(w.front?C.ff:1-C.ff)/nA-(w.front?1:-1)*m*C.aL*C.hcg/C.wb/nA-w.side*m*C.aT*C.hcg/C.tr/2*(w.front?.55:.45)*2; if(Fn<0) Fn=0;
    const d=w.front?(w.side>0?dR:dL):0, cd=Math.cos(d), sd=Math.sin(d), wfx=fx*cd+rx*sd, wfz=fz*cd+rz*sd, wlx=rx*cd-fx*sd, wlz=rz*cd-fz*sd;
    const cvx=C.vx+C.w*oz, cvz=C.vz-C.w*ox, vxT=cvx*wfx+cvz*wfz, vyT=cvx*wlx+cvz*wlz;
    goma(Fn,vxT,vyT,w.om*w.R,C.S.tire,TO); let fX=TO.fx, fY=TO.fy;
    const cxL=ox*wlz-oz*wlx, cxF=ox*wfz-oz*wfx, NW=C.Wh.length, iL=NW*(1/m+cxL*cxL/C.Iz), iF=NW*(1/m+cxF*cxF/C.Iz);
    const cY=Math.abs(vyT)/(h*iL)*.5; if(fY>cY) fY=cY; else if(fY<-cY) fY=-cY;
    const sv=w.om*w.R-vxT, cX=Math.abs(sv)/(h*(iF+w.R*w.R/w.I))*.5; if(fX>cX) fX=cX; else if(fX<-cX) fX=-cX;
    w.Fx=fX; w.Fy=fY; w.Fz=Fn; w.slip=TO.slip; w.ss=TO.ss; w.ka=(w.om*w.R-vxT)/Math.max(Math.abs(vxT),1);
    if(C.abs&&w.fb&&!w.hb&&Math.abs(vxT)>2&&w.ka<-.16) w.bt*=.2;
    const gx=wfx*fX+wlx*fY, gz=wfz*fX+wlz*fY; Fx+=gx; Fz+=gz; Tq+=oz*gx-ox*gz; }
  C.caja.step(h,C.Wh,C.inp); for(const w of C.Wh) w.spin=(w.spin+w.om*h)%PI2;
  const sp=Math.hypot(C.vx,C.vz), q=.5*1.2*C.cd*sp; Fx-=q*C.vx; Fz-=q*C.vz;
  const ax=Fx/m, az=Fz/m; C.vx+=ax*h; C.vz+=az*h; C.w+=Tq/C.Iz*h; C.x+=C.vx*h; C.z+=C.vz*h; C.yaw+=C.w*h;
  /* la aceleración que pasa la carga (con un poco de resorte: la suspensión) */
  const aL=ax*fx+az*fz, aT=ax*rx+az*rz, k=Math.min(1,h*9); C.aL+=(aL-C.aL)*k; C.aT+=(aT-C.aT)*k;
  /* parado del todo, quieto (que no se arrastre con la goma) */
  if(sp<.05&&C.inp.throttle<.02&&Math.abs(C.w)<.05){ C.vx*=.9; C.vz*=.9; C.w*=.9; } }
function marco(){ const sy=Math.sin(C.yaw), cy=Math.cos(C.yaw), fx=-sy, fz=-cy, rx=cy, rz=-sy; C.spd=Math.hypot(C.vx,C.vz); C.vF=C.vx*fx+C.vz*fz; const vL=C.vx*rx+C.vz*rz;
  C.slip=C.spd>2?Math.atan2(vL,Math.abs(C.vF)):0; return {fx,fz,rx,rz}; }

/* ---- choques ---- */
let GR=null, GRn=-1; const GC=4;
function grilla(){ const L=window.__COLL; if(GR&&GRn===L.length) return GR; GR=new Map(); GRn=L.length;
  for(let i=0;i<L.length;i++){ const c=L[i]; if(!(c[2]>0)) continue; const r=c[2]; for(let a=Math.floor((c[0]-r)/GC);a<=Math.floor((c[0]+r)/GC);a++) for(let b=Math.floor((c[1]-r)/GC);b<=Math.floor((c[1]+r)/GC);b++){ const k=a*65536+b; let q=GR.get(k); if(!q) GR.set(k,q=[]); q.push(c); } } return GR; }
const FZ=BARRIO.FZ, MG=.06;
function enCalle(x,z){ const S=BARRIO.plan.SEGS, E=BARRIO.EXT; let m=1e9, bx=0, bz=0;
  for(const g of S){ const px=x-g.P[0], pz=z-g.P[1], tt=px*g.u[0]+pz*g.u[1]; if((g.s0&&tt<-E)||(g.s1&&tt>g.len+E)) continue; const t=cl(tt,g.s0?-E:0,g.s1?g.len+E:g.len), qx=g.P[0]+g.u[0]*t, qz=g.P[1]+g.u[1]*t, d=Math.hypot(x-qx,z-qz); if(d<m){ m=d; bx=qx; bz=qz; } }
  return {d:m,bx,bz}; }
/* el contorno del auto (en el piso): esquinas y puntos de los costados */
function contorno(){ const {fx,fz,rx,rz}=marco(), hl=C.L/2-.05, hw=C.W/2-.02, P=[]; for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1],[.5,1],[.5,-1],[-.5,1],[-.5,-1],[.75,.5],[.75,-.5]]){ const lz=a*hl, lx=b*hw; P.push([C.x+rx*lx+fx*lz,C.z+rz*lx+fz*lz,lx,lz]); } return P; }
/* la caja del auto en sus ejes: dónde queda un punto */
function enCaja(px,pz,cx,cz,hx,hz,hl,hw){ const dx=px-cx, dz=pz-cz, lo=dx*hx+dz*hz, la=-dx*hz+dz*hx; return [lo,la,Math.abs(lo)<hl&&Math.abs(la)<hw]; }
function impulso(px,pz,nx,nz,dep,vo,im2,tipo,otro){ /* n: hacia afuera del obstáculo (hacia el auto) */
  C.x+=nx*dep*(im2>0?.5:1); C.z+=nz*dep*(im2>0?.5:1);
  const ox=px-C.x, oz=pz-C.z, vpx=C.vx+C.w*oz, vpz=C.vz-C.w*ox, rvx=vpx-(vo?vo[0]:0), rvz=vpz-(vo?vo[1]:0), vn=rvx*nx+rvz*nz; if(vn>=0) return 0;
  const rn=oz*nx-ox*nz, kn=1/C.m+rn*rn/C.Iz+(im2||0), e=-vn>6?.18:.3, j=-(1+e)*vn/kn;
  C.vx+=nx*j/C.m; C.vz+=nz*j/C.m; C.w+=rn*j/C.Iz;
  const tx=-nz, tz=nx, vt=rvx*tx+rvz*tz, rt=oz*tx-ox*tz, kt=1/C.m+rt*rt/C.Iz+(im2||0), jt=cl(-vt/kt,-.5*j,.5*j); C.vx+=tx*jt/C.m; C.vz+=tz*jt/C.m; C.w+=rt*jt/C.Iz;
  const imp=-vn; if(imp>1.6) golpe(px,pz,nx,nz,imp,tipo,otro); return imp; }
function choques(){ const P=contorno(), G=grilla(), hit=[];
  /* postes, árboles, autos estacionados y lo que está tirado (círculos) */
  const {fx,fz,rx,rz}=marco(), hl=C.L/2, hw=C.W/2, seen=new Set(), cs=[];
  for(let a=Math.floor((C.x-4)/GC);a<=Math.floor((C.x+4)/GC);a++) for(let b=Math.floor((C.z-4)/GC);b<=Math.floor((C.z+4)/GC);b++){ const q=G.get(a*65536+b); if(q) for(const c of q) if(!seen.has(c)){ seen.add(c); cs.push(c); } }
  for(const c of BARRIO.dyn) if(!c.mio) cs.push(c);
  for(const c of cs){ const dx=c[0]-C.x, dz=c[1]-C.z; if(dx*dx+dz*dz>(hl+c[2]+.5)**2) continue;
    const lo=dx*fx+dz*fz, la=dx*rx+dz*rz, ql=cl(lo,-hl,hl), qa=cl(la,-hw,hw), ex=lo-ql, ea=la-qa, d=Math.hypot(ex,ea);
    if(d>=c[2]) continue; let nl, na, dep;
    if(d>1e-4){ nl=-ex/d; na=-ea/d; dep=c[2]-d; } else { const pl=hl-Math.abs(lo), pa=hw-Math.abs(la); if(pl<pa){ nl=-Math.sign(lo)||1; na=0; dep=pl+c[2]; } else { nl=0; na=-Math.sign(la)||1; dep=pa+c[2]; } }
    const nx=fx*nl+rx*na, nz=fz*nl+rz*na, px=C.x+fx*ql+rx*qa, pz=C.z+fz*ql+rz*qa;
    hit.push(['poste',impulso(px,pz,nx,nz,dep,null,0,c[2]>.6?'auto':'poste',c)]); }
  /* las fachadas: el borde de la calle (fuera de la plaza) */
  for(const p of P){ if(BARRIO.plazaEn(p[0],p[1])) continue; const e=enCalle(p[0],p[1]), lim=FZ-.1; if(e.d<=lim) continue; const nx=(e.bx-p[0])/e.d, nz=(e.bz-p[1])/e.d;
    hit.push(['pared',impulso(p[0],p[1],nx,nz,e.d-lim,null,0,'pared',null)]); }
  /* el tránsito: cajas contra caja */
  for(const k of CARS){ if(k.off||k.x<-9000) continue; const dx=k.x-C.x, dz=k.z-C.z; if(dx*dx+dz*dz>(hl+k.L/2+1)**2) continue;
    const khl=k.L/2, khw=k.W/2, vo=[k.hx*(k.v||0),k.hz*(k.v||0)];
    for(const p of P){ const [lo,la,in_]=enCaja(p[0],p[1],k.x,k.z,k.hx,k.hz,khl,khw); if(!in_) continue; const pl=khl-Math.abs(lo), pa=khw-Math.abs(la); let nx, nz, dep;
      if(pl<pa){ const s=Math.sign(lo)||1; nx=k.hx*s; nz=k.hz*s; dep=pl; } else { const s=Math.sign(la)||1; nx=-k.hz*s; nz=k.hx*s; dep=pa; }
      hit.push(['auto',impulso(p[0],p[1],nx,nz,dep,vo,1/4000,'auto',k)]); break; }
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ const px=k.x+k.hx*a*khl-k.hz*b*khw, pz=k.z+k.hz*a*khl+k.hx*b*khw, [lo,la,in_]=enCaja(px,pz,C.x,C.z,fx,fz,hl,hw); if(!in_) continue;
      const pl=hl-Math.abs(lo), pa=hw-Math.abs(la); let nx, nz, dep; if(pl<pa){ const s=-(Math.sign(lo)||1); nx=fx*s; nz=fz*s; dep=pl; } else { const s=-(Math.sign(la)||1); nx=rx*s; nz=rz*s; dep=pa; }
      hit.push(['auto',impulso(px,pz,nx,nz,dep,vo,1/4000,'auto',k)]); break; } }
  /* la gente: no se la lleva por delante; se corre (y el auto pierde un poco) */
  for(const c of PEDS){ if(!c.root.vis) continue; const px=c.root.p[0]-CX, pz=c.root.p[2], dx=px-C.x, dz=pz-C.z; if(dx*dx+dz*dz>(hl+1)**2) continue;
    const lo=dx*fx+dz*fz, la=dx*rx+dz*rz, r=.35; if(Math.abs(lo)>hl+r||Math.abs(la)>hw+r) continue;
    const pl=hl+r-Math.abs(lo), pa=hw+r-Math.abs(la); let ml=0, ma=0; if(pl<pa) ml=Math.sign(lo)*pl; else ma=Math.sign(la)*pa;
    c.root.p[0]+=fx*ml+rx*ma; c.root.p[2]+=fz*ml+rz*ma; const k=Math.max(0,1-.35*Math.min(1,C.spd/8)); C.vx*=k; C.vz*=k; MJ.n.ped=(MJ.n.ped||0)+1; }
  return hit; }

/* ---- los bollos ---- */
function local(V,px,py,pz,nx,ny,nz){ const w=V.W.g.w, a=[w[0],w[1],w[2]], b=[w[4],w[5],w[6]], c=[w[8],w[9],w[10]], la=Math.hypot(...a), lb=Math.hypot(...b), lc=Math.hypot(...c);
  const X=CX+px-w[12], Y=py-w[13], Z=pz-w[14]; /* el modelo cuelga además de un giro propio (V.W.X): para los nuestros es la identidad */
  return {p:[(X*a[0]+Y*a[1]+Z*a[2])/la/la,(X*b[0]+Y*b[1]+Z*b[2])/lb/lb,(X*c[0]+Y*c[1]+Z*c[2])/lc/lc],d:[(nx*a[0]+ny*a[1]+nz*a[2])/la,(nx*b[0]+ny*b[1]+nz*b[2])/lb,(nx*c[0]+ny*c[1]+nz*c[2])/lc]}; }
function bollo(V,px,py,pz,nx,nz,imp){ if(!V||!V.W||!V.W.g.w||!V.W.g.w[15]) return;   /* sin la matriz del mundo todavía (recién creado, antes de dibujarse) no hay dónde ponerlo */ const W=V.W; if(!W.dn){ W.dn=new Float32Array(32); W.dd=new Float32Array(24); }
  const q=local(V,px,py,pz,nx,0,nz); let dl=Math.hypot(...q.d)||1; const dir=q.d.map(v=>v/dl), dep=cl((imp-1.6)*.016,.012,.11);
  /* el punto: sobre la chapa (lo llevamos hasta el borde de la caja del modelo, del lado del golpe) */
  const bx=V.D.veh, hx=bx.W/2, hz=bx.L/2, p=q.p; if(Math.abs(p[0])>hx) p[0]=Math.sign(p[0])*hx; if(Math.abs(p[2])>hz) p[2]=Math.sign(p[2])*hz; p[1]=cl(p[1],bx.two?.45:.35,1.05);
  let i=-1; for(let k=0;k<8;k++){ const o=k*4; if(W.dn[o+3]>0&&Math.hypot(W.dn[o]-p[0],W.dn[o+1]-p[1],W.dn[o+2]-p[2])<.32){ i=k; break; } }
  if(i<0){ let lo=1e9; for(let k=0;k<8;k++){ if(W.dn[k*4+3]<=0){ i=k; break; } if(W.dn[k*4+3]<lo){ lo=W.dn[k*4+3]; i=k; } } W.dn[i*4]=p[0]; W.dn[i*4+1]=p[1]; W.dn[i*4+2]=p[2]; W.dn[i*4+3]=0; }
  const o=i*4, nd=Math.min(bx.two?.06:.17,W.dn[o+3]+dep*(bx.two?.5:1)), R=(bx.two?.16:.3)+nd*2.6; W.dn[o+3]=nd; W.dd[i*3]=dir[0]*R; W.dd[i*3+1]=dir[1]*R; W.dd[i*3+2]=dir[2]*R; MJ.n.dent++;
  if(V===VPK.v[3]) TY.vdn={n:Array.from(W.dn),d:Array.from(W.dd)}; if(V===VPK.v[2]) TY.vdm={n:Array.from(W.dn),d:Array.from(W.dd)}; }
/* el vehículo del barrio que está en ese lugar (estacionado o del tránsito) */
function vecino(px,pz,k){ if(k&&k.veh) return k.veh; let b=null, bd=1e9;
  for(const V of VHS.L){ if(VPK.v.includes(V)||!V.n.v||!V.D.veh) continue; const dx=px-V.px, dz=pz-V.pz; if(dx*dx+dz*dz>40) continue; const hx=Math.sin(V.py), hz=Math.cos(V.py), lo=dx*hx+dz*hz, la=-dx*hz+dz*hx, e=Math.max(Math.abs(lo)-V.D.veh.L/2,Math.abs(la)-V.D.veh.W/2);
    if(e<.4&&e<bd){ bd=e; b=V; } } return b; }
function golpe(px,pz,nx,nz,imp,tipo,otro){ C.hitT=.25; MJ.n.hit++; const py=tipo==='poste'?.75:.62, me=VPK.v[C.vi];
  if(imp>2.2){ if(C.vi!==1) bollo(me,px,C.two?.6:py,pz,nx,nz,imp); { const V=vecino(px,pz,otro&&otro.hx!=null?otro:null); if(V) bollo(V,px,py,pz,-nx,-nz,imp*.85); if(otro&&otro.hx!=null){ otro.v=0; if(imp>3) sfx.at('bocina',[CX+px,1,pz],{v:.7}); } } }
  const v=cl(imp/9,.25,1.3); sfx.at(imp>5?'chapa':'golpe_metal',[CX+px,.7,pz],{v}); if(imp>4) sfx.at('golpe_pared',[CX+px,.7,pz],{v:v*.7,r:.7});
  if(imp>2.5) fxHit('metal',[CX+px,py,pz],[-nx,0,-nz],1,[nx,0,nz]);
  MJ.log.push([tipo,+imp.toFixed(2)]); if(MJ.log.length>40) MJ.log.shift(); }

/* ---- encima de todo: cuándo vale el manejo nuevo ---- */
const activo=()=>!!(ZONE&&TY.veh>=1&&TY.veh<=3&&TY.ride&&MJ.k);
function subir(){ armar(); C.lean=C.leanV=0; const v=vAt(); C.x=cam.p[0]-CX; C.z=cam.p[2]; C.yaw=v.yaw; C.vx=C.vz=C.w=0; C.aL=C.aT=0; C.stS=0; C.pedT=C.pedB=0; for(const w of C.Wh){ w.om=0; w.Fx=w.Fy=0; }
  C.caja.gear=1; C.caja.wE=C.S.mot?toRad(C.S.mot.idle):0; C.caja.shiftT=0; C.caja.locked=false; C.caja.clutch=0; C.cam.h=C.yaw; C.cam.oy=0; C.cam.op=0; C.cam.e=null; C.cam.k=null; C.y=BARRIO.groundY(C.x,C.z); C.lastP=null; MJ.on=1; }
/* que el jugador quede donde está el auto: si otra cosa lo movió (un fundido, la vuelta del campo), el auto lo sigue y queda quieto */
function sincro(){ if(C.lastP&&(Math.hypot(cam.p[0]-CX-C.lastP[0],cam.p[2]-C.lastP[1])>.5)){ C.x=cam.p[0]-CX; C.z=cam.p[2]; C.yaw=cam.yaw; C.vx=C.vz=C.w=0; } }
function manejar(dt){ if(!MJ.on||C.vi!==TY.veh) subir(); sincro();
  /* adentro el mouse mira alrededor y vuelve solo; atrás la cámara va fija (como en los juegos de autos de ciudad): el mouse no la mueve */
  if(C.lastYaw!=null&&MJ.vista==='adentro'){ let dy=cam.yaw-C.lastYaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); C.cam.oy+=dy; if(Math.abs(dy)>1e-5) C.cam.mt=1.2; }
  mandos(dt); let n=Math.ceil(dt/.001); if(n>150) n=150; const h=dt/n;
  for(let i=0;i<n;i++){ paso(h); if((i&3)===3||i===n-1) choques(); }
  marco();
  /* la carrocería: cabecea al frenar y acelerar, se inclina al doblar (resortes) */
  /* las de dos ruedas se inclinan hacia la curva (lo que pide la fuerza de costado), con un poco de resorte */
  if(C.two){ const lt=cl(Math.atan2(C.vF*C.w,9.81),-.75,.75)*cl(Math.abs(C.vF)/1.5,0,1); C.leanV+=(-(C.lean-lt)*60-C.leanV*12)*dt; C.lean+=C.leanV*dt; }
  const tp=C.two?0:cl(-C.aL*.009,-.06,.06), tr=C.two?0:cl(-C.aT*.011,-.07,.07); C.pitV+=(-(C.pit-tp)*90-C.pitV*11)*dt; C.pit+=C.pitV*dt; C.rolV+=(-(C.rol-tr)*80-C.rolV*10)*dt; C.rol+=C.rolV*dt;
  const gy=BARRIO.groundY(C.x,C.z); C.y+=(gy-C.y)*Math.min(1,dt*14);
  /* el jugador va en el auto */
  const ad=MJ.vista==='adentro'; cam.p[0]=CX+C.x; cam.p[2]=C.z; cam.p[1]=C.S.eye+C.y; cam.yaw=C.yaw+(ad?C.cam.oy:0); if(!ad) cam.pitch=0; C.lastYaw=cam.yaw; C.lastPit=cam.pitch; C.lastP=[C.x,C.z];
  MOV.vx=C.vx; MOV.vz=C.vz; MOV.sp=C.spd; MOV.rpm=C.S.mot?C.caja.rpm*(C.S.rpmK||1):0; MOV.air=false; MOV.lean=C.two&&ad?C.lean*.45:0;
  /* el chirrido de las gomas cuando patinan */
  let sl=0; for(const w of C.Wh) sl=Math.max(sl,w.ss); C.sq-=dt; if(sl>(C.two?3:4.5)&&C.sq<=0){ C.sq=.32; sfx.at('chirrido',[cam.p[0],.3,cam.p[2]],{v:cl((sl-4)/8,.25,.9),max:2}); }
  C.cam.mt=Math.max(0,(C.cam.mt||0)-dt); if(C.cam.mt<=0){ C.cam.oy*=Math.exp(-dt*1.5); C.cam.op*=Math.exp(-dt*1.5); }
  pose(dt); }
/* el modelo: donde está el auto, con las ruedas, la dirección, la carrocería y las luces */
function pose(dt){ const g=VPK.g[C.vi], V=VPK.v[C.vi], ad=MJ.vista==='adentro'; if(!g) return; g.vis=!ad; g.p=[CX+C.x,C.y,C.z]; g.r=[0,C.yaw,C.two?C.lean:0];
  V.spin=C.Wh.length?C.Wh.find(w=>w.driven).spin:0; V.st=-C.stS*C.S.stMax*(C.two?1:.85); V.pit=C.pit; V.rol=C.rol; V.bob=0;
  /* la de adelante gira con lo suyo (en las de dos ruedas el modelo tiene una rueda por hueso y la dibuja vehPose con el mismo giro) */
  const nt=VHS.night>.45, br=C.inp.brake>.05&&C.caja.gear>=1||C.inp.handbrake>.1&&C.spd>1; V.on=nt?1:0; V.brk=br?1:0; V.fl=0; if(V.pk!==(V.on?1:0)+(V.brk>.5?2:0)) VHS.pinta(V);
  vehPose(V); if(!ad) vehG.vis=false; jinete(dt,C.two&&!ad); }
/* el que maneja la bici o la moto, sentado arriba (en tercera persona): el personaje que elegiste en el menú */
let RID=null; window.__manejoRID=()=>RID; const sinJinete=()=>{ if(RID) RID.root.vis=false; };
function jinete(dt,on){ if(!on){ if(RID) RID.root.vis=false; return; }
  if(!RID){ const M=window.__menu, p=Object.assign({piel:'#f2b58a',pelo:'#3a2a1a',pein:'corto',gorra:'gorra',gorraC:'#ff8c42',buzo:'#6c4bd1',trato:'o'},M&&M.RUN&&M.RUN.pj||{});
    const sp=M&&M.pvSpec?M.pvSpec(p):{name:'vos',skin:p.piel,hair:p.pelo,top:p.buzo,pants:'#34406b',shoes:'#f4f0dc',hat:'cap',hatc:p.gorraC,ex:''};
    const c=RID=mkCityChar(sp); { const i=PEDS.indexOf(c); if(i>=0) PEDS.splice(i,1); const j=CH.indexOf(c); if(j>=0) CH.splice(j,1); }
    Object.assign(c,{ped:1,foe:1,greeted:true,chat:1e9,state:'idle',ride:1,mj:1}); c.bub.hidden=true; }
  const c=RID, s=C.S.seat||[0,0], {fx,fz,rx,rz}=marco(), sn=Math.sin(C.lean), cs=Math.cos(C.lean), h=.1+s[0];
  /* lo llevamos con la moto: adelante o atrás en el asiento y, inclinada, hacia el lado de la curva (la moto gira sobre el piso) */
  c.root.vis=true; c.path=[]; c.state='idle'; c.yaw=c.faceYaw=C.yaw+Math.PI; c.baseY=C.y+h*cs;
  c.root.p[0]=CX+C.x+fx*s[1]-rx*h*sn; c.root.p[2]=C.z+fz*s[1]-rz*h*sn; animChar(c,dt||.016); c.root.r[2]=-C.lean; c.shadow.vis=false; }

/* ---- la cámara de atrás: fija detrás del vehículo, mirando para donde mira la trompa (no para donde patina) ----
   Sigue el giro con un retraso cortito (para que no tiemble) y no se queda atrás en la distancia: va pegada. */
window.__VIEWX=(VW,eye)=>{ if(!activo()||!MJ.on||MJ.vista==='adentro') return; const c=C.cam, cx=CX+C.x, cz=C.z, cy=C.y+.7;
  const tg=C.yaw, now=performance.now(), dt=c.t?Math.min(.1,(now-c.t)/1000):0; c.t=now; let dh=tg-c.h; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); c.h+=dt?dh*(1-Math.exp(-dt*9)):dh;
  const yw=c.h+c.oy, pt=C.S.camP+c.op, D=c.d; let ex=cx+Math.sin(yw)*Math.cos(pt)*D, ez=cz+Math.cos(yw)*Math.cos(pt)*D, ey=cy+Math.sin(pt)*D+C.S.camY;
  /* que la cámara no se meta adentro de una casa: se acerca por la calle */
  let lo=0, hi=1; const out=t=>{ const x=cx-CX+(ex-cx)*t, z=cz+(ez-cz)*t; return !BARRIO.plazaEn(x,z)&&enCalle(x,z).d>FZ-.25; }; if(out(1)){ for(let i=0;i<8;i++){ const m=(lo+hi)/2; if(out(m)) hi=m; else lo=m; } } else lo=1;
  /* acercarse es en el acto; volver a la distancia, de a poco */
  c.k=c.k==null||!dt||lo<c.k?lo:c.k+(lo-c.k)*(1-Math.exp(-dt*3)); ex=cx+(ex-cx)*c.k; ez=cz+(ez-cz)*c.k;
  /* ni adentro de la copa de un árbol: pasa por debajo */
  const A=window.__ARB; if(A) for(const t of A){ const dx=ex-CX-t[0], dz=ez-t[1]; if(dx*dx+dz*dz>(2.6*t[3])**2) continue; const bot=t[2]-.75*t[3]; if(ey>bot-.3) ey=Math.max(cy+.55,bot-.3); }
  if(!c.e||dt===0) c.e=[ex,ey,ez]; else { const k=1-Math.exp(-dt*12); c.e[0]=ex; c.e[2]=ez; c.e[1]+=(ey-c.e[1])*k; }
  eye[0]=c.e[0]; eye[1]=Math.max(.4,c.e[1]); eye[2]=c.e[2]; const dx=cx-eye[0], dy=cy+.45-eye[1], dz=cz-eye[2];
  M4.view(VW,eye,Math.atan2(-dx,-dz),Math.atan2(dy,Math.hypot(dx,dz))); MOV.roll=0; };

/* ---- enganches ---- */
{ const mp=movePlayer; movePlayer=function(dt){ if(activo()){ manejar(dt); return; } if(MJ.on){ MJ.on=0; MOV.rpm=0; sinJinete(); } return mp(dt); }; }
/* sin manos ni tablero en tercera persona (con un get, por si alguien cambia FPV.hide después) */
{ let h0=FPV.hide; const hz=()=>(activo()&&MJ.vista!=='adentro')||h0(); Object.defineProperty(FPV,'hide',{get:()=>hz,set:f=>{ h0=f; },configurable:true}); }
addEventListener('keydown',e=>{ if(e.code!=='KeyV'||e.repeat||!activo()||placing) return; MJ.vista=MJ.vista==='adentro'?'atras':'adentro'; C.cam.oy=0; C.cam.op=0; C.cam.e=null; C.cam.k=null; if(MJ.vista==='atras') cam.pitch=0; toast(MJ.vista==='adentro'?'Cámara: adentro (V)':'Cámara: atrás (V)',false,1400); });
{ const vs=vehSync; vehSync=function(){ vs(); if(activo()&&MJ.on) pose(0); }; }
/* al bajarse queda estacionado donde está, mirando para donde miraba, y uno se baja del lado de la vereda */
{ const vp=vehPark; vehPark=function(home){ const era=activo()&&MJ.on; if(era&&!home){ const L={x:C.x,z:C.z,yaw:C.yaw}; vp(home);
      const {rx,rz}=marco(); for(const s of [1,-1,0]){ const x=C.x+rx*s*(C.W/2+.55), z=C.z+rz*s*(C.W/2+.55); if(s===0||BARRIO.walkable(x,z)){ cam.p[0]=CX+x; cam.p[2]=z; break; } }
      TY.vp=L; if(Math.hypot(L.x-vHome().x,L.z-vHome().z)<1.2) TY.vp=null; vehSync(); if(typeof dynSync==='function') dynSync(); }
    else vp(home); MJ.on=0; MOV.rpm=0; C.vx=C.vz=C.w=0; sinJinete(); }; }
/* los bollos de la camioneta quedan en la partida */
function repone(){ for(const [i,k] of [[3,'vdn'],[2,'vdm']]){ const V=VPK.v[i], q=TY[k]; if(!V) continue; if(q&&q.n){ V.W.dn=new Float32Array(q.n); V.W.dd=new Float32Array(q.d); } else { V.W.dn=null; V.W.dd=null; } } }
{ const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); repone(); }; }
/* mientras se maneja, el auto ocupa su lugar en la calle (el tránsito frena) */
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); const D=BARRIO.dyn; for(let i=D.length-1;i>=0;i--) if(D[i].mio) D.splice(i,1);
    if(activo()&&MJ.on){ const {fx,fz}=marco(); for(const t of C.two?[-.55,.55]:[-1.5,-.5,.5,1.5]){ const c=[C.x+fx*t,C.z+fz*t,C.two?.45:.95]; c.mio=1; D.push(c); } } }; }
/* el cartel de la velocidad y la marcha */
const hudE=document.createElement('div'); hudE.id='mjhud'; hudE.hidden=true; document.body.appendChild(hudE);
{ const st=document.createElement('style'); st.textContent='#mjhud{position:fixed;right:18px;bottom:96px;z-index:30;padding:8px 14px;border-radius:14px;background:var(--glass,rgba(20,16,32,.55));backdrop-filter:blur(var(--gblur,10px));-webkit-backdrop-filter:blur(var(--gblur,10px));color:#fff;font:600 13px var(--body,sans-serif);text-align:right;box-shadow:var(--gsh,0 4px 18px rgba(0,0,0,.25));pointer-events:none;min-width:96px}#mjhud b{display:block;font-size:30px;line-height:1;color:var(--sun,#ffd23f)}#mjhud i{font-style:normal;opacity:.75}#mjhud .rp{height:4px;border-radius:2px;background:var(--gtrack,rgba(255,255,255,.18));margin-top:5px;overflow:hidden}#mjhud .rp span{display:block;height:100%;background:var(--teal,#2ec4b6)}#mjhud .rp span.hi{background:var(--hot,#ff5d73)}body.cin #mjhud{display:none}#mjhud kbd{font:inherit;padding:0 4px;border-radius:4px;background:rgba(255,255,255,.18)}'; document.head.appendChild(st); }
{ const hu=hud; let k=''; hud=function(dt){ hu(dt); const on=activo()&&MJ.on; hudE.hidden=!on; if(!on) return; const g=C.caja.gear, kmh=Math.round(C.spd*3.6), M=C.S.mot, rp=M?C.caja.rpm/M.limiter:cl(C.caja.rpm/110,0,1);
    const t=kmh+'|'+g+'|'+Math.round(rp*30); if(t===k) return; k=t; hudE.innerHTML='<b>'+kmh+'</b><i>km/h · '+(!M?(g<0?'a pie, para atrás':'pedaleando'):g<0?'R':g===0?'N':g+'.ª')+(isTouch?'':' · <kbd>V</kbd> cámara')+'</i><div class="rp"><span'+(rp>.9?' class="hi"':'')+' style="width:'+Math.min(100,rp*100).toFixed(0)+'%"></span></div>'; }; }
Object.assign(MJ,{activo,armar,subir,paso,choques,bollo,golpe,marco,enCalle,TIRE,MOT,goma,repone,manejar,pose});
})();
