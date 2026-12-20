// El manejo de la camioneta, la moto y la bici en tercera persona (con la física de DRIFT) y los choques con bollos.
// Facu (diciembre 2026): «añadir del repositorio DRIFT las mecánicas de manejo en 3.ª persona ya sobre los modelos existentes,
// las físicas de choque (sin interiores, no desprendimientos, solo bollos)».
// La física se corre a mano en pasos de 1/60 s (__ty.move): en el navegador de prueba el juego va a ~2 cuadros por segundo.
// uso: npm run build:prueba && node tests/t-manejo.mjs [archivo]. Capturas en .salidas/manejo/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/manejo'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,360):'')); };
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']}); const pg=await (await b.newContext({viewport:{width:1000,height:580}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(5000);
const ev=(f,a)=>pg.evaluate(f,a), shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const fr=async n=>{ const f0=await ev(()=>window.__capa.FPV.fn); await pg.waitForFunction(([f0,n])=>window.__capa.FPV.fn>=f0+n,[f0,n||3],{timeout:90000}); };
await ev(()=>window.__capa.goZone(1)); await pg.waitForFunction(()=>window.__capa.ZONE===1,null,{timeout:30000}); await pg.waitForTimeout(1500);
await ev(()=>{ const s=document.createElement('style'); s.textContent='#h2,.toast,.bubble,#toast,#mira,.pay,#gkh,#tip,#hint{display:none!important}'; document.head.appendChild(s); window.__ty.wxSet(.15,0,0); window.__ty.CLK.min=11*60; });
/* la camioneta, y arriba */
let r=await ev(()=>{ const T=window.__ty, V=window.__veh; T.TY.veh=3; V.VPK.last=3; T.TY.ride=0; T.TY.vp=null; V.vehSync(); V.vehMount(); window.__ty.move(1/60); const M=window.__manejo; return {ride:T.TY.ride,on:M.on,act:M.activo()}; });
T('1.1 la camioneta se maneja con el manejo nuevo (al subirse)', r.ride&&r.on&&r.act, r);
/* una calle larga y despejada: el auto en el medio, mirando a lo largo (sin tránsito, sin gente cerca) */
const pon=(seg,t,lat,yawOff)=>ev(([seg,t,lat,yawOff])=>{ const B=window.__capa.BARRIO||window.__ty.BARRIO, M=window.__manejo, C=M.C, S=window.__capa.BARRIO.plan.SEGS, g=S[seg]; C.x=g.P[0]+g.u[0]*t-g.u[1]*lat; C.z=g.P[1]+g.u[1]*t+g.u[0]*lat; C.yaw=Math.atan2(-g.u[0],-g.u[1])+(yawOff||0);
  C.vx=C.vz=C.w=0; C.stS=0; C.pedT=C.pedB=0; for(const w of C.Wh) w.om=0; C.caja.gear=1; C.caja.wE=90; C.caja.locked=false; C.lastP=null; const P=window.__capa; P.cam.p[0]=P.CX+C.x; P.cam.p[2]=C.z; return [C.x,C.z,C.yaw]; },[seg,t,lat,yawOff||0]);
const drive=(a,n,k)=>ev(([a,n,k])=>{ const M=window.__manejo, C=M.C; M.auto=a; let mx=0, ms=0, sm=0; const o=[];
  for(let i=0;i<n;i++){ window.__ty.move(1/60); mx=Math.max(mx,C.spd); ms=Math.max(ms,Math.abs(C.slip)); sm=Math.max(sm,C.caja.gear); if(k&&i%k===k-1) o.push([+C.x.toFixed(1),+C.z.toFixed(1),+(C.spd*3.6).toFixed(0),C.caja.gear]); }
  M.auto={}; return {x:C.x,z:C.z,yaw:C.yaw,spd:C.spd,kmh:C.spd*3.6,vF:C.vF,gear:C.caja.gear,rpm:C.caja.rpm,mx:mx*3.6,slip:ms,gmax:sm,o,hit:M.n.hit,dent:M.n.dent}; },[a,n,k||0]);
/* el segmento más largo del plano que no sea salida al campo */
const SEG=await ev(()=>{ const S=window.__capa.BARRIO.plan.SEGS; let bi=0, bl=0; S.forEach((g,i)=>{ if(!g.s0&&!g.s1&&g.len>bl){ bl=g.len; bi=i; } }); return [bi,bl]; });
const FZ=await ev(()=>window.__capa.BARRIO.FZ); /* de la línea de fachadas al eje */
const O=Math.max(12,SEG[1]/2-38); console.log('  (calle '+SEG[0]+', '+Math.round(SEG[1])+' m)');
await ev(()=>{ const C=window.__capa; window.__keepT=C.CARS.map(k=>k.off); for(const k of C.CARS) k.off=1; for(const p of C.PEDS) if(p.root.vis){ p.__v=1; p.root.vis=false; } });

/* ---------- 2. el manejo ---------- */
await pon(SEG[0],O,0);
r=await drive({th:1},300,30);
T('2.1 acelera con la curva del motor y pasa los cambios solo (5 s a fondo: de 45 a 110 km/h, 2.ª o más)', r.kmh>45&&r.kmh<110&&r.gmax>=2, {kmh:Math.round(r.kmh),gmax:r.gmax,o:r.o});
const v0=r.kmh, x0=[r.x,r.z]; r=await ev(()=>{ const M=window.__manejo, C=M.C; M.auto={br:1}; let ms=0, n=0; for(;n<600&&C.spd>.4;n++){ window.__ty.move(1/60); ms=Math.max(ms,Math.abs(C.slip)); } M.auto={}; return {x:C.x,z:C.z,kmh:C.spd*3.6,slip:ms,t:n/60}; });
const dist=Math.hypot(r.x-x0[0],r.z-x0[1]);
T('2.2 frena con ABS hasta parar (desde '+Math.round(v0)+' km/h, en menos de 45 m y sin cruzarse)', r.kmh<1.5&&dist<45&&dist>8&&r.slip<.2, {kmh:+r.kmh.toFixed(1),dist:+dist.toFixed(1),t:+r.t.toFixed(1),slip:+r.slip.toFixed(2)});
r=await drive({br:1},120);
T('2.3 con S parado entra la marcha atrás y va para atrás', r.gear===-1&&r.vF<-.5, {gear:r.gear,vF:+r.vF.toFixed(2)});
await pon(SEG[0],O,0); const y0=(await drive({th:.6},90)).yaw; r=await drive({th:.5,st:1},60);
let dy=r.yaw-y0; dy=Math.atan2(Math.sin(dy),Math.cos(dy));
T('2.4 la D dobla a la derecha (el giro baja el rumbo: en el juego la izquierda lo sube)', dy<-.2, {dy:+dy.toFixed(2)});
await pon(SEG[0],O,0); await drive({th:1},150); r=await drive({th:1,st:1,hb:1},40); const r2=await drive({th:.7,st:.4},40);
T('2.5 con el freno de mano y volante la cola se va: derrapa (ángulo de más de 17°)', Math.max(r.slip,r2.slip)>.3, {slip:+Math.max(r.slip,r2.slip).toFixed(2)});
const st=await ev(()=>{ const C=window.__manejo.C; return C.Wh.map(w=>({d:w.driven,f:w.front})); });
T('2.6 tracción trasera con diferencial autoblocante (como en DRIFT, para derrapar)', st.filter(w=>w.d).every(w=>!w.f)&&st.filter(w=>w.d).length===2&&await ev(()=>window.__manejo.C.caja.lsd));

/* ---------- 3. la cámara en tercera persona ---------- */
await pon(SEG[0],O+4,0); await drive({th:.5},60);
await ev(()=>{ window.__manejo.C.cam.e=null; }); await fr(4); await shot('1-tercera-persona');
r=await ev(()=>{ const C=window.__capa, M=window.__manejo, c=M.C.cam, g=window.__veh.VPK.g[3], d=Math.hypot(c.e[0]-C.CX-M.C.x,c.e[2]-M.C.z), fx=-Math.sin(M.C.yaw), fz=-Math.cos(M.C.yaw), ax=(c.e[0]-C.CX-M.C.x)*fx+(c.e[2]-M.C.z)*fz;
  return {d:+d.toFixed(2),atras:+ax.toFixed(2),alto:+(c.e[1]-M.C.y).toFixed(2),vis:g.vis,fp:C.FPV.n,hud:!document.getElementById('mjhud').hidden,txt:document.getElementById('mjhud').textContent}; });
T('3.1 la cámara va atrás y arriba del auto, el auto se ve y no hay manos ni volante en primera persona', r.d>4&&r.d<9&&r.atras<-3&&r.alto>1&&r.vis&&r.fp===0, r);
T('3.2 velocidad y marcha en pantalla', r.hud&&/km\/h/.test(r.txt), r.txt);
await pg.keyboard.press('KeyV'); await fr(4); await shot('1b-adentro');
r=await ev(()=>({v:window.__manejo.vista,fp:window.__capa.FPV.n,fuera:window.__veh.VPK.g[3].vis}));
await pg.keyboard.press('KeyV'); await fr(3); const r3=await ev(()=>({v:window.__manejo.vista,fp:window.__capa.FPV.n,fuera:window.__veh.VPK.g[3].vis}));
T('3.3 V cambia a la vista de adentro (tablero y volante con las manos) y vuelve a la de atrás', r.v==='adentro'&&r.fp>0&&!r.fuera&&r3.v==='atras'&&r3.fp===0&&r3.fuera, [r,r3]);

/* ---------- 4. choques ---------- */
/* contra la pared: el auto mirando de frente a las casas, a 40 km/h */
await pon(SEG[0],O+20,0,-Math.PI/2); const d0=await ev(()=>window.__manejo.n.dent);
await ev(()=>{ const C=window.__manejo.C, fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw); C.vx=fx*11; C.vz=fz*11; for(const w of C.Wh) w.om=11/w.R; });
r=await drive({},90);
const e=await ev(()=>{ const M=window.__manejo, C=M.C; let mx=0; for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ const fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw), rx=Math.cos(C.yaw), rz=-Math.sin(C.yaw); mx=Math.max(mx,M.enCalle(C.x+fx*a*C.L/2+rx*b*C.W/2,C.z+fz*a*C.L/2+rz*b*C.W/2).d); } const W=window.__veh.VPK.v[3].W;
  let n=0, dp=0; for(let i=0;i<8;i++) if(W.dn&&W.dn[i*4+3]>0){ n++; dp=Math.max(dp,W.dn[i*4+3]); } return {mx:+mx.toFixed(2),n,dp:+dp.toFixed(3),log:M.log.slice(-3)}; });
T('4.1 contra la pared rebota y frena: no atraviesa la fachada', r.kmh<12&&e.mx<FZ+.2, {kmh:+r.kmh.toFixed(1),borde:e.mx});
T('4.2 queda un bollo en la trompa (se hunde, no se desprende nada)', e.n>=1&&e.dp>.03, e);
await ev(()=>{ const M=window.__manejo, c=M.C.cam; c.oy=Math.PI*.6; c.op=.3; c.mt=99; c.e=null; c.d=5.4; }); await fr(4); await shot('2-bollo-pared');
/* contra un auto estacionado: el más cercano a la calle elegida */
r=await ev(()=>{ const V=window.__vehs, M=window.__manejo, C=M.C; let b=null, bd=1e9; for(const q of V.L){ if(!q.W.still||!q.n.v||q===window.__veh.VPK.v[3]) continue; const d=Math.hypot(q.px-C.x,q.pz-C.z); if(d<bd){ bd=d; b=q; } }
  window.__est=b; const hx=Math.sin(b.py), hz=Math.cos(b.py); /* de costado, a la puerta, desde la calle */ const sx=-hz, sz=hx, cx=b.px, cz=b.pz;
  const S=window.__capa.BARRIO.plan.SEGS; let best=null; for(const s of [1,-1]){ const x=cx+sx*s*5, z=cz+sz*s*5, d=M.enCalle(x,z).d; if(!best||d<best.d) best={x,z,s,d}; }
  C.x=best.x; C.z=best.z; C.yaw=Math.atan2(-(cx-best.x),-(cz-best.z)); C.vx=C.vz=C.w=0; C.lastP=null; for(const w of C.Wh) w.om=0; const fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw); C.vx=fx*9; C.vz=fz*9; for(const w of C.Wh) w.om=9/w.R;
  window.__capa.cam.p[0]=window.__capa.CX+C.x; window.__capa.cam.p[2]=C.z; return {d:+bd.toFixed(1),id:b.id}; });
await drive({},80);
r=await ev(()=>{ const b=window.__est, W=b.W; let n=0, dp=0; for(let i=0;i<8;i++) if(W.dn&&W.dn[i*4+3]>0){ n++; dp=Math.max(dp,W.dn[i*4+3]); } const C=window.__manejo.C, dd=Math.hypot(C.x-b.px,C.z-b.pz); return {n,dp:+dp.toFixed(3),dd:+dd.toFixed(2),id:b.id}; });
T('4.3 contra un auto estacionado: no se meten uno en el otro y los dos quedan abollados', r.n>=1&&r.dp>.02&&r.dd>1.6, r);
await ev(()=>{ const M=window.__manejo, c=M.C.cam; c.oy=-Math.PI*.35; c.op=.3; c.mt=99; c.e=null; c.d=6; }); await fr(4); await shot('3-choque-estacionado');
/* contra el tránsito: un auto parado adelante */
/* todo en un mismo paso de JavaScript: si no, el tránsito se acomoda solo a su recorrido entre medio */
r=await ev(([seg,O])=>{ const P=window.__capa, M=window.__manejo, C=M.C, S=P.BARRIO.plan.SEGS, g=S[seg], k=P.CARS.find(k=>k.veh&&k.vt&&k.vt!=='bondi'); if(!k) return null; window.__tk=k; const k0={x:k.x,z:k.z,hx:k.hx,hz:k.hz,yaw:k.yaw,v:k.v};
  k.off=0; k.x=g.P[0]+g.u[0]*(O+36); k.z=g.P[1]+g.u[1]*(O+36); k.hx=g.u[0]; k.hz=g.u[1]; k.yaw=Math.atan2(k.hx,k.hz); k.v=0; k.veh.n.p[0]=P.CX+k.x; k.veh.n.p[2]=k.z; k.veh.n.r[1]=k.yaw; k.veh.n.vis=true; k.veh.px=k.x; k.veh.pz=k.z; k.veh.py=k.yaw;
  C.x=g.P[0]+g.u[0]*(O+24); C.z=g.P[1]+g.u[1]*(O+24); C.yaw=Math.atan2(-g.u[0],-g.u[1]); C.lastP=null; const fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw); C.vx=fx*10; C.vz=fz*10; C.w=0; for(const w of C.Wh) w.om=10/w.R;
  P.cam.p[0]=P.CX+C.x; P.cam.p[2]=C.z; M.auto={}; for(let i=0;i<80;i++) window.__ty.move(1/60);
  const W=k.veh.W; let n=0; for(let i=0;i<8;i++) if(W.dn&&W.dn[i*4+3]>0) n++; const lo=(C.x-k.x)*k.hx+(C.z-k.z)*k.hz, out={n,lo:+lo.toFixed(2),v:k.v,vt:k.vt}; Object.assign(k,k0); k.off=1; return out; },[SEG[0],O]);
if(r){
  T('4.4 contra un auto del tránsito: se frena, queda abollado y no se encastran', r.n>=1&&r.v===0&&Math.abs(r.lo)>(r.vt==='flete'?3:2.6), r); }
else T('4.4 contra un auto del tránsito', false, 'no hay tránsito');
/* la gente: se corre, el auto no la pisa */
r=await ev(([seg,O])=>{ const P=window.__capa, M=window.__manejo, C=M.C, S=P.BARRIO.plan.SEGS, g=S[seg], p=P.PEDS.find(p=>p.__v); if(!p) return null; window.__pp=p; p.root.vis=true;
  p.root.p[0]=P.CX+g.P[0]+g.u[0]*(O+50); p.root.p[2]=g.P[1]+g.u[1]*(O+50); C.x=g.P[0]+g.u[0]*(O+42); C.z=g.P[1]+g.u[1]*(O+42); C.yaw=Math.atan2(-g.u[0],-g.u[1]); C.lastP=null; const fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw); C.vx=fx*4; C.vz=fz*4; C.w=0; for(const w of C.Wh) w.om=4/w.R;
  P.cam.p[0]=P.CX+C.x; P.cam.p[2]=C.z; return 1; },[SEG[0],O]);
if(r){ await drive({},150); r=await ev(()=>{ const p=window.__pp, C=window.__manejo.C, P=window.__capa, dx=p.root.p[0]-P.CX-C.x, dz=p.root.p[2]-C.z, fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw), rx=Math.cos(C.yaw), rz=-Math.sin(C.yaw), lo=dx*fx+dz*fz, la=dx*rx+dz*rz; p.root.vis=false; return {lo:+lo.toFixed(2),la:+la.toFixed(2),fuera:Math.abs(lo)>C.L/2+.2||Math.abs(la)>C.W/2+.2}; });
  T('4.5 a la gente no se la pisa: se corre del paso', r.fuera, r); } else T('4.5 la gente', false, 'no hay peatones');

/* ---------- 5. estacionar y los bollos que quedan ---------- */
await pon(SEG[0],O+62,1.2); await drive({th:.4},40); await drive({br:1},60);
r=await ev(()=>{ const M=window.__manejo, C=M.C, x=C.x, z=C.z, yaw=C.yaw, V=window.__veh; window.__ty.vehPark(false); const vp=window.__ty.TY.vp, P=window.__capa, d=Math.hypot(P.cam.p[0]-P.CX-x,P.cam.p[2]-z);
  return {vp:vp&&[+(vp.x-x).toFixed(2),+(vp.z-z).toFixed(2),+(vp.yaw-yaw).toFixed(2)],d:+d.toFixed(2),act:M.activo(),vis:V.VPK.g[3].vis}; });
T('5.1 con F queda estacionada justo donde estaba y uno se baja al costado', r.vp&&Math.abs(r.vp[0])<.01&&Math.abs(r.vp[1])<.01&&Math.abs(r.vp[2])<.01&&r.d>1&&r.d<2.2&&!r.act&&r.vis, r);
r=await ev(()=>{ const s=window.__ty.TYC.snap(), q=s.TY&&s.TY.vdn; return {n:q?q.n.filter((v,i)=>i%4===3&&v>0).length:0}; });
T('5.2 los bollos de la camioneta se guardan con la partida', r.n>=1, r);
r=await ev(()=>{ const V=window.__veh.VPK.v[3]; V.W.dn=null; window.__manejo.repone(); return !!(V.W.dn&&V.W.dn.some((v,i)=>i%4===3&&v>0)); });
T('5.3 y vuelven al cargar', r);
await ev(()=>{ const P=window.__capa, vp=window.__ty.TY.vp; const fx=-Math.sin(vp.yaw), fz=-Math.cos(vp.yaw), rx=Math.cos(vp.yaw), rz=-Math.sin(vp.yaw); const c=P.cam; c.p[0]=P.CX+vp.x+fx*4.2+rx*2.6; c.p[2]=vp.z+fz*4.2+rz*2.6; c.p[1]=1.6;
  c.yaw=Math.atan2(c.p[0]-P.CX-vp.x,c.p[2]-vp.z); c.pitch=-.2; }); await fr(4); await shot('4-estacionada-con-bollos');
/* ---------- 6. la moto y la bici: el mismo manejo, en dos ruedas ---------- */
// Facu (diciembre 2026): «Pasarlo a moto y bici».
const monta=v=>ev(v=>{ const T=window.__ty, V=window.__veh; if(T.TY.ride) T.vehPark(true); T.TY.veh=v; V.VPK.last=v; T.TY.ride=0; T.TY.vp=null; V.vehSync(); T.vehMount(); T.move(1/60); const M=window.__manejo, C=M.C;
  return {act:M.activo(),vi:C.vi,two:C.two,ruedas:C.Wh.length,m:C.m,caja:C.caja.constructor.name}; },v);
const giro=()=>ev(()=>{ const M=window.__manejo, C=M.C, g=window.__veh.VPK.g[C.vi]; return {lean:+C.lean.toFixed(3),gr:+g.r[2].toFixed(3),yaw:C.yaw}; });
const jin=()=>ev(()=>{ const P=window.__capa, M=window.__manejo, C=M.C, c=P.PEDS.concat(P.CH||[]).find(c=>c.mj); const R=window.__manejoRID&&window.__manejoRID();
  return R?{vis:R.root.vis,d:+Math.hypot(R.root.p[0]-P.CX-C.x,R.root.p[2]-C.z).toFixed(2),ride:R.ride,enPeds:!!c}:null; });
r=await monta(2);
T('6.1 la moto también va con el manejo nuevo: dos ruedas en línea, motor 110 con su caja', r.act&&r.vi===2&&r.two&&r.ruedas===2&&r.caja==='Caja', r);
await pon(SEG[0],O,0); r=await drive({th:1},300,30);
T('6.2 la moto acelera y pasa los cambios (5 s a fondo: de 35 a 95 km/h)', r.kmh>35&&r.kmh<95&&r.gmax>=2, {kmh:Math.round(r.kmh),gmax:r.gmax,o:r.o});
{ const x0=[r.x,r.z], v0=r.kmh; r=await ev(()=>{ const M=window.__manejo, C=M.C; M.auto={br:1}; let n=0; for(;n<600&&C.spd>.4;n++) window.__ty.move(1/60); M.auto={}; return {x:C.x,z:C.z,kmh:C.spd*3.6,t:n/60}; });
  const d=Math.hypot(r.x-x0[0],r.z-x0[1]); T('6.3 la moto frena hasta parar (desde '+Math.round(v0)+' km/h, en menos de 40 m)', r.kmh<1.5&&d<40, {d:+d.toFixed(1),t:+r.t.toFixed(1)}); }
await pon(SEG[0],O,0); await drive({th:.7},120); const g0=await giro(); r=await drive({th:.5,st:1},45); const g1=await giro();
{ let dy=g1.yaw-g0.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy));
  T('6.4 la D dobla a la derecha y la moto se inclina hacia la curva (el modelo entero, con las ruedas)', dy<-.15&&g1.lean<-.12&&Math.abs(g1.gr-g1.lean)<1e-3, {dy:+dy.toFixed(2),lean:g1.lean,modelo:g1.gr}); }
await ev(()=>{ const c=window.__manejo.C.cam; c.oy=0; c.op=0; c.e=null; }); await fr(4); await shot('5-moto-doblando');
r=await jin(); T('6.5 arriba va el personaje del menú, sentado, que no es un peatón', r&&r.vis&&r.d<.6&&r.ride===1&&!r.enPeds, r);
/* la moto contra la pared */
await pon(SEG[0],O+20,0,-Math.PI/2); await ev(()=>{ const C=window.__manejo.C, fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw); C.vx=fx*9; C.vz=fz*9; for(const w of C.Wh) w.om=9/w.R; });
r=await drive({},90); { const e=await ev(()=>{ const M=window.__manejo, C=M.C, W=window.__veh.VPK.v[2].W; let n=0; if(W.dn) for(let i=0;i<8;i++) if(W.dn[i*4+3]>0) n++; return {n,borde:+M.enCalle(C.x,C.z).d.toFixed(2)}; });
  T('6.6 la moto contra la pared rebota, no atraviesa y queda con un bollo', r.kmh<10&&e.borde<FZ&&e.n>=1, Object.assign(e,{kmh:+r.kmh.toFixed(1)})); }
await ev(()=>{ const c=window.__manejo.C.cam; c.oy=Math.PI*.55; c.op=.25; c.mt=99; c.e=null; }); await fr(4); await shot('6-moto-pared');
/* la bici */
r=await monta(1);
T('6.7 la bici también: dos ruedas y las piernas (sin motor ni caja)', r.act&&r.vi===1&&r.two&&r.caja==='Pedales', r);
await pon(SEG[0],O,0); r=await drive({th:1},300,60); const b5=r.kmh; r=await drive({th:1},600);
T('6.8 pedaleando: a los 5 s de 14 a 32 km/h y no pasa de 40', b5>14&&b5<32&&r.mx<40, {a5s:Math.round(b5),max:Math.round(r.mx)});
r=await ev(()=>document.getElementById('mjhud').textContent); T('6.9 la bici muestra la velocidad, sin marchas', /km\/h/.test(r)&&/pedale/.test(r), r);
await pon(SEG[0],O,0); await drive({th:1},150); const h0=await giro(); r=await drive({th:.8,st:-1},40); const h1=await giro();
{ let dy=h1.yaw-h0.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); T('6.10 la A dobla a la izquierda y la bici se inclina hacia ese lado', dy>.12&&h1.lean>.08, {dy:+dy.toFixed(2),lean:h1.lean}); }
await ev(()=>{ const c=window.__manejo.C.cam; c.oy=-.5; c.op=.05; c.mt=99; c.e=null; }); await fr(4); await shot('7-bici');
r=await jin(); T('6.11 en la bici va el personaje', r&&r.vis&&r.d<.6, r);
await pon(SEG[0],O+20,0,-Math.PI/2); await ev(()=>{ const C=window.__manejo.C, fx=-Math.sin(C.yaw), fz=-Math.cos(C.yaw); C.vx=fx*7; C.vz=fz*7; for(const w of C.Wh) w.om=7/w.R; });
await drive({},80); r=await ev(()=>{ const W=window.__veh.VPK.v[1].W; return {n:W.dn?[0,1,2,3,4,5,6,7].filter(i=>W.dn[i*4+3]>0).length:0,borde:+window.__manejo.enCalle(window.__manejo.C.x,window.__manejo.C.z).d.toFixed(2)}; });
T('6.12 la bici choca la pared sin atravesarla y sin bollos', r.n===0&&r.borde<FZ, r);
await pon(SEG[0],O+8,0); await pg.keyboard.press('KeyV'); await drive({th:.5},30); await fr(4); await shot('8-bici-adentro');
r=await ev(()=>({v:window.__manejo.vista,fp:window.__capa.FPV.n,fuera:window.__veh.VPK.g[1].vis,jin:window.__manejoRID().root.vis})); await pg.keyboard.press('KeyV');
T('6.13 V en la bici: el manubrio con las manos, sin la bici ni el personaje de afuera', r.v==='adentro'&&r.fp>0&&!r.fuera&&!r.jin, r);
await drive({br:1},60); r=await ev(()=>{ const M=window.__manejo, C=M.C, x=C.x, z=C.z; window.__ty.vehPark(false); const vp=window.__ty.TY.vp; return {vp:vp&&[+(vp.x-x).toFixed(2),+(vp.z-z).toFixed(2)],jin:window.__manejoRID().root.vis,act:M.activo()}; });
T('6.14 la bici queda estacionada donde estaba y el personaje de arriba se va', r.vp&&Math.abs(r.vp[0])<.01&&Math.abs(r.vp[1])<.01&&!r.jin&&!r.act, r);
/* el sombreador: con bollos hunde la chapa en el lugar del golpe */
r=await ev(()=>{ const P=window.__capa, G=P.GEAR||null; return !!(window.__vehs&&window.__veh.VPK.v[3].W.dd); });
T('5.5 sin errores', !errs.length, errs.slice(0,3));
await ev(()=>{ const C=window.__capa; window.__keepT.forEach((o,i)=>{ if(C.CARS[i]) C.CARS[i].off=o; }); });
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
