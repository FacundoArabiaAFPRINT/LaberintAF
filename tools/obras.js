/* ============ la casa crece: el taller de al lado, la oficina de arriba y la fábrica de la manzana ============ */
/* Pedido de Facu (diciembre 2026): «la casa crece: comprás el terreno de al lado, ampliás, sumás piso, hasta que la manzana es la fábrica».
   Cada obra se compra desde la compu (pestaña Empresa, empresa.js), tarda unos días y se ve: en la calle (el frente nuevo, con su cartel)
   y adentro (una puerta nueva en la pared, un ambiente más donde entran muebles e impresoras, con la grilla).
   - el taller de al lado: sobre el baldío vecino (el terreno que sigue a tu casa en la cuadra). Puerta en la pared del fondo de tu cuarto.
   - la oficina de arriba: un primer piso sobre la casa y el taller; se sube por una escalera del taller (la oficina está aparte, como la
     nave del Centro: se entra con un fundido).
   - la fábrica de la manzana: la casa del vecino que sigue se compra y se tira; queda una nave alta pegada al taller, con un portón.
   El baldío y la casa del vecino se sacan del barrio sin rearmarlo: patch_menu.py anota qué triángulos dibujó cada terreno (__LOTS) y acá
   se ponen en un punto (killLot). Estado en TY.ob = {lado, ofi, nave}: 0 nada, 1 en obra (termina el día TY.ob.<id>D), 2 lista. */
{
const OBR=window.__obras={};
const S=()=>TY.ob||(TY.ob={});
const LOTS=window.__LOTS||[], HI=LOTS.findIndex(l=>l.home);
const LADO={x0:-5.55,x1:2.55,z0:-10.85,z1:-2.75}, PUE=[-2.3,-1.4];
const NAVE={x0:-7.65,x1:2.55,z0:-19.85,z1:-11.45}, PORT=[-1.5,1.5], NH=5.4;
const OFI={x0:-400.4,x1:-391.4,z0:-4.2,z1:3.9};
const ESC={x0:-5.55,x1:-4.35,z0:-10.85,z1:-8.45};   // escalera a la oficina, contra el fondo del taller
const OSUB=[-394.6,0,3.3];                             // dónde aparecés arriba (al lado de la escalera)
OBR.extraStatic=[];   // lo que suman otros módulos a la geometría fija (la línea de fábrica)
OBR.LADO=LADO; OBR.NAVE=NAVE; OBR.OFI=OFI; OBR.ESC=ESC;
const has=id=>(S()[id]|0)>=2;
OBR.has=has; OBR.st=id=>S()[id]|0;

/* ---------- sacar del barrio lo que había en el terreno ---------- */
function killLot(d){ const L=LOTS[HI+d]; if(!L) return;
  for(const l of LOTS){ if(l.dead||Math.abs(l.gx-L.gx)>.5||Math.abs(l.gz-L.gz)>.5) continue; l.dead=1;
    for(const [buf,a,b] of l.R){ const c=window.__CHK().find(k=>k.buf===buf); if(!c||b<=a) continue; gl.bindVertexArray(c.vao); const vb=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
      gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferSubData(gl.ARRAY_BUFFER,(c.f*11+a)*4,new Float32Array(b-a)); }
    if(window.__lineVAO&&l.L[1]>l.L[0]){ gl.bindVertexArray(window.__lineVAO); const vb=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ARRAY_BUFFER,vb);
      gl.bufferSubData(gl.ARRAY_BUFFER,l.L[0]*4,new Float32Array(l.L[1]-l.L[0])); }
    gl.bindVertexArray(null); const CO=window.__COLL||[], DO=window.__DOORS||[]; for(let i=l.C[0];i<l.C[1];i++) if(CO[i]) CO[i][2]=0;
    if(l.D) for(let i=l.D[0];i<l.D[1];i++) if(DO[i]){ DO[i].x=DO[i].z=1e6; } } }
OBR.killLot=killLot;

/* ---------- lo de adentro (geometría fija de la casa, con la luz de adentro) ---------- */
const CL={piso:[hex('#9aa3ad'),hex('#8d96a1')],pared:hex('#e9e4d6'),zoc:hex('#5c6570'),gris:hex('#3a3d4d'),viga:hex('#2b2d42'),madera:hex('#b9782a'),mad2:hex('#8f5a2a'),
  ofiP:[hex('#d9c7a6'),hex('#cdb994')],ofiW:hex('#f2ede1'),ofiA:hex('#2ec4b6'),naveP:[hex('#7d8288'),hex('#737880')],naveW:hex('#c9ced4'),naveA:hex('#ffd23f'),luz:[1.9,1.8,1.35]};
/* todo adentro con lo mismo que tu cuarto: piso de tablas, pared de dos tonos con guarda, zócalo y el mismo techo */
const PISO=()=>{ const pc=(window.__LOOKF||['#c9743f','#b9652f','#d48447','#c06a36']).map(c=>hex(c)); return [0,1,2,3].map(i=>pc[(i*3+1)%4]); };
function wb(p,s){ const y0=p[1]-s[1]/2, y1=p[1]+s[1]/2, m=Math.min(y1,.95), M=Math.max(y0,.95);
  if(m>y0) box([p[0],(y0+m)/2,p[2]],[s[0],m-y0,s[2]],C.wLo); if(y1>M) box([p[0],(M+y1)/2,p[2]],[s[0],y1-M,s[2]],C.wUp); }
// guarda y zócalo a lo largo de una pared (alongX: corre en x), salteando los pasos
function trim(a,b,c,alongX,dir,G){ let t=a; const seg=(u,v)=>{ if(v-u<.02) return; const m=(u+v)/2, L=v-u;
    if(alongX){ box([m,.065,c+dir*.02],[L,.13,.04],C.base); box([m,.95,c+dir*.015],[L,.05,.03],C.rail); } else { box([c+dir*.02,.065,m],[.04,.13,L],C.base); box([c+dir*.015,.95,m],[.03,.05,L],C.rail); } };
  for(const g of (G||[]).slice().sort((x,y)=>x[0]-y[0])){ seg(t,g[0]); t=g[1]; } seg(t,b); }
function room(R,h,o){ o=o||{}; const W=R.x1-R.x0, D=R.z1-R.z0, cx=(R.x0+R.x1)/2, cz=(R.z0+R.z1)/2, t=o.t||.15, floor=PISO();
  box([cx,-.14,cz],[W+.4,.1,D+.4],C.ink);
  const n=Math.round(D/.55); for(let i=0;i<n;i++) box([cx,-.05,R.z0+D/n*(i+.5)],[W*.998,.1,D/n*.975],floor[i%floor.length]);
  box([cx,h+.05,cz],[W+.3,.1,D+.3],[1.42,1.36,1.1]);
  const gaps=o.gaps||{}, wallZ=(z,side)=>{ const G=(gaps[side]||[]).slice().sort((a,b)=>a[0]-b[0]); let x=R.x0-t; const zz=z+(side==='n'?-t/2:t/2);
      for(const g of G){ if(g[0]>x) wb([(x+g[0])/2,h/2,zz],[g[0]-x,h,t]); wb([(g[0]+g[1])/2,(g[2]+h)/2,zz],[g[1]-g[0],h-g[2],t]); x=g[1]; }
      if(R.x1+t>x) wb([(x+R.x1+t)/2,h/2,zz],[R.x1+t-x,h,t]); trim(R.x0,R.x1,z,true,side==='n'?1:-1,G); },
    wallX=(x,side)=>{ const G=(gaps[side]||[]).slice().sort((a,b)=>a[0]-b[0]); let z=R.z0; const xx=x+(side==='w'?-t/2:t/2);
      for(const g of G){ if(g[0]>z) wb([xx,h/2,(z+g[0])/2],[t,h,g[0]-z]); wb([xx,(g[2]+h)/2,(g[0]+g[1])/2],[t,h-g[2],g[1]-g[0]]); z=g[1]; }
      if(R.z1>z) wb([xx,h/2,(z+R.z1)/2],[t,h,R.z1-z]); trim(R.z0,R.z1,x,false,side==='w'?1:-1,G); };
  if(!o.noN) wallZ(R.z0,'n'); if(!o.noS) wallZ(R.z1,'s'); if(!o.noW) wallX(R.x0,'w'); if(!o.noE) wallX(R.x1,'e'); }
// lo que se ve de adentro de las aberturas del frente (las mismas que afuera)
function ventI(x,z,w,y0,y1){ box([x-.01,(y0+y1)/2,z],[.02,y1-y0,w],hex('#8fc6e8')); box([x-.03,y1+.035,z],[.12,.07,w+.14],C.rail); box([x-.05,y0+.025,z],[.2,.05,w+.2],C.rail);
  for(const k of [-1,1]) box([x-.03,(y0+y1)/2,z+k*(w/2+.035)],[.12,y1-y0,.07],C.rail); }
function portI(x,z0,z1){ const zc=(z0+z1)/2; box([x-.01,1.06,zc],[.02,2.12,z1-z0],hex('#4f6f8a')); for(let i=1;i<10;i++) box([x-.025,i*.21,zc],[.01,.02,z1-z0],hex('#3e5a72')); marco(x-.06,zc,z1-z0,2.12,false,C.rail); }
function marco(x,z,w,h,alongX,c){ c=c||C.rail; if(alongX){ box([x-w/2-.04,h/2,z],[.08,h,.2],c); box([x+w/2+.04,h/2,z],[.08,h,.2],c); box([x,h+.04,z],[w+.16,.08,.2],c); }
  else { box([x,h/2,z-w/2-.04],[.2,h,.08],c); box([x,h/2,z+w/2+.04],[.2,h,.08],c); box([x,h+.04,z],[.2,.08,w+.16],c); } }
function lamps(R,h,nx,nz){ for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const x=R.x0+(R.x1-R.x0)*(i+.5)/nx, z=R.z0+(R.z1-R.z0)*(j+.5)/nz; box([x,h-.03,z],[1.1,.05,.16],C.dark); box([x,h-.065,z],[1.0,.02,.1],CL.luz); } }

/* la pared del fondo de tu cuarto (la reemplaza buildRoom cuando está la puerta al taller de al lado) */
window.__obZ=function(){ const z=-ZR-.025, a=PUE[0], b=PUE[1];
  box([(-2.7+a)/2,.475,z],[a+2.7,.95,.05],C.wLo); box([(-2.7+a)/2,1.825,z],[a+2.7,1.75,.05],C.wUp);
  box([(b+2.7)/2,.475,z],[2.7-b,.95,.05],C.wLo); box([(b+2.7)/2,1.825,z],[2.7-b,1.75,.05],C.wUp); box([(a+b)/2,2.4,z],[b-a,.6,.05],C.wUp); };
window.__obZz=function(){ const a=PUE[0], b=PUE[1]; box([(-2.55+a)/2,.065,-ZR+.02],[a+2.55,.13,.04],C.base); box([(b+2.55)/2,.065,-ZR+.02],[2.55-b,.13,.04],C.base);
  box([(-2.55+a)/2,.95,-ZR+.015],[a+2.55,.05,.03],C.rail); box([(b+2.55)/2,.95,-ZR+.015],[2.55-b,.05,.03],C.rail); };
window.__obOn=()=>has('lado');

function buildLado(){ const R=LADO, h=H+.25, gaps={s:[],n:[]};
  // la pared que da a tu cuarto: entre -2.75 y -2.3, con el paso
  const a=PUE[0], b=PUE[1];
  for(const [x0,x1] of [[-2.7,a],[b,2.7]]) wb([(x0+x1)/2,h/2,-2.525],[x1-x0,h,.45]); wb([(a+b)/2,(2.1+h)/2,-2.525],[b-a,h-2.1,.45]); trim(R.x0,R.x1,-2.75,true,-1,[[a,b]]);
  box([(a+b)/2,.002,-2.525],[b-a,.03,.45],CL.mad2); marco((a+b)/2,-2.75,b-a,2.1,true,C.rail); marco((a+b)/2,-2.3,b-a,2.1,true,C.rail);
  room(R,h,{gaps,noS:true,noN:has('nave')}); if(has('nave')) trim(R.x0,R.x1,R.z0,true,1,[[PORT[0],PORT[1]]]);
  // lado de la calle: macizo (la cortina metálica se ve desde afuera), con un banderín de la marca
  box([R.x1-.01,1.6,-5.4],[.02,.8,.9],hex('#24477a')); box([R.x1-.02,1.6,-5.4],[.02,.6,.7],hex('#fff4d8'));
  ventI(R.x1,-3.9125,1.25,.95,2.0); portI(R.x1,-9.37,-6.37);
  lamps(R,h,3,3);
  // mesa de trabajo fija y tablero de herramientas (entre la escalera y el portón de la fábrica)
  box([-3.0,.9,R.z0+.4],[2.2,.06,.7],CL.madera); for(const dx of [-1.0,1.0]) for(const dz of [-.28,.28]) box([-3.0+dx,.45,R.z0+.4+dz],[.06,.9,.06],C.dark);
  box([-3.0,1.75,R.z0+.03],[2.0,1.0,.04],hex('#c99a5b')); for(let i=0;i<6;i++) box([-3.8+i*.32,1.75,R.z0+.07],[.05,.36,.05],[hex('#ff4d6d'),hex('#2ec4b6'),hex('#ffd23f'),C.dark][i%4]);
  if(has('ofi')) buildEsc(); else { box([(ESC.x0+ESC.x1)/2,1.1,ESC.z0+.03],[1.1,1.4,.04],hex('#f4f0dc')); }
  if(has('nave')){ marco(0,R.z0-.07,PORT[1]-PORT[0],3.0,true,C.rail); } }
function buildEsc(){ const E=ESC, n=13, dz=(E.z1-E.z0)/n, rise=(H+.3)/n, x=(E.x0+E.x1)/2;
  for(let i=0;i<n;i++){ const z=E.z1-dz*(i+.5), y=rise*(i+1); box([x,y/2,z],[E.x1-E.x0-.06,y,dz],CL.mad2); box([x,y+.01,z],[E.x1-E.x0-.02,.03,dz+.01],CL.madera); }
  box([E.x1+.02,.55+(H+.3)/2,(E.z0+E.z1)/2],[.04,.05,E.z1-E.z0],C.dark,[Math.atan2(H+.3,E.z1-E.z0),0,0]);
  box([x,H+.25,E.z0+.6],[E.x1-E.x0+.2,.12,1.2],[.5,.5,.55]); }

function buildNave(){ const R=NAVE, h=NH;
  room(R,h,{noS:true,t:.2}); trim(R.x0,R.x1,R.z1,true,-1,[[PORT[0],PORT[1]]]);
  // la pared que la separa del taller (entre las dos, -11.45 a -10.85), con el portón
  for(const [x0,x1] of [[R.x0-.2,PORT[0]],[PORT[1],R.x1+.2]]) wb([(x0+x1)/2,h/2,-11.15],[x1-x0,h,.6]);
  wb([0,(3.0+h)/2,-11.15],[PORT[1]-PORT[0],h-3.0,.6]); marco(0,-11.45,PORT[1]-PORT[0],3.0,true,C.rail);
  // cabriadas, columnas y lucernarios
  for(let i=0;i<5;i++){ const z=R.z0+.8+i*((R.z1-R.z0)-1.6)/4; box([(R.x0+R.x1)/2,h-.25,z],[R.x1-R.x0,.12,.12],CL.viga); box([(R.x0+R.x1)/2,h-.7,z],[R.x1-R.x0-1,.06,.08],CL.viga);
    for(const k of [-1,1]) box([(R.x0+R.x1)/2+k*2.3,h-.47,z],[.06,.45,.08],CL.viga,[0,0,k*.6]); box([R.x0+.1,h/2,z],[.2,h,.2],CL.viga); box([R.x1-.1,h/2,z],[.2,h,.2],CL.viga); }
  for(let i=0;i<3;i++) box([(R.x0+R.x1)/2,h-.02,R.z0+1.8+i*2.6],[2.4,.04,1.1],[2.2,2.15,1.9]);
  lamps(R,h-.6,3,4);
  // el portón y la puerta del frente, y un tablero
  portI(R.x1,-17.78,-13.78); box([R.x1-.01,1.07,-12.75],[.02,2.14,.96],hex('#3f5f7a')); marco(R.x1-.06,-12.75,.96,2.14,false,C.rail);
  box([R.x0+.03,1.9,-15.6],[.04,1.2,2.4],hex('#20232c')); box([R.x0+.06,1.9,-15.6],[.02,1.0,2.2],hex('#2a6f4a')); }

function buildOfi(){ const R=OFI, h=H;
  room(R,h);
  // las ventanas hacia la calle, como las de afuera
  for(const z of [-2.64,0,2.64]) ventI(R.x1,z,1.25,.8,2.1);
  // escritorios, sillas y la pizarra de metas
  for(const z of [-2.6,0.2]){ box([-393.6,.74,z],[1.4,.05,.75],CL.madera); for(const dx of [-.62,.62]) box([-393.6+dx,.37,z],[.05,.74,.6],C.dark);
    box([-393.75,1.0,z-.2],[.5,.3,.03],C.dark); box([-393.75,1.0,z-.185],[.46,.26,.01],hex('#4cc9f0')); box([-392.8,.45,z],[.45,.06,.45],CL.ofiA); box([-392.6,.75,z],[.06,.55,.4],CL.ofiA); }
  box([R.x0+.03,1.55,-1.2],[.04,1.1,2.6],C.rail); box([R.x0+.05,1.55,-1.2],[.02,1.0,2.5],hex('#f8f8f2'));
  // mesa de reuniones y plantas
  box([-397.2,.74,1.9],[1.8,.05,.9],hex('#f4f0dc')); for(const dx of [-.8,.8]) box([-397.2+dx,.37,1.9],[.06,.74,.7],C.dark);
  for(const [x,z] of [[R.x0+.35,R.z1-.35],[R.x1-.35,R.z0+.35]]){ box([x,.2,z],[.34,.4,.34],hex('#c2603e')); box([x,.65,z],[.5,.55,.5],hex('#3d7a3a')); }
  lamps(R,h,2,2);
  // la escalera que baja al taller
  box([-394.6,.02,3.6],[1.2,.04,.6],C.dark); box([-394.6,.6,3.88],[1.3,1.2,.06],C.rail); box([-394.6,.05,3.6],[1.1,.02,.5],hex('#ffd23f')); }

/* ---------- lo de afuera: el frente sobre la calle (con la luz del barrio) ---------- */
const HMi=BARRIO.home, EXT=node(cscene,{p:[CX+HMi.ox,.17,HMi.oz],r:[0,Math.atan2(-HMi.gc,HMi.gs),0]});
let XN=[];
const xb=(p,s,c,r)=>{ const n=node(EXT,{g:'box',p,s,c:hex(c),r:r||[0,0,0]}); XN.push(n); return n; };
const SIGNS={};
function sign(key,txt,sub,bg,fg){ if(SIGNS[key]) return SIGNS[key]; return SIGNS[key]=mkTex(512,128,(x,w,h)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); x.fillStyle=fg; x.strokeStyle='rgba(0,0,0,.35)'; x.textAlign='center';
  fit(x,txt,256,sub?70:86,470,sub?56:70,false); if(sub){ x.globalAlpha=.85; fit(x,sub,256,108,440,24,false); x.globalAlpha=1; } x.fillStyle=fg; x.fillRect(14,10,w-28,3); x.fillRect(14,h-13,w-28,3); }); }
const XQ=[];
function xq(tex,p,s){ const n=node(EXT,{p,s:[s[0],s[1],1],r:[0,PI/2,0]}); XN.push(n); const q={tex,node:n,blend:false,a:1}; quads.push(q); XQ.push(q); return n; }
function clearExt(){ for(const n of XN){ const k=EXT.kids.indexOf(n); if(k>=0) EXT.kids.splice(k,1); const i=DL.indexOf(n); if(i>=0) DL.splice(i,1); }
  for(const q of XQ){ const i=quads.indexOf(q); if(i>=0) quads.splice(i,1); } XN=[]; XQ.length=0; }
const FX=2.92;   // la línea del frente (la de tu casa)
function obraFront(z0,z1,h){ const zc=(z0+z1)/2, L=z1-z0;
  xb([FX+.02,h/2,zc],[.06,h,L-.1],'#3a6ea5'); for(let i=0;i<Math.floor(L/2.2);i++) xb([FX+.07,h/2,z0+1.1+i*2.2],[.04,h,.06],'#e8ecff');
  xb([FX+.07,h-.1,zc],[.05,.12,L-.1],'#ffd23f'); xq(sign('obra','OBRA EN CURSO','CAPA A CAPA · disculpe las molestias','#ffd23f','#15101f'),[FX+.1,1.35,zc],[2.6,.65]);
  for(let i=0;i<=Math.floor(L/1.6);i++){ const z=z0+.2+i*1.6; if(z>z1-.1) break; xb([FX-.6,(h+1.6)/2,z],[.05,h+1.6,.05],'#8a8f94'); }
  for(const y of [1.2,2.4,h+1.2]) xb([FX-.6,y,zc],[.05,.05,L-.3],'#8a8f94'); xb([FX-.75,h+1.1,zc],[.6,.05,L-.3],'#c99a5b'); }
/* ---------- el edificio terminado: una sola construcción con tu casa ----------
   Se arma con las mismas piezas del barrio (revoque del color de tu casa, zócalo, moldura, aberturas con el mismo marco, carteles de local),
   en pedazos nuevos del barrio (__barrioDraw), así el taller, la oficina y la fábrica son la misma casa que creció. Coordenadas de adentro:
   x hacia la calle (el frente de la casa en x = 2,9), z a lo largo de la cuadra; y es la altura de verdad (la vereda en 0,17). */
let XH=null, VER=null;
const HY0=.17, HT=3.42, H2=6.42, XF=2.9, XB=-5.8, ZH=5.7;     // vereda, techo de la planta baja, techo de la alta, frente, fondo, punta de la casa
const OPS=[4.0,-1.275], PITCH=2.6375;                          // la puerta y la ventana de tu casa marcan la grilla de las aberturas
function vereda(){ if(VER) return VER; let v=null, c2=null; try{ for(const [buf,a] of LOTS[HI].R){ const c=window.__CHK().find(k=>k.buf===buf); if(!c) continue; const col=[buf.a[a+8],buf.a[a+9],buf.a[a+10]];
      if(c.k==='vereda'&&!v) v={m:'vereda',c:col}; if(c.k==='concrete'&&!c2) c2={m:'concrete',c:col}; } } catch(e){} return VER=v||c2||{m:'vereda',c:[.75,.74,.71]}; }
const SMAT={};
function edificio(z0,zv,lado,ofi,nave){ const H=BARRIO.home; window.__barrioUndraw(XH); XH=null; if(!lado&&!zv) return;
  XH=window.__barrioDraw(K=>{ const {box,plane,lin,mulc,signMat,TRIMW,CURBC,IRON}=K; K.set(H.ox,H.oz,H.gc,H.gs);
    const col=lin('#d9b98a'), zc=mulc(col,.6), tr=lin('#f0ede6'), dark=lin('#2a2623');
    const B=(m,xa,xb,y0,y1,za,zb,o)=>{ if(xb-xa>.001&&y1-y0>.001&&zb-za>.001) box(m,zb-za,y1-y0,xb-xa,-(za+zb)/2,(y0+y1)/2,(xa+xb)/2,o); };
    const P=(m,w,h,zc_,y,x,o)=>plane(m,w,h,-zc_,y,x,o);
    // la vereda de los terrenos que eran del vecino (también mientras dura la obra)
    if(zv){ const V=vereda(), VW=3; B(V.m,XF,XF+VW-.2,0,HY0,zv,-2.65,{c:V.c,skip:'u'}); B('concrete',XF+VW-.2,XF+VW,0,.2,zv,-2.65,{c:CURBC,skip:'u'}); B('concrete',XF+VW,XF+VW+.55,-.015,.015,zv,-2.65,{c:lin('#b3afa5'),skip:'u'}); }
    if(!lado) return;
    // pared con huecos: tramos enteros entre huecos y, en cada hueco, lo de abajo y lo de arriba
    const pared=(za,zb,y0,y1,holes,skip)=>{ const hs=holes.filter(h=>h.z1>za&&h.z0<zb).sort((a,b)=>a.z0-b.z0); let z=za;
      for(const h of hs){ B('stucco',XF-.2,XF,y0,y1,z,h.z0,{c:col,skip:'b'+(skip||'')}); B('stucco',XF-.2,XF,y0,h.y0,h.z0,h.z1,{c:col,skip:'blr'}); B('stucco',XF-.2,XF,h.y1,y1,h.z0,h.z1,{c:col,skip:'blr'}); z=h.z1; }
      B('stucco',XF-.2,XF,y0,y1,z,zb,{c:col,skip:'b'+(skip||'')}); };
    const ventana=(z,y0,y1,w)=>{ w=w||1.25; P('win',w,y1-y0,z,(y0+y1)/2,XF-.12); B('plain',XF-.07,XF+.03,y1,y1+.1,z-w/2-.1,z+w/2+.1,{c:tr,skip:'b'});
      for(const s of [-1,1]) B('plain',XF-.07,XF+.03,y0,y1,z+s*(w/2+.05)-.05,z+s*(w/2+.05)+.05,{c:tr,skip:'b'}); B('plain',XF-.02,XF+.28,y0-.09,y0-.03,z-w/2-.18,z+w/2+.18,{c:TRIMW}); };
    const porton=(z,w,y1)=>{ P('garage',w,y1-HY0,z,(HY0+y1)/2,XF-.15,{c:lin('#4f6f8a')}); B('plain',XF-.07,XF+.03,y1,y1+.14,z-w/2-.14,z+w/2+.14,{c:tr,skip:'b'});
      for(const s of [-1,1]) B('plain',XF-.07,XF+.03,HY0,y1,z+s*(w/2+.07)-.07,z+s*(w/2+.07)+.07,{c:tr,skip:'b'}); B('concrete',XF-.2,XF+.2,HY0,HY0+.03,z-w/2,z+w/2,{c:CURBC}); };
    const puerta=z=>{ P('doorM',.96,2.14,z,HY0+1.07+.02,XF-.12,{c:lin('#3f5f7a')}); for(const s of [-.57,.57]) B('plain',XF-.07,XF+.03,HY0,HY0+2.12,z+s-.07,z+s+.07,{c:tr,skip:'b'});
      B('plain',XF-.07,XF+.03,HY0+2.05,HY0+2.19,z-.64,z+.64,{c:tr,skip:'b'}); B('concrete',XF-.2,XF+.2,HY0,HY0+.03,z-.7,z+.7,{c:CURBC}); B('plain',XF,XF+.14,2.56,2.68,z-.1,z+.1,{c:IRON}); B('lamp',XF+.02,XF+.14,2.52,2.55,z-.08,z+.08); };
    const cartel=(z,w,big,small)=>{ const h=.66, y=2.92, k=big+small; B('plain',XF,XF+.1,y-h/2-.03,y+h/2+.03,z-w/2-.05,z+w/2+.05,{c:dark,skip:'b'}); P(SMAT[k]||(SMAT[k]=signMat(big,small,'#24477a','#fff4d8',w/h,true)),w,h,z,y,XF+.105); };
    const holes=[], ve=[], up=[];
    // planta baja: el taller de al lado (y la fábrica si ya está)
    const PL={z0:-9.37,z1:-6.37}, VL=OPS[1]-PITCH;                        // portón del taller y su ventana, en la grilla de la casa
    holes.push({z0:PL.z0,z1:PL.z1,y0:HY0,y1:HY0+2.12}); holes.push({z0:VL-.625,z1:VL+.625,y0:HY0+.95,y1:HY0+2.0});
    let PN=null; if(nave){ PN={z:-15.78,w:4.0}; holes.push({z0:PN.z-PN.w/2,z1:PN.z+PN.w/2,y0:HY0,y1:HY0+2.12}); holes.push({z0:-13.33,z1:-12.17,y0:HY0,y1:HY0+2.12}); }
    pared(z0,-2.65,HY0,HT,holes);
    { let z=z0; for(const h of holes.filter(h=>h.y0<=HY0+.01).sort((a,b)=>a.z0-b.z0)){ B('stucco',XF,XF+.05,HY0,HY0+.75,z,h.z0,{c:zc,skip:'b'}); z=h.z1; } B('stucco',XF,XF+.05,HY0,HY0+.75,z,-2.65,{c:zc,skip:'b'}); }
    porton((PL.z0+PL.z1)/2,PL.z1-PL.z0,HY0+2.12); ventana(VL,HY0+.95,HY0+2.0);
    cartel((PL.z0+PL.z1)/2,3.2,'CAPA A CAPA','taller de impresión 3D · se aceptan encargos');
    if(nave){ porton(PN.z,PN.w,HY0+2.12); puerta(-12.75); cartel(PN.z,4.4,'CAPA A CAPA','fábrica · impresión 3D en serie y por mayor'); }
    B('plain',XF-.05,XF+.25,HT-.14,HT,z0-.05,-2.55,{c:TRIMW,skip:'b'});                 // la moldura de tu casa sigue de punta a punta
    B('stucco',XB,XF,HY0,HT,z0,z0+.2,{c:col,skip:'l'});                              // costado del fondo de la cuadra
    if(!ofi) B('roof',XB,XF,HT-.32,HT-.2,z0,-2.65,{skip:'u'});
    // planta alta: la oficina, de punta a punta sobre la casa y el taller
    if(ofi){ const wz=[]; for(let z=OPS[0];z>z0+.9;z-=PITCH) wz.push(z); const uh=wz.map(z=>({z0:z-.625,z1:z+.625,y0:HT+.8,y1:HT+2.1}));
      pared(z0,ZH,HT,H2,uh); for(const z of wz) ventana(z,HT+.8,HT+2.1);
      B('plain',XF-.05,XF+.25,H2-.14,H2,z0-.05,ZH+.05,{c:TRIMW,skip:'b'}); B('stucco',XF-.16,XF,H2,H2+.45,z0,ZH,{c:col,skip:'b'});
      B('stucco',XB,XF-.16,H2+.2,H2+.45,z0,z0+.16,{c:col}); B('stucco',XB,XF-.16,H2+.2,H2+.45,ZH-.16,ZH,{c:col}); B('stucco',XB,XB+.16,H2+.2,H2+.45,z0+.16,ZH-.16,{c:col});
      B('stucco',XB,XF,HT,H2+.2,z0,z0+.2,{c:col,skip:'l'}); B('stucco',XB,XF,HT,H2+.2,ZH-.2,ZH,{c:col,skip:'r'}); B('stucco',XB,XB+.2,HT,H2,z0,ZH,{c:col,skip:'f'});
      B('roof',XB,XF-.16,H2-.12,H2,z0+.16,ZH-.16,{skip:'u'});
    }
    B('plain',XF+.05,XF+.13,HY0,(ofi?H2:HT)-.15,z0+.3,z0+.38,{c:lin('#e9e5db')});     // caño de bajada, como en las casas del barrio
  }); }
function buildExt(){ clearExt(); const s=S();
  if(s.lado===1) obraFront(-11.31,-2.65,2.4);
  if(s.ofi===1){ for(let i=0;i<9;i++) xb([FX+.25,4.9,-11+i*1.65],[.05,3.0,.05],'#8a8f94'); for(const y of [4.1,5.3,6.3]) xb([FX+.25,y,-4.3],[.05,.05,13.4],'#8a8f94');
    xb([FX+.32,4.95,-4.3],[.02,2.7,13.2],'#3d7a3a'); xb([FX+.1,3.6,-4.3],[.5,.06,13.4],'#c99a5b'); xq(sign('obra2','AMPLIAMOS PARA ATENDERTE MEJOR','CAPA A CAPA · primer piso','#ffd23f','#15101f'),[FX+.36,4.9,-4.3],[3.4,.8]); }
  if(s.nave===1) obraFront(-20.31,-11.31,2.4);
  const z0=has('nave')?-20.31:-11.31, zv=s.nave?-20.31:s.lado?-11.31:0; edificio(z0,zv,has('lado'),has('ofi'),has('nave')); }
OBR.buildExt=buildExt;


/* el afiche de «Imprimo 3D» de tu cuarto quedaba sobre la puerta: se corre arriba de la mesa torcida */
function posterMove(){ for(const q of quads){ if(!q.m||q.node) continue; const m=q.m; if(Math.abs(m[12]+1.55)<.02&&Math.abs(m[13]-1.72)<.02&&Math.abs(m[14]+ZR)<.05){ M4.trs(m,[.32,1.78,-ZR+.004],[0,0,.04],[.62,.78,1]); } } }
/* ---------- abrir los ambientes ---------- */
const OPEN={};
const blk=(R)=>{ BLOCK.push(R); return R; };
function ar(R){ AREAS.push([R.x0,R.x1,R.z0,R.z1]); }
function nudge(rects){ for(const f of FURN.slice()){ if(f.def.flat||(placing&&placing.obj===f)) continue; if(!rects.some(b=>ovl(f.rect,b))) continue;
    const A=AREAS.find(a=>f.x>=a[0]&&f.x<=a[1]&&f.z>=a[2]&&f.z<=a[3])||AREAS[0]; const x0=f.x, z0=f.z, r0=f.rot; let best=null, bd=1e9;
    for(const rot of [r0,(r0+1)%4]) for(let x=A[0]+.3;x<=A[1]-.3;x+=.1) for(let z=A[2]+.3;z<=A[3]-.3;z+=.1){ f.x=x; f.z=z; f.rot=rot; setRect(f); if(canPlace(f)){ const d=Math.hypot(x-x0,z-z0)+(rot!==r0?.5:0); if(d<bd){ bd=d; best=[x,z,rot]; } } }
    if(best){ f.x=best[0]; f.z=best[1]; f.rot=best[2]; } else { f.x=x0; f.z=z0; f.rot=r0; } setRect(f); f.g.p[0]=f.x; f.g.p[2]=f.z; f.g.r[1]=f.rot*PI/2; } }
function openAll(){ let ch=0;
  if(has('lado')&&!OPEN.lado){ OPEN.lado=1; ch=1; ar(LADO); AREAS.push([PUE[0],PUE[1],-3.4,-1.7]);
    const B=[blk([PUE[0]-.15,PUE[1]+.15,-2.25,-1.5]),blk([PUE[0]-.15,PUE[1]+.15,-3.5,-2.75]),blk([-4.15,-1.85,LADO.z0,LADO.z0+.8])]; nudge(B); posterMove(); }
  if(has('ofi')&&!OPEN.ofi){ OPEN.ofi=1; ch=1; ar(OFI); blk([ESC.x0,ESC.x1,ESC.z0,ESC.z1]); blk([ESC.x0,ESC.x1,ESC.z1,ESC.z1+.7]); blk([-395.3,-393.9,3.2,3.9]); nudge([[ESC.x0,ESC.x1,ESC.z0,ESC.z1+.7]]); }
  if(has('nave')&&!OPEN.nave){ OPEN.nave=1; ch=1; ar(NAVE); AREAS.push([PORT[0],PORT[1],-12.1,-10.2]); const B=[blk([PORT[0]-.2,PORT[1]+.2,-10.85,-10.0]),blk([PORT[0]-.2,PORT[1]+.2,-12.3,-11.45])]; nudge(B); }
  if(ch){ NAV.G={}; NAV.S={}; restatic(); }
  buildExt(); }
OBR.openAll=openAll; OBR.nudge=nudge; OBR.blk=blk;

/* el recorrido de los que trabajan (Kevin, Norma…) también tiene que llegar al taller de al lado y a la fábrica */
NAV.z0=-20.2; NAV.NZ=Math.round((7.3+20.2)/NAV.r); NAV.G={}; NAV.S={};

{ const rs=restatic; restatic=function(){ SB=[]; buildRoom(); buildBack(); if(window.__GALP) buildGalpon(); if(window.__AMPL) buildAmpl();
    if(OPEN.lado) buildLado(); if(OPEN.nave) buildNave(); if(OPEN.ofi) buildOfi(); for(const f of OBR.extraStatic) f();
    gl.bindBuffer(gl.ARRAY_BUFFER,sbuf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(SB),gl.STATIC_DRAW); SBN=SB.length/12; }; }

/* ---------- muebles e impresoras en los ambientes nuevos (la grilla los encastra) ---------- */
const ROOMS=()=>[OPEN.lado&&LADO,OPEN.nave&&NAVE,OPEN.ofi&&OFI].filter(Boolean);
const roomAt=(x,z)=>ROOMS().find(R=>x>R.x0-.05&&x<R.x1+.05&&z>R.z0-.05&&z<R.z1+.05);
OBR.roomAt=roomAt;
{ const cp=canPlace; canPlace=function(o){ const r=o.rect, R=ROOMS().find(R=>r[0]>=R.x0&&r[1]<=R.x1&&r[2]>=R.z0&&r[3]<=R.z1);
    if(R){ if(o.def.flat) return true; for(const b of BLOCK) if(ovl(r,b)) return false; for(const f of FURN) if(f!==o&&!f.def.flat&&ovl(r,f.rect)) return false; return true; } return cp(o); };
  const pt=placeTick; placeTick=function(){ const R=roomAt(cam.p[0],cam.p[2]); if(!R) return pt(); const o=placing.obj,d=o.def,sy=sin(cam.yaw),cy=cos(cam.yaw),dist=.85+Math.max(d.w,d.d)/2,hw=(o.rot%2?d.d:d.w)/2,hd=(o.rot%2?d.w:d.d)/2;
    o.x=clamp(Math.round((cam.p[0]-sy*dist)*20)/20,R.x0+hw+.02,R.x1-hw-.02); o.z=clamp(Math.round((cam.p[2]-cy*dist)*20)/20,R.z0+hd+.02,R.z1-hd-.02);
    o.g.p[0]=o.x; o.g.p[2]=o.z; o.g.p[1]=.05+.025*sin(time*6); o.g.r[1]=dampAng(o.g.r[1],o.rot*PI/2,18,.016); setRect(o); placing.ok=canPlace(o); tint(o,placing.ok?[.3,1,.5]:[1,.2,.3]); };
  /* más lugar, más impresoras: el fondo +4, el taller de al lado +6, la fábrica +10 */
  const uc=TYC.uCap; OBR.extra=()=>(window.__AMPL?4:0)+(has('lado')?6:0)+(has('nave')?10:0);
  TYC.uCap=()=>{ const e=OBR.extra(); if(!e) return uc(); const rk=FURN.filter(f=>f.def.rack&&!(placing&&placing.obj===f&&placing.isNew)).length; return Math.min(12+e,UMAX+4*rk+e); };
  /* la oficina atiende el teléfono: 20% más pedidos */
  const ok=TYC.ordK; TYC.ordK=function(){ return ok.apply(TYC,arguments)/(has('ofi')?1.2:1); }; }

/* ---------- subir y bajar (escalera a la oficina) ---------- */
function goOfi(up){ if(zoneBusy||!started) return; zoneBusy=true; const f=$('fade'); f.classList.add('on'); sfx.place();
  setTimeout(()=>{ GUN.on=false; ZONE=0; if(up){ cam.p[0]=OSUB[0]; cam.p[2]=OSUB[2]-.9; cam.yaw=0; } else { cam.p[0]=(ESC.x0+ESC.x1)/2; cam.p[2]=ESC.z1+.95; cam.yaw=PI; } cam.p[1]=1.55; cam.pitch=-.06;
    labels(); setHint(); f.classList.remove('on'); zoneBusy=false; },240); }
OBR.goOfi=goOfi;
const inOfi=()=>!ZONE&&OPEN.ofi&&cam.p[0]<OFI.x1+1&&cam.p[0]>OFI.x0-1;
OBR.inOfi=inOfi;
{ const ha=TYC.houseAct; TYC.houseAct=function(){
    if(started&&!ZONE&&OPEN.ofi){ if(inOfi()&&Math.hypot(cam.p[0]-OSUB[0],cam.p[2]-OSUB[2])<1.2) return 'obbajar';
      if(cam.p[0]>ESC.x0-.2&&cam.p[0]<ESC.x1+.4&&cam.p[2]>ESC.z1-.2&&cam.p[2]<ESC.z1+1.4) return 'obsubir';
      if(inOfi()&&cam.p[0]<OFI.x0+1.4&&Math.abs(cam.p[2]+1.2)<1.6) return 'obpiz'; }
    return ha.call(TYC); };
  const hd=TYC.houseDo; TYC.houseDo=function(a){ if(a==='obsubir'){ goOfi(1); return true; } if(a==='obbajar'){ goOfi(0); return true; }
    if(a==='obpiz'){ if(window.__empresa) window.__empresa.open(); return true; } return hd.call(TYC,a); };
  TYC.lab.obsubir=()=>'Subir a la oficina'; TYC.lab.obbajar=()=>'Bajar al taller'; TYC.lab.obpiz=()=>'Mirar la pizarra de la empresa'; }

/* ---------- arrancar una obra y terminarla ---------- */
const DEF={lado:{n:'El taller de al lado',d:2,lot:-1},ofi:{n:'La oficina de arriba',d:2},nave:{n:'La fábrica de la manzana',d:3,lot:-2}};
OBR.DEF=DEF;
OBR.start=function(id){ const s=S(); if(s[id]) return false; s[id]=1; s[id+'D']=CLK.day+(window.__pruebaEmp?1:DEF[id].d); if(DEF[id].lot) killLot(DEF[id].lot); buildExt(); TYC.save&&TYC.save(1); return true; };
OBR.finish=function(id){ const s=S(); s[id]=2; openAll(); };
OBR.daysLeft=id=>{ const s=S(); return s[id]===1?Math.max(0,s[id+'D']-CLK.day):0; };
{ const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.call(TYC); const s=S(), done=[];
    for(const id in DEF) if(s[id]===1&&CLK.day>=s[id+'D']){ s[id]=2; done.push(DEF[id].n); }
    if(done.length){ openAll(); setTimeout(()=>toast('¡Terminó la obra! '+done.join(' y ')+(done.length>1?' ya están listas':' ya está lista'),false,4200),900); } return r; };
  const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); const o=S(); for(const id in DEF) if(o[id]&&DEF[id].lot) killLot(DEF[id].lot); openAll(); }; }
Object.assign(window.__obras,{OPEN,buildLado,buildNave,buildOfi,LOTS,HI});
}
