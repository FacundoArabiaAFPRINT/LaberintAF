/* ============ armas para defenderse: machete, Glock, AK-47 y minigun ============ */
/* Pedido de Facu (diciembre 2026): «añadí estas armas para defenderse: el machete es el arma con la que se arranca, la Glock se
   encuentra por la ciudad, el plano del AK-47 te lo dropea el jefe de policía y la minigun está escondida en la oficina de Marta;
   modelos detallados, con diferentes cadencias de tiro y daño».
   - Se suman a GUNS (la armería, el botón «Sacar…» y todos los combates ya usan gunW(): daño `dmg`, espera entre tiros `cool`
     —el tiempo real es 1,5 × cool, menos con tuercas y con la habilidad—, puntería `cone`). El machete va primero: es el de arranque.
   - El machete es cuerpo a cuerpo: solo pega hasta MELEE metros (los golpes de más lejos no hacen nada) y no tira fogonazo.
   - AK-47 y minigun son automáticas: con E o el clic apretados siguen tirando (`HOLD`); la minigun primero tiene que girar.
   - Dónde se consiguen: la Glock se gana con la historia de las tres misiones de Los Bichos (`glock.js`); el plano del AK-47 lo suelta
     El Comisario al caer (queda en el piso) y con el plano se imprime en la impresora; la minigun está en un cajón tapado con una
     lona en el taller de Marta (detrás de la pared, cuando ya se abrió). Z cambia de arma. */
{
const AR=window.__armas={};
const A=()=>TY.arm||(TY.arm={});
const MELEE=1.9;
/* ---------- las armas ---------- */
const NEW=[
  {id:'machete',n:'machete',t:'Machete',art:'el',d:'Con el que arrancás. Cuerpo a cuerpo: pega fuerte, pero hay que estar al lado.',p:0,cool:.42,cone:.5,dmg:2,melee:1,how:'Lo tenés desde el principio.'},
  {id:'glock',n:'Glock',t:'Glock pintada',art:'la',d:'Semiautomática, liviana y rápida: un tiro por cada vez que apretás.',p:0,cool:.2,cone:.9,dmg:1,how:'No se vende: la tiene El Pintor, de Los Bichos. Preguntá en la parada del colectivo (desde el día 2).'},
  {id:'ak47',n:'AK-47',t:'AK-47 impreso',art:'el',d:'Automático: dejá apretado y tira en ráfaga. Daño medio, cadencia alta.',p:0,cool:.075,cone:.86,dmg:1.3,auto:1,how:'No se vende: el plano lo tiene El Comisario. Con el plano, se imprime.'},
  {id:'minigun',n:'minigun',t:'Minigun de Marta',art:'la',d:'Seis caños que giran: tarda en arrancar y después no para. Mucho plomo, poca puntería.',p:0,cool:.03,cone:.8,dmg:.6,auto:1,spin:.65,how:'No se vende: Marta la escondió en su taller.'}];
GUNS.unshift(NEW[0]); GUNS.push(...NEW.slice(1));
const W=()=>gunW(), isN=id=>NEW.some(g=>g.id===id);
const own=id=>id==='machete'||id==='trabuco'||!!(TY.guns&&TY.guns[id]);
function give(id,eq){ (TY.guns||(TY.guns={}))[id]=1; if(eq){ TY.gun=id; gunLook(); } }
AR.give=give; AR.own=own;
/* ---------- modelos (en primera persona y en el mundo) ---------- */
function part(g,fp,q,o){ return node(g,Object.assign({g:q[0],p:q[1],s:q[2],c:hex(q[3]),r:q[4]||[0,0,0]},fp?{fp:1}:{},q[5]?{ol:0}:{},o||{})); }
const RX=[-PI/2,0,0];
function mkMachete(g,fp){ const B='#1c1d22', S='#c9ced6', R='#2a2b30';
  const L=[['box',[0,0,0],[.04,.05,.17],R],['box',[0,-.028,.04],[.036,.012,.03],B,0,1],['box',[0,-.028,-.005],[.036,.012,.03],B,0,1],['box',[0,-.028,-.05],[.036,.012,.03],B,0,1],
    ['box',[0,.002,.1],[.044,.06,.04],R,[.3,0,0]],['cyl',[0,.004,.1],[.016,.046,.016],'#8a8d94',[0,0,PI/2],1],['box',[0,.012,-.1],[.05,.075,.04],B]];
  let y=.012; for(let i=0;i<8;i++){ const z=-.155-i*.07, t=i/7, h=.075+.045*Math.sin(t*PI*.95), cy=y+.006*i;
    L.push(['box',[0,cy+.01,z],[.007,h-.016,.072],B,0,1],['box',[0,cy-h/2+.012,z],[.009,.03,.072],S,0,1]);
    if(i>=1&&i<=4) for(let k=0;k<3;k++) L.push(['cone',[0,cy+h/2+.002,z-.024+k*.024],[.01,.012,.01],B,0,1]); y-=.002; }
  L.push(['box',[0,.06,-.74],[.007,.06,.09],B,[-.75,0,0]],['box',[0,.035,-.735],[.006,.016,.1],S,[-.75,0,0],1],['box',[0,.083,-.66],[.007,.022,.03],B,[.5,0,0],1],['cyl',[0,.063,-.62],[.02,.009,.02],'#e9e6dc',[0,0,PI/2],1]);
  for(const q of L) part(g,fp,q); return {muzzle:[0,.06,-.78]}; }
function mkGlock(g,fp){ const R='#b3202a', RD='#7d141c', Bl='#3ec8e0', Wh='#e8fbff', K='#141419', O='#ff8a1f';
  const L=[['box',[0,-.01,0],[.042,.13,.062],R,[.25,0,0]],['box',[0,-.073,.018],[.046,.014,.066],K,[.25,0,0],1],['box',[0,.07,-.095],[.044,.034,.23],R],['box',[0,.116,-.09],[.05,.052,.26],R],
    ['box',[0,.143,-.075],[.022,.006,.06],K,0,1],['box',[0,.147,.03],[.03,.012,.01],K,0,1],['box',[0,.147,-.212],[.008,.012,.01],K,0,1],
    ['cyl',[0,.116,-.22],[.02,.012,.02],K,RX,1],['cyl',[0,.116,-.228],[.026,.012,.026],O,RX,1],
    ['box',[0,.034,-.08],[.04,.008,.072],R,0,1],['box',[0,.05,-.114],[.04,.034,.008],R,0,1],['box',[0,.058,-.064],[.008,.03,.008],K,[.3,0,0],1],['box',[0,.088,-.172],[.046,.006,.05],RD,0,1]];
  for(const sx of [-1,1]){ for(let k=0;k<5;k++) L.push(['box',[sx*.026,.116,.01+k*.007],[.003,.04,.003],RD,0,1]);
    L.push(['box',[sx*.026,.12,-.13],[.003,.022,.09],Bl,[0,0,0],1],['box',[sx*.026,.105,-.06],[.003,.012,.07],Bl,[.35,0,0],1],['box',[sx*.026,.13,-.17],[.003,.008,.03],Wh,[-.4,0,0],1],
      ['box',[sx*.023,-.02,.005],[.003,.03,.04],Bl,[.6,0,0],1],['box',[sx*.023,.03,-.005],[.003,.012,.03],Bl,[-.3,0,0],1],['box',[sx*.023,-.05,.02],[.003,.008,.02],Wh,[.2,0,0],1]); }
  for(const q of L) part(g,fp,q); return {muzzle:[0,.116,-.235]}; }
function mkAK(g,fp){ const K='#1e1e24', K2='#33343c', Wd='#b5532a', WdD='#8d3e1e', O='#ff8a1f';
  const L=[['box',[0,0,0],[.034,.1,.045],K,[.3,0,0]],['box',[0,.08,-.08],[.05,.075,.32],K],['box',[0,.124,-.08],[.046,.02,.3],K2],
    ['box',[0,.124,-.24],[.04,.035,.05],K],['box',[0,.146,-.26],[.012,.012,.02],K,0,1],['box',[0,.025,-.05],[.034,.006,.08],K,0,1],['box',[0,.04,-.04],[.008,.03,.008],K,[.4,0,0],1],
    ['box',[.028,.09,-.02],[.006,.012,.1],K2,0,1],['box',[0,.075,-.33],[.056,.056,.18],Wd],['box',[0,.123,-.33],[.042,.03,.16],Wd],['box',[0,.06,-.33],[.058,.008,.17],WdD,0,1],
    ['cyl',[0,.126,-.47],[.03,.12,.03],K,RX],['cyl',[0,.085,-.56],[.022,.32,.022],K,RX],['box',[0,.11,-.665],[.026,.05,.03],K],['box',[0,.142,-.665],[.006,.02,.006],K,0,1],
    ['cyl',[0,.085,-.725],[.032,.022,.032],O,RX,1],['box',[0,.03,.18],[.042,.09,.32],Wd,[-.12,0,0]],['box',[0,.012,.345],[.044,.1,.02],K,[-.12,0,0],1],['box',[0,.07,.04],[.036,.03,.04],K]];
  for(const sx of [-1,1]) for(let k=0;k<4;k++) L.push(['box',[sx*.029,.075,-.27-k*.04],[.003,.03,.012],WdD,0,1]);
  for(let k=0;k<5;k++) L.push(['box',[0,.02-k*.045,-.15-k*.022],[.032,.05,.062],K,[-.12*k,0,0]],['box',[.017,.02-k*.045,-.15-k*.022],[.002,.034,.04],K2,[-.12*k,0,0],1]);
  for(const q of L) part(g,fp,q); return {muzzle:[0,.085,-.74]}; }
function mkMini(g,fp){ const M='#3d3f3a', D='#24251f', St='#8d9094', Ol='#4a4b35';
  const L=[['box',[0,0,0],[.03,.11,.035],D],['box',[0,.07,.05],[.025,.025,.16],M,[.2,0,0]],['box',[0,-.05,-.04],[.025,.025,.14],M,[-.15,0,0]],['box',[0,.11,-.06],[.025,.025,.2],M],
    ['cyl',[0,.06,-.24],[.15,.2,.15],M,RX],['cyl',[0,.06,-.13],[.12,.03,.12],D,RX],['box',[0,.14,-.22],[.11,.07,.16],M],['box',[.04,.18,-.2],[.025,.012,.025],'#ffd23f',0,1],['box',[-.03,.18,-.25],[.022,.012,.022],'#e4572e',0,1],
    ['box',[0,.19,-.16],[.07,.01,.05],'#cfd2d6',0,1],['box',[0,-.06,-.25],[.12,.1,.14],Ol],['box',[.061,-.06,-.25],[.002,.05,.06],'#d8d3b8',0,1],
    ['box',[0,.23,-.24],[.015,.015,.16],D],['box',[0,.205,-.17],[.015,.05,.015],D],['box',[0,.205,-.31],[.015,.05,.015],D],['cyl',[.085,.03,-.26],[.04,.07,.04],D,[0,0,PI/2]]];
  for(const q of L) part(g,fp,q);
  const rot=node(g,{p:[0,.06,-.36]}); const RL=[['cyl',[0,0,-.25],[.03,.5,.03],D,RX]];
  for(let k=0;k<6;k++){ const a=k/6*PI*2; RL.push(['cyl',[Math.cos(a)*.045,Math.sin(a)*.045,-.25],[.022,.5,.022],St,RX]); }
  for(const z of [-.06,-.26,-.46]) RL.push(['cyl',[0,0,z],[.13,.018,.13],D,RX]); RL.push(['cyl',[0,0,-.5],[.135,.03,.135],M,RX]);
  for(const q of RL) part(rot,fp,q); return {muzzle:[0,.06,-.88],rot}; }
/* las tres de siempre (trabuco, revólver y escopeta) también con modelo detallado (Facu, diciembre 2026: «las armas se ven básicas») */
function mkTrabuco(g,fp){ const O='#ff8c42', OD='#d96a26', Gd='#e8b830', Wd='#7a4a2b', WdD='#5a341d', M='#9aa0a8', K='#2b2d42';
  const L=[['box',[0,-.01,0],[.044,.12,.055],Wd,[.35,0,0]],['box',[0,-.075,.03],[.05,.03,.062],WdD,[.35,0,0],1],['box',[0,.07,-.05],[.056,.07,.2],O],
    ['box',[0,.07,-.05],[.058,.01,.202],OD,0,1],['box',[0,.045,-.05],[.058,.006,.202],OD,0,1],['box',[.03,.075,-.03],[.004,.04,.1],M,0,1],
    ['box',[.034,.118,.016],[.012,.045,.014],K,[-.45,0,0]],['box',[.034,.106,-.045],[.01,.035,.012],M,[.3,0,0],1],['cyl',[.034,.075,-.01],[.012,.006,.012],Gd,[0,0,PI/2],1],
    ['box',[0,.02,-.04],[.014,.006,.075],K,0,1],['box',[0,.038,-.002],[.012,.035,.006],K,0,1],['box',[0,.035,-.032],[.008,.03,.008],K,[.35,0,0],1],
    ['cyl',[0,.1,-.27],[.034,.3,.034],O,RX],['bucket',[0,.1,-.47],[.058,.14,.058],O,RX],['cyl',[0,.1,-.545],[.082,.02,.082],Gd,RX,1],['cyl',[0,.1,-.545],[.06,.022,.06],'#3a2410',RX,1],
    ['cyl',[0,.1,-.17],[.04,.02,.04],Gd,RX,1],['cyl',[0,.1,-.33],[.04,.02,.04],Gd,RX,1],['cyl',[0,.052,-.24],[.008,.3,.008],WdD,RX,1],['box',[0,.137,-.16],[.008,.012,.02],K,0,1]];
  for(const q of L) part(g,fp,q); return {muzzle:[0,.1,-.56]}; }
function mkRevolver(g,fp){ const St='#4a4e5a', SL='#6b7078', K='#1e1f26', Wd='#7a4a2b', WdD='#5a341d', Br='#c99a3a';
  const L=[['box',[0,-.01,.012],[.034,.11,.046],Wd,[.45,0,0]],['box',[0,-.066,.04],[.036,.02,.05],K,[.45,0,0],1],['box',[.018,-.005,.012],[.003,.07,.03],WdD,[.45,0,0],1],['box',[-.018,-.005,.012],[.003,.07,.03],WdD,[.45,0,0],1],
    ['box',[0,.07,-.025],[.038,.06,.1],St],['box',[0,.106,-.065],[.03,.012,.13],St,0,1],['cyl',[0,.074,-.075],[.052,.078,.052],SL,RX],['cyl',[0,.074,-.075],[.02,.082,.02],K,RX,1],
    ['cyl',[0,.09,-.2],[.017,.2,.017],St,RX],['box',[0,.071,-.19],[.014,.02,.16],St,0,1],['box',[0,.111,-.29],[.005,.014,.012],K,0,1],['cyl',[0,.09,-.301],[.01,.004,.01],K,RX,1],
    ['box',[0,.116,.022],[.012,.03,.016],K,[-.6,0,0]],['box',[0,.022,-.03],[.012,.006,.062],St,0,1],['box',[0,.038,-.002],[.01,.03,.006],St,0,1],['box',[0,.036,-.03],[.007,.028,.007],Br,[.35,0,0],1]];
  for(let k=0;k<6;k++){ const a=k/6*PI*2+PI/6; L.push(['cyl',[Math.cos(a)*.031,.074+Math.sin(a)*.031,-.115],[.011,.004,.011],K,RX,1],['box',[Math.cos(a)*.05,.074+Math.sin(a)*.05,-.075],[.006,.006,.05],K,[0,0,a],1]); }
  for(const q of L) part(g,fp,q); return {muzzle:[0,.09,-.305]}; }
function mkEscopeta(g,fp){ const St='#3d4048', SL='#5c616c', K='#16171c', Wd='#7a4a2b', WdD='#5a341d', Br='#c99a3a';
  const L=[['box',[0,-.01,.03],[.042,.12,.055],Wd,[.4,0,0]],['box',[0,.025,.105],[.044,.07,.11],Wd,[-.12,0,0]],['box',[0,.03,.163],[.046,.08,.014],K,[-.12,0,0],1],
    ['box',[0,.075,-.04],[.06,.062,.115],St],['box',[.031,.075,-.04],[.002,.04,.08],Br,0,1],['box',[-.031,.075,-.04],[.002,.04,.08],Br,0,1],
    ['box',[0,.112,-.3],[.008,.006,.4],SL,0,1],['box',[0,.058,-.2],[.052,.036,.17],Wd],['box',[0,.04,-.2],[.054,.006,.172],WdD,0,1],
    ['box',[0,.022,-.03],[.012,.006,.07],St,0,1],['box',[0,.038,.004],[.01,.034,.006],St,0,1],['box',[0,.036,-.02],[.007,.028,.007],Br,[.35,0,0],1],['box',[0,.036,-.042],[.007,.028,.007],Br,[.35,0,0],1],
    ['box',[0,.12,-.01],[.016,.012,.03],K,0,1]];
  for(const sx of [-1,1]) L.push(['cyl',[sx*.019,.09,-.3],[.02,.42,.02],St,RX],['cyl',[sx*.019,.09,-.512],[.014,.004,.014],K,RX,1],['cyl',[sx*.019,.09,-.49],[.023,.02,.023],SL,RX,1],['box',[sx*.019,.118,.012],[.01,.032,.012],K,[-.5,0,0]]);
  for(const q of L) part(g,fp,q); return {muzzle:[0,.09,-.52]}; }
const MK={machete:mkMachete,glock:mkGlock,ak47:mkAK,minigun:mkMini,trabuco:mkTrabuco,revolver:mkRevolver,escopeta:mkEscopeta};
/* en primera persona: dónde va cada una (la mano de siempre agarra la empuñadura) */
const FPP={machete:{p:[0,-.04,-.02],r:[.32,.6,0],s:1},glock:{p:[-.03,0,-.12],r:[0,.35,0],s:1.35},ak47:{p:[-.03,-.03,-.02],r:[0,.2,0],s:.95},minigun:{p:[-.06,-.05,0],r:[0,.15,0],s:.95},trabuco:{p:[-.02,-.03,-.02],r:[0,.25,0],s:1.15},revolver:{p:[-.03,-.01,-.1],r:[0,.32,0],s:1.3},escopeta:{p:[-.03,-.03,-.02],r:[0,.22,0],s:1.1}};
const FP={}; for(const id in MK){ const g=node(wpG,{vis:false}), o=MK[id](g,1), f=FPP[id]; g.p=f.p.slice(); g.r=f.r.slice(); g.s=[f.s,f.s,f.s]; FP[id]={g,m:o.muzzle,rot:o.rot,base:f}; }
const TRAB=wpG.kids.slice(0,5), HAND=wpG.kids[5], ARM=wpG.kids[6], H0=HAND.p.slice(), A0=ARM.p.slice();
/* la mano agarra la empuñadura del arma que esté en uso (y el brazo la sigue) */
function hand(F){ const q=F?[F.g.p[0],F.g.p[1]-.01,F.g.p[2]+.015]:H0; HAND.p=q.slice(); ARM.p=[A0[0]+q[0]-H0[0],A0[1]+q[1]-H0[1],A0[2]+q[2]-H0[2]]; }
const GL=gunLook; gunLook=function(){ GL(); const id=W().id, n=!!FP[id];
  for(const k of TRAB) k.vis=!n; for(const k in FP) FP[k].g.vis=k===id; hand(n?FP[id]:null);
  if(n){ const F=FP[id], s=F.base.s; flagQ.p=[F.base.p[0]+F.m[0]*s,F.base.p[1]+F.m[1]*s,F.base.p[2]+F.m[2]*s-.2]; flagPole.p[2]=flagQ.p[2]; } labels(); };
/* ---------- tiro: sonido, cuerpo a cuerpo, ráfagas y la minigun que gira ---------- */
const SND={machete(){ tone(700,.16,'triangle',.07,.25); tone(240,.12,'sawtooth',.04,.4,.05); },
  glock(){ tone(330,.12,'square',.22,.38); tone(140,.16,'sawtooth',.17,.5); tone(1600,.2,'triangle',.05,1.2,.08); },
  ak47(){ tone(240,.09,'square',.2,.35); tone(95,.12,'sawtooth',.17,.55); },
  minigun(){ tone(420,.05,'square',.11,.5); tone(170,.06,'sawtooth',.09,.6); }};
const G2={sw:0,spin:0,hum:0}; AR.G2=G2;
const B0=bang; bang=function(){ const w=W(); if(!isN(w.id)) return B0();
  if(w.spin&&G2.spin<1){ G2.want=.3; return; }
  const c0=GUN.cool, sb=sfx.bang; sfx.bang=SND[w.id]; try{ B0(); } finally { sfx.bang=sb; }
  if(c0<=0&&GUN.cool>0&&w.melee){ G2.sw=1; } };
/* el machete pega solo de cerca */
const far=c=>{ if(!W().melee) return false; const p=c&&c.root&&c.root.p; if(!p) return false; return Math.hypot(p[0]-cam.p[0],p[2]-cam.p[2])>MELEE; };
for(const nm of ['foeHit','shotDown','cfHit','wnHit','turHit']){ const f=eval(nm); if(typeof f!=='function') continue;
  const w=function(c){ if(far(c)){ sfx.no&&tone(180,.06,'triangle',.05,.8); return; } return f(c); };
  if(nm==='foeHit') foeHit=w; else if(nm==='shotDown') shotDown=w; else if(nm==='cfHit') cfHit=w; else if(nm==='wnHit') wnHit=w; else turHit=w; }
/* dejar apretado */
const HOLD={k:0,m:0,t:0}; AR.HOLD=HOLD;
addEventListener('keydown',e=>{ if(e.code==='KeyE'&&!e.repeat) HOLD.k=1; if(e.code==='KeyZ'&&!e.repeat&&started&&!placing&&!shopOpen&&!mapOpen) cycle(); });
addEventListener('keyup',e=>{ if(e.code==='KeyE') HOLD.k=0; });
canvas.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch'&&document.pointerLockElement===canvas) HOLD.m=1; });
addEventListener('pointerup',()=>{ HOLD.m=0; }); addEventListener('blur',()=>{ HOLD.k=HOLD.m=0; });
{ const a=$('act'); if(a){ a.addEventListener('pointerdown',()=>{ HOLD.t=1; }); a.addEventListener('pointerup',()=>{ HOLD.t=0; }); a.addEventListener('pointerleave',()=>{ HOLD.t=0; }); } }
const held=()=>HOLD.k||HOLD.m||HOLD.t;
function cycle(){ const L=GUNS.filter(g=>own(g.id)); if(L.length<2) return; const i=L.findIndex(g=>g.id===W().id); const g=L[(i+1)%L.length]; TY.gun=g.id; gunLook(); sfx.draw&&sfx.draw(); toast(g.t+' · '+stat(g),false,1800); }
AR.cycle=cycle;
function stat(g){ const r=1/(1.5*g.cool); return (g.melee?'cuerpo a cuerpo · ':'')+'daño '+String(g.dmg).replace('.',',')+' · '+(r<10?r.toFixed(1).replace('.',','):Math.round(r))+(g.melee?' golpes':' tiros')+' por segundo'+(g.auto?' · automática':''); }
AR.stat=stat;
const GT=gunTick; gunTick=function(dt){ GT(dt); const w=W(), id=w.id, F=FP[id];
  if(w.spin){ const want=GUN.on&&(held()||G2.want>0); G2.want=Math.max(0,(G2.want||0)-dt); G2.spin=clamp(G2.spin+(want?dt/w.spin:-dt/1.2),0,1);
    if(G2.spin>0){ G2.hum-=dt; if(G2.hum<=0){ G2.hum=.11; tone(70+G2.spin*140,.13,'sawtooth',.035*G2.spin,1); } } } else G2.spin=0;
  if(F&&F.rot) F.rot.r[2]+=dt*G2.spin*38;
  if(w.auto&&GUN.on&&held()) bang();
  if(!F) return; const b=F.base;
  if(w.melee){ flagQ.vis=false; G2.sw=Math.max(0,G2.sw-dt*3.2); const t=1-G2.sw, s=G2.sw>0?Math.sin(t*PI):0, u=G2.sw>0?(t<.25?t/.25:1-(t-.25)/.75):0;
    F.g.r[0]=b.r[0]+.9*u-1.6*s*.5; F.g.r[1]=b.r[1]+.5*s; F.g.r[2]=.7*s; F.g.p[0]=b.p[0]-.12*s; F.g.p[1]=b.p[1]+.06*u; hand(F); }
  else { wpG.r[0]*=id==='minigun'?.15:id==='ak47'?.45:1; if(w.auto&&GUN.bang>.85){ wpG.p[0]+=(Math.random()-.5)*.006; wpG.p[1]+=(Math.random()-.5)*.006; } }
  if(id==='minigun'){ wpG.p[1]-=.06; wpG.p[0]-=.02; } };
/* el botón del arma: «el machete», «la Glock»… y Z para cambiar */
const LB=labels; labels=function(){ LB(); const gb=$('gun'), w=W(); if(!gb||!w) return; const n=GUNS.filter(g=>own(g.id)).length;
  gb.textContent=(GUN.on?'Guardar ':'Sacar ')+(w.art||((w.id==='escopeta'||w.id==='ametra')?'la':'el'))+' '+w.n+(started&&!isTouch?' (X)'+(n>1?' · Z cambia':''):''); };
/* la armería: las nuevas no se venden; dice dónde se consiguen */
{ const it=PANELS.armas.items; PANELS.armas.items=function(){ const L=it.call(PANELS.armas); for(const g of NEW){ const i=L.findIndex(x=>x.n===g.t); if(i<0) continue; const o=own(g.id);
    L[i]=o?{n:g.t,d:g.d+' '+stat(g)+'.',p:0,btn:'Usar',done:W().id===g.id,dn:'En uso',run:()=>{ TY.gun=g.id; gunLook(); }}:{n:g.t,d:g.how+' ('+stat(g)+'.)',p:0,done:true,dn:'No se vende'}; } return L; }; }
/* ---------- lo que se encuentra: la Glock, el plano del AK-47 y la minigun ---------- */
const BUS=()=>{ const b=BARRIO.spot&&BARRIO.spot.bus; return b?[CX+b.x-b.ux*3.3+b.nx*.6,b.z-b.uz*3.3+b.nz*.6]:null; };
const glowT=hex('#ffd23f');
function pickNode(parent,id,sc){ const g=node(parent,{vis:false}), m=node(g,{p:[0,.55,0],s:[sc,sc,sc]}); MK[id](m,0); const ring=node(g,{g:'cyl',p:[0,.01,0],s:[.7,.01,.7],c:glowT,ol:0}); return {g,m,ring}; }
const PG=pickNode(cscene,'glock',1.6);
const PL=(()=>{ const g=node(cscene,{vis:false}); node(g,{g:'box',p:[0,.02,0],s:[.42,.012,.3],c:hex('#2f6fae'),r:[0,.3,0]}); for(let k=0;k<4;k++) node(g,{g:'box',p:[-.1+k*.07,.03,0],s:[.006,.004,.24],c:hex('#cfe8ff'),r:[0,.3,0],ol:0});
  node(g,{g:'box',p:[0,.03,.02],s:[.34,.004,.006],c:hex('#cfe8ff'),r:[0,.3,0],ol:0}); const ring=node(g,{g:'cyl',p:[0,.005,0],s:[.7,.01,.7],c:glowT,ol:0}); return {g,ring}; })();
const MP=[-4.35,6.45];
const PM=(()=>{ const g=node(scene,{p:[MP[0],0,MP[1]],vis:false}); node(g,{g:'box',p:[0,.26,0],s:[1.1,.5,.55],c:hex('#4a4b35')}); node(g,{g:'box',p:[0,.52,0],s:[1.14,.04,.59],c:hex('#3a3b28')});
  const lona=node(g,{p:[0,0,0]}); node(lona,{g:'box',p:[0,.56,0],s:[1.2,.05,.64],c:hex('#6b7a4f'),r:[0,0,.03]}); node(lona,{g:'box',p:[.61,.36,0],s:[.03,.42,.64],c:hex('#6b7a4f'),r:[0,0,-.05]}); node(lona,{g:'box',p:[0,.36,-.33],s:[1.2,.4,.03],c:hex('#6b7a4f')});
  node(g,{g:'box',p:[0,.3,.28],s:[.5,.08,.01],c:hex('#d8d3b8'),ol:0}); const m=node(g,{p:[.05,.62,0],r:[0,PI/2,0],s:[1.25,1.25,1.25],vis:false}); MK.minigun(m,0); return {g,lona,m}; })();
const near=(x,z,r)=>Math.hypot(cam.p[0]-x,cam.p[2]-z)<r;
function pkTick(dt){ const S=A();
  const b=S.gp; PG.g.vis=!!b&&!S.glock&&!!ZONE; if(PG.g.vis){ PG.g.p=[b[0],YO,b[1]]; PG.m.r[1]+=dt*1.4; PG.m.p[1]=.5+.05*Math.sin(time*2.4); const k=.6+.15*Math.sin(time*4); PG.ring.s=[k,.01,k]; }
  PL.g.vis=!!S.pp&&!S.plano&&!!ZONE; if(PL.g.vis){ PL.g.p=[S.pp[0],YO,S.pp[1]]; const k=.6+.15*Math.sin(time*4); PL.ring.s=[k,.01,k]; }
  PM.g.vis=!!window.__AMPL&&!S.mini; PM.lona.vis=!S.lona; PM.m.vis=!!S.lona&&!S.mini;
  if(S.akT>0){ S.akT-=dt; if(S.akT<=0){ S.akT=0; give('ak47',true); toast('Salió el AK-47 de la impresora. Dejá apretado para tirar en ráfaga.',false,5200); sfx.done&&sfx.done(); } } }
/* la ciudad: agarrar la Glock o el plano */
{ const za=TYC.zoneAct; TYC.zoneAct=function(){ const a=za.call(TYC); if(a) return a; const S=A(), b=S.gp;
    if(b&&!S.glock&&near(b[0],b[1],1.6)) return 'arm_glock'; if(S.pp&&!S.plano&&near(S.pp[0],S.pp[1],1.6)) return 'arm_plano'; return null; }; }
/* la casa: la minigun en el taller de Marta, y el AK-47 en la impresora */
{ const ha=TYC.houseAct; TYC.houseAct=function(){ const S=A();
    if(window.__AMPL&&!S.mini&&near(MP[0],MP[1],1.5)) return S.lona?'arm_mini':'arm_lona';
    if(S.plano&&!own('ak47')&&!S.akT&&nearPrinter()&&P.state==='idle') return 'arm_ak';
    return ha.call(TYC); }; }
Object.assign(TYC.lab,{arm_glock:()=>'Agarrar la Glock',arm_plano:()=>'Agarrar el plano que soltó El Comisario',arm_lona:()=>'Levantar la lona del cajón',arm_mini:()=>'Llevarte la minigun de Marta',arm_ak:()=>'Imprimir el AK-47 del plano · $120'});
{ const pa=phAct; phAct=function(a){ const S=A();
    if(a==='arm_glock'){ S.glock=1; S.gp=null; give('glock',true); sfx.coin&&sfx.coin(1); toast('La Glock pintada de El Pintor. Ahora es tuya. ('+stat(NEW[1])+')',false,5200); if(window.__glock) window.__glock.got(); return true; }
    if(a==='arm_plano'){ S.plano=1; sfx.coin&&sfx.coin(1); toast('El plano de un AK-47, con sello de la comisaría. Imprimilo en tu impresora.',false,5600); return true; }
    if(a==='arm_lona'){ S.lona=1; sfx.place&&sfx.place(); toast('Debajo de la lona, un cajón con una nota: «Por si vuelven. — M.»',false,5200); return true; }
    if(a==='arm_mini'){ S.mini=1; give('minigun',true); sfx.coin&&sfx.coin(2); toast('La minigun de Marta. Tarda en arrancar: dejá apretado. ('+stat(NEW[3])+')',false,5600); return true; }
    if(a==='arm_ak'){ if(money<120){ sfx.no(); toast('Te faltan $'+(120-money)+' para el filamento y los resortes',true,3000); return true; } money-=120; bump(); __DAY.spent+=120; S.akT=40; sfx.place&&sfx.place(); toast('Imprimiendo el AK-47… tarda un rato.',false,3600); return true; }
    return pa(a); }; }
/* El Comisario suelta el plano */
{ const cd=cmsDown; cmsDown=function(c){ const p=c&&c.root&&c.root.p, S=A(); if(p&&!S.plano&&!S.pp){ S.pp=[p[0]+.6,p[2]+.3]; } cd(c); if(S.pp&&!S.plano) setTimeout(()=>toast('Al Comisario se le cayó un papel doblado. Andá a buscarlo.',false,5200),1500); }; }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); pkTick(dt); }; }
/* partidas: el machete siempre es tuyo; las nuevas arrancan con él en la mano */
{ const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); if(!TY.gun) TY.gun='machete'; gunLook(); }; }
if(!TY.gun) TY.gun='machete'; gunLook();
Object.assign(AR,{look:()=>gunLook(),hand,NEW,FP,PG,PL,PM,MP,BUS,MELEE,pkTick});
}
