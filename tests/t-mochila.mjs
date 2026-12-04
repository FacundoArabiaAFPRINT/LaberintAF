// Inventario al estilo Minecraft (Tab): barra de 9, mochila de 27, armadura, escudo; y la versión de prueba (prueba.html).
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const dir=OUT+'/mochila'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch();
async function abrir(file,force){ const pg=await b.newPage({viewport:{width:1100,height:680}}); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,4).join(' | ')));
  if(force) await pg.addInitScript(()=>{ try{ localStorage.setItem('capa_intro_force','1'); }catch(e){} });
  await pg.goto('file://'+file); await pg.waitForTimeout(1500);
  for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); } await pg.waitForTimeout(1500); return pg; }
const st=pg=>pg.evaluate(()=>{ const S=window.__mochila.I(); return {s:S.s.slice(),e:Object.assign({},S.e),sel:S.sel,gun:window.__ty.TY.gun,empty:!!window.__mochila.empty}; });
/* 1. el juego de siempre */
let pg=await abrir(ROOT+'/index.html');
await pg.evaluate(()=>{ const T=window.__intro.TUT; T.done=true; T.bought=true; T.installed=true; window.__ph.phAct('install'); });
await pg.waitForTimeout(800);
let r=await pg.evaluate(()=>({hb:!document.getElementById('hotbar').hidden,n:document.querySelectorAll('#hotbar .sl').length}));
T('1.1 la barra de 9 casillas se ve jugando', r.hb&&r.n===9, r);
r=await st(pg);
T('1.2 al principio: machete en la casilla 1 y en la mano, trabuco en la barra', r.s[0]==='w:machete'&&r.sel===0&&r.gun==='machete'&&r.s.slice(0,9).includes('w:trabuco'), r);
await pg.keyboard.press('Tab'); await pg.waitForTimeout(400);
r=await pg.evaluate(()=>({on:window.__mochila.on,sl:document.querySelectorAll('#mochila .sl').length}));
T('1.3 Tab abre el inventario: 36 casillas + 4 de armadura + escudo', r.on&&r.sl===41, r);
await pg.screenshot({path:dir+'/1-inventario-inicio.png'});
await pg.keyboard.press('Tab'); await pg.waitForTimeout(300);
T('1.4 Tab lo cierra', await pg.evaluate(()=>!window.__mochila.on));
T('1.5 el juego publicado no trae la versión de prueba', await pg.evaluate(()=>!window.__prueba));
T('1.6 sin errores', !pg.errs.length, pg.errs); await pg.close();
/* 2. la versión de prueba */
pg=await abrir(ROOT+'/prueba.html',true);
await pg.waitForFunction(()=>window.__intro&&window.__intro.TUT.done&&window.__ty.TY.guns&&window.__ty.TY.guns.minigun,null,{timeout:30000}).catch(()=>{});
await pg.waitForTimeout(800);
r=await pg.evaluate(()=>({done:window.__intro.TUT.done,day:window.__ty.CLK.day,money:window.__casa.money,guns:Object.keys(window.__ty.TY.guns||{})}));
T('2.1 prueba: tutorial hecho, día 2, plata y todas las armas', r.done&&r.day>=2&&r.money>=9999&&r.guns.length>=7, r);
await pg.keyboard.press('Tab'); await pg.waitForTimeout(500);
r=await st(pg);
T('2.2 todas las armas en la barra y las armaduras puestas', r.s.slice(0,9).filter(x=>x&&x[0]==='w').length>=7&&r.e.head&&r.e.chest&&r.e.legs&&r.e.feet&&r.e.shield, r);
await pg.screenshot({path:dir+'/2-inventario-todo.png'});
/* clic agarra y clic deja: el AK a la casilla 1 */
const sl=s=>'#mochila .sl[data-s="'+s+'"]';
const iAK=r.s.indexOf('w:ak47');
await pg.click(sl(iAK)); await pg.mouse.move(400,300); await pg.waitForTimeout(150); await pg.screenshot({path:dir+'/3-agarrado.png'});
await pg.click(sl(0)); await pg.waitForTimeout(200);
const h=await pg.evaluate(()=>window.__mochila.held);
T('3.1a como en Minecraft, lo que había (el machete) queda agarrado', h==='w:machete', h);
await pg.click(sl(iAK)); await pg.waitForTimeout(200);
r=await st(pg);
T('3.1 clic agarra el AK-47 y clic lo deja en la casilla 1 (cambia de lugar con lo que había)', r.s[0]==='w:ak47'&&r.s[iAK]==='w:machete'&&r.gun==='ak47', r);
/* desequipar: el casco a la mochila con Shift+clic, y vuelve */
await pg.click(sl('a:head'),{modifiers:['Shift']}); await pg.waitForTimeout(200);
r=await st(pg);
T('3.2 Shift+clic saca el casco (queda en la mochila)', !r.e.head&&r.s.slice(9).includes('a:casco'), r);
const k0=await pg.evaluate(()=>window.__mochila.armK());
await pg.click(sl(r.s.indexOf('a:casco')),{modifiers:['Shift']}); await pg.waitForTimeout(200);
r=await st(pg); const k1=await pg.evaluate(()=>window.__mochila.armK());
T('3.3 y con Shift+clic vuelve a la cabeza (protege más)', r.e.head==='a:casco'&&k1<k0, {k0,k1});
/* una armadura no entra en otro lugar */
await pg.click(sl('a:legs')); await pg.click(sl('a:head')); await pg.waitForTimeout(200);
r=await pg.evaluate(()=>({held:window.__mochila.held,e:Object.assign({},window.__mochila.I().e)}));
T('3.4 las rodilleras no entran en el casco', r.held==='a:rodilleras'&&r.e.head==='a:casco', r);
await pg.click(sl('a:legs')); await pg.waitForTimeout(150);
/* el escudo: sacarlo deja la otra mano vacía */
await pg.click(sl('a:shield'),{modifiers:['Shift']}); await pg.waitForTimeout(200);
T('3.5 el escudo se desequipa', await pg.evaluate(()=>!window.__mochila.shield()));
await pg.click(sl((await st(pg)).s.indexOf('a:tapa')),{modifiers:['Shift']}); await pg.waitForTimeout(200);
T('3.6 y se vuelve a equipar', await pg.evaluate(()=>window.__mochila.shield()==='tapa'));
/* número con el mouse arriba: cambia con esa casilla de la barra */
r=await st(pg); const iF=r.s.findIndex(x=>x&&x[0]==='f');
await pg.hover(sl(iF)); await pg.keyboard.press('Digit9'); await pg.waitForTimeout(200);
r=await st(pg);
T('3.7 con el mouse arriba de un rollo, el 9 lo pasa a la casilla 9', r.s[8]&&r.s[8][0]==='f', r.s.slice(0,9));
/* mano vacía: elegir la casilla 9 (un rollo) deja la mano vacía y no se puede sacar arma */
await pg.keyboard.press('Tab'); await pg.waitForTimeout(300);
await pg.keyboard.press('Digit9'); await pg.waitForTimeout(400);
r=await st(pg);
T('4.1 con un rollo en la casilla elegida, la mano queda vacía', r.sel===8&&r.empty, r);
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(400);
T('4.2 con la mano vacía no se saca nada', await pg.evaluate(()=>!window.__ph.CARRY&&!document.getElementById('gun').classList.contains('on')));
await pg.keyboard.press('Digit1'); await pg.waitForTimeout(300); await pg.evaluate(()=>{ const c=window.__capa.cam; c.p[0]=0; c.p[2]=1.2; c.yaw=0; c.pitch=-.05; });
await pg.keyboard.press('KeyX'); await pg.waitForTimeout(800); await pg.screenshot({path:dir+'/4-jugando-ak-y-tapa.png'});
r=await pg.evaluate(()=>({gun:window.__ty.TY.gun,on:document.getElementById('gun').classList.contains('on')}));
T('4.3 el 1 vuelve a poner el AK-47 en la mano y se saca con X', r.gun==='ak47'&&r.on, r);
/* daño: con todo puesto se recibe menos */
r=await pg.evaluate(()=>{ const ty=window.__ty.TY; ty.hp=100; window.__ty.vitHurt?0:0; return null; });
/* guardar y volver */
const antes=await st(pg);
await pg.evaluate(()=>{ window.__menu.act('quit'); }); await pg.waitForTimeout(4500);
await pg.waitForLoadState('load'); await pg.waitForFunction(()=>window.__menu&&window.__menu.act,null,{timeout:30000});
await pg.evaluate(()=>window.__menu.act('cont')).catch(()=>{}); await pg.waitForTimeout(2500);
r=await st(pg);
T('5.1 al guardar y volver, todo queda donde lo dejaste', JSON.stringify(r.s)===JSON.stringify(antes.s)&&JSON.stringify(r.e)===JSON.stringify(antes.e), {antes:antes.s.slice(0,9),r:r.s.slice(0,9)});
T('5.2 sin errores', !pg.errs.length, pg.errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
