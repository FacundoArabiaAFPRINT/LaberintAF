// Armas para defenderse: machete (de arranque), Glock (en la ciudad), AK-47 (plano del Comisario) y minigun (taller de Marta).
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/armas'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:600}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+file); await pg.waitForTimeout(1500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); window.__casa.money=900; });
const cam=(x,z,yaw,pitch)=>pg.evaluate(([x,z,yaw,pitch])=>{ const c=window.__capa.cam; c.p[0]=x; c.p[2]=z; c.yaw=yaw; c.pitch=pitch; },[x,z,yaw,pitch]);
const gun=()=>pg.evaluate(()=>window.__ty.TY.gun);
let r=await pg.evaluate(()=>({g:window.__ty.TY.gun,ids:window.__ty.GUNS.map(g=>g.id),btn:document.getElementById('gun').textContent}));
T('1.1 se arranca con el machete', r.g==='machete'&&/el machete/.test(r.btn), r);
T('1.2 están las cuatro armas nuevas', ['machete','glock','ak47','minigun'].every(x=>r.ids.includes(x)), r.ids);
r=await pg.evaluate(()=>window.__ty.GUNS.filter(g=>['machete','glock','ak47','minigun'].includes(g.id)).map(g=>[g.id,g.dmg,g.cool,!!g.auto]));
const ds=new Set(r.map(x=>x[1])), cs=new Set(r.map(x=>x[2]));
T('1.3 cada una con su daño y su cadencia', ds.size>=3&&cs.size===4, r);
/* el machete en la mano */
await cam(0,1.2,0,-.05); await pg.keyboard.press('KeyX'); await pg.waitForTimeout(700);
r=await pg.evaluate(()=>{ const F=window.__armas.FP; return Object.fromEntries(Object.entries(F).map(([k,v])=>[k,v.g.vis])); });
T('2.1 al sacarlo se ve el modelo del machete', r.machete&&!r.glock, r);
await pg.screenshot({path:dir+'/1-machete.png'});
r=await pg.evaluate(()=>{ window.__ty.step(20,.05); window.__ph.doAction(); window.__ty.step(2,.05); return window.__armas.G2.sw; });
T('2.2 el machete hace el movimiento del golpe', r>0, r);
await pg.screenshot({path:dir+'/1b-machete-golpe.png'});
/* cuerpo a cuerpo: de lejos no pega */
r=await pg.evaluate(()=>{ const c={root:{p:[window.__capa.cam.p[0]+3,0,window.__capa.cam.p[2]]},hp:5,jolt:0,boss:false}; window.__ty.foeHit(c); const lejos=c.hp; const d={root:{p:[window.__capa.cam.p[0]+.8,0,window.__capa.cam.p[2]]},hp:5,jolt:0,boss:false,say:''}; try{ window.__ty.foeHit(d); }catch(e){} return {lejos,cerca:d.hp}; });
T('2.3 el machete pega de cerca (daño 2) y de lejos no', r.lejos===5&&r.cerca===3, r);
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(400);
/* la Glock en la ciudad */
r=await pg.evaluate(()=>{ const g=window.__ty.GUNS.find(g=>g.id==='glock'); return {how:g.how,suelta:!!window.__ty.TY.arm.gp}; });
T('3.1 la Glock no está tirada: la tiene El Pintor (historia de tres misiones)', /Pintor/.test(r.how)&&!r.suelta, r);
await pg.evaluate(()=>{ window.__ty.TY.st=window.__ty.TY.st||{}; });
await pg.evaluate(()=>{ window.__ty.TY.arm.gp=[0,0]; window.__ph.phAct('arm_glock'); });
r=await pg.evaluate(()=>({g:window.__ty.TY.gun,own:window.__armas.own('glock')}));
T('3.2 al agarrarla es tuya y queda en la mano', r.g==='glock'&&r.own, r);
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(700); await pg.screenshot({path:dir+'/2-glock.png'});
/* AK-47: plano del Comisario, se imprime */
r=await pg.evaluate(()=>{ const S=window.__ty.TY.arm; S.pp=[400,0]; window.__ph.phAct('arm_plano'); return {plano:S.plano}; });
T('4.1 el plano del Comisario se agarra', r.plano===1, r);
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(300);
r=await pg.evaluate(()=>{ const q=window.__rigs.rigW('mesa',-.05,0,-1.0), c=window.__capa.cam; c.p[0]=q[0]; c.p[2]=q[2]; c.yaw=0; return true; });
await pg.waitForTimeout(500);
r=await pg.evaluate(()=>window.__ty.TYC.houseAct());
T('4.2 con el plano, frente a la impresora: «Imprimir el AK-47»', r==='arm_ak', r);
await pg.evaluate(()=>window.__ph.phAct('arm_ak'));
await pg.evaluate(()=>window.__ty.step(900,.05)); await pg.waitForTimeout(300);
r=await pg.evaluate(()=>({g:window.__ty.TY.gun,own:window.__armas.own('ak47')}));
T('4.3 sale el AK-47 de la impresora', r.own&&r.g==='ak47', r);
await cam(0,1.2,0,-.05); await pg.keyboard.press('KeyX'); await pg.waitForTimeout(700); await pg.screenshot({path:dir+'/3-ak47.png'});
/* automática: dejando apretado tira varias veces */
r=await pg.evaluate(()=>{ const H=window.__armas.HOLD; let n=0; const sb=window.__armas; H.k=1; const GU=window.__ty; let last=0;
  for(let i=0;i<40;i++){ window.__ty.step(1,.05); } H.k=0; return true; });
await pg.evaluate(()=>{ window.__armas.HOLD.m=1; }); await pg.waitForTimeout(900); await pg.screenshot({path:dir+'/3b-ak47-rafaga.png'}); await pg.evaluate(()=>{ window.__armas.HOLD.m=0; });
/* la minigun en el taller de Marta */
r=await pg.evaluate(()=>{ window.__AMPL=window.__AMPL||1; window.__ph.phAct('arm_lona'); window.__ph.phAct('arm_mini'); return {g:window.__ty.TY.gun}; });
T('5.1 la minigun se saca del cajón del taller de Marta', r.g==='minigun', r);
await pg.waitForTimeout(400); await pg.screenshot({path:dir+'/4-minigun.png'});
r=await pg.evaluate(()=>{ const H=window.__armas.HOLD, G=window.__armas.G2; H.k=1; window.__ty.step(4,.05); const a=G.spin; window.__ty.step(20,.05); const b=G.spin; H.k=0; return {a,b}; });
T('5.2 la minigun tarda en arrancar a girar', r.a<.5&&r.b>=1, r);
await pg.evaluate(()=>{ window.__armas.HOLD.m=1; }); await pg.waitForTimeout(1500); await pg.screenshot({path:dir+'/4b-minigun-tirando.png'}); await pg.evaluate(()=>{ window.__armas.HOLD.m=0; });
/* Z cambia de arma */
r=await pg.evaluate(()=>{ const L=[]; for(let i=0;i<6;i++){ window.__armas.cycle(); L.push(window.__ty.TY.gun); } return L; });
T('6.1 Z recorre las armas que tenés', new Set(r).size>=5, r);
r=await pg.evaluate(()=>{ const P=window.__ty.PANELS.armas; window.__ty.TY.guns={}; return P.items().map(x=>[x.n,x.done?x.dn:x.btn]); });
T('6.2 en la armería las nuevas dicen «No se vende» si no las tenés', r.filter(x=>x[1]==='No se vende').length===3, r);
T('7.1 sin errores', !errs.length, errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
