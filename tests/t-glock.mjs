// La historia de la Glock: tres misiones (la pintada, el corte de ruta, El Pintor), y el combate nuevo
// (vida de los enemigos, munición, recarga, escudo levantado, armaduras con desgaste, enemigos distintos y el fin del día).
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/glock'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1000,height:620}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.goto('file://'+file); await pg.waitForTimeout(1500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); window.__casa.money=500; });
const ev=(f,a)=>pg.evaluate(f,a);
const step=(n)=>ev(n=>window.__ty.step(n,.05),n);
const cam=(x,z,yaw,pitch)=>ev(([x,z,yaw,pitch])=>{ const c=window.__capa.cam; c.p[0]=x; c.p[2]=z; if(yaw!=null) c.yaw=yaw; if(pitch!=null) c.pitch=pitch; },[x,z,yaw,pitch]);
const closeOv=async()=>{ const h=await ev(()=>!document.getElementById('trov').hidden); if(h){ await pg.click('#trov button'); await pg.waitForTimeout(150); } return h; };
const M=()=>ev(()=>{ const m=window.__glock.M(); return m&&{i:m.i,st:m.st,alarm:!!m.alarm,fight:!!m.fight,obj:m.obj,sus:m.sus,timer:m.timer,loot:!!m.loot}; });
const gm=()=>ev(()=>window.__glock.S().m);
/* ---------- 1. el combate ---------- */
let r=await ev(()=>{ const T=window.__ty, A=[]; for(const id of ['trabuco','minigun','ak47']){ T.TY.gun=id; window.__armas.look(); A.push(window.__combate.secDps()); } T.TY.gun='machete'; window.__armas.look(); return A; });
T('1.1 la vida de los enemigos no depende del arma', r.every(v=>v===r[0])&&r[0]>0, r);
r=await ev(()=>{ const C=window.__ty.CLK, d0=window.__combate.secDps(); C.day=6; const d6=window.__combate.secDps(); C.day=1; return {d0,d6}; });
T('1.2 crece con los días', r.d6>r.d0, r);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate; window.__armas.give('glock',true); T.TY.gun='glock'; window.__armas.look(); const a=CB.amOf('glock'); return {m:a.m,r:a.r,mag:CB.magOf('glock')}; });
T('1.3 la Glock arranca con un cargador lleno y dos de reserva', r.m===15&&r.r===30&&r.mag===15, r);
await cam(0,1.2,0,-.05); await pg.keyboard.press('KeyX'); await pg.waitForTimeout(500);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, a=CB.amOf('glock'); let n=0; for(let i=0;i<40&&a.m>0;i++){ const m0=a.m; window.__ph.doAction(); T.step(6,.05); if(a.m<m0) n++; } return {n,m:a.m,r:a.r,rl:CB.RL.t}; });
T('1.4 cada tiro gasta una bala y al vaciarse recarga sola', r.n===15&&r.rl>0, r);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, a=CB.amOf('glock'); T.step(40,.05); return {m:a.m,r:a.r}; });
T('1.5 la recarga pasa balas de la reserva al cargador', r.m===15&&r.r===15, r);
await pg.screenshot({path:dir+'/1-balas.png'});
r=await ev(()=>{ const CB=window.__combate; CB.SH.want=1; window.__ty.step(10,.05); return {k:CB.SH.k}; });
T('1.6 sin escudo puesto, el clic derecho no levanta nada', r.k<.05, r);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, MO=window.__mochila; T.TY.arms={tapa:1,casco:1,antibalas:1}; MO.sync(); MO.I().e.shield='a:tapa'; CB.SH.want=1; T.step(20,.05); const a=CB.amOf('glock'), m0=a.m; window.__ph.doAction(); T.step(4,.05); return {k:CB.SH.k,raised:CB.raised(),tiro:a.m<m0,p0:MO.prot(true,false),p1:MO.prot(true,true),body:MO.prot(false,false)}; });
T('1.7 con la tapa, el clic derecho la levanta: protege más y no deja tirar', r.raised&&!r.tiro&&r.p1>r.p0, r);
T('1.8 la protección tiene tope: nunca menos de la mitad del daño (sin levantar)', r.p0<=.5&&r.body<=.5, r);
await pg.screenshot({path:dir+'/2-tapa-levantada.png'});
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, MO=window.__mochila; CB.SH.want=0; T.step(20,.05); const d0=MO.durOf('casco'); T.TY.hp=100; for(let i=0;i<40;i++){ window.__ty.TY.hp=100; window.__vh&&0; } return {d0}; });
r=await ev(()=>{ const MO=window.__mochila, I=MO.I(); I.d.casco=1; I.e.head='a:casco'; const p0=MO.prot(false); I.d.casco=0; const p1=MO.prot(false); return {p0,p1,rot:MO.rotas()}; });
T('1.9 una armadura rota deja de proteger', r.p1<r.p0&&r.rot.includes('Casco de moto'), r);
r=await ev(()=>{ const T=window.__ty, P=T.PANELS.banco3d; const it=P.items(); return it.map(x=>x.n); });
T('1.10 el Banco de armas: balas, mejoras, reparar y reforzar', r.some(n=>/^Balas · Glock/.test(n))&&r.some(n=>/^Mira impresa/.test(n))&&r.some(n=>/^Reparar · Casco/.test(n))&&r.some(n=>/^Refuerzo impreso/.test(n)), r);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, P=T.PANELS.banco3d; for(const c of ['#ffd23f','#2ec4b6']) T.STOCK[c]=20; const f0=CB.fil(); const it=P.items().find(x=>/^Cañón reforzado · Glock/.test(x.n)); const d0=window.__ty.TY.gun&&0; const g0=JSON.parse(JSON.stringify({d:1})); const m0=window.__casa.money; it.run(); const o=CB.jobs()[0], q=o&&o.qty; const w0=!!(T.TY.wu.glock&&T.TY.wu.glock.canon); if(o) for(let i=0;i<q;i++) T.pieceDone(o); window.__armas.look(); return {q,w0,m:window.__casa.money-m0,wu:T.TY.wu.glock,left:CB.jobs().length}; });
T('1.11 una mejora se imprime en la impresora (sin pagar) y queda puesta al sacar la última pieza', r.q>0&&!r.w0&&r.m===0&&r.wu&&r.wu.canon&&r.left===0, r);
r=await ev(()=>{ const T=window.__ty, P=T.PANELS.banco3d; const it=P.items().find(x=>/^Reparar · Casco/.test(x.n)); it.run(); const CB=window.__combate, o=CB.jobs()[0]; if(o) for(let i=0;i<o.qty;i++) T.pieceDone(o); return window.__mochila.durOf('casco'); });
T('1.12 reparar el casco lo deja nuevo', r===14, r);
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(300);
/* ---------- 2. la ciudad: La Tota y la misión 1 ---------- */
await ev(()=>{ window.__ty.CLK.day=2; window.__ty.TY.st.pk.rin=1; window.__capa.goZone(1); }); await pg.waitForTimeout(2600);
await pg.waitForFunction(()=>window.__capa.ZONE===1,null,{timeout:30000}).catch(()=>{});
/* recién desde el día 3 y con la riñonera de Marta (misión 5: el arma afuera); en la versión de prueba (__pruebaEmp), ya el día 2 */
r=await ev(()=>{ const T=window.__ty, pk=T.TY.st.pk, o={}; T.step(2,.05); o.d2=!!window.__glock.chela(); T.CLK.day=3; pk.rin=0; T.step(2,.05); o.sinRin=!!window.__glock.chela();
  window.__pruebaEmp=1; pk.rin=1; T.CLK.day=2; T.step(2,.05); o.prueba=!!window.__glock.chela(); window.__pruebaEmp=0; T.CLK.day=3; T.step(2,.05); return o; });
T('2.1a la historia no arranca el día 2 ni sin la riñonera de Marta (en la versión de prueba, sí el día 2)', !r.d2&&!r.sinRin&&r.prueba, r);
/* el navegador de prueba es lento: se espera a que termine el fundido y corra un cuadro en la calle */
await pg.waitForFunction(()=>window.__capa.ZONE===1&&window.__glock.chela(),null,{timeout:30000}).catch(()=>{});
r=await ev(()=>{ const c=window.__glock.chela(); return c&&{n:c.sp.name,x:c.root.p[0],z:c.root.p[2]}; });
T('2.1 desde el día 3, con la riñonera, La Tota espera en la parada', !!r&&r.n==='La Tota', r);
await cam(r.x+1.4,r.z+.2,Math.atan2(1.4,.2),-.05); await step(4);
r=await ev(()=>window.__ty.TYC.zoneAct());
T('2.2 al lado de ella: «Hablar con La Tota»', r==='gk_go', r);
await pg.screenshot({path:dir+'/3-chela.png'});
/* la mira: un rayo al centro de la pantalla, con altura */
r=await ev(()=>{ const CB=window.__combate, c=window.__glock.chela(), cam=window.__capa.cam, B=CB.body(c), dist=8;
  const aim=(dx,y)=>{ cam.p[0]=c.root.p[0]+dist; cam.p[2]=c.root.p[2]+dx; cam.yaw=Math.atan2(dist,dx*0)+0; cam.yaw=Math.PI/2; const ey=cam.p[1]; cam.pitch=Math.atan2(y-ey,dist); CB.RAY.cur=null; window.__ty.TY.gun='trabuco'; return CB.rayT(CB.ray(),c,30); };
  const out={}; let n=0; for(let i=0;i<10;i++) if(aim(0,(B.y0+B.y1)/2)!=null) n++; out.centro=n; n=0; for(let i=0;i<10;i++) if(aim(1.6,(B.y0+B.y1)/2)!=null) n++; out.costado=n; n=0; for(let i=0;i<10;i++) if(aim(0,B.y1+1.2)!=null) n++; out.arriba=n; n=0; for(let i=0;i<10;i++) if(aim(0,B.y0+.25)!=null) n++; out.piernas=n; out.alto=B.y1; return out; });
T('2.2b la mira: el que está en el centro recibe, a 1,6 m al costado o apuntando por arriba de la cabeza no', r.centro>=9&&r.costado===0&&r.arriba===0&&r.piernas>=8, r);
await ev(()=>{ window.__ty.ST().pk.rin=1; window.__ty.TY.gun='glock'; window.__armas.look(); });
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(400);
r=await ev(()=>{ window.__ty.step(20,.05); const CB=window.__combate, n0=CB.TRC.length; window.__ph.doAction(); const n1=CB.TRC.length; window.__ty.step(1,.05); return {n0,n1,mira:!document.getElementById('mira').hidden}; });
T('2.2c con el arma afuera hay un punto de mira en el centro y cada tiro dibuja la bala', r.mira&&r.n1>r.n0, r);
await ev(()=>{ const CB=window.__combate; CB.TRC.forEach(q=>{ q.T=30; q.t=q.T*.45; }); }); await pg.waitForTimeout(200); await pg.screenshot({path:dir+'/3b-mira-y-bala.png'}); await ev(()=>{ window.__combate.TRC.forEach(q=>{ q.T=.1; q.t=1; }); });
await ev(()=>{ window.__ty.step(20,.05); }); await pg.keyboard.press('KeyX'); await pg.waitForTimeout(300);
await ev(()=>{ const c=window.__glock.chela(); const cam=window.__capa.cam; cam.p[0]=c.root.p[0]+1.4; cam.p[2]=c.root.p[2]+.2; window.__ty.step(2,.05); });
await ev(()=>window.__ph.phAct('gk_go')); await pg.waitForTimeout(300); await pg.screenshot({path:dir+'/4-chela-cuenta.png'}); await closeOv();
r=await M(); T('2.3 empieza «La pintada»: buscar las pintadas', r&&r.i===0&&r.st==='pistas', r);
const P=await ev(()=>{ const m=window.__glock.M(); return m.P.map(q=>({x:q.x,z:q.z,sx:q.sx,sz:q.sz,ux:q.ux,uz:q.uz,w:window.__glock.wallSpot&&true})); });
r=await ev(P=>P.map(q=>window.__ty&&true),P);
for(let k=0;k<3;k++){ const q=P[k]; await cam(400+q.sx-q.ux*1.2,q.sz-q.uz*1.2,Math.atan2(-q.ux,-q.uz),.05); await step(3);
  if(k===0){ await pg.waitForTimeout(900); await pg.screenshot({path:dir+'/5-pintada.png'}); }
  const a=await ev(()=>window.__ty.TYC.zoneAct()); T('2.4 pintada '+(k+1)+': «Mirar la pintada»', a==='gk_ver'+k, {a,q});
  await ev(k=>window.__ph.phAct('gk_ver'+k),k); await pg.waitForTimeout(200); await closeOv(); }
r=await M(); T('2.5 con las tres pistas, hay que seguir a El Grafa', r&&r.st==='seguir'&&r.sus===0, r);
/* demasiado cerca: te ve */
r=await ev(()=>{ const g=window.__glock.M().g, c=window.__capa.cam; c.p[0]=g.root.p[0]+1; c.p[2]=g.root.p[2]+1; for(let i=0;i<120&&window.__glock.M();i++) window.__ty.step(1,.05); return {m:!!window.__glock.M(),fail:window.__glock.lastFail}; });
T('2.6 si te le pegás, se da cuenta y se cae la misión', !r.m&&r.fail&&r.fail.i===0, r);
T('2.7 sigue sin hacer', (await gm())===0);
/* otra vez, ahora bien */
const b0=await ev(()=>{ const c=window.__glock.chela(); return [c.root.p[0],c.root.p[2]]; }); await cam(b0[0]+1.4,b0[1]+.2); await step(2);
await ev(()=>window.__ph.phAct('gk_go')); await closeOv(); console.log('   · tras hablar', JSON.stringify(await M()));
for(let k=0;k<3;k++) { await ev(k=>window.__ph.phAct('gk_ver'+k),k); await closeOv(); } console.log('   · tras las pistas', JSON.stringify(await M()));
r=await ev(()=>{ const G=window.__glock, m=G.M(), g=m.g, c=window.__capa.cam, p0=[g.root.p[0],g.root.p[2]]; let mx=0, frames=0, looks=0;
  for(let i=0;i<5000&&G.M()&&G.M().i===0;i++){ const m=G.M(); if(!m.g) break; const g=m.g; const dir=[Math.sin(g.yaw),Math.cos(g.yaw)];
    if(g.look>0){ looks++; c.p[0]=g.root.p[0]+dir[1]*9; c.p[2]=g.root.p[2]-dir[0]*9; } else { c.p[0]=g.root.p[0]-dir[0]*8; c.p[2]=g.root.p[2]-dir[1]*8; }
    window.__ty.step(1,.05); frames++; if(G.M()) mx=Math.max(mx,G.M().sus||0); }
  return {m:G.S().m,frames,looks,mx,moved:Math.hypot(g.root.p[0]-p0[0],g.root.p[2]-p0[1]),fail:G.lastFail}; });
T('2.8 siguiéndolo a distancia y fuera de su vista, llega al corte de ruta', r.m===1&&r.looks>0, r);
await pg.waitForTimeout(300); await pg.screenshot({path:dir+'/6-mision1-cumplida.png'}); await closeOv();
/* ---------- 3. el corte de ruta ---------- */
const st2=await ev(()=>{ const G=window.__glock, p=G.start(1); return [400+p[0],p[1]]; });
await cam(st2[0],st2[1]+1.2,0,-.05); await step(2);
r=await ev(()=>window.__ty.TYC.zoneAct()); T('3.1 el «!» de la misión 2, camino al corte', r==='gk_go', r);
await ev(()=>window.__ph.phAct('gk_go')); await closeOv();
r=await ev(()=>{ const G=window.__glock, m=G.M(); return {i:m.i,n:m.foes.length,cut:!window.__capa.cam&&0,wall:[0,1,2].map(k=>0)}; });
T('3.2 tres guardias de Los Bichos', r.i===1&&r.n===3, r);
await cam(st2[0]+2,await ev(()=>window.__glock.ZB+6),0,-.03); await step(10); await pg.waitForTimeout(900); await pg.screenshot({path:dir+'/7-corte-de-ruta.png'});
/* ruido: un tiro y se arma */
r=await ev(()=>{ const G=window.__glock; G.alarm(); const m=G.M(); return {alarm:m.alarm,t:m.foes.map(c=>c.ety)}; });
T('3.3 si te ven, son enemigos de verdad: de lejos, de cerca y con escudo', r.alarm&&['lejos','cerca','escudo'].every(t=>r.t.includes(t)), r);
r=await ev(()=>{ const G=window.__glock, c=window.__capa.cam; const f=G.M().foes[0]; c.p[0]=f.root.p[0]+3; c.p[2]=f.root.p[2]+3; window.__ty.TY.hp=8; for(let i=0;i<1200&&G.M();i++) window.__ty.step(1,.05); return {m:!!G.M(),hp:window.__ty.TY.hp,fail:G.lastFail}; });
T('3.4 si te bajan, la misión se cae (y volvés a tener vida)', !r.m&&r.fail&&r.fail.i===1&&r.hp>=70, r);
/* al caer aparecés en tu casa; para volver a intentarla hay que salir de nuevo */
await pg.waitForTimeout(900); r=await ev(()=>({z:window.__capa.ZONE,x:window.__capa.cam.p[0],zz:window.__capa.cam.p[2]}));
T('3.4b y aparecés en tu casa', r.z===0&&Math.abs(r.x)<3&&Math.abs(r.zz)<5, r);
await ev(()=>window.__capa.goZone(1)); await pg.waitForFunction(()=>window.__capa.ZONE===1,null,{timeout:30000}); await pg.waitForTimeout(600);
/* otra vez, en sigilo */
await cam(st2[0],st2[1]+1.2,0,-.05); await step(2); await ev(()=>window.__ph.phAct('gk_go')); await closeOv();
r=await ev(()=>{ const G=window.__glock, m=G.M(), g=m.foes[0], c=window.__capa.cam, f=[Math.sin(g.yaw),Math.cos(g.yaw)]; c.p[0]=g.root.p[0]-f[0]*1.1; c.p[2]=g.root.p[2]-f[1]*1.1; return {a:window.__ty.TYC.zoneAct(),n:g.sp.name}; });
T('3.5 por la espalda de un guardia: «Reducir en silencio»', r.a==='gk_reducir', r);
r=await ev(()=>{ const G=window.__glock; window.__ph.phAct('gk_reducir'); const m=G.M(); return {down:m.foes[0].state==='shot',alarm:m.alarm}; });
T('3.6 lo reduce sin que se enteren los demás', r.down&&!r.alarm, r);
r=await ev(()=>{ const G=window.__glock, m=G.M(), c=window.__capa.cam; for(const g of m.foes) g.sus=0; c.p[0]=m.lp[0]+.9; c.p[2]=m.lp[1]; return window.__ty.TYC.zoneAct(); });
T('3.7 al lado de la caja: «Robar la caja del Pintor»', r==='gk_robar', r);
r=await ev(()=>{ const G=window.__glock; window.__ph.phAct('gk_robar'); const m=G.M(), c=window.__capa.cam; { const z=G.ZB+42; c.p[0]=400+G.roadN(z); c.p[2]=z; } for(let i=0;i<40&&G.M();i++) window.__ty.step(1,.05); return {m:G.S().m,M:!!G.M()}; });
T('3.8 con la caja, lejos del corte: misión cumplida', r.m===2&&!r.M, r);
await closeOv();
/* ---------- 4. El Pintor ---------- */
const st3=await ev(()=>{ const G=window.__glock, p=G.start(2); return [400+p[0],p[1]]; });
await cam(st3[0]-1,st3[1],Math.PI/2,-.05); await step(2);
r=await ev(()=>window.__ty.TYC.zoneAct()); T('4.1 el «!» de la misión 3, en la ruta oeste', r==='gk_go', r);
await ev(()=>window.__ph.phAct('gk_go')); await closeOv();
{ const q=await ev(()=>{ const G=window.__glock, x=G.X3+16; return [400+x,G.roadW(x)]; }); await cam(q[0],q[1],Math.PI/2,-.04); } await step(6); await pg.waitForTimeout(900); await pg.screenshot({path:dir+'/8-el-pintor.png'});
r=await ev(()=>{ const G=window.__glock, m=G.M(), c=window.__capa.cam; c.p[0]=m.p.root.p[0]+14; c.p[2]=m.p.root.p[2]+3; window.__ty.step(2,.05); return {fight:m.fight,t:m.foes.map(c=>c.ety)}; });
T('4.2 al acercarte, se arma: El Pintor y tres más', r.fight&&r.t.length===4, r);
r=await ev(()=>{ const G=window.__glock, m=G.M(), p=m.p; window.__ty.TY.hp=100; let n=0; while(p.hp>p.hp0*.44&&n<40){ G.hitFoe(p); n++; } window.__ty.step(4,.05); return {flee:!!p.flee,timer:m.timer,obj:m.obj}; });
T('4.3 herido, sale corriendo hacia la moto (con reloj)', r.flee&&r.timer>0, r);
r=await ev(()=>{ const G=window.__glock, m=G.M(); m.timer=.05; window.__ty.TY.hp=100; window.__ty.step(4,.05); return {M:!!G.M(),fail:G.lastFail}; });
T('4.4 si llega a la moto (se acaba el tiempo), se escapó', !r.M&&r.fail&&r.fail.i===2, r);
await cam(st3[0]-1,st3[1],Math.PI/2,-.05); await step(2); await ev(()=>window.__ph.phAct('gk_go')); await closeOv();
r=await ev(()=>{ const G=window.__glock, m=G.M(), c=window.__capa.cam; G.m3Start(); const p=m.p; window.__ty.TY.hp=100; let n=0; while(p.state!=='shot'&&n<80){ G.hitFoe(p); n++; } window.__ty.step(2,.05); return {st:m.st,gp:window.__ty.TY.arm.gp,obj:m.obj}; });
T('4.5 al bajarlo, se le cae la Glock', r.st==='glock'&&!!r.gp, r);
await ev(()=>{ const c=window.__capa.cam, gp=window.__ty.TY.arm.gp; c.p[0]=gp[0]+1.2; c.p[2]=gp[1]; c.yaw=Math.PI/2; c.pitch=-.35; window.__ty.TY.hp=100; window.__ty.step(4,.05); });
await pg.waitForTimeout(700); await pg.screenshot({path:dir+'/9-la-glock.png'});
r=await ev(()=>window.__ty.TYC.zoneAct()); T('4.6 «Agarrar la Glock»', r==='arm_glock', r);
r=await ev(()=>{ window.__ty.TY.glockAntes=window.__armas.own('glock'); window.__ph.phAct('arm_glock'); return {m:window.__glock.S().m,own:window.__armas.own('glock'),gun:window.__ty.TY.gun}; });
T('4.7 historia cumplida y la Glock en la mano', r.m===3&&r.own&&r.gun==='glock', r);
await pg.waitForTimeout(300); await pg.screenshot({path:dir+'/10-historia-cumplida.png'}); await closeOv();
r=await ev(()=>!!window.__glock.chela()); T('4.8 La Tota ya no tiene misión', !r);
/* ---------- 5. enemigos distintos en los tiroteos de la historia y el fin del día ---------- */
r=await ev(()=>{ const T=window.__ty, CB=window.__combate; const c={root:{p:[0,0,0],kids:[],w:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},hipY:1,sp:{tH:.5},yaw:0,hp:3,nodes:[]}; CB.setType(c,'escudo'); const cam=window.__capa.cam; cam.p[0]=0; cam.p[2]=5; const k=CB.hitK(c); cam.p[2]=-5; const k2=CB.hitK(c); return {k,k2}; });
T('5.1 el del escudo: de frente casi no le entra, por la espalda sí', r.k<1&&r.k2===1, r);
r=await ev(()=>{ const T=window.__ty; const d=T.TYC.dayCosts(); return d.rows.map(x=>x[0]); });
T('5.2 el fin del día cuenta los enemigos, las balas y el daño', r.includes('Enemigos que bajaste')&&r.includes('Balas que gastaste'), r);
T('6.1 sin errores', !errs.length, errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
