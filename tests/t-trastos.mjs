// Trastos del principio (cajas de pizza, cajas de la mudanza y el balde): se sacan con E y no vuelven al cargar.
import {need,ROOT,OUT} from '../tools/dep.mjs';
import fs from 'fs';
const {chromium}=await need('playwright');
const file=process.argv[2]||ROOT+'/index.html', dir=OUT+'/trastos'; fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:900,height:650}});
const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
let ok=0, mal=0; const chk=(c,t,x)=>{ c?ok++:mal++; console.log((c?'  ok  ':'  MAL ')+t+(x!==undefined?'  '+JSON.stringify(x):'')); };
await pg.goto('file://'+file); await pg.waitForTimeout(1500);
await pg.evaluate(()=>window.__menu.act('new')); for(let i=0;i<6;i++) await pg.evaluate(()=>window.__menu.act('next'));
await pg.evaluate(()=>window.__menu.act('play')); await pg.waitForTimeout(2500);
const at=(x,z,yaw,pitch)=>pg.evaluate(([x,z,yaw,pitch])=>{const c=window.__casa.cam; c.p[0]=x;c.p[2]=z;c.yaw=yaw;c.pitch=pitch; return window.__casa.houseAct();},[x,z,yaw,pitch]);
chk(await at(-.75,1.25,0,-.6)==='trq','frente a las cajas de pizza: «Tirar las cajas de pizza»');
await pg.screenshot({path:dir+'/1-pizza.png'});
await pg.evaluate(()=>window.__casa.act('trq')); await pg.waitForTimeout(300);
chk(await pg.evaluate(()=>window.__trq.TRQ.pizza===1&&window.__casa.TY.trq.pizza===1),'E las tira y queda anotado');
chk(await at(-.75,1.25,0,-.6)!=='trq','ya no se ofrece de nuevo');
await pg.screenshot({path:dir+'/2-sin-pizza.png'});
chk(await at(2.0,.9,0,-.4)==='trq','frente a las cajas de la mudanza: «Desarmar las cajas»');
await pg.evaluate(()=>window.__casa.act('trq'));
chk(await pg.evaluate(()=>window.__trq.TRQ.cajas===1),'se desarman');
const r=await pg.evaluate(()=>{ const T=window.__casa.TUT; T.done=1; const c=window.__casa.cam; c.p[0]=-.4; c.p[2]=-.2; c.yaw=0; return [window.__casa.houseAct(), document.querySelector('#act')?.textContent||''] ; }).catch(e=>[String(e)]);
chk(r[0]==='refix','cerca del balde (sin mirarlo de frente) se ofrece arreglar la gotera',r);
// guardar y volver: las cajas no vuelven
const snap=await pg.evaluate(()=>{ window.__trq.TRQ.pizza=0; window.__trq.TRQ.cajas=0; return 1; });
await pg.evaluate(()=>{ window.__casa.TY.trq={pizza:1,cajas:1}; window.__trq.trSync(); });
chk(await pg.evaluate(()=>window.__trq.TRQ.pizza===1&&window.__trq.TRQ.cajas===1),'al cargar la partida siguen sacadas');
chk(!errs.length,'sin errores',errs);
console.log('\n'+ok+' bien, '+mal+' mal  ·  capturas en '+dir); await b.close(); process.exit(mal?1:0);
