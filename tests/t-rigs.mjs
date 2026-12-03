// La mesa de la impresora y la estantería de bobinas y piezas se mueven como cualquier mueble, con todo lo que tienen encima.
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/rigs'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:600}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
await pg.goto('file://'+file); await pg.waitForTimeout(1500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); window.__casa.money=900; });
const cam=(x,z,yaw,pitch)=>pg.evaluate(([x,z,yaw,pitch])=>{ const c=window.__capa.cam; c.p[0]=x; c.p[2]=z; c.yaw=yaw; c.pitch=pitch; },[x,z,yaw,pitch]);
let r=await pg.evaluate(()=>({f:window.__capa.FURN.map(f=>f.def.id), mesa:window.__rigs.o.mesa&&[window.__rigs.o.mesa.x,window.__rigs.o.mesa.z], est:window.__rigs.o.est&&[window.__rigs.o.est.x,window.__rigs.o.est.z]}));
T('1.1 la mesa de la impresora y la estantería son muebles, en su lugar de siempre', r.f.includes('mesaimp')&&r.f.includes('estanteria')&&r.mesa[0]===0&&r.mesa[1]===-1.6&&Math.abs(r.est[0]-1.73)<1e-6, r);
r=await pg.evaluate(()=>{ const d=window.__capa.FDEF; return ['mesaimp','estanteria'].map(id=>d.find(x=>x.id===id)).map(x=>({fixed:x.fixed,start:x.start})); });
T('1.2 no se venden ni se guardan, y no aparecen en la tienda', r.every(x=>x.fixed&&x.start), r);
await cam(.9,.9,.45,-.35); await pg.waitForTimeout(700); await pg.screenshot({path:dir+'/1-antes.png'});
/* mover la mesa: agarrarla y buscar un lugar libre */
async function mover(id,grab,spots){ await cam(...grab); await pg.waitForTimeout(400); await pg.keyboard.press('KeyF'); await pg.waitForTimeout(400);
  const got=await pg.evaluate(()=>window.__casa.placing&&window.__casa.placing.obj.def.id); if(got!==id) return {got};
  for(const s of spots){ await cam(...s); await pg.waitForTimeout(300); const ok=await pg.evaluate(()=>window.__casa.placing&&window.__casa.placing.ok); if(ok) break; }
  await pg.keyboard.press('KeyE'); await pg.waitForTimeout(500); return pg.evaluate(id=>{ const o=window.__capa.FURN.find(f=>f.def.id===id); return {got:o.def.id,x:o.x,z:o.z,rot:o.rot,pl:!!window.__casa.placing}; },id); }
r=await mover('mesaimp',[0,-.55,0,-.5],[[.6,1.7,0,-.4],[.2,1.9,0,-.4],[-.4,1.9,0,-.4],[1.2,1.5,0,-.4],[.6,1.3,0,-.4]]);
T('2.1 la mesa de la impresora se agarra con F y se ubica en otro lado', r.got==='mesaimp'&&!r.pl&&(Math.abs(r.x)>.3||Math.abs(r.z+1.6)>.3), r);
const mesa=r;
r=await pg.evaluate(()=>{ const P=window.__ty&&null; const pr=window.__rigs.LIVE.mesa[0].w; return [pr[12],pr[14]]; });
T('2.2 la impresora va encima de la mesa', Math.hypot(r[0]-(mesa.x-.05),r[1]-(mesa.z-.02))<.2, {pr:r,mesa});
r=await pg.evaluate(()=>{ const R=window.__rigs, o=R.o.mesa, K=window.__ph.KEEP[1]; const q=R.rigW('mesa',-.05,0,-1.0); const C=window.__capa.cam; C.p[0]=q[0]; C.p[2]=q[2]; return {K,q,keepIn:K[0]<=q[0]&&q[0]<=K[1]&&K[2]<=q[2]&&q[2]<=K[3]}; });
T('2.3 la zona libre de adelante se mueve con la mesa (donde se para uno a imprimir)', r.keepIn, r);
await pg.waitForTimeout(400); r=await pg.evaluate(()=>document.body.innerText.match(/Impresora|imprimir|Imprimir/)?1:0);
await pg.screenshot({path:dir+'/2-mesa.png'});
/* mover la estantería */
r=await mover('estanteria',[1.73,-1.2,0,-.3],[[-1.6, -0.8, 0, -0.45], [-1.6, -0.8, 3.1416, -0.45], [-1.6, -0.2, 0, -0.45], [-1.6, -0.2, 3.1416, -0.45], [-1.6, 0.4, 0, -0.45], [-1.6, 0.4, 3.1416, -0.45], [-1.6, 1.0, 0, -0.45], [-1.6, 1.0, 3.1416, -0.45], [-1.6, 1.6, 0, -0.45], [-1.6, 1.6, 3.1416, -0.45], [-1.6, 2.0, 0, -0.45], [-1.6, 2.0, 3.1416, -0.45], [-1.0, -0.8, 0, -0.45], [-1.0, -0.8, 3.1416, -0.45], [-1.0, -0.2, 0, -0.45], [-1.0, -0.2, 3.1416, -0.45], [-1.0, 0.4, 0, -0.45], [-1.0, 0.4, 3.1416, -0.45], [-1.0, 1.0, 0, -0.45], [-1.0, 1.0, 3.1416, -0.45], [-1.0, 1.6, 0, -0.45], [-1.0, 1.6, 3.1416, -0.45], [-1.0, 2.0, 0, -0.45], [-1.0, 2.0, 3.1416, -0.45], [-0.4, -0.8, 0, -0.45], [-0.4, -0.8, 3.1416, -0.45], [-0.4, -0.2, 0, -0.45], [-0.4, -0.2, 3.1416, -0.45], [-0.4, 0.4, 0, -0.45], [-0.4, 0.4, 3.1416, -0.45], [-0.4, 1.0, 0, -0.45], [-0.4, 1.0, 3.1416, -0.45], [-0.4, 1.6, 0, -0.45], [-0.4, 1.6, 3.1416, -0.45], [-0.4, 2.0, 0, -0.45], [-0.4, 2.0, 3.1416, -0.45], [0.2, -0.8, 0, -0.45], [0.2, -0.8, 3.1416, -0.45], [0.2, -0.2, 0, -0.45], [0.2, -0.2, 3.1416, -0.45], [0.2, 0.4, 0, -0.45], [0.2, 0.4, 3.1416, -0.45], [0.2, 1.0, 0, -0.45], [0.2, 1.0, 3.1416, -0.45], [0.2, 1.6, 0, -0.45], [0.2, 1.6, 3.1416, -0.45], [0.2, 2.0, 0, -0.45], [0.2, 2.0, 3.1416, -0.45], [0.8, -0.8, 0, -0.45], [0.8, -0.8, 3.1416, -0.45], [0.8, -0.2, 0, -0.45], [0.8, -0.2, 3.1416, -0.45], [0.8, 0.4, 0, -0.45], [0.8, 0.4, 3.1416, -0.45], [0.8, 1.0, 0, -0.45], [0.8, 1.0, 3.1416, -0.45], [0.8, 1.6, 0, -0.45], [0.8, 1.6, 3.1416, -0.45], [0.8, 2.0, 0, -0.45], [0.8, 2.0, 3.1416, -0.45], [1.4, -0.8, 0, -0.45], [1.4, -0.8, 3.1416, -0.45], [1.4, -0.2, 0, -0.45], [1.4, -0.2, 3.1416, -0.45], [1.4, 0.4, 0, -0.45], [1.4, 0.4, 3.1416, -0.45], [1.4, 1.0, 0, -0.45], [1.4, 1.0, 3.1416, -0.45], [1.4, 1.6, 0, -0.45], [1.4, 1.6, 3.1416, -0.45], [1.4, 2.0, 0, -0.45], [1.4, 2.0, 3.1416, -0.45], [2.0, -0.8, 0, -0.45], [2.0, -0.8, 3.1416, -0.45], [2.0, -0.2, 0, -0.45], [2.0, -0.2, 3.1416, -0.45], [2.0, 0.4, 0, -0.45], [2.0, 0.4, 3.1416, -0.45], [2.0, 1.0, 0, -0.45], [2.0, 1.0, 3.1416, -0.45], [2.0, 1.6, 0, -0.45], [2.0, 1.6, 3.1416, -0.45], [2.0, 2.0, 0, -0.45], [2.0, 2.0, 3.1416, -0.45]]);
T('3.1 la estantería se agarra y se ubica en otro lado', r.got==='estanteria'&&!r.pl&&Math.hypot(r.x-1.73,r.z+2.035)>.3, r);
const est=r;
r=await pg.evaluate(()=>{ const n=window.__rigs.LIVE.est.map(n=>n.w?[n.w[12],n.w[14]]:null).filter(Boolean); return n; });
T('3.2 las bobinas y las piezas van con la estantería', r.length>=20&&r.every(p=>Math.hypot(p[0]-est.x,p[1]-est.z)<1.0), r.slice(0,3));
await pg.evaluate(()=>{ const R=window.__rigs, q=R.rigW('est',1.73,0,-1.3), f=R.rigW('est',1.73,0,-2.03), c=window.__capa.cam; c.p[0]=q[0]; c.p[2]=q[2]; c.yaw=Math.atan2(-(f[0]-q[0]),-(f[2]-q[2])); c.pitch=-.15; }); await pg.waitForTimeout(600);
r=await pg.evaluate(()=>({ps:window.__ph.nearPS()}));
T('3.3 frente a la estantería nueva están las piezas terminadas (nearPS)', r.ps, r);
await pg.screenshot({path:dir+'/3-estanteria.png'});
/* guardar y volver */
const pos=await pg.evaluate(()=>{ const o=window.__rigs.o; return {m:[o.mesa.x,o.mesa.z,o.mesa.rot],e:[o.est.x,o.est.z,o.est.rot]}; });
const snap=await pg.evaluate(()=>window.__ty.TYC?JSON.stringify(window.__ty.TYC.snap()):null);
if(snap){ await pg.evaluate(s=>{ window.__ty.TYC.apply(JSON.parse(s)); },snap); await pg.waitForTimeout(500);
  r=await pg.evaluate(()=>{ const o=window.__rigs.o, F=window.__capa.FURN; return {m:[o.mesa.x,o.mesa.z,o.mesa.rot],e:[o.est.x,o.est.z,o.est.rot],n:F.filter(f=>f.def.rig).length,pr:window.__rigs.LIVE.mesa[0].par===o.mesa.g,b:window.__rigs.LIVE.est.every(n=>n.par===o.est.g)}; });
  T('4.1 al guardar y volver a cargar quedan donde se los dejó, con lo suyo encima', JSON.stringify(r.m)===JSON.stringify(pos.m)&&JSON.stringify(r.e)===JSON.stringify(pos.e)&&r.n===2&&r.pr&&r.b, {r,pos}); }
else T('4.1 guardar y cargar (TYC.snap)', false, 'sin __ty.TYC');
await cam(2.1,1.9,.85,-.42); await pg.waitForTimeout(700); await pg.screenshot({path:dir+'/4-despues.png'});
T('4.2 sin errores', !errs.length, errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
