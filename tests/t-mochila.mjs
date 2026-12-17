// Inventario (Tab): el personaje en el medio, se toca una casilla (pechera, casco, arma…) y se elige entre lo desbloqueado.
// También la versión de prueba con todo desbloqueado (prueba.html, npm run build:prueba).
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const dir=OUT+'/mochila'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch();
async function abrir(file,force){ const pg=await (await b.newContext({viewport:{width:1100,height:680}})).newPage(); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | ')));
  if(force) await pg.addInitScript(()=>{ try{ localStorage.setItem('capa_intro_force','1'); }catch(e){} });
  await pg.goto('file://'+file); await pg.waitForTimeout(1500);
  for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); } await pg.waitForTimeout(1500); return pg; }
const st=pg=>pg.evaluate(()=>({e:Object.assign({},window.__mochila.I().e),gun:window.__ty.TY.gun,k:window.__mochila.armK()}));
const ops=pg=>pg.evaluate(()=>[...document.querySelectorAll('#mochila .op')].map(o=>o.dataset.v));
/* 1. el juego de siempre */
let pg=await abrir(ROOT+'/index.html');
await pg.evaluate(()=>{ const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); });
await pg.waitForTimeout(500);
T('1.1 no hay barra de herramientas abajo', await pg.evaluate(()=>!document.getElementById('hotbar')));
await pg.keyboard.press('Tab'); await pg.waitForTimeout(400);
let r=await pg.evaluate(()=>({on:window.__mochila.on,sl:[...document.querySelectorAll('#mochila .sl')].map(x=>x.dataset.s),pj:!!document.querySelector('#mochila .pjw .pj'),grid:document.querySelectorAll('#mochila .grid').length}));
T('1.2 Tab abre el inventario: el personaje en el medio, casco, pecho, piernas, pies, arma y otra mano, y nada más', r.on&&r.pj&&r.grid===0&&['head','chest','legs','feet','weapon','shield'].every(s=>r.sl.includes(s))&&r.sl.length===6, r);
await pg.click('#mochila .sl[data-s="chest"]'); await pg.click('#mochila .sl[data-s="chest"]'); await pg.waitForTimeout(200);
r=await ops(pg);
T('1.3 al principio, en la pechera solo está «Nada» (no hay nada desbloqueado)', r.length===1&&r[0]==='', r);
await pg.screenshot({path:dir+'/1-inventario-inicio.png'});
await pg.click('#mochila .sl[data-s="weapon"]'); await pg.waitForTimeout(200);
r=await ops(pg);
T('1.4 en el arma, solo las desbloqueadas (machete y trabuco)', r.length===2&&r.includes('w:machete')&&r.includes('w:trabuco'), r);
await pg.keyboard.press('Tab'); await pg.waitForTimeout(300);
T('1.5 Tab lo cierra', await pg.evaluate(()=>!window.__mochila.on));
T('1.6 el juego publicado no trae la versión de prueba', await pg.evaluate(()=>!window.__prueba));
T('1.7 sin errores', !pg.errs.length, pg.errs); await pg.close();
/* 2. la versión de prueba */
pg=await abrir(ROOT+'/prueba.html',true);
await pg.waitForFunction(()=>window.__intro&&window.__intro.TUT.done&&window.__ty.TY.guns&&window.__ty.TY.guns.minigun,null,{timeout:30000}).catch(()=>{});
await pg.waitForTimeout(800);
r=await pg.evaluate(()=>({done:window.__intro.TUT.done,day:window.__ty.CLK.day,money:window.__casa.money,guns:Object.keys(window.__ty.TY.guns||{})}));
T('2.1 prueba: tutorial hecho, día 2, plata y todas las armas', r.done&&r.day>=2&&r.money>=9999&&r.guns.length>=7, r);
await pg.keyboard.press('Tab'); await pg.waitForTimeout(500);
r=await st(pg);
T('2.2 lo desbloqueado viene puesto', r.e.head&&r.e.chest&&r.e.legs&&r.e.feet&&r.e.shield, r.e);
await pg.screenshot({path:dir+'/2-inventario-todo.png'});
/* tocar la pechera y elegir */
await pg.click('#mochila .sl[data-s="chest"]').catch(()=>{}); await pg.evaluate(()=>window.__mochila.pick('chest')); await pg.waitForTimeout(200);
r=await ops(pg);
T('3.1 la pechera ofrece Nada, chaleco casero y chaleco antibalas', r.length===3&&r.includes('a:chaleco')&&r.includes('a:antibalas'), r);
await pg.evaluate(()=>{ const E=window.__mochila.I().e; E.head=E.legs=E.feet=null; }); /* solo el pecho: con todo puesto se llega al tope */
await pg.click('#mochila .op[data-v="a:antibalas"]'); await pg.waitForTimeout(200);
const k1=(await st(pg)).k;
await pg.click('#mochila .op[data-v="a:chaleco"]'); await pg.waitForTimeout(200);
r=await st(pg);
T('3.2 elegir cambia lo puesto (y protege distinto: el casero menos que el antibalas)', r.e.chest==='a:chaleco'&&r.k>k1, {k1,k:r.k});
await pg.click('#mochila .op[data-v=""]'); await pg.waitForTimeout(200);
r=await st(pg);
T('3.3 «Nada» la saca', !r.e.chest, r.e);
await pg.click('#mochila .op[data-v="a:antibalas"]'); await pg.waitForTimeout(200);
/* el arma */
await pg.click('#mochila .sl[data-s="weapon"]'); await pg.waitForTimeout(200);
r=await ops(pg);
T('3.4 el arma ofrece todas las desbloqueadas', r.length>=7, r);
await pg.click('#mochila .op[data-v="w:ak47"]'); await pg.waitForTimeout(200);
T('3.5 elegir el AK-47 lo pone en la mano', (await st(pg)).gun==='ak47');
await pg.screenshot({path:dir+'/3-eligiendo-arma.png'});
/* el escudo */
await pg.click('#mochila .sl[data-s="shield"]'); await pg.waitForTimeout(200);
await pg.click('#mochila .op[data-v="a:escudo"]'); await pg.waitForTimeout(200);
T('3.6 la otra mano: el escudo impreso', (await st(pg)).e.shield==='a:escudo');
await pg.click('#mochila .op[data-v="a:tapa"]'); await pg.waitForTimeout(200);
await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
T('3.7 Esc cierra', await pg.evaluate(()=>!window.__mochila.on));
await pg.evaluate(()=>{ const c=window.__capa.cam; c.p[0]=0; c.p[2]=1.2; c.yaw=0; c.pitch=-.05; });
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(800); await pg.screenshot({path:dir+'/4-jugando-ak-y-tapa.png'});
r=await pg.evaluate(()=>({gun:window.__ty.TY.gun,on:document.getElementById('gun').classList.contains('on')}));
T('4.1 jugando: el AK-47 en la mano con X', r.gun==='ak47'&&r.on, r);
/* guardar y volver */
const antes=await st(pg);
const PRE=await pg.evaluate(()=>{ window.__ty.TYC.save(1); return {key:!!localStorage.getItem('capa_save_v1'),savedL:window.__ty.TYC.savedL,done:window.__intro.TUT.done}; });
const KEEP=await pg.evaluate(()=>{ const o={}; for(const k of Object.keys(localStorage)) o[k]=localStorage.getItem(k); return o; });
await Promise.all([pg.waitForEvent('load',{timeout:30000}).catch(()=>{}), pg.evaluate(()=>{ window.__menu.act('quit'); }).catch(()=>{})]);
await pg.waitForLoadState('load'); await pg.waitForFunction(()=>window.__menu&&window.__menu.act,null,{timeout:30000});
/* el navegador de prueba a veces vuelve de la recarga con el localStorage vacío (pasa cuando antes hubo capturas; no es del juego):
   si se perdió, se repone tal cual estaba y se recarga de nuevo */
let LOST=0;
for(let i=0;i<4;i++){ const l=await pg.evaluate(K=>{ if(localStorage.getItem('capa_save_v1')) return 0; for(const k in K) localStorage.setItem(k,K[k]); return 1; },KEEP);
  if(!l) break; LOST++; await pg.waitForTimeout(400); await pg.reload(); await pg.waitForFunction(()=>window.__menu&&window.__menu.act,null,{timeout:30000}); }
const SV=await pg.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('capa_save_v1')||'null'); return s&&{gun:s.TY&&s.TY.gun,mc:s.TY&&s.TY.mc&&s.TY.mc.e,t:s.t,day:s.CLK&&s.CLK.day}; });
await pg.evaluate(()=>window.__menu.act('cont')); await pg.waitForFunction(()=>window.__ty&&window.__ty.TY&&window.__ty.TY.mc&&window.__ty.TY.mc.e&&window.__ty.TY.mc.e.head&&window.__ty.TY.gun!=='machete',null,{timeout:30000}).catch(()=>{});
await pg.waitForTimeout(1000);
r=await st(pg);
const ST2=await pg.evaluate(()=>({day:window.__ty.CLK.day,menu:window.__menu.MNU.open,scr:window.__menu.MNU.scr}));
T('5.1 al guardar y volver, sigue puesto lo mismo', JSON.stringify(r.e)===JSON.stringify(antes.e)&&r.gun===antes.gun, {PRE,LOST,SV,ST2,r});
T('5.2 sin errores', !pg.errs.length, pg.errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
