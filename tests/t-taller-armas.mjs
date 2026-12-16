// Armas y escudo en la mano, y el Banco de armas que imprime en la impresora (sin pagar).
// Facu (diciembre 2026): «el escudo se ve volando, las armas se ven básicas, al imprimir balas, esto se hace directo desde la impresora,
// y se imprimen las partes de armadura también desde la impresora, no se paga y listo, se hace».
// uso: node tests/t-taller-armas.mjs [archivo]. Capturas en .salidas/taller-armas/
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/taller-armas'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const pg=await (await b.newContext({viewport:{width:1000,height:640}})).newPage(); const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await pg.goto('file://'+file); await pg.waitForTimeout(2500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForTimeout(1200);
const ev=(f,a)=>pg.evaluate(f,a), shot=n=>pg.screenshot({path:dir+'/'+n+'.png'});
await ev(()=>{ try{ window.__intro.skip(); }catch(e){} const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); const c=window.__capa.cam; c.p[0]=0; c.p[2]=1.2; c.yaw=0; c.pitch=-.05; });
await pg.waitForTimeout(500);
const arma=(g,sh)=>ev(([g,sh])=>{ const TY=window.__ty.TY; TY.st=TY.st||{}; TY.st.pk=TY.st.pk||{}; TY.st.pk.escudo=1; TY.arms=TY.arms||{}; TY.arms.tapa=1; window.__mochila.I().e.shield=sh?'a:'+sh:null; window.__armas.give(g,1); },[g,sh]);
/* ---------- 1. las tres de siempre con modelo y el escudo con brazo ---------- */
let r; const manija=[];
for(const [g,sh,n] of [['trabuco','escudo','1-trabuco-escudo'],['revolver','tapa','2-revolver-tapa'],['escopeta','escudo','3-escopeta']]){
  await arma(g,sh); await pg.keyboard.press('KeyX'); await pg.waitForTimeout(800);
  r=await ev(([g,sh])=>{ const F=window.__armas.FP, C=window.__capa, A=C.ARMS[1], n=sh==='escudo'?window.__ty.shG:window.__mochila.tapaG, G=C.HND.G, P=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
    const a=P(A.W,-G[0],G[1],G[2]), b=P(n.w,0,0,.064); return {vis:Object.keys(F).filter(k=>F[k].g.vis),tri:F[g]&&Math.round(F[g].mesh.n/3),izq:A.on,d:+Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]).toFixed(3)}; },[g,sh]);
  T('1.'+n[0]+' '+g+': se ve su modelo detallado ('+r.tri+' triángulos) y ningún otro', r.vis.length===1&&r.vis[0]===g&&r.tri>=1200, r); manija.push(r);
  await shot(n);
  if(g!=='escopeta'){ await pg.mouse.move(500,320); await pg.mouse.down({button:'right'}); await pg.waitForTimeout(800); await shot(n+'-levantado'); await pg.mouse.up({button:'right'}); await pg.waitForTimeout(400); }
  await pg.keyboard.press('KeyX'); await pg.waitForTimeout(300); }
T('1.4 el escudo y la tapa con el brazo de verdad: la mano izquierda en la manija', manija.length===3&&manija.every(q=>q.izq&&q.d<.012), manija.map(q=>q.d));
/* ---------- 2. el Banco imprime en la impresora, sin pagar ---------- */
r=await ev(()=>{ const T=window.__ty, CB=window.__combate; for(const c of ['#ffd23f','#2ec4b6']) T.STOCK[c]=20; const it=T.PANELS.banco3d.items(); return {n:it.length,pagos:it.filter(x=>x.p>0).map(x=>x.n),sub:T.PANELS.banco3d.sub()}; });
T('2.1 en el Banco nada se paga: todo se imprime', r.n>3&&!r.pagos.length&&/impresora/.test(r.sub), r);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, a=window.__combate&&T.TY.am; const m0=window.__casa.money; const it=T.PANELS.banco3d.items().find(x=>/^Balas · /.test(x.n)); const g=/Revólver|revólver/i.test(it.n)?'revolver':null; it.run();
  const o=CB.jobs()[0]; const again=T.PANELS.banco3d.items().find(x=>x.n===it.n); return {m:window.__casa.money-m0,q:o&&o.qty,stk:o&&o.stk,pr:o&&o.pr.id,card:o&&T.TYC.card(o,c=>''),dn:again.done,dnT:again.dn}; });
T('2.2 «Imprimir balas» manda un trabajo de 2 piezas a la impresora y no cobra', r.m===0&&r.q===2&&r.pr==='g_bala'&&/Para vos/.test(r.card||''), r);
T('2.3 mientras se imprime, el Banco dice «En la impresora»', r.dn&&r.dnT==='En la impresora', r);
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, o=CB.jobs()[0], id=o.gear.id, A=()=>{ const am=T.TY.am||{}; return JSON.stringify(window.__combate.amOf?window.__combate.amOf(id):null); };
  const before=window.__combate.amOf?window.__combate.amOf(id).r:null; T.pieceDone(o); const mid=CB.jobs().length; T.pieceDone(o); const after=window.__combate.amOf?window.__combate.amOf(id).r:null; return {before,after,mid,left:CB.jobs().length,inList:T.PH?T.PH.list.includes(o):window.__ph.PH.list.includes(o)}; });
T('2.4 al sacar la segunda pieza el cargador queda en la mochila y el trabajo se va', r.mid===1&&r.left===0&&!r.inList&&(r.before==null||r.after>r.before), r);
/* armaduras: reparar y reforzar con placas */
r=await ev(()=>{ const T=window.__ty, CB=window.__combate, MO=window.__mochila; T.TY.arms=T.TY.arms||{}; T.TY.arms.casco=1; MO.I().d.casco=2; const m0=window.__casa.money;
  const it=T.PANELS.banco3d.items().find(x=>/^Refuerzo impreso · Casco/.test(x.n)); it.run(); const o=CB.jobs()[0]; const q=o.qty, pr=o.pr.id; for(let i=0;i<q;i++) T.pieceDone(o);
  return {q,pr,m:window.__casa.money-m0,rf:!!MO.I().rf.casco,d:MO.durOf('casco')}; });
T('2.5 el refuerzo del casco: 5 placas impresas, gratis, y queda reforzado y nuevo', r.q===5&&r.pr==='g_placa'&&r.m===0&&r.rf&&r.d===21, r);
/* directo desde la impresora: al lado y libre, arranca en el acto */
r=await ev(()=>{ const CB=window.__combate; const o=CB.job({k:'bala',key:'bala:test',id:'revolver',n:2,pr:'bala',t:'Cargador de prueba'}); return {q:o.qty,first:CB.next()===o||CB.printing()===o}; });
T('2.6 lo tuyo va primero en la impresora', r.first&&r.q===2, r);
/* ---------- 3. guardar y volver ---------- */
r=await ev(()=>{ const T=window.__ty; T.TYC.save(1); return window.__combate.jobs().map(o=>o.gear.key); });
await ev(()=>window.__menu.act('quit')); await pg.waitForTimeout(3500); await pg.waitForFunction(()=>window.__menu&&window.__menu.act,null,{timeout:30000}); await ev(()=>window.__menu.act('cont')); await pg.waitForTimeout(2500);
const r2=await ev(()=>window.__combate.jobs().map(o=>({k:o.gear.key,pr:o.pr.id})));
T('3.1 el trabajo en la impresora sigue después de guardar', r.length===r2.length&&r2.every(x=>x.pr.startsWith('g_')), {r,r2});
T('3.2 sin errores', !errs.length, errs);
await b.close();
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); process.exit(mal?1:0);
