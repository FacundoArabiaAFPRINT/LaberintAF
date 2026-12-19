// El primer día: pedidos de a uno, solo por la compu, dirigidos a Marta; el rumor se corre y el día 2 ya todos lo saben.
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/primerdia'; fs.mkdirSync(dir,{recursive:true});
let ok=0, mal=0; const T=(t,c,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:960,height:600}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{ try{ localStorage.setItem('capa_intro_force','1'); }catch(e){} });
await pg.goto('file://'+file); await pg.waitForTimeout(1500);
for(const a of ['new','next','play']){ await pg.evaluate(a=>window.__menu.act(a),a); await pg.waitForTimeout(300); }
await pg.waitForFunction(()=>window.__intro.on,null,{timeout:30000}); await pg.keyboard.press('Escape'); await pg.waitForTimeout(500);
// termina el tutorial (la maceta de Mora)
await pg.evaluate(()=>{ const o=window.__ty.PH.list.find(x=>x.intro); window.__pd.phDone(o); });
let r=await pg.evaluate(()=>({done:window.__intro.TUT.done,day:window.__ty.CLK.day}));
T('0.1 terminado el tutorial seguimos en el día 1', r.done&&r.day===1, r);
// 6 minutos de juego, de a 0,1 s (los pedidos se aceptan solos para que no se venzan)
r=await pg.evaluate(()=>{ const W=window.__capa.WEB, PH=window.__ty.PH, seen=new Set(), arr=[]; let t=0;
  for(let i=0;i<3600;i++){ window.__ty.step(1,.1); t+=.1; for(const o of PH.list) if(!seen.has(o.id)){ seen.add(o.id); arr.push({t:Math.round(t),id:o.id,nick:o.nick,note:o.note,shady:!!o.shady,dlv:o.dlv!=null,m:o.marta}); }
    for(const o of PH.list) if(o.state==='new') o.state='acc'; }
  return {arr,web:W.list.length}; });
const gaps=r.arr.slice(1).map((o,i)=>o.t-r.arr[i].t);
T('1.1 el día 1 no llegan pedidos web', r.web===0, r.web);
T('1.2 los pedidos de la compu llegan de a uno y espaciados (como mucho 4, separados 45 s o más)', r.arr.length>=2&&r.arr.length<=4&&gaps.every(g=>g>=45), {n:r.arr.length,gaps,first:r.arr[0]&&r.arr[0].t});
T('1.3 todos legales y sin envío', r.arr.every(o=>!o.shady&&!o.dlv), r.arr);
T('1.4 vienen dirigidos a Marta («como la otra vez»…)', r.arr.length>0&&r.arr[0].m===0&&/Marta|Marti/.test(r.arr[0].note), r.arr[0]);
// la nota se ve en la compu
r=await pg.evaluate(()=>{ const o=window.__ty.PH.list.find(x=>x.note&&!x.tut); return window.__pd.card?window.__pd.card(o):null; });
T('1.5 la tarjeta del pedido en la compu muestra la nota', !!r&&/class="nota"/.test(r)&&/Marta|Marti/.test(r));
// alguien viene a buscar: descubre que no sos Marta
const nick=await pg.evaluate(()=>{ const o=window.__ty.PH.list.find(x=>x.marta===0&&!x.tut); o.made=1; o.state='ready'; o.ring=0; return o.nick; });
r=await pg.waitForFunction(()=>{ window.__ty.step(20,.05); const s=document.querySelector('#cin .sb'); return s.classList.contains('on')&&/Marta/.test(s.textContent)?s.textContent:false; },null,{timeout:120000}).then(h=>h.jsonValue(),()=>false);
T('2.1 al venir a buscarlo descubre que no sos Marta (con subtítulo)', !!r&&r.startsWith(nick+':'), r);
await pg.screenshot({path:dir+'/1-retiro.png'});
T('2.2 la voz se empieza a correr', await pg.evaluate(()=>window.__pd.rumor)>=1);
r=await pg.evaluate(()=>window.__pd.NOTA[1]({pr:{name:'un florero'}}));
T('2.3 los pedidos siguientes ya lo saben a medias', /nuevo|chisme|vivís/.test(r), r);
r=await pg.evaluate(()=>{ window.__ty.CLK.day=2; window.__pd.newDay(); return document.getElementById('dayl').innerHTML; });
T('3.1 al pasar al día 2, todo el barrio sabe que no sos Marta', /no sos Marta/.test(r));
T('3.2 sin errores', !errs.length, errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
