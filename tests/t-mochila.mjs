// La mochila (Tab) y la versión de prueba con todo desbloqueado (prueba.html, se arma con npm run build:prueba).
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const dir=OUT+'/mochila'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch();
async function abrir(file,force){ const pg=await b.newPage({viewport:{width:1100,height:680}}); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(e.message));
  if(force) await pg.addInitScript(()=>{ try{ localStorage.setItem('capa_intro_force','1'); }catch(e){} });
  await pg.goto('file://'+file); await pg.waitForTimeout(1500);
  for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); } await pg.waitForTimeout(1500); return pg; }
/* 1. el juego de siempre: Tab abre la mochila con el machete */
let pg=await abrir(ROOT+'/index.html');
await pg.evaluate(()=>{ const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); });
await pg.keyboard.press('Tab'); await pg.waitForTimeout(400);
let r=await pg.evaluate(()=>({on:window.__mochila.on,vis:!document.getElementById('mochila').hidden,own:[...document.querySelectorAll('#mochila .ar:not(.lock)')].map(x=>x.dataset.gun),lock:document.querySelectorAll('#mochila .ar.lock').length}));
T('1.1 Tab abre la mochila', r.on&&r.vis, r);
T('1.2 al principio: machete y trabuco, y las demás con candado', r.own.includes('machete')&&r.lock>=4, r);
await pg.screenshot({path:dir+'/1-mochila-inicio.png'});
await pg.keyboard.press('Tab'); await pg.waitForTimeout(300);
T('1.3 Tab la cierra', await pg.evaluate(()=>!window.__mochila.on&&document.getElementById('mochila').hidden));
T('1.4 el juego publicado no trae la versión de prueba', await pg.evaluate(()=>!window.__prueba));
T('1.5 sin errores', !pg.errs.length, pg.errs); await pg.close();
/* 2. la versión de prueba */
pg=await abrir(ROOT+'/prueba.html',true);
await pg.waitForFunction(()=>window.__intro&&window.__intro.TUT.done&&window.__ty.TY.guns&&window.__ty.TY.guns.minigun,null,{timeout:30000}).catch(()=>{});
r=await pg.evaluate(()=>({done:window.__intro.TUT.done,cin:!!window.__intro.on,day:window.__ty.CLK.day,money:window.__casa.money,guns:Object.keys(window.__ty.TY.guns||{}),gun:window.__ty.TY.gun}));
T('2.1 prueba: sin llegada, tutorial hecho, día 2 y plata', r.done&&!r.cin&&r.day>=2&&r.money>=9999, r);
T('2.2 prueba: todas las armas', ['machete','trabuco','revolver','escopeta','glock','ak47','minigun'].every(x=>r.guns.includes(x)), r.guns);
await pg.keyboard.press('Tab'); await pg.waitForTimeout(500);
r=await pg.evaluate(()=>({lock:document.querySelectorAll('#mochila .ar.lock').length,n:document.querySelectorAll('#mochila .ar').length,obs:document.querySelectorAll('#mochila .ob').length,fil:document.querySelectorAll('#mochila .fil span').length}));
T('2.3 la mochila con todo: ninguna arma con candado, objetos y filamento', r.lock===0&&r.n>=7&&r.obs>=8&&r.fil>=6, r);
await pg.screenshot({path:dir+'/2-mochila-todo.png'});
await pg.keyboard.press('Digit7'); await pg.waitForTimeout(300);
r=await pg.evaluate(()=>window.__ty.TY.gun);
T('2.4 el número elige el arma', r==='minigun', r);
await pg.click('#mochila [data-gun="glock"]'); await pg.waitForTimeout(300);
r=await pg.evaluate(()=>({g:window.__ty.TY.gun,cur:document.querySelector('#mochila .ar.cur').dataset.gun}));
T('2.5 tocar un arma la pone en la mano', r.g==='glock'&&r.cur==='glock', r);
await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
T('2.6 Esc la cierra', await pg.evaluate(()=>!window.__mochila.on));
await pg.evaluate(()=>{ const c=window.__capa.cam; c.p[0]=0; c.p[2]=1.2; c.yaw=0; c.pitch=-.05; });
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(700); await pg.screenshot({path:dir+'/3-prueba-glock.png'});
T('2.7 sin errores', !pg.errs.length, pg.errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
