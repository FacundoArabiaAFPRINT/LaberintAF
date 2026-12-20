// Los vehículos (parte 5 de los gráficos nuevos).
// Facu (diciembre 2026): «Seguí con vehículos». Cada vehículo es un modelo a escala 1:1 del mismo motor que las armas (sombreador GEAR):
// carrocería con pintura y vidrios, ruedas que giran y doblan, luces de noche; una malla por tipo que comparten todos los del barrio.
// uso: npm run build:prueba && node tests/t-vehiculos.mjs [archivo]. Capturas en .salidas/vehiculos/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/vehiculos'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,340):'')); };
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']}); const pg=await (await b.newContext({viewport:{width:1100,height:640}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForFunction(()=>window.__ty&&window.__ty.TY&&window.__ty.TY.guns&&window.__ty.TY.guns.minigun,null,{timeout:60000}).catch(()=>{});
await pg.waitForTimeout(5000);
const ev=(f,a)=>pg.evaluate(f,a), shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
/* espera a que se dibujen n cuadros (el navegador de prueba va lento) */
const fr=async n=>{ const f0=await ev(()=>window.__capa.FPV.fn); await pg.waitForFunction(([f0,n])=>window.__capa.FPV.fn>=f0+n,[f0,n||3],{timeout:90000}); };
await ev(()=>window.__capa.goZone(1)); await pg.waitForFunction(()=>window.__capa.ZONE===1,null,{timeout:30000}); await pg.waitForTimeout(1500);
await ev(()=>{ const s=document.createElement('style'); s.textContent='#hud,#h2,.toast,.bubble,#toast,#obj,#lvl,#mnav,#minimap,#mm,#amm,#mira,#pv,.pay,#gkh,#tip,#hint{display:none!important}'; document.head.appendChild(s);
  const C=window.__capa; window.__ty.wxSet(.15,0,0); window.__ty.CLK.min=10.5*60; if(C.GUN.on) C.toggleGun(); });
const cam=(x,y,z,tx,ty,tz)=>ev(([x,y,z,tx,ty,tz])=>{ const C=window.__capa, c=C.cam; c.p[0]=C.CX+x; c.p[1]=y; c.p[2]=z; c.yaw=Math.atan2(x-tx,z-tz); c.pitch=Math.atan2(ty-y,Math.hypot(tx-x,tz-z)); const M=window.__ty.MOV; if(M) M.vx=M.vz=0; },[x,y,z,tx,ty,tz]);
let r;
const AUTOS=['hatch','sedan','pick','suv','depor','ev','casc','remis','patru','furgon','ambu','flete','bondi','limo','cupula'], DOS=['bici','moto','motoc'];

/* ---------- 1. los modelos ---------- */
r=await ev(([AUTOS,DOS])=>{ const C=window.__capa, V=window.__vehs, o={}; for(const id of AUTOS.concat(DOS)){ const D=C.WMD['v_'+id]; if(!D){ o[id]=null; continue; } const q=V.caja(id), vh=D.veh, f=x=>+x.toFixed(3);
    o[id]={L:vh.L,W:vh.W,rw:vh.rw,wb:vh.wb,nb:D.nb,tri:Math.round(q.n/3),n0:V.VN0['w_v_'+id]||0,largo:f(q.hi[2]-q.lo[2]),ancho:f(q.hi[0]-q.lo[0]),alto:f(q.hi[1]),piso:f(q.lo[1]),
      ruedas:vh.wh.map(w=>{ const B=q.B[w.b]; return B?{d:f(B.hi[1]-B.lo[1]),y:f(B.lo[1]),z:f((B.hi[2]+B.lo[2])/2),x:f((B.hi[0]+B.lo[0])/2),c:w.c.map(f)}:null; }),mats:[...new Set(D.pal.map(p=>p[1]||0))].sort((a,b)=>a-b)}; }
  return {o,G:C.WMD.v_sedan?Object.keys(C.WMD).filter(k=>k.startsWith('v_')).length:0,fp:['v_fpbici','v_fpmoto','v_fpauto'].map(k=>!!C.WMD[k]),arma:Object.keys(C.FPV.guns).filter(k=>k.startsWith('v_')).length}; },[AUTOS,DOS]);
const MO=r.o, todos=AUTOS.concat(DOS);
T('1.1 están los 15 modelos de cuatro ruedas, la bici, las dos motos y los tres de primera persona', todos.every(id=>MO[id])&&r.fp.every(x=>x), {modelos:r.G});
T('1.2 ningún vehículo quedó anotado como arma', r.arma===0, r.arma);
T('1.3 medidas reales: autos de 3,6 a 5,6 m de largo y 1,6 a 2,1 de ancho; la limusina, de 6,5 a 8 m; el colectivo, de 8 a 12,5 m', AUTOS.every(id=>{ const m=MO[id]; return id==='bondi'?m.L>=8&&m.L<=12.5&&m.W>2.2&&m.W<2.7:id==='limo'?m.L>6.5&&m.L<8&&m.W>1.7&&m.W<2.1:id==='flete'||id==='furgon'||id==='ambu'?m.L>4.4&&m.L<7&&m.W>1.7&&m.W<2.4:m.L>=3.6&&m.L<=5.6&&m.W>=1.6&&m.W<=2.1; }), AUTOS.map(id=>MO[id].L+'x'+MO[id].W));
T('1.4 la malla mide lo que dice el modelo (largo a menos de 6 %, ancho con espejos hasta 45 cm más, 60 en el colectivo)', AUTOS.every(id=>{ const m=MO[id]; return Math.abs(m.largo-m.L)/m.L<.06&&m.ancho>=m.W-.06&&m.ancho<m.W+(id==='bondi'?.6:.45); }), AUTOS.map(id=>MO[id].largo+'x'+MO[id].ancho));
T('1.5 alturas de verdad: autos de 1,2 a 2 m, furgones y fletes hasta 3,2, el colectivo de 2,8 a 3,5', AUTOS.every(id=>{ const a=MO[id].alto; return id==='bondi'?a>2.8&&a<3.5:['furgon','ambu','flete'].includes(id)?a>1.9&&a<3.2:a>1.2&&a<2.05; }), AUTOS.map(id=>MO[id].alto));
T('1.6 cuatro ruedas apoyadas en el piso, del diámetro del modelo, dos adelante y dos atrás, una de cada lado', AUTOS.every(id=>{ const m=MO[id], w=m.ruedas; return w.length===4&&w.every(q=>q&&Math.abs(q.y)<.02&&Math.abs(q.d-2*m.rw)<.03)&&w[0].z>0&&w[1].z>0&&w[2].z<0&&w[3].z<0&&w[0].x*w[1].x<0&&w[2].x*w[3].x<0&&Math.abs((w[0].z-w[2].z)-m.wb)<.05; }), AUTOS.map(id=>MO[id].ruedas.map(q=>q&&q.d)[0]));
T('1.7 nada queda debajo del piso', todos.every(id=>MO[id].piso>-.03), todos.map(id=>MO[id].piso));
T('1.8 modelos detallados (más de 4.000 triángulos cada auto) con un corte para dibujar menos de lejos', AUTOS.every(id=>MO[id].tri>4000&&MO[id].n0>0&&MO[id].n0<MO[id].tri*3), AUTOS.map(id=>MO[id].tri));
T('1.9 cada uno lleva pintura, vidrio, goma y metal', AUTOS.every(id=>[8,9,7,2].every(k=>MO[id].mats.includes(k))), MO.sedan.mats);
T('1.10 la bici y las motos: dos ruedas en el piso, de 1,6 a 2,2 m de largo y menos de 85 cm de ancho', DOS.every(id=>{ const m=MO[id]; return m.ruedas.length===2&&m.ruedas.every(q=>q&&Math.abs(q.y)<.03)&&m.largo>1.6&&m.largo<2.25&&m.ancho<.85&&m.tri>1500; }), DOS.map(id=>MO[id].largo+'x'+MO[id].ancho+' '+MO[id].tri));

/* ---------- 2. el barrio: estacionados y tránsito ---------- */
await fr(4);
r=await ev(()=>{ const C=window.__capa, V=window.__vehs, B=C.BARRIO, st=V.L.filter(v=>v.W.still), tr=B.cars.filter(k=>k.vt), M=new Map(); for(const v of V.L){ const q=M.get(v.id); if(!q) M.set(v.id,v.W.mesh); else if(q!==v.W.mesh) return {mal:v.id}; }
  let lejos=0; B.parked.forEach((q,i)=>{ const v=st[i]; if(!v||v.id!==q.t||Math.hypot(v.n.p[0]-C.CX-q.x,v.n.p[2]-q.z)>.01) lejos++; });
  const col=new Set(st.map(v=>Array.from(v.W.pal.slice(0,3)).map(x=>x.toFixed(2)).join())).size;
  return {veh:V.L.length,quietos:st.length,parked:B.parked.length,lejos,tipos:M.size,col,transito:tr.length,con:tr.filter(k=>k.veh).length,tt:[...new Set(tr.map(k=>k.vt))],viejo:B.cars.filter(k=>k.parts&&k.parts.length>12).length}; });
T('2.1 cada auto estacionado del plano tiene su modelo en su lugar', r.parked>20&&r.quietos===r.parked&&r.lejos===0, r);
T('2.2 una sola malla por tipo, compartida por todos', !r.mal&&r.tipos>=10, {tipos:r.tipos,vehiculos:r.veh});
T('2.3 los estacionados salen de varios colores', r.col>=6, r.col);
T('2.4 cada vehículo del tránsito tiene su modelo (colectivo, remís, patrullero, furgones, flete…)', r.transito>=8&&r.con===r.transito&&['bondi','remis','patru','furgon','flete'].every(t=>r.tt.includes(t)), {transito:r.transito,tipos:r.tt});
r=await ev(()=>{ const C=window.__capa, V=window.__vehs, B=C.BARRIO, L=B.cars.filter(k=>k.veh&&!k.off&&k.x>-9000), o={n:L.length,pos:0,giro:0,mov:0,dobla:0}; const a=L.map(k=>({x:k.x,z:k.z,sp:k.veh.spin}));
  C.animCity(1/30); L.forEach((k,i)=>{ const v=k.veh, ds=Math.hypot(k.x-a[i].x,k.z-a[i].z); if(Math.abs(v.n.p[0]-C.CX-k.x)<1e-3&&Math.abs(v.n.p[2]-k.z)<1e-3&&Math.abs(v.n.r[1]-k.yaw)<1e-3) o.pos++;
    if(ds>.03){ o.mov++; let d=v.spin-a[i].sp; d=Math.atan2(Math.sin(d),Math.cos(d)); if(Math.abs(Math.abs(d)-ds/v.D.veh.rw)<.02) o.giro++; } });
  for(let i=0;i<360;i++){ C.animCity(1/20); for(const k of L) if(Math.abs(k.veh.st)>.04) k.dob=1; } o.dobla=L.filter(k=>k.dob).length; o.max=Math.max(...L.map(k=>Math.abs(k.veh.st))); return o; });
T('2.5 el modelo va exactamente donde va el auto del tránsito', r.n>=8&&r.pos===r.n, r);
T('2.6 las ruedas giran lo que el auto avanza (distancia ÷ radio)', r.mov>=4&&r.giro===r.mov, {andando:r.mov,bien:r.giro});
T('2.7 en las curvas las ruedas de adelante doblan', r.dobla>=2, {doblaron:r.dobla});
/* un auto de prueba manejado a mano: frena de golpe y prende la luz de freno, baja la trompa */
r=await ev(()=>{ const C=window.__capa, V=window.__vehs, k=C.BARRIO.cars.find(k=>k.veh&&!k.off), v=V.spawn('sedan',k.x+3,k.z+3,0,{col:'#c0392b'}), P=V.VC||null; let z=k.z+3; const dt=1/30;
  for(let i=0;i<40;i++){ z+=8*dt; V.mueve(v,k.x+3,z,0,dt,0,0); } const a={v:+v.v.toFixed(2),brk:v.brk,pit:+v.pit.toFixed(4)}; for(let i=0;i<4;i++){ z+=(8-i*2)*dt; V.mueve(v,k.x+3,z,0,dt,0,0); }
  const f={brk:v.brk,pit:+v.pit.toFixed(4),mt:v.W.mt[9]}; for(let i=0;i<60;i++) V.mueve(v,k.x+3,z,0,dt,0,0); const q={v:+v.v.toFixed(2),brk:v.brk};
  for(let i=0;i<12;i++){ z+=6*dt; V.mueve(v,k.x+3+i*.05,z,i*.03,dt,1,0); } const d={st:+v.st.toFixed(3),on:v.on,faro:v.W.mt[8]}; v.n.vis=false; V.saca(v.n); return {a,f,q,d,quedan:V.L.includes(v)}; });
T('2.8 andando no frena; al frenar de golpe prende la luz de freno y baja la trompa; parado en la calle, la deja prendida', r.a.brk===0&&r.a.v>7&&r.f.brk===1&&r.f.pit>0&&r.f.mt===5&&r.q.brk===1, r);
T('2.9 al doblar gira la dirección y con las luces prendidas los faros alumbran', Math.abs(r.d.st)>.05&&r.d.on===1&&r.d.faro===5&&!r.quedan, r.d);

/* ---------- 3. se dibujan: de cerca, de lejos y con sombra ---------- */
const K=await ev(()=>{ const C=window.__capa, L=C.BARRIO.cars; for(const k of L) k.dob=0; C.BARRIO.tick0=C.BARRIO.tick; C.BARRIO.tick=()=>{}; C.free=true; C.FPV.hide=()=>true; for(const p of C.PEDS) p.root.vis=false;
  return L.filter(k=>k.veh&&!k.off&&k.x>-9000).map(k=>({t:k.tipo,x:k.x,z:k.z,yaw:k.yaw,L:k.L})); });
const mira=async(nm,k,h)=>{ const fx=Math.sin(k.yaw), fz=Math.cos(k.yaw), lado=k.t==='limo'?-1:1, rx=fz*lado, rz=-fx*lado, d=k.L*.55+2.6;   /* la limusina, del lado de la calle */ await cam(k.x+fx*d*.55+rx*d*.8,h||1.5,k.z+fz*d*.55+rz*d*.8,k.x,.8,k.z); await fr(3); await shot(nm); };
/* un auto del tránsito puede andar por la ruta, afuera del pueblo, donde la cámara no llega: se hace correr el tránsito hasta que esté adentro */
const trae=t=>ev(t=>{ const C=window.__capa, B=C.BARRIO, k=B.cars.find(q=>q.tipo===t&&q.veh&&!q.off); if(!k) return null; const f=B.tick; B.tick=B.tick0; for(let i=0;i<1500&&!(Math.abs(k.x)<95&&Math.abs(k.z)<80);i++) C.animCity(.1); for(let i=0;i<3;i++) C.animCity(1/30); B.tick=f;
  return k.off||k.x<-9000?null:{t:k.tipo,x:k.x,z:k.z,yaw:k.yaw,L:k.L}; },t);
const gente=()=>ev(()=>{ for(const p of window.__capa.PEDS) p.root.vis=false; });
const k0=(await trae('remis'))||K[0]; await gente(); await mira('1-remis',k0);
r=await ev(([x,z])=>{ const C=window.__capa, V=window.__vehs, c=C.cam; let see=0, sh=0, cerca=0, lejos=0, fuera=0, det=0; for(const v of V.L){ const g=v.W; if(/^(bici|moto|motoc)$/.test(v.id||g.id)) continue; /* las de dos ruedas no tienen versión de lejos (son livianas) */ if(g.see){ see++; if(g.d<=g.D.lod) cerca++; else { lejos++; if(g.mesh.n0<g.mesh.n) det++; } } if(g.sh) sh++; if(g.d>g.D.far&&g.see) fuera++; }
  return {see,sh,cerca,lejos,det,fuera}; },[k0.x,k0.z]);
T('3.1 se dibujan los que se ven, los cercanos con todo el detalle y los lejanos con menos', r.see>=3&&r.cerca>=1&&r.fuera===0&&(r.lejos===0||r.det===r.lejos), r);
T('3.2 los cercanos hacen sombra en la calle', r.sh>=1, r.sh);
for(const [t,n,h] of [['bondi','2-colectivo',2.2],['patru','3-patrullero'],['flete','4-flete',1.9],['limo','5-limusina'],['furgon0','6-furgon']]){ const k=await trae(t); await gente(); if(k) await mira(n,k,h); }
/* cada modelo, de frente y de atrás, en un lugar de la calle */
await ev(()=>{ for(const k of window.__capa.BARRIO.cars) k.off0=k.off, k.off=true; }); 
const P0={x:k0.x,z:k0.z,yaw:k0.yaw};
for(const id of ['hatch','sedan','pick','suv','depor','ev','casc','furgon','ambu','cupula','moto','motoc','bici']){ await ev(([id,x,z,yw])=>{ const V=window.__vehs; if(V.cur){ V.cur.n.vis=false; V.saca(V.cur.n); } V.cur=V.spawn(id,x,z,yw,{s:.37}); },[id,P0.x,P0.z,P0.yaw]);
  await mira('7-'+id,{x:P0.x,z:P0.z,yaw:P0.yaw,L:MO[id].L||2}); }
await ev(()=>{ const V=window.__vehs; if(V.cur){ V.cur.n.vis=false; V.saca(V.cur.n); V.cur=null; } for(const k of window.__capa.BARRIO.cars) k.off=k.off0; });

/* ---------- 4. de noche ---------- */
await ev(()=>{ const C=window.__capa; window.__ty.CLK.min=22.5*60; C.BARRIO.tick=C.BARRIO.tick0; }); await fr(5);
r=await ev(()=>{ const C=window.__capa, V=window.__vehs, L=C.BARRIO.cars.filter(k=>k.veh&&!k.off&&k.x>-9000), st=V.L.filter(v=>v.W.still), p=L.find(k=>k.vt==='patru'), o={noche:+V.night.toFixed(2),n:L.length,on:L.filter(k=>k.veh.on).length,faro:L.filter(k=>k.veh.W.mt[8]===5&&k.veh.W.mt[9]===5).length,quietos:st.filter(v=>v.on||v.W.mt[8]===5).length,fl:[],bal:[]};
  if(p) for(let i=0;i<24;i++){ C.animCity(1/20); if(!o.fl.includes(p.veh.fl)) o.fl.push(p.veh.fl); const c=Array.from(p.veh.W.pal.slice(21*3,21*3+3)).map(x=>x.toFixed(2)).join(); if(!o.bal.includes(c)) o.bal.push(c); } o.mt=p?p.veh.W.mt[21]:null; return o; });
T('4.1 de noche el tránsito anda con los faros y las luces de atrás prendidos; los estacionados, apagados', r.noche>.45&&r.n>=8&&r.on===r.n&&r.faro===r.n&&r.quietos===0, r);
T('4.2 la baliza del patrullero alterna entre sus dos luces', r.fl.includes(1)&&r.fl.includes(2)&&r.bal.length===2&&r.mt===5, {fl:r.fl,colores:r.bal});
await ev(()=>{ const C=window.__capa; C.BARRIO.tick=()=>{}; });
for(const [t,n] of [['patru','8-noche-patrullero'],['suv','8-noche-camioneta'],['bondi','8-noche-colectivo'],['limo','8-noche-limusina']]){ const k=await trae(t); await gente(); if(k) await mira(n,k,t==='bondi'?2.2:1.5); }
await ev(()=>{ window.__ty.CLK.min=10.5*60; }); await fr(3);

/* ---------- 5. los tuyos: estacionados y en primera persona ---------- */
const mios={}, HN=await ev(()=>{ const h=window.__capa.BARRIO.places.find(p=>p.k==='home'); return {nx:h.nx,nz:h.nz}; });
for(const i of [1,2,3]){ const v=await ev(i=>{ const T=window.__ty, V=window.__veh; if(T.TY.ride) V.vehPark(true); T.TY.veh=i; V.VPK.last=i; T.TY.ride=0; T.TY.vp=null; V.vehSync(); return V.vAt(); },i); await fr(2); await ev(()=>window.__veh.vehSync());
  const d=i===3?6.5:3.2, fx=Math.sin(v.yaw), fz=Math.cos(v.yaw); await ev(()=>{ window.__capa.FPV.hide=()=>true; window.__capa.free=true; }); await gente(); await cam(v.x+fx*d*.55+HN.nx*d*.85,1.45,v.z+fz*d*.55+HN.nz*d*.85,v.x,.7,v.z); await fr(3);
  const a=await ev(i=>{ const C=window.__capa, K=window.__veh.VPK, v=window.__veh.vAt(); return {vis:K.g.map(g=>g?g.vis:null),id:K.v[i].id,see:K.v[i].W.see,d:+Math.hypot(K.v[i].n.w[12]-C.CX-v.x,K.v[i].n.w[14]-v.z).toFixed(3)}; },i); await shot('9-mio-'+i);
  await ev(([x,z,yw])=>{ const C=window.__capa; C.FPV.hide=()=>false; C.free=false; if(window.__manejo) window.__manejo.vista='adentro'; /* la camioneta va en tercera persona: acá se mira la vista de adentro (V) */ window.__veh.vehMount(); C.cam.p[0]=C.CX+x; C.cam.p[2]=z; C.cam.yaw=yw+Math.PI; C.cam.pitch=-.12; },[P0.x,P0.z,P0.yaw]); await fr(4);
  const p=await ev(i=>{ const C=window.__capa, X=C.FPV.extra; return {ride:window.__ty.TY.ride,vis:X.map(w=>!!w.vis),izq:C.ARMS[1].on,der:C.ARMS[0].on,fuera:window.__veh.VPK.g[i].vis}; },i); await shot('10-manejando-'+i);
  /* doblando: el manubrio o el volante acompañan */
  const g=await ev(async i=>{ const C=window.__capa, W=C.FPV.extra[i-1], f0=C.FPV.fn, m0=Array.from(i===3?W.L[1]:W.bm.slice(0,16)), y0=C.cam.yaw;
    await new Promise(r=>{ const f=()=>{ C.cam.yaw+=.05; if(C.FPV.fn>=f0+5) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); const m1=Array.from(i===3?W.L[1]:W.bm.slice(0,16)); C.cam.yaw=y0;
    return +m0.map((x,j)=>Math.abs(x-m1[j])).reduce((a,b)=>a+b,0).toFixed(4); },i);
  mios[i]={a,p,g}; await ev(()=>{ window.__veh.vehPark(true); if(window.__manejo) window.__manejo.vista='atras'; }); await fr(2); }
T('5.1 tu bici, tu moto con la caja y tu camioneta con cúpula: cada una estacionada en su lugar, y solo la que tenés', [1,2,3].every(i=>mios[i].a.id===['','bici','motoc','cupula'][i]&&mios[i].a.vis[i]===true&&mios[i].a.vis.filter(x=>x).length===1&&mios[i].a.see===1&&mios[i].a.d<.05), [1,2,3].map(i=>mios[i].a));
T('5.2 al subir se ve el manubrio de la bici, el de la moto con su reloj o el tablero con el volante, y ningún otro', [1,2,3].every(i=>mios[i].p.ride===1&&mios[i].p.vis[i-1]&&mios[i].p.vis.filter(x=>x).length===1&&!mios[i].p.fuera), [1,2,3].map(i=>mios[i].p.vis));
T('5.3 las dos manos van en el manubrio o en el volante', [1,2,3].every(i=>mios[i].p.izq&&mios[i].p.der), [1,2,3].map(i=>[mios[i].p.izq,mios[i].p.der]));
T('5.4 al doblar, el manubrio y el volante giran', [1,2,3].every(i=>mios[i].g>.01), [1,2,3].map(i=>mios[i].g));
r=await ev(()=>({ride:window.__ty.TY.ride,vis:window.__capa.FPV.extra.map(w=>!!w.vis)})); T('5.5 al bajar no queda nada en pantalla', !r.ride&&r.vis.every(x=>!x), r);

/* ---------- 6. los de la historia y las misiones ---------- */
r=await ev(()=>{ const C=window.__capa, V=window.__vehs, P=C.TRP, bajo=(g,v)=>{ for(let n=v.n;n;n=n.par||null) if(n===g) return true; const st=[g]; while(st.length){ const q=st.pop(); if(q===v.n) return true; st.push(...q.kids); } return false; }, o={};
  for(const k of ['furgonN','afp','motoC','furgon']){ const g=P[k]; if(!g){ o[k]=null; continue; } const v=V.L.find(v=>bajo(g,v)); o[k]=v?{id:v.id,auto:!!v.o.auto,c:Array.from(v.W.pal.slice(0,3)).map(x=>+x.toFixed(2)),c2:Array.from(v.W.pal.slice(3,6)).map(x=>+x.toFixed(2))}:0; }
  const af=C.BARRIO.cars.find(k=>k.pal&&k.vt==='pick'); o.afT=af?{id:af.veh&&af.veh.id,col:af.col}:null; return o; });
T('6.1 los vehículos de la trama usan los modelos nuevos (el furgón violeta, la moto del cadete, la camioneta de AF PRINT)', r.furgonN&&r.furgonN.id==='furgon'&&r.motoC&&r.motoC.id==='moto'&&r.afp&&r.afp.id==='pick', r);
T('6.2 la camioneta de AF PRINT es azul con la parte de abajo clara, estacionada y en el tránsito', r.afp&&r.afp.c[2]>r.afp.c[0]&&r.afp.c2[0]>.8&&r.afT&&r.afT.id==='pick', {afp:r.afp,afT:r.afT});
r=await ev(()=>{ const C=window.__capa, V=window.__vehs, G=window.__glock, n0=V.L.length, g0=C.GEARL.length; G.MIS[1].go(); const a=V.L.length, ia=V.L.slice(n0).map(v=>v.id); G.fail('prueba'); const b=V.L.length, gb=C.GEARL.length;
  G.MIS[2].go(); const c=V.L.length, ic=V.L.slice(b).map(v=>v.id); G.fail('prueba'); return {n0,a,ia,b,c,ic,d:V.L.length,g0,gb,g1:C.GEARL.length}; });
T('6.3 el corte de ruta trae su camioneta vieja y El Pintor su moto; al terminar la misión no queda ninguno', r.ia.includes('pick')&&r.ic.includes('moto')&&r.b===r.n0&&r.d===r.n0&&r.gb===r.g0&&r.g1===r.g0, r);

await fr(3);
T('sin errores de página', errs.length===0, errs.slice(0,4));
console.log('\n'+ok+' bien, '+mal+' mal. Capturas en '+dir); await b.close(); process.exit(mal?1:0);
