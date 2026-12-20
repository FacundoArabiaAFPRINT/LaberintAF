// Manos y armas en primera persona (parte 2 de los gráficos nuevos).
// Facu (diciembre 2026): «Manos y armas». Brazos con medidas reales y dedos articulados, armas modeladas a escala 1:1 con sus partes
// móviles, y todo lo que se lleva (escudo, caja, bobina, pieza, manubrio) agarrado con las manos.
// uso: npm run build:prueba && node tests/t-manos.mjs [archivo]. Capturas en .salidas/manos/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/manos'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,320):'')); };
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']}); const pg=await (await b.newContext({viewport:{width:1100,height:640}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
/* la versión de prueba desbloquea todo un rato después de empezar y la mochila se pone sola la tapa de tacho: hay que esperar a que pase, si no el escudo vuelve en el medio de la prueba */
await pg.waitForFunction(()=>{ const T=window.__ty.TY, S=window.__mochila.I(); return T.guns&&T.guns.minigun&&S.seen&&S.seen.tapa; },null,{timeout:60000}).catch(()=>{});
await pg.waitForTimeout(800);
const ev=(f,a)=>pg.evaluate(f,a), shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
/* espera a que se dibujen n cuadros (el navegador de prueba va lento: no sirve esperar un tiempo fijo) */
const fr=async n=>{ const f0=await ev(()=>window.__capa.FPV.fn); await pg.waitForFunction(([f0,n])=>window.__capa.FPV.fn>=f0+n,[f0,n||3],{timeout:60000}); };
await ev(()=>{ const s=document.createElement('style'); s.textContent='.toast,#toast{visibility:hidden!important}'; document.head.appendChild(s);
  window.__ty.wxSet(.15,0,0); window.__ty.CLK.min=11*60; const c=window.__capa.cam; c.p[0]=.2; c.p[2]=.3; c.yaw=0; c.pitch=-.05; window.__mochila.I().e.shield=null;
  /* medidas para las pruebas: P = punto por matriz; agarre = distancia entre el punto de agarre de la mano y el lugar del arma (lo que se dibuja) */
  const P=(m,o,x,y,z)=>[m[o]*x+m[o+4]*y+m[o+8]*z+m[o+12],m[o+1]*x+m[o+5]*y+m[o+9]*z+m[o+13],m[o+2]*x+m[o+6]*y+m[o+10]*z+m[o+14]], D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  window.__m={P,D,grip(i,q){ const C=window.__capa, A=C.ARMS[i], G=C.HND.G; return D(P(A.bm,32,G[0]*A.sd,G[1],G[2]),q); },
    gun(){ const C=window.__capa, W=C.FPV.guns[C.FPV.id]; return W; } }; });
const gun=on=>ev(on=>{ if(window.__capa.GUN.on!==on) window.__capa.toggleGun(); },on);
const arma=id=>ev(id=>{ window.__capa.FPV.frz=null; if(id==='ametra') window.__capa.FPV.gun(id); else { window.__ty.TY.gun=id; window.__armas.look(); } },id);
const escudo=s=>ev(s=>{ window.__mochila.I().e.shield=s; },s);
let r;

/* ---------- 1. los brazos ---------- */
r=await ev(()=>{ const C=window.__capa, H=C.HND, A=C.ARMS; return {tri:A.map(a=>Math.round(a.mesh.n/3)),sd:A.map(a=>a.sd),largo:+(-H.K[1][2]+H.L[1][0]+H.L[1][1]+H.L[1][2]).toFixed(3),ancho:+(H.K[3][0]-H.K[0][0]+H.R[0]+H.R[3]).toFixed(3),brazo:+(H.UA+H.FA).toFixed(3),
  dedos:H.L.length,falanges:H.L.every(l=>l.length===3),poses:Object.keys(C.HPOSE).length}; });
T('1.1 dos brazos modelados (uno es el espejo del otro) con cuatro dedos de tres falanges y el pulgar', r.tri[0]>2500&&r.tri[0]===r.tri[1]&&r.sd[0]===1&&r.sd[1]===-1&&r.dedos===4&&r.falanges, r);
T('1.2 medidas reales: mano de 17 a 21 cm, palma de 7 a 9,5 cm, brazo y antebrazo de 50 a 60 cm', r.largo>.17&&r.largo<.21&&r.ancho>.07&&r.ancho<.095&&r.brazo>.5&&r.brazo<.6, r);
T('1.3 hay poses de mano para cada cosa (abierta, puño, pistola, gatillo, sostén…)', r.poses>=7, r.poses);

/* ---------- 2. las armas: su modelo y la mano en la empuñadura ---------- */
await gun(true); await fr(12);
const IDS=['machete','trabuco','revolver','escopeta','glock','ak47','minigun','ametra'], res={};
for(const id of IDS){ await escudo(null); await arma(id); await fr(4);
  res[id]=await ev(id=>{ const C=window.__capa, M=window.__m, F=C.FPV, W=M.gun(), mz=F.muzzle(), cp=C.cam.p, o=M.P(W.bm,0,0,0,0);
    return {id:F.id,vis:Object.keys(F.guns).filter(k=>F.guns[k].g.vis),tri:Math.round(W.mesh.n/3),nb:W.L.length,der:C.ARMS[0].on,izq:C.ARMS[1].on,d:+M.grip(0,o).toFixed(4),
      lejos:mz?+(Math.hypot(mz[0]-cp[0],mz[2]-cp[2])-Math.hypot(W.g.w[12]-cp[0],W.g.w[14]-cp[2])).toFixed(3):null,n:F.n,mat:new Set(W.mt).size}; },id);
  await shot('1-'+id); }
T('2.1 cada arma muestra su modelo y ningún otro', IDS.every(id=>res[id].id===id&&res[id].vis.length===1&&res[id].vis[0]===id), IDS.map(id=>res[id].vis.join('+')));
T('2.2 modelos detallados (más de 600 triángulos cada uno; las de fuego, más de 1100) y con varios materiales', IDS.every(id=>res[id].tri>(id==='machete'?600:1100)&&res[id].mat>=3), IDS.map(id=>res[id].tri));
T('2.3 la mano derecha agarra la empuñadura (a menos de 1 cm)', IDS.every(id=>res[id].der&&res[id].d<.01), IDS.map(id=>res[id].d));
T('2.4 el caño apunta hacia adelante', IDS.filter(id=>id!=='machete').every(id=>res[id].lejos>.08), IDS.map(id=>res[id].lejos));
T('2.5 las largas se sostienen con las dos manos y las cortas con una', ['escopeta','ak47','minigun','ametra'].every(id=>res[id].izq)&&['machete','trabuco','revolver','glock'].every(id=>!res[id].izq), IDS.map(id=>res[id].izq?2:1));
T('2.6 se dibujan el arma y los brazos', res.glock.n===2&&res.ak47.n===3, [res.glock.n,res.ak47.n]);

/* ---------- 3. lo que se mueve ---------- */
await arma('glock'); await ev(()=>{ window.__capa.FPV.frz={shot:.03}; }); await fr(3);
r=await ev(()=>{ const W=window.__m.gun(), I=window.__capa.FPV.I; return {corredera:+W.L[1][14].toFixed(3),kick:+I.kick.toFixed(2),sube:+W.X[13].toFixed(4),d:+window.__m.grip(0,window.__m.P(W.bm,0,0,0,0)).toFixed(4)}; });
T('3.1 al tirar, la corredera de la Glock retrocede, el arma patea y la mano la acompaña', r.corredera>.02&&r.kick>.5&&r.sube>0&&r.d<.01, r); await shot('2-glock-tiro');
await ev(()=>{ window.__capa.FPV.frz={rl:.5}; }); await fr(3);
r=await ev(()=>+window.__m.gun().L[3][13].toFixed(3)); T('3.2 al recargar, el cargador de la Glock baja', r<-.08, r); await shot('2-glock-recarga');
await arma('revolver'); await ev(()=>{ window.__capa.FPV.frz={shot:.08,n:3}; }); await fr(3);
r=await ev(()=>{ const L=window.__m.gun().L; return {tambor:+Math.atan2(L[1][1],L[1][0]).toFixed(2),martillo:+L[2][9].toFixed(2)}; });
T('3.3 el tambor del revólver gira con cada tiro y el martillo cae', Math.abs(r.tambor)>.5&&Math.abs(r.martillo)>.2, r);
await escudo(null); await arma('escopeta'); await ev(()=>{ window.__capa.FPV.frz={rl:.5}; }); await fr(3);
r=await ev(()=>{ const W=window.__m.gun(), C=window.__capa, A=C.ARMS[1], G=C.HND.G, P=window.__m.P, L=W.L[1]; const en=P(L,0,0,.047,-.2), q=[0,0,0]; for(let i=0;i<3;i++) q[i]=W.bm[i]*en[0]+W.bm[4+i]*en[1]+W.bm[8+i]*en[2]+W.bm[12+i];
  return {quiebre:+Math.asin(-L[9]).toFixed(2),izq:A.on,d:+window.__m.D(P(A.bm,32,-G[0],G[1],G[2]),q).toFixed(3)}; });
T('3.4 la escopeta se quiebra para recargar y la mano izquierda sigue en el guardamano', Math.abs(r.quiebre)>.4&&r.izq&&r.d<.02, r); await shot('2-escopeta-recarga');
await arma('ak47'); await ev(()=>{ window.__capa.FPV.frz={rl:.5}; }); await fr(3);
r=await ev(()=>+window.__m.gun().L[3][13].toFixed(3)); T('3.5 el cargador del AK-47 sale para cambiarlo', r<-.1, r); await shot('2-ak-recarga');
await arma('minigun'); await ev(()=>{ window.__capa.FPV.frz={rot:1.2}; }); await fr(3);
r=await ev(()=>+Math.atan2(window.__m.gun().L[1][1],window.__m.gun().L[1][0]).toFixed(2)); T('3.6 los caños de la minigun giran', Math.abs(r-1.2)<.02, r);
await arma('machete'); await fr(3); const m0=await ev(()=>window.__m.gun().g.r.slice());
await ev(()=>{ window.__capa.FPV.frz={sw:.5}; }); await fr(3);
r=await ev(()=>{ const W=window.__m.gun(); return {r:W.g.r.map(v=>+v.toFixed(2)),d:+window.__m.grip(0,window.__m.P(W.bm,0,0,0,0)).toFixed(4)}; });
T('3.7 el machetazo baja la hoja y la mano no suelta el mango', r.r[0]<m0[0]-.6&&r.d<.01, r); await shot('2-machetazo');
await ev(()=>{ window.__capa.FPV.frz=null; });

/* ---------- 4. el escudo en la otra mano ---------- */
await arma('ak47'); await escudo('a:escudo'); await fr(8);
r=await ev(()=>{ const C=window.__capa, M=window.__m, A=C.ARMS[1], G=C.HND.G, n=window.__ty.shG; return {v:n.v,izq:A.on,d:+M.D(M.P(A.W,0,-G[0],G[1],G[2]),M.P(n.w,0,0,0,.064)).toFixed(4),der:C.ARMS[0].on}; });
T('4.1 con el escudo puesto, la mano izquierda va a su manija y el arma queda en la derecha', r.v&&r.izq&&r.der&&r.d<.01, r); await shot('3-escudo-ak');
await escudo('a:tapa'); await arma('glock'); await fr(8);
r=await ev(()=>{ const C=window.__capa, M=window.__m, A=C.ARMS[1], G=C.HND.G, n=window.__mochila.tapaG; return {v:n.v,izq:A.on,d:+M.D(M.P(A.W,0,-G[0],G[1],G[2]),M.P(n.w,0,0,0,.064)).toFixed(4)}; });
T('4.2 lo mismo con la tapa de tacho', r.v&&r.izq&&r.d<.01, r); await shot('3-tapa-glock');
await ev(()=>{ window.__combate.SH.want=1; }); await fr(14); await shot('3-tapa-levantada');
r=await ev(()=>{ const C=window.__capa, M=window.__m, A=C.ARMS[1], G=C.HND.G, n=window.__mochila.tapaG; return {k:+window.__combate.SH.k.toFixed(2),d:+M.D(M.P(A.W,0,-G[0],G[1],G[2]),M.P(n.w,0,0,0,.064)).toFixed(4)}; });
T('4.3 al levantar el escudo (clic derecho) la mano sube con él', r.k>.5&&r.d<.01, r);
await ev(()=>{ window.__combate.SH.want=0; }); await escudo(null);

/* ---------- 5. lo que se lleva ---------- */
await gun(false); await fr(10);
r=await ev(()=>window.__capa.ARMS.map(a=>a.on)); T('5.1 con las manos vacías no se ve ninguna', !r[0]&&!r[1], r);
await ev(()=>{ window.__ph.CARRY='printer'; }); await fr(14); r=await ev(()=>window.__capa.ARMS.map(a=>a.on)); T('5.2 la caja se lleva con las dos manos', r[0]&&r[1], r); await shot('4-caja');
await ev(()=>{ window.__ph.CARRY={col:'#ffd23f'}; }); await fr(14); r=await ev(()=>window.__capa.ARMS.map(a=>a.on)); T('5.3 la bobina, con la derecha', r[0]&&!r[1], r); await shot('4-bobina');
await ev(()=>{ window.__ph.CARRY=null; }); await fr(4);

/* ---------- 6. el personaje que armaste ---------- */
r=await ev(()=>{ const M=window.__menu, A=window.__capa.ARMS, hx=c=>'#'+[...c].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''); M.pjApply({piel:'#6b4226',buzo:'#ff8c42'});
  const o={piel:A.map(a=>hx(a.pal.slice(0,3))),buzo:A.map(a=>hx(a.pal.slice(3,6))),pjn:[hx(M.PJN.skin[0].c),hx(M.PJN.buzo[1].c)]}; return o; });
T('6.1 la piel y el buzo del personaje se ven en los dos brazos', r.piel.every(c=>c==='#6b4226')&&r.buzo.every(c=>c==='#ff8c42')&&r.pjn[0]==='#6b4226'&&r.pjn[1]==='#ff8c42', r);
await gun(true); await arma('trabuco'); await fr(12); await shot('5-otro-personaje');
await ev(()=>{ window.__menu.pjApply({}); });

/* ---------- 7. en la calle: el manubrio y las armas tiradas ---------- */
await gun(false); await ev(()=>window.__capa.goZone(1)); await pg.waitForFunction(()=>!!window.__capa.ZONE,null,{timeout:60000}); await fr(6);
await ev(()=>{ window.__ty.TY.veh=1; }); await fr(8); await ev(()=>{ if(window.__manejo) window.__manejo.vista='adentro'; /* la bici también va en tercera persona: el manubrio se ve en la vista de adentro (V) */ window.__veh.vehMount(); window.__capa.cam.pitch=-.3; }); await fr(8);
r=await ev(()=>({ride:window.__ty.TY.ride,on:window.__capa.ARMS.map(a=>a.on)})); T('7.1 arriba de la bici, las dos manos en el manubrio', r.ride===1&&r.on[0]&&r.on[1], r); await shot('6-bici');
await ev(()=>{ window.__ty.TY.veh=3; }); await fr(8); await ev(()=>{ if(window.__manejo) window.__manejo.vista='adentro'; /* la camioneta va en tercera persona; las manos se ven en la vista de adentro (V) */ window.__veh.vehMount(); }); await fr(8);
r=await ev(()=>({ride:window.__ty.TY.ride,on:window.__capa.ARMS.map(a=>a.on)})); T('7.2 y en el auto, en el volante', r.ride===1&&r.on[0]&&r.on[1], r); await shot('6-auto');
await ev(()=>{ window.__veh.vehPark(); const T=window.__ty.TY, c=window.__capa.cam; T.arm=T.arm||{}; T.arm.glock=0; T.arm.gp=[c.p[0]-Math.sin(c.yaw)*2.4,c.p[2]-Math.cos(c.yaw)*2.4]; c.pitch=-.25; }); await fr(8);
r=await ev(()=>({v:window.__armas.PG.g.v,n:window.__capa.FPV.nw,mundo:window.__capa.GEARL.filter(g=>!g.fp).length})); T('7.3 la Glock tirada en la calle se dibuja con el mismo modelo', r.v&&r.n>=1&&r.mundo>=2, r); await shot('6-glock-en-la-calle');

T('8. sin errores de página', errs.length===0, errs.slice(0,3));
console.log('\n'+ok+' bien, '+mal+' mal'); await b.close(); process.exit(mal?1:0);
