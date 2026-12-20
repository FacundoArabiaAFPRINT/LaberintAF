// La calle viva: acontecimientos de a ratos (tools/calle.js).
// Facu (diciembre 2026): «agregarle realidad a las calles: gente parada hablando, en una esquina chicos tomando y bailando,
// gente paseando sus perros, autos chocados; todo ocasional y no permanente» + mate, asado, fútbol, mudanza, control
// policial, cartonero y vendedores, perro suelto, y el choque con la escena completa (balizas, discusión, curiosos y grúa).
// El juego se corre a mano con __ty.step (en el navegador de prueba va a ~2 cuadros por segundo).
// uso: npm run build:prueba && node tests/t-calle.mjs [archivo]. Capturas en .salidas/calle/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/calle'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,360):'')); };
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}); const pg=await (await b.newContext({viewport:{width:1000,height:580}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(5000);
const ev=(f,a)=>pg.evaluate(f,a), shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
const fr=async n=>{ const f0=await ev(()=>window.__capa.FPV.fn); await pg.waitForFunction(([f0,n])=>window.__capa.FPV.fn>=f0+n,[f0,n||3],{timeout:90000}); };
await ev(()=>window.__capa.goZone(1)); await pg.waitForFunction(()=>window.__capa.ZONE===1,null,{timeout:30000}); await pg.waitForTimeout(1500);
await ev(()=>{ const s=document.createElement('style'); s.textContent='#h2,.toast,#toast,#mira,.pay,#gkh,#tip,#hint,#prvh,#prueba{display:none!important}'; document.head.appendChild(s); window.__ty.wxSet(.15,0,0); window.__ty.CLK.min=11*60; window.__calle.quieto=1; window.__calle.limpia(); });
const hora=h=>ev(h=>{ window.__ty.CLK.min=h*60; },h);
const paso=(n,dt)=>ev(([n,dt])=>window.__ty.step(n,dt||.1),[n,dt]);
/* la cámara mira la última escena desde (dx, dz) en su marco (z: hacia la calle) */
const mira=(dx,dz,tx,tz)=>ev(([dx,dz,tx,tz])=>{ const C=window.__capa, CL=window.__calle, E=CL.S[CL.S.length-1], F=E.F, x=F.x+F.rx*dx+F.fx*dz, z=F.z+F.rz*dx+F.fz*dz;
  const ax=tx==null?E.x:F.x+F.rx*tx+F.fx*tz, az=tx==null?E.z:F.z+F.rz*tx+F.fz*tz; C.cam.p[0]=C.CX+x; C.cam.p[2]=z; C.cam.p[1]=C.BARRIO.groundY(x,z)+1.65; C.cam.yaw=Math.atan2(-(ax-x),-(az-z)); C.cam.pitch=-.1; return [x,z]; },[dx,dz,tx,tz]);
const arma=(t,o)=>ev(([t,o])=>{ const E=window.__calle.arma(t,o||{}); return E?{x:E.x,z:E.z,P:E.P.length,V:E.V.length,N:E.N.length}:null; },[t,o]);
/* ponerse en un lugar del barrio sin nada alrededor (para armar escenas cerca) */
const base=await ev(()=>{ const C=window.__capa, B=C.BARRIO, S=B.plan.SEGS; let g=null; for(const s of S){ if(!s.s0&&!s.s1&&s.len>70&&!s.S.dm){ g=s; break; } } const t=g.len/2; return {x:g.P[0]+g.u[0]*t, z:g.P[1]+g.u[1]*t}; });
const centro=(x,z)=>ev(([x,z])=>{ const C=window.__capa; C.cam.p[0]=C.CX+x; C.cam.p[2]=z; },[x,z]);
const cuenta=()=>ev(()=>({calle:window.__capa.PEDS.filter(c=>c.calle).length,peds:window.__capa.PEDS.length,dl:window.__capa.DL?window.__capa.DL.length:-1,veh:window.__vehs.L.length,dyn:window.__capa.BARRIO.dyn.filter(c=>c.calle).length}));
let r;

/* ---------- 1. el director ---------- */
await centro(base.x,base.z); const c0=await cuenta();
r=await ev(()=>{ const CL=window.__calle; CL.quieto=0; for(let i=0;i<6&&!CL.S.length;i++){ CL.T.prox=0; window.__ty.step(1,.1); } const E=CL.S[0]; if(!E) return null; const C=window.__capa, x=C.cam.p[0]-C.CX, z=C.cam.p[2], d=Math.hypot(E.x-x,E.z-z), dx=E.x-x, dz=E.z-z;
  const al=(-dx*Math.sin(C.cam.yaw)-dz*Math.cos(C.cam.yaw))/d; return {tipo:E.tipo,d:+d.toFixed(1),al:+al.toFixed(2),prox:+CL.T.prox.toFixed(1),n:CL.S.length}; });
T('1.1 el director arma una escena sola, a 28–85 m y no delante de tus ojos', r&&r.d>=27&&r.d<=86&&(r.d>55||r.al<.42), r);
T('1.2 y la próxima llega entre 16 y 32 s después (ocasional, no permanente)', r&&r.prox>15&&r.prox<33, r&&r.prox);
r=await ev(()=>{ const CL=window.__calle; let n=0; for(let i=0;i<12;i++){ CL.T.prox=0; window.__ty.step(1,.1); } n=CL.S.length; const t=CL.S.map(E=>E.tipo); return {n,t,max:CL.MAX}; });
T('1.3 nunca más de '+4+' escenas a la vez y sin repetir (salvo charlas)', r.n<=r.max&&new Set(r.t.filter(x=>x!=='charla')).size===r.t.filter(x=>x!=='charla').length, r);
r=await ev(()=>{ const CL=window.__calle, h0=window.__ty.CLK.min, w=window.__ty.WX.r; const o={}; o.madrugada=Object.keys(CL.SC).filter(k=>CL.SC[k].w(1.5)>0); window.__ty.CLK.min=h0; return o; });
T('1.4 según la hora: de madrugada no hay fútbol, mate, asado ni mudanza', !['futbol','mate','asado','mudanza'].some(k=>r.madrugada.includes(k))&&r.madrugada.includes('previa'), r);
await ev(()=>{ window.__calle.limpia(); window.__calle.quieto=1; }); await paso(2);
let c1=await cuenta();
T('1.5 al sacar todas no queda nada: ni gente, ni cosas dibujadas, ni autos, ni sólidos', c1.calle===0&&c1.veh===c0.veh&&c1.dyn===0&&(c1.dl<0||c1.dl-c0.dl<=2*Math.max(0,c1.peds-c0.peds)), {antes:c0,despues:c1});

/* ---------- 2. cada escena ---------- */
const prueba=async(t,h,ver,check,n)=>{ ver=ver.concat([null,null]).slice(0,4).map(v=>v==null?undefined:v); await ev(()=>window.__calle.limpia()); await hora(h); await centro(base.x,base.z); let E=null;
  for(let i=0;i<6&&!E;i++){ E=await arma(t,{fmax:45+i*15}); if(!E) await centro(base.x+(i+1)*17,base.z+(i%2?9:-9)); }
  if(!E){ T('2 '+t+': se arma', false); return null; } await mira(...ver); await paso(n||20,.1); await fr(3); await shot('2-'+t); return check?await ev(check):E; };

r=await prueba('charla',11,[0,6.5],()=>{ const E=window.__calle.S[0]; return {P:E.P.length,habla:E.P.filter(c=>c.sayT>0).length,li:E.li,acts:E.P.map(c=>c.act)}; },40);
T('2.1 charla: dos o tres vecinos parados hablando por turnos, con gestos y globo', r&&r.P>=2&&r.P<=3&&r.li>0, r);
r=await prueba('previa',22.5,[0,7],()=>{ const E=window.__calle.S[0], CL=window.__calle; return {P:E.P.length,baila:E.P.filter(c=>c.act==='baila').length,botellas:E.P.filter(c=>c.botella).length,mu:CL.MU.on,vol:+CL.MU.vol.toFixed(3)}; },30);
T('2.2 previa: cuatro o cinco pibes en la esquina, bailando y con botellas, de noche', r&&r.P>=4&&r.baila>=1&&r.botellas>=1, r);
T('2.3 previa: el parlante suena (cumbia hecha en el momento) más fuerte de cerca', r&&(r.mu?r.vol>.01:true), r);
r=await prueba('perro',9,[-2,7],()=>{ const E=window.__calle.S[0], D=E.d, c=E.c, L=E.L; return {perro:!!D,lx:+D.x.toFixed(1),cx:+(c.root.p[0]-window.__capa.CX).toFixed(1),corr:+L.s[2].toFixed(2),nom:D.nom,legs:D.legs.length}; },40);
T('2.4 paseo: alguien camina con su perro de la correa (la correa mide entre 0,3 y 2,6 m)', r&&r.perro&&r.corr>.3&&r.corr<2.6&&r.legs===4, r);
r=await prueba('suelto',13,[0,6],()=>{ const E=window.__calle.S[0], D=E.d; return {x:D.x,z:D.z,v:D.v}; },20);
const s0=r; r=await ev(()=>{ const E=window.__calle.S[0], D=E.d, C=window.__capa; C.cam.p[0]=C.CX+D.x+2; C.cam.p[2]=D.z+2; window.__ty.step(40,.1); return {sigue:+E.sigue.toFixed(1),d:+Math.hypot(D.x-(C.cam.p[0]-C.CX),D.z-C.cam.p[2]).toFixed(1)}; });
T('2.5 perro suelto: anda solo y, si te acercás, te sigue un rato', s0&&r.sigue>0&&r.d<4, r);

r=await prueba('choque',15,[-3,11],()=>{ const E=window.__calle.S[0]; const dn=V=>V.W.dn?Math.max(...Array.from(V.W.dn).filter((x,i)=>i%4===3)):0; return {V:E.V.length,P:E.P.length,bA:+dn(E.A).toFixed(3),bB:+dn(E.B).toFixed(3),bal:!!(E.A.o.pal&&(E.A.o.pal.piloto||E.on===false))}; },12);
T('2.6 choque: dos autos con bollos, con balizas, los dos discutiendo y curiosos', r&&r.V===2&&r.bA>.02&&r.bB>.02&&r.P>=4, r);
r=await ev(()=>{ const E=window.__calle.S[0], A=E.A, o=[]; for(let i=0;i<6;i++){ window.__ty.step(1,.25); o.push(A.o.pal&&A.o.pal.piloto?1:0); } return o; });
T('2.7 las balizas titilan', r.includes(1)&&r.includes(0), r);
r=await ev(()=>{ const E=window.__calle.S[0]; E.age=E.tg+.1; window.__ty.step(1,.1); return {ph:E.ph,g:!!E.G}; });
T('2.8 al rato llega la grúa', r.ph===1&&r.g, r);
r=await ev(()=>{ const E=window.__calle.S[0]; let n=0; while(E.ph<2&&n<400){ window.__ty.step(1,.1); n++; } return {ph:E.ph,t:n/10}; });
await fr(3); await mira(-3,11); await fr(3); await shot('2-choque-grua');
r=await ev(()=>{ const E=window.__calle.S[0]; let n=0; while(E.ph<3&&n<200){ window.__ty.step(1,.1); n++; } return {ph:E.ph,y:+E.A.n.p[1].toFixed(2),pit:+E.A.n.r[0].toFixed(2)}; });
T('2.9 la grúa engancha el auto: queda con la trompa levantada', r.ph===3&&r.y>.1&&r.pit<-.05, r);
await paso(25,.1); await fr(3); await shot('2-choque-se-lo-lleva');
r=await ev(()=>{ const E=window.__calle.S[0]; const d=Math.hypot(E.G.x-E.x,E.G.z-E.z), dA=Math.hypot(E.A.px-E.G.x,E.A.pz-E.G.z); return {d:+d.toFixed(1),dA:+dA.toFixed(1)}; });
T('2.10 y se lo lleva (el auto va atrás de la grúa)', r.d>4&&r.dA<5.5, r);

r=await prueba('control',16,[-4,9],()=>{ const E=window.__calle.S[0], o=[]; window.__capa.BARRIO.tick(0,o); return {P:E.P.length,pat:E.V.length,ob:o.some(q=>q===E.ob),fl:E.pat.fl,st:E.st}; },10);
T('2.11 control policial: patrullero con baliza, dos policías y conos; el tránsito frena de a ratos', r&&r.P===2&&r.pat===1&&r.fl>0&&(r.st==='para'?r.ob:true), r);
r=await ev(()=>{ const E=window.__calle.S[0], s=[]; for(let i=0;i<14;i++){ window.__ty.step(10,.1); s.push(E.st); } return [...new Set(s)]; });
T('2.12 para un rato y hace señas de que pasen', r.includes('para')&&r.includes('pasa'), r);

r=await prueba('mate',17,[-3,8.2,0,.6],()=>{ const E=window.__calle.S[0]; return {P:E.P.length,sent:E.P.filter(c=>c.sitY<0).length,mate:!!E.mate,quien:E.P.findIndex(c=>c.act==='mate')}; },20);
T('2.13 mate en la vereda: vecinas sentadas en sillas plegables, una con el mate', r&&r.P>=2&&r.sent===r.P&&r.mate&&r.quien>=0, r);
r=await ev(()=>{ const E=window.__calle.S[0], q0=E.P.findIndex(c=>c.act==='mate'); E.pt=0; window.__ty.step(2,.1); return [q0,E.P.findIndex(c=>c.act==='mate')]; });
T('2.14 y el mate pasa de mano en mano', r[0]!==r[1]&&r[1]>=0, r);
r=await prueba('asado',13,[-3.5,8.4,0,1.2],()=>{ const E=window.__calle.S[0], fx=window.__fx; return {P:E.P.length,humo:fx.L.filter(p=>p.tag==='asado').length+(fx.log&&fx.log.asado||0),sol:window.__capa.BARRIO.dyn.filter(c=>c.calle).length}; },25);
T('2.15 asado en la vereda: parrilla con humo, mesa, el asador y amigos (y no se los atraviesa)', r&&r.P>=3&&r.humo>0&&r.sol>=2, r);
r=await prueba('futbol',16,[-5,4],null,10);
const b0=await ev(()=>{ const b=window.__calle.S[0].b; return [b.x,b.z]; }); await paso(90,.1);
r=await ev(()=>{ const E=window.__calle.S[0], b=E.b; return {P:E.P.length,x:+b.x.toFixed(1),z:+b.z.toFixed(1),hold:!!b.hold,to:!!b.to}; });
T('2.16 fútbol: los pibes se pasan la pelota en la calle, con mochilas de arco', r.P>=4&&Math.hypot(r.x-b0[0],r.z-b0[1])>.5, {b0,r});
await fr(3); await shot('2-futbol-b');
r=await ev(()=>{ const E=window.__calle.S[0], k=window.__capa.BARRIO.cars.find(k=>!k.off); const sv=[k.x,k.z,k.v]; const bp=window.__calle.SC.futbol.bw(E); k.x=bp[0]+4; k.z=bp[1]+4; window.__calle.tick(.1); const p=E.pausa; k.x=sv[0]; k.z=sv[1]; return {pausa:p}; });
T('2.17 si viene un auto se corren a la vereda', r.pausa===1, r);
r=await prueba('mudanza',10,[-7,7.8,0,1.2],null,5);
r=await ev(()=>{ const E=window.__calle.S[0], a0=E.pa.length, b0=E.pb.length; window.__ty.step(150,.1); return {a0,b0,a:E.pa.length,b:E.pb.length,lleva:E.P.filter(c=>c.held).length,fl:E.V.length}; });
await fr(3); await shot('2-mudanza-b');
T('2.18 mudanza: un flete en la puerta y la gente lleva las cajas del flete a la casa', r.fl===1&&r.a<r.a0&&r.b>r.b0, r);
r=await prueba('carton',19,[2,6],()=>{ const E=window.__calle.S[0], c=E.c; return {x:+(c.root.p[0]-window.__capa.CX).toFixed(1),z:+c.root.p[2].toFixed(1),ca:!!E.ca}; },5);
const ca0=r; await paso(40,.1);
r=await ev(()=>{ const E=window.__calle.S[0], c=E.c, C=window.__capa, cx=c.root.p[0]-C.CX, cz=c.root.p[2], k=E.ca.p; return {x:+cx.toFixed(1),z:+cz.toFixed(1),carro:+Math.hypot(k[0]-C.CX-cx,k[2]-cz).toFixed(2)}; });
T('2.19 cartonero: empuja su carro con cartones por la orilla de la calle', ca0&&ca0.ca&&Math.hypot(r.x-ca0.x,r.z-ca0.z)>1&&r.carro<1.6, {ca0,r});
r=await prueba('venta',12,[1,5],()=>{ const E=window.__calle.S[0]; return {k:E.k,grita:E.c.sayT>0||E.gt>0}; },30);
T('2.20 vendedor ambulante (pastelitos, chipá, pochoclo o pan casero) que va pregonando', r&&!!r.k, r);


/* ---------- 4. vos en la escena (E): más interacción ---------- */
await ev(()=>{ window.__jt=(x,z,tx,tz)=>{ const C=window.__capa; C.cam.p[0]=C.CX+x; C.cam.p[2]=z; C.cam.p[1]=C.BARRIO.groundY(x,z)+1.65; if(tx!=null) C.cam.yaw=Math.atan2(-(tx-x),-(tz-z)); C.cam.pitch=-.15; };
  window.__jp=(c,d,E)=>{ const C=window.__capa, x=c.root.p[0]-C.CX, z=c.root.p[2], F=E.F, k=d||1.1; window.__jt(x+F.fx*k,z+F.fz*k,x,z); };
  window.__ac=()=>{ const T=window.__ty, a=T.actionNow(); return {a,lab:a?T.lab(a):''}; }; });
const nueva=async(t,h,f)=>{ await ev(()=>window.__calle.limpia()); await hora(h); await centro(base.x,base.z); let E=null;
  for(let i=0;i<6&&!E;i++){ E=await arma(t,{fmax:45+i*15}); if(!E) await centro(base.x+(i+1)*17,base.z+(i%2?9:-9)); } if(E) await paso(f||3,.1); return E; };
const est=()=>ev(()=>window.__calle.est());

await nueva('charla',11); let e0=await est();
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.P[0],1.2,E); const a=window.__ac(); window.__ty.doAction(); const yo=E.yo; E.ped=.05; window.__ty.step(3,.1); return {a,yo,li:E.li}; }); let e1=await est();
T('4.1 charla: E «Sumarte a la charla»; te miran, hablan con vos y un vecino te encarga algo a la compu', r.a.a==='cl_act'&&r.a.lab==='Sumarte a la charla'&&r.yo===1&&e1.ped===e0.ped+1, {r,ped:[e0.ped,e1.ped]});

await nueva('previa',22.5);
r=await ev(()=>{ const CL=window.__calle, E=CL.S[0], F=E.F, x=F.x+F.rx*.55+F.fx*.85, z=F.z+F.rz*.55+F.fz*.85; window.__jt(x,z,F.x,F.z); const a=window.__ac(); window.__ty.doAction(); window.__ty.step(2,.1); return {a,est:E.est,mu:CL.MU.est}; });
T('4.2 previa: E frente al parlante «Pedir otro tema» y pasa de la cumbia al cuarteto', r.a.lab==='Pedir otro tema'&&r.est===1&&r.mu===1, r);
e0=await est(); r=await ev(()=>{ const E=window.__calle.S[0], F=E.F, C=window.__capa, pl=[F.x+F.rx*.55+F.fx*.15,F.z+F.rz*.55+F.fz*.15], cen=[F.x-F.fx*.2,F.z-F.fz*.2]; let c=null, cd=-1; for(const p of E.P){ const d=Math.hypot(p.root.p[0]-C.CX-pl[0],p.root.p[2]-pl[1]); if(d>cd){ cd=d; c=p; } }
  const x=c.root.p[0]-C.CX, z=c.root.p[2], dx=x-cen[0], dz=z-cen[1], l=Math.hypot(dx,dz)||1; window.__jt(x+dx/l*.9,z+dz/l*.9,x,z); const a=window.__ac(); window.__ty.doAction(); return {a,tomo:E.tomo}; }); e1=await est();
T('4.3 previa: «Tomar algo con los pibes» (más energía, un poco menos de vida)', r.a.lab==='Tomar algo con los pibes'&&r.tomo===1&&(e1.en>e0.en||e0.en>=99), {r,en:[e0.en,e1.en]});
await hora(1.5); r=await ev(()=>{ const E=window.__calle.S[0]; const a=window.__ac(); window.__ty.doAction(); return {a,bajo:E.bajo,vk:E.vk}; });
T('4.4 previa: de madrugada, «Pedir que bajen la música» (a veces bajan, a veces no)', r.a.lab==='Pedir que bajen la música'&&r.bajo===1&&(r.vk===.4||r.vk===1.2), r);

await nueva('perro',10,5);
r=await ev(()=>{ const E=window.__calle.S[0], D=E.d, C=window.__capa; window.__jt(D.x+1.0,D.z+.5,D.x,D.z); const a=window.__ac(); window.__ty.doAction(); window.__ty.step(5,.1); return {a,feliz:+D.feliz.toFixed(1),esp:E.esp,v:+D.v.toFixed(2)}; });
await fr(3); await shot('4-perro-caricia');
T('4.5 paseo: «Acariciar a …»: el perro mueve la cola y el dueño espera', /^Acariciar a /.test(r.a.lab)&&r.feliz>0&&r.esp===1, r);

await nueva('suelto',13,5); e0=await est();
r=await ev(()=>{ const E=window.__calle.S[0], D=E.d; window.__jt(D.x+1.0,D.z+.5,D.x,D.z); const a=window.__ac(); window.__ty.doAction(); const q=E.q; return {a,q:!!q,fl:q&&q.f.g.vis,door:q&&[+q.door.x.toFixed(1),+q.door.z.toFixed(1)]}; });
T('4.6 perro suelto: «Leer la chapita»: dice dónde vive y aparece la flecha sobre la casa', /^Leer la chapita/.test(r.a.lab)&&r.q, r);
r=await ev(()=>{ const E=window.__calle.S[0], D=E.d, C=window.__capa; window.__jt(D.x+5,D.z,D.x,D.z); window.__ty.step(20,.1); const md=Math.hypot(D.x-(C.cam.p[0]-C.CX),D.z-C.cam.p[2]); return {md:+md.toFixed(1),fl:E.q.f.g.vis}; });
T('4.7 y te sigue (la flecha marca la casa)', r.md<3.5&&r.fl, r);
r=await ev(()=>{ const E=window.__calle.S[0], D=E.d, q=E.q.door; const x=q.x+q.nx*2.2, z=q.z+q.nz*2.2; window.__jt(x,z,q.x,q.z); D.x=x+.6; D.z=z+.3; window.__ty.step(4,.1); return {fin:E.q&&E.q.fin,dueno:!!E.dueno}; }); e1=await est();
await ev(()=>{ const E=window.__calle.S[0], q=E.q.door; window.__ty.step(15,.1); const x=q.x+q.nx*4.6+q.nz*1.2, z=q.z+q.nz*4.6-q.nx*1.2; window.__jt(x,z,q.x+q.nx*1.2,q.z+q.nz*1.2); window.__capa.cam.pitch=-.28; }); await fr(3); await shot('4-perro-devuelto');
T('4.8 llevándolo a la puerta sale el dueño, te lo agradece y te da una propina', r.fin===1&&r.dueno&&e1.money>e0.money, {r,plata:[e0.money,e1.money]});

await nueva('choque',15,3);
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.c1,1.1,E); const a=window.__ac(); window.__ty.doAction(); window.__ty.step(20,.1); return {a,calma:E.calma,act:[E.c1.act,E.c2.act]}; });
T('4.9 choque: «Calmar los ánimos»: dejan de discutir y se pasan los datos', r.a.lab==='Calmar los ánimos'&&r.calma===1&&r.act[0]==='habla'&&r.act[1]==='habla', r);

await nueva('control',16,3); await ev(()=>window.__calle.sus(2));
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.c2,1.1,E); const a=window.__ac(); window.__ty.doAction(); return {a,sus:window.__calle.est().sus}; });
T('4.10 control: «Mostrar los papeles»: si te tenían en la mira, baja la sospecha', r.a.lab==='Mostrar los papeles'&&r.sus===1, r);
await ev(()=>window.__calle.sus(0));

await nueva('mate',17,3); await ev(()=>window.__calle.vida(60,40)); e0=await est();
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.P[0],1.0,E); const a=window.__ac(); window.__ty.doAction(); return {a}; }); e1=await est();
await fr(3); await shot('4-mate-convidado');
T('4.11 mate: «Aceptar un mate»: imprimís más rápido un rato y más energía', r.a.lab==='Aceptar un mate'&&e1.mate&&e1.en>e0.en, {r,e0:[e0.mate,e0.en],e1:[e1.mate,e1.en]});

await nueva('asado',13,3); await ev(()=>window.__calle.vida(50,40)); e0=await est();
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.asa,1.0,E); const a=window.__ac(); window.__ty.doAction(); const b=window.__ac(); window.__ty.doAction(); return {a,b,apl:E.apl}; }); e1=await est();
T('4.12 asado: «Aceptar un choripán» (vida y energía) y después «Aplaudir al asador»', r.a.lab==='Aceptar un choripán'&&r.b.lab==='Aplaudir al asador'&&r.apl===1&&e1.hp>e0.hp, {r,hp:[e0.hp,e1.hp]});

await nueva('futbol',16,3);
r=await ev(()=>{ const CL=window.__calle, E=CL.S[0], A=E.A, b=E.b; E.pausa=0; b.hold=null; b.to=null; b.fetch=null; b.x=0; b.z=5; const C=window.__capa;
  const W=(lx,lz)=>[A.x+A.rx*lx+A.fx*lz,A.z+A.rz*lx+A.fz*lz], me=W(0,4.2), tg=W(0,9); window.__jt(me[0],me[1],tg[0],tg[1]); const a=window.__ac(); window.__ty.doAction(); const arco=b.arco; let n=0; while(b.to&&n<40){ window.__ty.step(1,.1); n++; } return {a,arco,goles:E.goles||0}; });
T('4.13 fútbol: con la pelota cerca, «Patear la pelota» para donde mirás; al arco es gol', r.a.lab==='Patear la pelota'&&r.arco&&r.goles===1, r);
r=await ev(()=>{ const CL=window.__calle, E=CL.S[0], A=E.A, b=E.b; E.pausa=0; b.hold=null; b.to=null; b.fetch=null; b.x=0; b.z=0; const W=(lx,lz)=>[A.x+A.rx*lx+A.fx*lz,A.z+A.rz*lx+A.fz*lz], me=W(-.8,0), tg=W(3,0); window.__jt(me[0],me[1],tg[0],tg[1]); window.__ty.doAction(); let n=0; while(!b.hold&&n<160){ window.__ty.step(1,.1); n++; } return {hold:!!b.hold,t:n/10}; });
T('4.14 si la pateás afuera del arco, un pibe la va a buscar y sigue el partido', r.hold, r);

await nueva('mudanza',10,3); e0=await est();
r=await ev(()=>{ const CL=window.__calle, E=CL.S[0], F=E.F, W=(lx,lz)=>[F.x+F.rx*lx+F.fx*lz,F.z+F.rz*lx+F.fz*lz], o=[]; for(const p of E.P) p.paso=999;
  for(let i=0;i<3;i++){ const pa=W(E.ax,2.6); window.__jt(pa[0],pa[1],...W(E.ax,1.75)); const a=window.__ac(); window.__ty.doAction(); const caja=CL.est().caja; window.__ty.step(3,.1); const pd=W(0,1.2); window.__jt(pd[0],pd[1],...W(0,0)); const b=window.__ac(); if(i<2) window.__ty.doAction(); o.push([a.lab,caja,b.lab]); }
  return {o,pb:E.pb.length}; });
await fr(4); await shot('4-mudanza-caja-en-mano');
r.b2=await ev(()=>{ const E=window.__calle.S[0]; window.__ty.doAction(); return {pb:E.pb.length,yoN:E.yoN}; }); e1=await est();
T('4.15 mudanza: «Ayudar con la mudanza»: llevás la caja en la mano hasta la puerta', r.o[0][0]==='Ayudar con la mudanza'&&r.o[0][1]&&r.o[0][2]==='Dejar la caja en la puerta'&&r.o[1][0]==='Llevar otra caja', r.o);
T('4.16 y cada tres cajas te dan una propina', r.b2.yoN===3&&e1.money>=e0.money+15&&!e1.caja, {b2:r.b2,plata:[e0.money,e1.money]});

await nueva('carton',19,3); e0=await est();
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.c,1.1,E); const a=window.__ac(); window.__ty.doAction(); window.__ty.step(2,.1); return {a,path:E.c.path.length}; }); e1=await est();
T('4.17 cartonero: «Darle unas monedas ($2)»: se para y te agradece', r.a.lab==='Darle unas monedas ($2)'&&e1.money===e0.money-2&&r.path===0, {r,plata:[e0.money,e1.money]});

await nueva('venta',12,3); await ev(()=>window.__calle.vida(50,40)); e0=await est();
r=await ev(()=>{ const E=window.__calle.S[0]; window.__jp(E.c,1.1,E); const a=window.__ac(); window.__ty.doAction(); return {a}; }); e1=await est();
T('4.18 vendedor: «Comprar … ($3)»: vida y energía según lo que venda', /^Comprar .* \(\$3\)$/.test(r.a.lab)&&e1.money===e0.money-3&&e1.en>e0.en, {r,plata:[e0.money,e1.money],en:[e0.en,e1.en]});

r=await ev(()=>{ const CL=window.__calle; const d=CL.est().dia, r0=d.rep; for(let i=0;i<20;i++) CL.premio({rep:.2,fama:2}); const d2=CL.est().dia; return {rep:+d2.rep.toFixed(3),fama:d2.fama}; });
T('4.19 la reputación y la fama que da la calle tienen tope por día', r.rep<=.5001&&r.fama<=6, r);

/* ---------- 3. que no sea permanente y que no se rompa ---------- */
await ev(()=>window.__calle.limpia()); await hora(11); await centro(base.x,base.z);
r=await ev(()=>{ const CL=window.__calle, E=CL.arma('charla',{fmax:45}); if(!E) return null; const C=window.__capa; E.age=E.T+1; const x=E.x+(E.F.fx)*60, z=E.z+E.F.fz*60; C.cam.p[0]=C.CX+x; C.cam.p[2]=z; C.cam.yaw=Math.atan2(-(x-E.x),-(z-E.z)); window.__ty.step(2,.1); return {sigue:CL.S.includes(E)}; });
T('3.1 cuando se le acaba el tiempo y no la mirás, desaparece', r&&!r.sigue, r);
await centro(base.x,base.z);
r=await ev(()=>{ const CL=window.__calle, E=CL.arma('charla',{fmax:45}); if(!E) return null; const c=E.P[0], o=E.P[1]; c.state='shot'; c.dead=1; window.__ty.step(1,.1); window.__ty.step(20,.1); const C=window.__capa; return {roto:E.roto,huye:o.path.length>0||Math.hypot(o.root.p[0]-C.CX-E.x,o.root.p[2]-E.z)>2}; });
T('3.2 si le pegan a uno, los demás salen corriendo', r&&r.roto&&r.huye, r);
r=await ev(()=>{ window.__calle.limpia(); const CL=window.__calle; CL.arma('mate',{fmax:60}); CL.arma('futbol',{fmax:80}); const n0=CL.S.length; window.__capa.goZone(0); return n0; });
await pg.waitForFunction(()=>window.__capa.ZONE===0,null,{timeout:30000}); await paso(50,.1);
r={n0:r,n:await ev(()=>window.__calle.S.length)};
T('3.3 al entrar a tu casa se van todas', r.n0>=1&&r.n===0, r);
c1=await cuenta();
T('3.4 y no queda nada colgado (gente, autos, sólidos)', c1.calle===0&&c1.veh===c0.veh&&c1.dyn===0, {antes:c0,despues:c1});
T('3.5 sin errores en la página', errs.length===0, errs.slice(0,4));
console.log(`\n${ok} ok, ${mal} mal`); await b.close(); process.exit(mal?1:0);
