// Los efectos (parte 6 de los gráficos nuevos).
// Facu (diciembre 2026): «Seguí con efectos». Todo lo que dura un instante (fogonazos, humo, chispas, casquillos, impactos, la explosión, el rayo,
// las hojas, el agua que levantan los autos) son partículas dibujadas en el estilo de historieta: borde duro, dos tonos y su tinta.
// uso: npm run build:prueba && node tests/t-efectos.mjs [archivo]. Capturas en .salidas/efectos/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/prueba.html', dir=OUT+'/efectos'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,340):'')); };
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']}); const pg=await (await b.newContext({viewport:{width:1100,height:640}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForFunction(()=>{ const T=window.__ty.TY, S=window.__mochila.I(); return T.guns&&T.guns.minigun&&S.seen&&S.seen.tapa; },null,{timeout:60000}).catch(()=>{});
await pg.waitForTimeout(3000);
const ev=(f,a)=>pg.evaluate(f,a), shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
/* espera a que se dibujen n cuadros (el navegador de prueba va lento) */
const fr=async n=>{ const f0=await ev(()=>window.__capa.FPV.fn); await pg.waitForFunction(([f0,n])=>window.__capa.FPV.fn>=f0+n,[f0,n||3],{timeout:90000}); };
await ev(()=>{ const s=document.createElement('style'); s.textContent='#hud,#h2,.toast,.bubble,#toast,#obj,#lvl,#mnav,#minimap,#mm,#amm,#pv,.pay,#gkh,#tip,#hint{display:none!important}'; document.head.appendChild(s);
  window.__ty.wxSet(.15,0,0); window.__ty.CLK.min=11*60; const c=window.__capa.cam; c.p[0]=.2; c.p[2]=.9; c.yaw=0; c.pitch=-.08; window.__mochila.I().e.shield=null;
  window.__cnt=tag=>window.__fx.L.reduce((a,q)=>a+(q.tag===tag?1:0),0); window.__suelta=()=>{ const F=window.__fx; F.frz(null); F.clear(); window.__combate.TRC.length=0; }; });
const arma=id=>ev(id=>{ const C=window.__capa; C.FPV.frz=null; if(!C.GUN.on) C.toggleGun(); window.__ty.TY.gun=id; window.__armas.look(); window.__ty.step(12,.05); },id);
let r;

/* ---------- 1. el motor ---------- */
await fr(3);
r=await ev(()=>{ const F=window.__fx; return {hay:!!F,formas:F?Object.keys(F.K).length:0,cam:!!(F&&F.cam)}; });
T('1.1 está el motor de efectos con sus 16 formas dibujadas', r.hay&&r.formas===16&&r.cam, r);
r=await ev(()=>{ const F=window.__fx, c=window.__capa.cam; window.__suelta(); const q=F.add({k:11,p:[c.p[0],c.p[1],c.p[2]-1],fr:0,T:.5,s0:.05}); const E=F.cam.eye; return {n:F.L.length,d:Math.hypot(q.p[0]-E[0],q.p[1]-E[1],q.p[2]-E[2])}; }); await fr(2);
const n1=await ev(()=>window.__fx.n); await ev(()=>window.__ty.step(12,.05)); const n2=await ev(()=>window.__fx.L.length);
T('1.2 una partícula puesta en la casa queda en su lugar del mundo (a 1 m de los ojos), se dibuja y se va cuando termina su vida', r.n===1&&Math.abs(r.d-1)<.15&&n1===1&&n2===0, {d:+r.d.toFixed(3),n1,n2});
r=await ev(()=>{ const F=window.__fx; window.__suelta(); const q=F.add({k:7,p:[0,1.2,0],fr:0,v:[1,1,0],g:9.8,T:9,bn:1,gy:.012,vr:9}); const y0=q.p[1]; let top=y0; for(let i=0;i<160;i++){ F.tick(.02); top=Math.max(top,q.p[1]); } return {y0,top,y:q.p[1],v:Math.hypot(...q.v),vr:q.vr}; });
T('1.3 lo que cae sube, baja con la gravedad, rebota y queda quieto en el piso', r.top>r.y0+.02&&Math.abs(r.y-(.012+.17))<.01&&r.v===0&&r.vr===0, r);
r=await ev(async()=>{ const F=window.__fx, C=window.__capa; window.__suelta(); const q=F.add({k:7,cs:[.1,-.05,.4],p:[0,0,0],fp:1,T:9}), p0=q.p.slice(); C.cam.yaw+=1; await new Promise(r=>setTimeout(r,1200)); const same=q.p.every((v,i)=>v===p0[i]); C.cam.yaw-=1; return {same,fp:q.fp,b:q.b}; });
T('1.4 lo que va «en la mano» viaja con la cámara (se guarda en los ejes de la cámara y se dibuja adelante de todo)', r.same&&r.fp===1&&(r.b&1)===1, r);
r=await ev(()=>{ const F=window.__fx; window.__suelta(); for(let i=0;i<5;i++) F.add({k:0,p:[0,1,0],fr:0,T:1,dl:i*.1}); F.frz(.25); const a=F.L.map(q=>+(q.t+q.dl).toFixed(3)); window.__ty.step(10,.05); const b=F.L.map(q=>+(q.t+q.dl).toFixed(3)); F.frz(null); window.__ty.step(40,.05); return {a,b,n:F.L.length}; });
T('1.5 las pruebas pueden congelar todo a los t segundos de haber salido, y al soltarlo sigue y se termina', r.a.every(t=>Math.abs(t-.25)<.01)&&r.b.join()===r.a.join()&&r.n===0, r);
r=await ev(()=>{ const F=window.__fx; window.__suelta(); for(let i=0;i<2100;i++) F.add({k:11,p:[0,1,0],fr:0,T:.3}); const n=F.L.length; window.__ty.step(8,.05); return {n,fin:F.L.length}; });
T('1.6 hay un tope de 1.500 partículas: de ahí no pasa', r.n===1500&&r.fin===0, r);

/* ---------- 2. los disparos ---------- */
const TIRO={};
for(const id of ['trabuco','revolver','escopeta','glock','ak47','minigun','machete']){ await arma(id); await fr(3);
  TIRO[id]=await ev(()=>{ const C=window.__capa, F=window.__fx, G=window.__armas.G2; window.__suelta(); F.log={}; C.GUN.cool=0; C.GUN.k=1; if(G) G.spin=1; C.bang(); const o=Object.assign({},F.log), m=C.FPV.muzzle(), fl=F.L.find(q=>q.tag==='fogonazo'||q.tag==='luz'); o.fl=F.fl; o.fp=fl?fl.fp:0; o.cs=fl?fl.p.map(v=>+v.toFixed(2)):null;
    C.FPV.frz={shot:.03,sw:.45}; window.__fxHold=1; const g=()=>{ if(window.__fxHold){ C.GUN.bang=.93; requestAnimationFrame(g); } }; g(); F.frz(o.tajo?.14:.03); return o; });
  await fr(3); await shot('1-tiro-'+id); await ev(()=>{ window.__fxHold=0; window.__capa.FPV.frz=null; window.__suelta(); }); await fr(2); }
T('2.1 cada arma de fuego saca su resplandor, su humo y sus chispas desde la boca del caño (adelante de la cámara, hasta 1,5 m)', ['trabuco','revolver','escopeta','glock','ak47','minigun'].every(id=>{ const o=TIRO[id]; return o.shot===id&&o.luz>=1&&o.humo>=1&&o.chispa>=3&&o.fp===1&&o.cs&&o.cs[2]>.2&&o.cs[2]<1.5&&Math.abs(o.cs[0])<.6; }), Object.fromEntries(Object.entries(TIRO).map(([k,o])=>[k,[o.fogonazo||0,o.humo||0,o.chispa||0,o.casquillo||0]])));
T('2.2 el trabuco conserva su cartel de ¡BANG! (no lleva estrella) y es el que más humo echa; la escopeta, doble fogonazo y más chispas', !TIRO.trabuco.fogonazo&&TIRO.trabuco.humo>TIRO.revolver.humo&&TIRO.escopeta.fogonazo>=2&&TIRO.escopeta.chispa>TIRO.glock.chispa, {trabuco:TIRO.trabuco.humo,revolver:TIRO.revolver.humo});
T('2.3 la Glock, el AK-47 y la minigun escupen el casquillo; el revólver, la escopeta y el trabuco no', ['glock','ak47','minigun'].every(id=>TIRO[id].casquillo===1)&&['trabuco','revolver','escopeta'].every(id=>!TIRO[id].casquillo), null);
T('2.4 el machete no tiene fogonazo: dibuja el arco del tajo', TIRO.machete.tajo===1&&!TIRO.machete.fogonazo&&!TIRO.machete.humo&&TIRO.machete.shot==='machete', TIRO.machete);
T('2.5 cada tiro alumbra un instante', TIRO.glock.fl>.9&&TIRO.machete.fl<.1, {glock:TIRO.glock.fl,machete:TIRO.machete.fl});
/* la bala y dónde pega */
await arma('trabuco');
const tiro=(x,z,yaw,pitch)=>ev(([x,z,yaw,pitch])=>{ const C=window.__capa, F=window.__fx, CB=window.__combate, c=C.cam; window.__suelta(); c.p[0]=x; c.p[2]=z; c.yaw=yaw; c.pitch=pitch; F.log={}; C.GUN.cool=0; C.GUN.k=1; CB.bang();
  const q=CB.TRC[CB.TRC.length-1]; if(!q) return null; const o={n:CB.TRC.length,tag:q.fx.tag,L:+q.L.toFixed(2),kind:q.kind,dec:q.dec}; q.t=q.T*.5; window.__ty.step(1,.001); const E=F.cam.eye; o.medio=+Math.hypot(q.fx.p[0]-q.m[0],q.fx.p[1]-q.m[1],q.fx.p[2]-q.m[2]).toFixed(2);
  q.t=q.T; window.__ty.step(1,.001); o.hit=F.log.hit; o.marca=window.__cnt('marca'); o.polvo=window.__cnt('polvo'); o.ast=window.__cnt('astilla'); o.golpe=window.__cnt('golpe'); const m=F.L.find(k=>k.tag==='marca'); o.md=m?m.md:null; o.ax=m?m.ax.map(v=>+v.toFixed(2)):null; return o; },[x,z,yaw,pitch]);
r=await tiro(.2,.9,0,.24);
T('2.6 la bala es una raya de luz que sale del caño y viaja hasta donde pegó', r&&r.tag==='bala'&&r.L>2.5&&r.L<4.5&&r.medio>r.L*.25&&r.medio<r.L*.6, r);
T('2.7 en la pared de la casa: polvo, cascotes y el agujero con sus grietas, apoyado en la pared', r&&r.hit==='pared'&&r.marca===1&&r.polvo>=4&&r.ast>=4&&r.md===2, r);
r=await tiro(.2,.9,0,-1.0);
T('2.8 en el piso: la marca queda acostada', r&&r.hit==='piso'&&r.marca===1&&r.ax&&Math.abs(r.ax[1])>.99, r);
r=await tiro(1.25,.6,Math.PI,0);
T('2.9 por el hueco de la ventana la bala sale: ahí no queda ningún agujero en el aire', r&&r.marca===0, r);
r=await ev(()=>{ const C=window.__capa, F=window.__fx, CB=window.__combate, c=C.cam, o={}; c.p[0]=.2; c.p[2]=.9; c.yaw=0; c.pitch=0;
  for(const [k,hc] of [['cuerpo',{root:{p:[.2,0,-1.4]}}],['metal',{van:1,root:{p:[.2,0,-1.4]}}]]){ window.__suelta(); F.log={}; CB.RAY.cur=null; const R=CB.ray(); CB.RAY.lastT=2.1; CB.RAY.hitC=hc; CB.tracer(); const q=CB.TRC[CB.TRC.length-1]; q.t=q.T; window.__ty.step(1,.001); o[k]={hit:F.log.hit,golpe:window.__cnt('golpe'),chispa:window.__cnt('chispa'),aro:window.__cnt('aro'),marca:window.__cnt('marca')}; }
  F.frz(null); F.clear(); F.hit('cuerpo',[-1.5,1.35,-1.2],[0,0,-1],0); F.hit('metal',[-.55,1.3,-1.2],[0,0,-1],0,null,{gy:.012}); F.hit('pared',[.45,1.75,-2.245],[0,0,-1],0,[0,0,1],{dec:1,gy:.012}); F.hit('piso',[1.3,.005,-.7],[0,-1,0],0,[0,1,0],{dec:1,gy:.012}); F.frz(.1); return o; });
T('2.10 en un cuerpo, la estrella del golpe; en el metal (camioneta, torreta, escudo), chispas y un aro: ninguno deja agujero', r.cuerpo.hit==='cuerpo'&&r.cuerpo.golpe===1&&r.cuerpo.marca===0&&r.metal.hit==='metal'&&r.metal.chispa>=10&&r.metal.aro===1&&r.metal.marca===0, r);
await fr(3); await shot('2-golpes'); await ev(()=>window.__suelta());

/* ---------- 3. la calle: los otros, la explosión y el clima ---------- */
await ev(()=>{ const C=window.__capa; if(C.GUN.on) C.toggleGun(); C.goZone(1); }); await pg.waitForFunction(()=>window.__capa.ZONE===1,null,{timeout:30000}); await pg.waitForTimeout(1500);
const cam=(x,y,z,tx,ty,tz)=>ev(([x,y,z,tx,ty,tz])=>{ const C=window.__capa, c=C.cam; c.p[0]=C.CX+x; c.p[1]=y; c.p[2]=z; c.yaw=Math.atan2(x-tx,z-tz); c.pitch=Math.atan2(ty-y,Math.hypot(tx-x,tz-z)); const M=window.__ty.MOV; if(M) M.vx=M.vz=0; },[x,y,z,tx,ty,tz]);
const H=await ev(()=>{ const h=window.__capa.BARRIO.places.find(p=>p.k==='home'); return {x:h.x,z:h.z,nx:h.nx,nz:h.nz}; }), rx=H.nz, rz=-H.nx, bx=H.x+H.nx*6.5, bz=H.z+H.nz*6.5;
const mira=()=>cam(bx+rx*6,1.65,bz+rz*6,bx-rx*30,1.3,bz-rz*30);
await ev(()=>{ window.__capa.free=true; for(const c of window.__capa.PEDS) c.root.vis=false; }); await mira(); await fr(4);
r=await ev(([x,z])=>{ const C=window.__capa, F=window.__fx; window.__suelta(); F.log={}; const c={root:{p:[C.CX+x,0,z],fr:1,v:1},yaw:0}; F.foe(c); const l=F.L.find(q=>q.tag==='bala'), e=F.cam.eye, fin=l?[l.p[0]+l.v[0]*l.T,l.p[1]+l.v[1]*l.T,l.p[2]+l.v[2]*l.T]:null;
  return {log:Object.assign({},F.log),cerca:fin?+Math.hypot(fin[0]-C.cam.p[0],fin[2]-C.cam.p[2]).toFixed(2):null}; },[bx-rx*4,bz-rz*4]);
T('3.1 cuando te tiran: fogonazo y humo en la mano del otro y la raya de la bala que te pasa cerca (a menos de 1 m)', r.log.fogonazo===1&&r.log.humo>=1&&r.log.bala===1&&r.cerca!=null&&r.cerca<1, r);
await ev(()=>{ window.__ty.CLK.min=17*60; }); await mira(); await fr(3);
r=await ev(([x,z])=>{ const C=window.__capa, F=window.__fx; window.__suelta(); F.log={}; F.boom([C.CX+x,C.BARRIO.groundY(x,z),z],1,1); const o=Object.assign({},F.log); o.fl=F.fl; F.frz(.12); return o; },[bx-rx*3,bz-rz*3]);
T('3.2 la explosión: fogonazo, bola de fuego, humo, la onda en el piso, chispas y cascotes', r.fogonazo>=1&&r.fuego>=8&&r.humo>=10&&r.aro===1&&r.chispa>=20&&r.astilla>=10&&r.fl>.9, r);
await fr(3); await shot('3-explosion'); await ev(()=>window.__fx.frz(.6)); await fr(3); await shot('3-explosion-humo'); await ev(()=>window.__suelta());
/* el rayo */
await ev(()=>{ window.__ty.wxSet(1,.95,1,1); window.__ty.CLK.min=21*60; }); await cam(bx+rx*6,1.65,bz+rz*6,bx-rx*30,9,bz-rz*30); await fr(4);
r=await ev(()=>{ const F=window.__fx, W=window.__ty.WX; window.__suelta(); F.log={}; window.__ty.wxFlash(); const K=F.cam, S=F.L.filter(q=>q.tag==='rayo'), d=S.map(q=>Math.hypot(q.p[0]-K.eye[0],q.p[2]-K.eye[2])), y=S.map(q=>q.p[1]);
  const o={n:S.length,rayo:F.log.rayos,dmin:Math.round(Math.min(...d)),dmax:Math.round(Math.max(...d)),ymax:Math.round(Math.max(...y)),ymin:Math.round(Math.min(...y)),adelante:S.every(q=>(q.p[0]-K.eye[0])*K.F[0]+(q.p[2]-K.eye[2])*K.F[2]>0),fl:W.fl};
  window.__fxHold=1; const f=()=>{ if(window.__fxHold){ W.fl=.9; requestAnimationFrame(f); } }; f(); F.frz(.05); return o; });
T('3.3 el relámpago ahora tiene rayo: una línea quebrada con ramas que baja de las nubes al piso, lejos (90 a 180 m) y del lado al que mirás', r.rayo===1&&r.n>=16&&r.dmin>90&&r.dmax<180&&r.ymax>80&&r.ymin<15&&r.adelante&&r.fl===1, r);
await fr(4); await shot('4-rayo'); await ev(()=>{ window.__fxHold=0; window.__suelta(); });
/* la lluvia */
await ev(()=>{ window.__ty.wxSet(1,.9,1,0); window.__ty.CLK.min=15*60; }); await mira(); await fr(6); await shot('5-lluvia-dia');
await ev(()=>{ window.__ty.CLK.min=22*60; }); await fr(5); await shot('5-lluvia-noche');
/* los autos en la calle mojada y en seco */
const pasa=(id,wet)=>ev(([id,wet,x,z,dx,dz])=>{ const C=window.__capa, F=window.__fx; window.__ty.wxSet(wet?1:.2,wet?.8:0,wet?1:0,0); window.__ty.CLK.min=15*60; window.__suelta(); F.log={};
  const V=window.__vehs.spawn(id,x,z,Math.atan2(dx,dz),{auto:1}); for(let i=0;i<22;i++){ V.n.p[0]+=dx*9*.05; V.n.p[2]+=dz*9*.05; window.__ty.step(1,.05); } const o=Object.assign({},F.log); o.v=+Math.abs(V.v).toFixed(1);
  /* lo propio: lo que quedó sobre el camino que hizo este auto (por la calle pasan otros, que también salpican y echan humo) */
  const mio=tag=>F.L.filter(q=>{ if(q.tag!==tag) return false; const ex=q.p[0]-V.n.p[0], ez=q.p[2]-V.n.p[2], t=-(ex*dx+ez*dz); return t>-3&&t<14&&Math.abs(ex*dz-ez*dx)<1.6; }), g=mio('rocio');
  o.agua=g.length; o.gotas=mio('gota').length; o.humo=mio('escape').length; o.atras=g.length?g.every(q=>(q.p[0]-V.n.p[0])*dx+(q.p[2]-V.n.p[2])*dz<.5):null; F.hold=1; window.__fxV=V; return o; },[id,wet,bx+rx*2,bz+rz*2,-rx,-rz]);
const fuera=()=>ev(()=>{ window.__suelta(); if(window.__fxV){ window.__fxV.n.vis=false; window.__vehs.saca(window.__fxV.n); window.__fxV=null; } });
await cam(bx+rx*5,1.5,bz+rz*5,bx-rx*30,1.0,bz-rz*30); await fr(3);
r=await pasa('casc',1); T('3.4 con la calle mojada un auto que anda levanta agua atrás de las ruedas (rocío y gotas), y el cascajo además echa humo por el escape', r.agua>=6&&r.gotas>=12&&r.humo>=3&&r.atras===true&&r.v>7, r);
await fr(3); await shot('6-autos-mojado'); await fuera();
r=await pasa('sedan',0); T('3.5 en seco no levanta nada, y un auto común no echa humo', r.agua===0&&r.gotas===0&&r.humo===0, r); await fuera();
/* las hojas */
const hojas=st=>ev(st=>{ const F=window.__fx; window.__ty.wxSet(st?.9:.1,0,0,st); window.__ty.CLK.min=17*60; window.__suelta(); F.log={}; F.A.lf=0; window.__ty.step(st?80:400,.05); const L=F.L.filter(q=>q.tag==='hoja'), E=F.cam.eye;
  return {n:F.log.hoja||0,vivas:L.length,piso:L.every(q=>q.p[1]>-.05),cerca:L.every(q=>Math.hypot(q.p[0]-E[0],q.p[2]-E[2])<45),vel:L.length?+(L.reduce((a,q)=>a+Math.hypot(q.v[0],q.v[2]),0)/L.length).toFixed(1):0}; },st);
await mira(); await fr(3); const h0=await hojas(0), h1=await hojas(1);
T('3.6 el viento lleva hojas: pocas con buen tiempo (menos de una por segundo) y muchas (y más rápido) con tormenta; nunca atraviesan el piso', h0.n>=1&&h0.n/20<1&&h1.n>=8&&h1.n/4>3*h0.n/20&&h1.vel>h0.vel*1.5&&h0.piso&&h1.piso&&h1.cerca, {calma:h0,tormenta:h1});   // 20 s de calma y 4 de tormenta
await ev(()=>{ window.__fx.hold=1; }); await fr(3); await shot('7-hojas'); await ev(()=>window.__suelta());
/* las polillas */
await ev(()=>{ window.__ty.wxSet(.1,0,0,0); window.__ty.CLK.min=23*60; }); await fr(4);
const LP=await ev(()=>{ const l=window.__capa.BARRIO.lamps(); return [l[0],l[1],l[2]]; }); await cam(LP[0]+2.2,LP[1]-1.3,LP[2]+2.2,LP[0],LP[1]-.1,LP[2]); await fr(4);
r=await ev(()=>{ const F=window.__fx, C=window.__capa; window.__suelta(); F.log={}; window.__ty.step(200,.05); const L=F.L.filter(q=>q.tag==='polilla'), lp=C.BARRIO.lamps(), near=q=>{ let d=1e9; for(let i=0;i<24;i+=3) d=Math.min(d,Math.hypot(q.p[0]-C.CX-lp[i],q.p[1]-lp[i+1],q.p[2]-lp[i+2])); return d; };
  const o={n:L.length,lejos:L.length?+Math.max(...L.map(near)).toFixed(2):null}; F.hold=1; return o; });
T('3.7 de noche las polillas dan vueltas pegadas a los faroles (a menos de 1,3 m del foco)', r.n>=4&&r.n<=16&&r.lejos<1.3, r);
await fr(3); await shot('8-polillas');
r=await ev(()=>{ const F=window.__fx; window.__suelta(); window.__ty.CLK.min=12*60; return 0; }); await fr(4); r=await ev(()=>{ const F=window.__fx; F.log={}; window.__ty.step(120,.05); return {n:F.log.polilla||0}; });
T('3.8 de día no hay polillas', r.n===0, r);
/* los pasos en la calle mojada */
r=await ev(()=>{ const F=window.__fx; window.__suelta(); window.__ty.wxSet(.6,0,1,0); F.log={}; F.step(); const a=Object.assign({},F.log); window.__ty.wxSet(.1,0,0,0); window.__suelta(); F.log={}; F.step(); return {mojado:a,seco:Object.assign({},F.log)}; });
T('3.9 caminando por la calle mojada cada paso deja su onda y sus gotas; en seco, nada', r.mojado.onda===1&&r.mojado.gota>=3&&!r.seco.onda&&!r.seco.gota, r);
/* el calor */
await ev(()=>{ window.__ty.wxSet(.05,0,0,0); window.__ty.CLK.min=14*60; window.__ty.TY.__ev0=window.__ty.TY.ev; window.__ty.TY.ev='calor'; }); await mira(); await fr(14);
const k1=await ev(()=>window.__fx.heat()); await shot('9-calor'); await ev(()=>{ window.__ty.CLK.min=23.5*60; }); await fr(14); const k2=await ev(()=>window.__fx.heat());
await ev(()=>{ window.__ty.TY.ev=window.__ty.TY.__ev0; delete window.__ty.TY.__ev0; window.__ty.CLK.min=14*60; }); await fr(14); const k3=await ev(()=>window.__fx.heat());
T('3.10 con la ola de calor, de día, el aire de lejos tiembla; de noche y sin ola de calor, no', k1>.5&&k2<k1*.6&&k3<k1*.6, {dia:+k1.toFixed(2),noche:+k2.toFixed(2),sin:+k3.toFixed(2)});

/* ---------- 4. que no se desborde ---------- */
r=await ev(()=>{ const F=window.__fx, C=window.__capa; window.__suelta(); window.__ty.wxSet(1,.95,1,1); window.__ty.CLK.min=20*60; let mx=0; for(let i=0;i<240;i++){ if(i%8===0){ window.__ty.wxFlash(); F.boom([C.cam.p[0]+4,0,C.cam.p[2]],1,1); F.shot(); } window.__ty.step(1,.05); mx=Math.max(mx,F.L.length); }
  window.__ty.wxSet(.15,0,0,0); window.__ty.CLK.min=11*60; window.__ty.step(140,.05); return {mx,fin:F.L.length,tot:F.tot}; });
T('4.1 con tormenta, rayos, explosiones y tiros a la vez nunca pasa del tope, y cuando se calma todo se limpia solo', r.mx<=1500&&r.mx>300&&r.fin<40, r);
await fr(3);
T('4.2 sin errores en la consola', errs.length===0, errs.slice(0,3));
console.log(`\n${ok} bien, ${mal} mal`); await b.close(); process.exit(mal?1:0);
