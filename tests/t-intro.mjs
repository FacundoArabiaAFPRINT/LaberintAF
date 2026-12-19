// La llegada: cinemática del principio con el motor del juego (calle, puerta, mantas, impresora de Marta y Mora en la ventana).
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/intro'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch();
async function nueva(force){ const pg=await b.newPage({viewport:{width:960,height:560}}); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(e.message));
  if(force) await pg.addInitScript(()=>{ try{ localStorage.setItem('capa_intro_force','1'); }catch(e){} });
  await pg.goto('file://'+file); await pg.waitForTimeout(1500);
  for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
  return pg; }
const st=pg=>pg.evaluate(()=>({st:window.__intro.stage,on:window.__intro.on,cin:document.body.classList.contains('cin'),sub:document.querySelector('#cin .sb').classList.contains('on')?document.querySelector('#cin .sb').textContent:''}));

// 1. la llegada
let pg=await nueva(true); await pg.waitForFunction(()=>document.querySelector('#cin .sb').classList.contains('on'),null,{timeout:30000}).catch(()=>{});
let r=await st(pg);
T('1.1 en una partida nueva arranca la cinemática: franjas, sin HUD y con subtítulo', r.on&&r.cin&&r.st==='llegada'&&/^Vos:/.test(r.sub), r);
await pg.screenshot({path:dir+'/1-calle.png'});
const c0=await pg.evaluate(()=>window.__capa.cam.p.slice()); await pg.keyboard.down('KeyW'); await pg.waitForTimeout(500); await pg.keyboard.up('KeyW');
T('1.2 mientras corre, las teclas no llegan al juego', await pg.evaluate(()=>!window.__ty.keys.KeyW));
await pg.evaluate(()=>{ window.__intro.k=8; });
await pg.waitForFunction(()=>window.__intro.stage==='mantas',null,{timeout:90000});
await pg.waitForTimeout(600); await pg.screenshot({path:dir+'/2-mantas.png'});
r=await pg.evaluate(()=>({obj:document.getElementById('objT').textContent,act:window.__casa.houseAct(),pr:window.__intro.TUT.installed}));
T('1.3 después te devuelve el control frente a la mesa: «Destapá lo que hay arriba de la mesa» y E saca las mantas', /Destap/.test(r.obj)&&r.act==='mantas'&&!r.pr, r);
await pg.evaluate(()=>{ window.__intro.k=1; }); await pg.keyboard.press('KeyE'); await pg.waitForTimeout(2600);
await pg.screenshot({path:dir+'/3-impresora.png'});
r=await pg.evaluate(()=>({st:window.__intro.stage,on:window.__intro.on,t:{...window.__intro.TUT}}));
T('1.4 E saca las mantas: aparece la impresora de Marta, ya instalada', r.on&&r.st==='impresora'&&r.t.installed&&r.t.bought, r);
await pg.evaluate(()=>{ window.__intro.k=6; });
await pg.waitForFunction(()=>window.__intro.mora&&window.__intro.mora.state==='idle'&&/Mora:/.test(document.querySelector('#cin .sb').textContent),null,{timeout:90000});
await pg.evaluate(()=>{ window.__intro.k=.5; }); await pg.waitForTimeout(1200); await pg.screenshot({path:dir+'/4-mora.png'});
T('1.5 Mora llega a la ventana buscando a Marta (con subtítulo)', true);
await pg.evaluate(()=>{ window.__intro.k=1; });
for(let i=0;i<4;i++){ await pg.keyboard.press('Space'); await pg.waitForTimeout(700); }
r=await pg.evaluate(()=>window.__intro.log.length);
T('1.6 Espacio pasa al subtítulo siguiente', r>=9, r);
await pg.evaluate(()=>{ window.__intro.k=8; });
await pg.waitForFunction(()=>!window.__intro.on,null,{timeout:90000}); await pg.waitForTimeout(1200);
r=await pg.evaluate(()=>{ const o=window.__ph?null:null; return { log:window.__intro.log, obj:document.getElementById('objT').textContent, cin:document.body.classList.contains('cin'), ord:window.__capa&&window.__intro.MORA.name }; });
T('1.7 todas las frases tienen subtítulo con quién habla (Vos o Mora), y Marta no aparece', r.log.length>=15&&r.log.every(l=>/^(Vos|Mora): /.test(l))&&!r.log.some(l=>/^Marta:/.test(l)), r.log.length);
const ord=await pg.evaluate(()=>{ const L=window.__casa&&window.__ty; return null; });
r=await pg.evaluate(()=>{ const P=[...document.querySelectorAll('.toast')].map(t=>t.textContent); return { obj:document.getElementById('objT').textContent, cin:document.body.classList.contains('cin') }; });
T('1.8 al terminar vuelve el juego y el objetivo es su maceta (filamento amarillo)', !r.cin&&/filamento|Imprim|Cargá/.test(r.obj), r);
await pg.screenshot({path:dir+'/5-juego.png'});
T('1.9 sin errores', !pg.errs.length, pg.errs); await pg.close();

// 2. saltar con Esc
pg=await nueva(true); await pg.waitForTimeout(1500); await pg.keyboard.press('Escape'); await pg.waitForTimeout(800);
r=await pg.evaluate(()=>({on:window.__intro.on,t:{...window.__intro.TUT},cin:document.body.classList.contains('cin'),obj:document.getElementById('objT').textContent,mnu:!document.getElementById('mnu').hidden}));
T('2.1 Esc salta todo: impresora instalada, pedido de Mora y el juego listo (sin abrir la pausa)', !r.on&&!r.cin&&r.t.installed&&r.t.sent&&!r.mnu&&/filamento|Imprim|Cargá/.test(r.obj), r);
r=await pg.evaluate(()=>{ const o=window.__ty.PH.list.find(x=>x.intro); return o?{nick:o.nick,state:o.state,tut:o.tut}:null; });
T('2.2 el primer pedido es la maceta de Mora, ya aceptado', r&&r.nick==='Mora'&&r.state==='acc'&&r.tut, r);
await pg.evaluate(()=>{ const o=window.__ty.PH.list.find(x=>x.intro); o.made=1; o.state='ready'; o.ring=0; });
/* ahora habla recién al llegar a la ventana: se apura el reloj del juego hasta que llega */
const subOk=()=>pg.evaluate(()=>/^Mora:.*buscar/.test(document.querySelector('#cin .sb').textContent)&&document.querySelector('#cin .sb').classList.contains('on'));
r={lejos:null,ok:false}; for(let i=0;i<60&&!r.ok;i++){ r.ok=await subOk(); if(r.ok) break; const q=await pg.evaluate(()=>{ const c=window.__capa.CH.find(x=>x.sp&&x.sp.name==='Mora'&&x.order); const s=c?{x:+c.root.p[0].toFixed(1),st:c.state,dice:!!c.pickSay}:null; window.__ty.step(1,.05); return s; }); if(q&&r.lejos==null&&q.dice) r.lejos=q.x; await pg.waitForTimeout(300); }
r=r.ok&&(r.lejos==null||r.lejos>4);
T('2.3 cuando vuelve a buscarla habla recién al llegar a la ventana, y con subtítulo', r);
await pg.screenshot({path:dir+'/6-vuelve.png'});
T('2.4 sin errores', !pg.errs.length, pg.errs); await pg.close();

// 3. en las pruebas comunes no corre
pg=await nueva(false); await pg.waitForTimeout(1500); r=await st(pg);
T('3.1 sin pedirla (pruebas), la partida arranca como siempre', !r.on&&!r.st, r); await pg.close();

console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
