/* ============ armas para defenderse: machete, Glock, AK-47 y minigun ============ */
/* Pedido de Facu (diciembre 2026): «añadí estas armas para defenderse: el machete es el arma con la que se arranca, la Glock se
   encuentra por la ciudad, el plano del AK-47 te lo dropea el jefe de policía y la minigun está escondida en la oficina de Marta;
   modelos detallados, con diferentes cadencias de tiro y daño».
   - Se suman a GUNS (la armería, el botón «Sacar…» y todos los combates ya usan gunW(): daño `dmg`, espera entre tiros `cool`
     —el tiempo real es 1,5 × cool, menos con tuercas y con la habilidad—, puntería `cone`). El machete va primero: es el de arranque.
   - El machete es cuerpo a cuerpo: solo pega hasta MELEE metros (los golpes de más lejos no hacen nada) y no tira fogonazo.
   - AK-47 y minigun son automáticas: con E o el clic apretados siguen tirando (`HOLD`); la minigun primero tiene que girar.
   - Dónde se consiguen: la Glock se gana con la historia de las tres misiones de Los Bichos (`glock.js`); el AK-47 es de El Comisario:
     al bajarlo te lo llevás en una escena y un francotirador te baja a vos (aparecés en tu casa; las partidas viejas con el plano siguen igual); la minigun está en un cajón tapado con una
     lona en el taller de Marta (detrás de la pared, cuando ya se abrió). Z cambia de arma. */
{
const AR=window.__armas={};
const A=()=>TY.arm||(TY.arm={});
const MELEE=1.9;
/* ---------- las armas ---------- */
const NEW=[
  {id:'machete',n:'machete',t:'Machete',art:'el',d:'Con el que arrancás. Cuerpo a cuerpo: pega fuerte, pero hay que estar al lado.',p:0,cool:.42,cone:.5,dmg:2,melee:1,how:'Lo tenés desde el principio.'},
  {id:'glock',n:'Glock',t:'Glock pintada',art:'la',d:'Semiautomática, liviana y rápida: un tiro por cada vez que apretás.',p:0,cool:.2,cone:.9,dmg:1,how:'No se vende: la tiene El Pintor, de Los Bichos. Preguntá en la parada del colectivo (desde el día 2).'},
  {id:'ak47',n:'AK-47',t:'AK-47 del Comisario',art:'el',d:'Automático: dejá apretado y tira en ráfaga. Daño medio, cadencia alta.',p:0,cool:.075,cone:.86,dmg:1.3,auto:1,how:'No se vende: es el de El Comisario. Bajalo y es tuyo.'},
  {id:'minigun',n:'minigun',t:'Minigun de Marta',art:'la',d:'Seis caños que giran: tarda en arrancar y después no para. Mucho plomo, poca puntería.',p:0,cool:.03,cone:.8,dmg:.6,auto:1,spin:.65,how:'No se vende: Marta la escondió en su taller.'}];
GUNS.unshift(NEW[0]); GUNS.push(...NEW.slice(1));
const W=()=>gunW(), isN=id=>NEW.some(g=>g.id===id);
const own=id=>id==='machete'||id==='trabuco'||!!(TY.guns&&TY.guns[id]);
function give(id,eq){ (TY.guns||(TY.guns={}))[id]=1; if(eq){ TY.gun=id; gunLook(); } }
AR.give=give; AR.own=own;
/* ---------- modelos (con el sistema de manos y armas de la base: la pieza es BDEF.w_<id> y la ficha WMD.<id>) ---------- */
/* el machete: hoja ancha con el filo pulido, cachas de madera con remaches y un cordón en el pomo. Se agarra como un martillo:
   la hoja sale por el lado del pulgar (acá hacia -Z, con el filo hacia abajo) */
WMD.machete={nb:1,mz:[0,0,-.5],fp:{p:[-.07,.06,.12],r:[.95,.3,0]},R:{x:[0,0,1],y:[1,0,0],pose:'puno',k:.3},
  pal:[['#3f4450',GM.metal],['#e3e8ee',GM.metal],['#a05c2e',GM.madera],['#e6b43c',GM.metal],['#8d93a0',GM.metal],['#d2352b',GM.tela]]};
BDEF.w_machete=()=>{ const HJ=0, FL=1, WD=2, BR=3, ST=4, RD=5;
  B_(0,HJ); gext([[-.06,.024],[-.06,-.022],[-.1,-.028],[-.3,-.045],[-.42,-.05],[-.5,-.03],[-.54,.012],[-.535,.03],[-.42,.03],[-.2,.026]],.0017,{bev:.0012});
  B_(0,FL); gext([[-.062,-.0225],[-.1,-.0285],[-.3,-.0455],[-.42,-.0508],[-.503,-.031],[-.5435,.0115],[-.522,.008],[-.49,-.021],[-.42,-.037],[-.3,-.033],[-.1,-.017],[-.062,-.012]],.0021,{bev:.0019});
  B_(0,ST); for(let i=0;i<3;i++) gext([[-.24-i*.06,.0235],[-.27-i*.06,.0235],[-.265-i*.06,.014],[-.245-i*.06,.014]],.0021,{bev:.0006}); bbox([0,0,-.0625],[.017,.058,.007]);
  B_(0,WD); gext([[.07,.02],[.076,-.004],[.067,-.03],[.04,-.021],[0,-.019],[-.04,-.023],[-.058,-.029],[-.06,.023],[-.02,.019],[.03,.018]],.0112,{bev:.0052,sm:1});
  B_(0,BR); for(const z of [.04,0,-.04]) gcyl([-.0118,-.001,z],[.0118,-.001,z],.0036,8);
  B_(0,RD); bcirc([0,-.03,.082],.017,.0026,{pl:'yz',n:12,tn:6}); };
/* la Glock pintada de El Pintor: armazón rojo, corredera oscura con franjas de aerosol y la punta naranja */
WMD.glock={nb:4,mz:[0,.0665,-.143],fp:{p:[-.1,.12,.22],r:[.02,.1,0]},R:GRIP,
  pal:[['#c9252d',GM.mate],['#2d303c',GM.metal],['#3ec8e0',GM.mate],['#f1fbff',GM.mate],['#15151b',GM.goma],['#ff8a1f',GM.mate],['#9aa0aa',GM.metal],['#ffd23f',GM.mate]],
  anim(W,I){ const k=I.kick, t=I.shot, sl=t<.03?t/.03:t<.13?1-(t-.03)/.1:0, r=I.rl; let mg=0, dn=0; if(r>=0){ mg=clamp(Math.min(r/.25,(1-r)/.3),0,1); mg=mg*mg*(3-2*mg); dn=Math.sin(clamp(r,0,1)*PI); }
    gX(W,[0,.01*k-.03*dn,.035*k],[.3*k+.4*dn,0,.04*k+.45*dn]); gbone(W,1,[0,0,.034*sl]); gbone(W,2,null,[.3*I.trig,0,0],[0,.03,-.05]); gbone(W,3,[0,-.125*mg,.045*mg]); gtrig(W,I,GRIP); }};
BDEF.w_glock=()=>{ const RJ=0, SL=1, CY=2, WH=3, BK=4, OR=5, ST=6, YL=7;
  B_(0,RJ); gext([[.033,.052],[-.128,.052],[-.128,.035],[-.092,.03],[-.036,.03],[-.031,.016],[-.004,-.074],[.04,-.07],[.028,-.02],[.021,.02],[.036,.04]],.0148,{sm:1,bev:.0045});
  gguard([[0,.031,-.094],[0,.012,-.096],[0,-.003,-.087],[0,-.007,-.07],[0,-.005,-.046],[0,.004,-.03]],.0075,.0032);
  B_(0,BK); for(let i=0;i<5;i++) for(const s of [-1,1]) bbox([s*.015,-.006-i*.013,.004+i*.0042],[.0012,.006,.03],[.3,0,0]);
  B_(1,SL); gzl([[.047,.0152,.0135,.0135,.0655],[-.126,.0152,.0135,.0135,.0655],[-.136,.0142,.0125,.0118,.0655]],{n:16,e:7});
  B_(1,BK); for(let i=0;i<6;i++) for(const s of [-1,1]) bbox([s*.0152,.0655,.04-i*.0055],[.0012,.02,.0022]); bbox([0,.081,.04],[.022,.005,.007]); bbox([0,.081,-.128],[.0045,.005,.007]);
  B_(1,WH); for(const s of [-1,1]) bbox([s*.007,.0815,.0437],[.003,.003,.0006]); bbox([0,.0815,-.1243],[.003,.003,.0006]);
  B_(1,ST); bbox([.006,.0757,-.04],[.019,.0085,.036]);
  B_(1,OR); gzl([[-.1262,.0158,.0141,.0141,.0655],[-.1368,.0148,.0131,.0124,.0655]],{n:16,e:7});
  B_(0,ST); gcyl([0,.0665,-.13],[0,.0665,-.1405],.0068,12); B_(0,BK); gcyl([0,.0665,-.1402],[0,.0665,-.1418],.0042,10); gcyl([0,.0565,-.13],[0,.0565,-.1385],.0034,8);
  B_(2,BK); gext([[-.05,.03],[-.058,.014],[-.062,.002],[-.058,-.001],[-.053,.012],[-.044,.03]],.003,{bev:.001});
  B_(3,BK); gext([[-.008,-.072],[-.006,-.083],[.043,-.079],[.042,-.068]],.0152,{bev:.003});
  B_(3,ST); gext([[-.024,.02],[-.001,-.072],[.036,-.069],[.016,.02]],.0105,{bev:.002});
  for(const s of [-1,1]){ const o={x:s*.0154,bev:0};
    B_(1,CY); gext([[-.022,.056],[-.05,.056],[-.068,.075],[-.04,.075]],.0006,o); B_(1,WH); gext([[-.056,.056],[-.064,.056],[-.082,.075],[-.074,.075]],.0006,o); B_(1,YL); gext([[-.09,.056],[-.097,.056],[-.11,.07],[-.103,.07]],.0006,o);
    const q={x:s*.0151,bev:0}; B_(0,CY); gext(garc(.02,-.046,.011,0,TAU,10).slice(0,10),.0006,q); B_(0,WH); gext([[.003,-.018],[.013,-.02],[.011,-.029],[.001,-.028]],.0006,q); B_(0,YL); gext([[-.07,.036],[-.108,.036],[-.114,.048],[-.076,.048]],.0006,q); } };
/* el AK-47 impreso: cajón oscuro con las capas a la vista, culata, empuñadura y guardamanos en filamento naranja, caño de acero */
const AKL={at:[0,.047,-.265],x:[-.5,0,-.87],y:[0,-1,0],pose:'sosten',k:.3};
WMD.ak47={nb:4,mz:[0,.075,-.634],fp:{p:[-.08,.085,.2],r:[.02,.1,0]},R:GRIP,L:AKL,
  pal:[['#373a46',GM.impreso],['#ff7a1a',GM.impreso],['#d55c0c',GM.impreso],['#8d93a0',GM.metal],['#1b1c22',GM.mate],['#ffd23f',GM.mate],['#262730',GM.impreso]],
  anim(W,I){ const k=I.kick, r=I.rl; let mg=0, dn=0; if(r>=0){ mg=clamp(Math.min((r-.08)/.22,(.92-r)/.25),0,1); mg=mg*mg*(3-2*mg); dn=Math.sin(clamp(r,0,1)*PI); }
    gX(W,[(I.n%2?.0025:-.0025)*k,.006*k-.02*dn,.03*k],[.12*k+.3*dn,0,(I.n%2?.02:-.02)*k+.45*dn]); gbone(W,1,[0,0,.06*kickF(I.shot*2.2)]); gbone(W,2,null,[.3*I.trig,0,0],[0,.045,-.05]);
    const mp=[0,-.15*mg,-.03*mg]; gbone(W,3,mp,[.45*mg,0,0],[0,.045,-.13]);
    if(r>=0){ const b=clamp(Math.min(r/.1,(1-r)/.1),0,1); W.Lf=Object.assign({},AKL,{at:[0,lerp(.047,-.075+mp[1],b),lerp(-.265,-.165+mp[2],b)]}); } gtrig(W,I,GRIP); }};
BDEF.w_ak47=()=>{ const RC=0, OR=1, OD=2, ST=3, BK=4, YL=5, MG=6;
  B_(0,OR); ggrip([[0,.05,-.016],[0,.022,-.008],[0,0,0],[0,-.042,.016],[0,-.078,.031]],.015,.021,[1.05,1,1,1.03,1.07]);
  B_(0,RC); gzl([[.078,.0165,.02,.03,.075],[-.172,.0165,.02,.03,.075]],{n:16,e:8}); gzl([[.074,.0152,.019,.001,.094],[-.15,.0152,.019,.001,.094]],{n:14,e:2.6}); bbox([0,.103,-.166],[.031,.032,.03]); bbox([0,.092,-.44],[.022,.042,.03]); bbox([0,.09,-.545],[.014,.04,.018]);
  B_(0,BK); bbox([0,.1215,-.148],[.012,.004,.05],[-.07,0,0]); gcyl([0,.108,-.545],[0,.13,-.545],.0022,6); for(const s of [-1,1]) bbox([s*.007,.118,-.545],[.002,.022,.012]);
  gext([[-.02,.058],[-.07,.062],[-.072,.068],[-.02,.066]],.0008,{x:.0172,bev:0});
  B_(0,OR); gext([[.076,.094],[.076,.05],[.11,.04],[.3,-.005],[.315,0],[.315,.085],[.3,.092]],.014,{bev:.005,sm:1});
  gzl([[-.176,.02,.016,.02,.066],[-.26,.0225,.016,.025,.064],[-.346,.019,.014,.018,.066]],{n:14,e:3.5}); gzl([[-.19,.0165,.014,.004,.103],[-.33,.0155,.013,.004,.103]],{n:12,e:2.5});
  B_(0,OD); for(const s of [-1,1]) for(let i=0;i<4;i++) bbox([s*.0212,.06,-.205-i*.036],[.003,.022,.013]);
  B_(0,BK); gext([[.314,-.003],[.323,-.003],[.323,.087],[.314,.087]],.0146,{bev:.003}); B_(0,YL); gext([[.2,.027],[.216,.023],[.216,.09],[.2,.091]],.0146,{bev:.0052});
  B_(0,ST); gcyl([0,.075,-.17],[0,.075,-.6],.0078,12); gcyl([0,.106,-.33],[0,.106,-.44],.0085,10); gcyl([0,.057,-.35],[0,.057,-.585],.0028,6);
  B_(0,YL); gzl([[-.586,.0105,.0105,.0105,.075],[-.6,.0128,.0128,.0128,.075],[-.624,.0128,.0128,.0128,.075],[-.634,.0128,.0128,.007,.075]],{n:12}); B_(0,BK); gcyl([0,.076,-.632],[0,.076,-.6355],.0058,8);
  B_(3,MG); btube([[0,.052,-.104],[0,0,-.116],[0,-.05,-.14],[0,-.096,-.176],[0,-.128,-.212]],1,{n:12,flat:[.0125,.03],ax:[1,0,0]});
  B_(3,RC); for(let i=0;i<4;i++){ const y=-.01-i*.03, z=-.119-i*.0165-i*i*.003; for(const s of [-1,1]) bbox([s*.0128,y,z],[.0016,.004,.05],[-.25-i*.09,0,0]); }
  B_(0,BK); gguard([[0,.046,-.088],[0,.02,-.091],[0,.008,-.078],[0,.006,-.045],[0,.014,-.028],[0,.03,-.022]]);
  B_(2,BK); gext([[-.044,.046],[-.052,.024],[-.048,.019],[-.038,.046]],.0026,{bev:.001});
  B_(1,ST); bbox([.0172,.087,-.09],[.0035,.013,.11]); gcyl([.018,.087,-.135],[.041,.085,-.137],.0046,8); };
/* la minigun de Marta: motor en una carcasa impresa verde, seis caños que giran, manija arriba y la caja de la munición al costado */
const MINL={at:[-.15,.072,-.3],x:[.1,.99,.1],y:[-1,0,0],pose:'puno',k:.35};   // la izquierda en la manija del costado (como la de una motosierra): así el brazo no tapa los caños
WMD.minigun={nb:3,mz:[0,.07,-.655],fp:{p:[-.04,-.03,.14],r:[.04,.1,0]},R:GRIP,L:MINL,
  pal:[['#7a9a3c',GM.impreso],['#3a3d47',GM.metal],['#a2a8b3',GM.metal],['#ffd23f',GM.mate],['#d2352b',GM.mate],['#1b1c22',GM.goma],['#efe6c8',GM.mate],['#e6b43c',GM.metal],['#5c7430',GM.impreso]],
  anim(W,I){ const k=I.kick, sp=I.spin||0, j=sp*.0016, r=I.rl, dn=r>=0?Math.sin(clamp(r,0,1)*PI):0; gX(W,[Math.sin(FPV.t*83)*j,Math.cos(FPV.t*71)*j-.05*dn,.012*k],[.03*k+.25*dn,0,Math.sin(FPV.t*59)*j*4]);
    gbone(W,1,null,[0,0,I.rot||0],[0,.07,0]); gbone(W,2,null,[.25*I.trig,0,0],[0,.04,-.04]); gtrig(W,I,GRIP); }};
BDEF.w_minigun=()=>{ const OL=0, DK=1, ST=2, YL=3, RD=4, BK=5, CR=6, BR=7, OD=8, C=q=>[q,q,q,.07];
  B_(0,BK); ggrip([[0,.044,-.014],[0,.02,-.007],[0,0,0],[0,-.04,.013],[0,-.072,.024]],.016,.021,[1.1,1.02,1,1.03,1.08]);
  B_(0,OL); gzl([[.046,...C(.05)],[.03,...C(.066)],[-.19,...C(.066)],[-.212,...C(.055)]].map(q=>[q[0],q[1],q[2],q[3],q[4]]),{n:20});
  B_(0,DK); gzl([[.062,...C(.03)],[.046,...C(.0505)],[.04,...C(.0505)]],{n:18}); gzl([[-.205,...C(.057)],[-.222,...C(.05)]],{n:18}); B_(0,RD); bsph([0,.07,.066],[.014,.014,.008],{seg:10,rings:5});
  B_(0,YL); gzl([[-.146,...C(.0672)],[-.168,...C(.0672)]],{n:20}); B_(0,BK); gzl([[-.168,...C(.0674)],[-.176,...C(.0674)]],{n:20}); gzl([[-.138,...C(.0674)],[-.146,...C(.0674)]],{n:20});
  B_(0,CR); bbox([-.0652,.078,-.06],[.004,.034,.056]); B_(0,BK); for(let i=0;i<3;i++) bbox([-.0676,.086-i*.008,-.06],[.0008,.002,.04-i*.008]);
  B_(0,DK); gcyl([0,.215,-.02],[0,.215,-.225],.0115,10); gcyl([0,.125,-.025],[0,.218,-.025],.0085,8); gcyl([0,.125,-.215],[0,.218,-.215],.0085,8); B_(0,BK); gcyl([0,.215,-.075],[0,.215,-.185],.0148,12);
  B_(0,DK); bbox([0,.004,-.265],[.02,.014,.13]); btube([[0,.003,-.3],[-.125,.003,-.3],[-.15,.026,-.3],[-.15,.12,-.3],[-.125,.145,-.3],[-.012,.152,-.3]],.0085,{n:8,ax:[0,0,1]}); btube([[-.012,.152,-.3],[0,.158,-.215]],.0085,{n:8,ax:[1,0,0]});
  B_(0,BK); btube([[-.15,.032,-.3],[-.15,.114,-.3]],.0135,{n:10,ax:[0,0,1]});
  B_(0,OD); bbox([-.09,.0,-.1],[.062,.092,.132]); B_(0,DK); bbox([-.09,.049,-.1],[.066,.008,.136]); bbox([-.1225,.0,-.1],[.004,.03,.05]);
  B_(0,BR); btube([[-.09,.05,-.1],[-.096,.085,-.1],[-.078,.116,-.1]],1,{n:8,flat:[.02,.006],ax:[0,0,1]});
  B_(2,RD); gext([[-.036,.04],[-.044,.02],[-.04,.015],[-.03,.04]],.003,{bev:.001}); B_(0,DK); gguard([[0,.04,-.07],[0,.018,-.073],[0,.006,-.06],[0,.004,-.04],[0,.012,-.026],[0,.028,-.02]]);
  B_(1,DK); gcyl([0,.07,-.2],[0,.07,-.64],.012,10); for(const z of [-.315,-.47,-.62]) gcyl([0,.07,z+.008],[0,.07,z-.008],.0535,20);
  for(let i=0;i<6;i++){ const a=i/6*TAU, x=cos(a)*.036, y=.07+sin(a)*.036; B_(1,ST); gcyl([x,y,-.205],[x,y,-.65],.0105,10); B_(1,BK); gcyl([x,y,-.649],[x,y,-.6515],.0062,8); } };
/* cada arma tiene su copia en la mano desde el arranque (FP[id].g es su nodo; se ve la que está en uso) */
for(const id in WMD) if(WMD[id].fp) FPV.gun(id); const FP=FPV.guns;   // solo las armas: los vehículos también son modelos de WMD
/* ---------- tiro: sonido, cuerpo a cuerpo, ráfagas y la minigun que gira ---------- */
const SND={machete(){ sfx.p('tajo'); },
  glock(){ sfx.p('tiro_glock'); sfx.casquillo(.35); },
  ak47(){ sfx.p('tiro_ak'); sfx.casquillo(.4); },
  minigun(){ sfx.p('tiro_mini',{max:8}); if(Math.random()<.3) sfx.casquillo(.3); }};
const G2={sw:0,spin:0,hum:0}; AR.G2=G2;
const B0=bang; bang=function(){ const w=W(); if(!isN(w.id)) return B0();
  if(w.spin&&G2.spin<1){ G2.want=.3; return; }
  const c0=GUN.cool, sb=sfx.bang; sfx.bang=SND[w.id]; try{ B0(); } finally { sfx.bang=sb; }
  if(c0<=0&&GUN.cool>0&&w.melee){ G2.sw=1; } };
/* el machete pega solo de cerca */
const far=c=>{ if(!W().melee) return false; const p=c&&c.root&&c.root.p; if(!p) return false; return Math.hypot(p[0]-cam.p[0],p[2]-cam.p[2])>MELEE; };
for(const nm of ['foeHit','shotDown','cfHit','wnHit','turHit']){ const f=eval(nm); if(typeof f!=='function') continue;
  const w=function(c){ if(far(c)) return; return f(c); };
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
    } else G2.spin=0; if(window.__snd&&__snd.mot) __snd.mot.spin=G2.spin;
  if(FPV.frz&&FPV.frz.sw!=null) G2.sw=FPV.frz.sw; FPV.I.spin=G2.spin; FPV.I.rot=(FPV.I.rot||0)+dt*G2.spin*34; FPV.I.sw=G2.sw;
  if(w.auto&&GUN.on&&held()) bang();
  if(w.melee&&F){ const b=WMD[id].fp, g=F.g; flagQ.vis=false; G2.sw=Math.max(0,G2.sw-dt*3.2); const t=G2.sw>0?1-G2.sw:1, up=t<.22?t/.22:Math.max(0,1-(t-.22)/.25), ch=t<.22?0:t<.5?(t-.22)/.28:Math.max(0,1-(t-.5)/.5), c=ch*ch*(3-2*ch);
    g.r[0]=b.r[0]+.45*up-1.2*c; g.r[1]=b.r[1]+.6*c; g.r[2]=b.r[2]+.55*c; g.p[0]=b.p[0]+.03*up-.2*c; g.p[1]=b.p[1]+.07*up-.05*c; g.p[2]=b.p[2]-.14*c; }
  else if(w.auto&&GUN.bang>.85){ wpG.p[0]+=(Math.random()-.5)*.004; wpG.p[1]+=(Math.random()-.5)*.004; } };
/* el botón del arma: «el machete», «la Glock»… y Z para cambiar */
const LB=labels; labels=function(){ LB(); const gb=$('gun'), w=W(); if(!gb||!w) return; const n=GUNS.filter(g=>own(g.id)).length;
  gb.textContent=(GUN.on?'Guardar ':'Sacar ')+(w.art||((w.id==='escopeta'||w.id==='ametra')?'la':'el'))+' '+w.n+(started&&!isTouch?' (X)'+(n>1?' · Z cambia':''):''); };
/* la armería: las nuevas no se venden; dice dónde se consiguen */
{ const it=PANELS.armas.items; PANELS.armas.items=function(){ const L=it.call(PANELS.armas); for(const g of NEW){ const i=L.findIndex(x=>x.n===g.t); if(i<0) continue; const o=own(g.id);
    L[i]=o?{n:g.t,d:g.d+' '+stat(g)+'.',p:0,btn:'Usar',done:W().id===g.id,dn:'En uso',run:()=>{ TY.gun=g.id; gunLook(); }}:{n:g.t,d:g.how+' ('+stat(g)+'.)',p:0,done:true,dn:'No se vende'}; } return L; }; }
/* ---------- lo que se encuentra: la Glock, el plano del AK-47 y la minigun ---------- */
const BUS=()=>{ const b=BARRIO.spot&&BARRIO.spot.bus; return b?[CX+b.x-b.ux*3.3+b.nx*.6,b.z-b.uz*3.3+b.nz*.6]:null; };
const glowT=hex('#ffd23f');
function pickNode(parent,id,sc){ const g=node(parent,{vis:false}), m=gearNode(g,id,{p:[0,.55,0],s:[sc,sc,sc]}).g; const ring=node(g,{g:'cyl',p:[0,.01,0],s:[.7,.01,.7],c:glowT,ol:0}); return {g,m,ring}; }
const PG=pickNode(cscene,'glock',1.6);
const PL=(()=>{ const g=node(cscene,{vis:false}); node(g,{g:'box',p:[0,.02,0],s:[.42,.012,.3],c:hex('#2f6fae'),r:[0,.3,0]}); for(let k=0;k<4;k++) node(g,{g:'box',p:[-.1+k*.07,.03,0],s:[.006,.004,.24],c:hex('#cfe8ff'),r:[0,.3,0],ol:0});
  node(g,{g:'box',p:[0,.03,.02],s:[.34,.004,.006],c:hex('#cfe8ff'),r:[0,.3,0],ol:0}); const ring=node(g,{g:'cyl',p:[0,.005,0],s:[.7,.01,.7],c:glowT,ol:0}); return {g,ring}; })();
const MP=[-4.35,6.45];
/* el cajón aparece en el acto 3, después de «Nadie me preguntó» (misión 19): «Por si vuelven» se entiende cuando ya volvieron */
const miniOk=()=>{ const s=TY.st; return !!(s&&s.dn&&(s.dn[18]||s.i>18))||!!(A().lona); };
const PM=(()=>{ const g=node(scene,{p:[MP[0],0,MP[1]],vis:false}); node(g,{g:'box',p:[0,.26,0],s:[1.1,.5,.55],c:hex('#4a4b35')}); node(g,{g:'box',p:[0,.52,0],s:[1.14,.04,.59],c:hex('#3a3b28')});
  const lona=node(g,{p:[0,0,0]}); node(lona,{g:'box',p:[0,.56,0],s:[1.2,.05,.64],c:hex('#6b7a4f'),r:[0,0,.03]}); node(lona,{g:'box',p:[.61,.36,0],s:[.03,.42,.64],c:hex('#6b7a4f'),r:[0,0,-.05]}); node(lona,{g:'box',p:[0,.36,-.33],s:[1.2,.4,.03],c:hex('#6b7a4f')});
  node(g,{g:'box',p:[0,.3,.28],s:[.5,.08,.01],c:hex('#d8d3b8'),ol:0}); const m=gearNode(g,'minigun',{p:[.36,.615,.03],r:[0,PI/2,0],vis:false}).g; return {g,lona,m}; })();
const near=(x,z,r)=>Math.hypot(cam.p[0]-x,cam.p[2]-z)<r;
function pkTick(dt){ const S=A();
  const b=S.gp; PG.g.vis=!!b&&!S.glock&&!!ZONE; if(PG.g.vis){ PG.g.p=[b[0],YO,b[1]]; PG.m.r[1]+=dt*1.4; PG.m.p[1]=.5+.05*Math.sin(time*2.4); const k=.6+.15*Math.sin(time*4); PG.ring.s=[k,.01,k]; }
  PL.g.vis=!!S.pp&&!S.plano&&!!ZONE; if(PL.g.vis){ PL.g.p=[S.pp[0],YO,S.pp[1]]; const k=.6+.15*Math.sin(time*4); PL.ring.s=[k,.01,k]; }
  PM.g.vis=!!window.__AMPL&&miniOk()&&!S.mini; PM.lona.vis=!S.lona; PM.m.vis=!!S.lona&&!S.mini;
  if(S.akT>0){ S.akT-=dt; if(S.akT<=0){ S.akT=0; give('ak47',true); toast('Salió el AK-47 de la impresora. Dejá apretado para tirar en ráfaga.',false,5200); sfx.done&&sfx.done(); } } }
/* la ciudad: agarrar la Glock o el plano */
{ const za=TYC.zoneAct; TYC.zoneAct=function(){ const a=za.call(TYC); if(a) return a; const S=A(), b=S.gp;
    if(b&&!S.glock&&near(b[0],b[1],1.6)) return 'arm_glock'; if(S.pp&&!S.plano&&near(S.pp[0],S.pp[1],1.6)) return 'arm_plano'; return null; }; }
/* la casa: la minigun en el taller de Marta, y el AK-47 en la impresora */
{ const ha=TYC.houseAct; TYC.houseAct=function(){ const S=A();
    if(window.__AMPL&&miniOk()&&!S.mini&&near(MP[0],MP[1],1.5)) return S.lona?'arm_mini':'arm_lona';
    if(S.plano&&!own('ak47')&&!S.akT&&nearPrinter()&&P.state==='idle') return 'arm_ak';
    return ha.call(TYC); }; }
Object.assign(TYC.lab,{arm_glock:()=>'Agarrar la Glock',arm_plano:()=>'Agarrar el plano que soltó El Comisario',arm_lona:()=>'Levantar la lona del cajón',arm_mini:()=>'Llevarte la minigun de Marta',arm_ak:()=>'Imprimir el AK-47 del plano · $120'});
{ const pa=phAct; phAct=function(a){ const S=A();
    if(a==='arm_glock'){ S.glock=1; S.gp=null; give('glock',true); sfx.p('saca_arma'); toast('La Glock pintada de El Pintor. Ahora es tuya. ('+stat(NEW[1])+')',false,5200); if(window.__glock) window.__glock.got(); return true; }
    if(a==='arm_plano'){ S.plano=1; sfx.p('pagina'); toast('El plano de un AK-47, con sello de la comisaría. Imprimilo en tu impresora.',false,5600); return true; }
    if(a==='arm_lona'){ S.lona=1; sfx.p('pagina',{r:.45,v:1.5}); toast('Debajo de la lona, un cajón con una nota: «Por si vuelven. — M.»',false,5200); return true; }
    if(a==='arm_mini'){ S.mini=1; give('minigun',true); sfx.p('maquina_deja'); sfx.p('rl_cinta',{d:.4}); toast('La minigun de Marta. Tarda en arrancar: dejá apretado. ('+stat(NEW[3])+')',false,5600); return true; }
    if(a==='arm_ak'){ if(money<120){ sfx.no(); toast('Te faltan $'+(120-money)+' para el filamento y los resortes',true,3000); return true; } money-=120; bump(); __DAY.spent+=120; S.akT=40; sfx.imprime(); toast('Imprimiendo el AK-47… tarda un rato.',false,3600); return true; }
    return pa(a); }; }
/* El Comisario cae: te llevás su arma y un francotirador te baja (Facu, diciembre 2026: «al matar al comisario te dan su arma en una animación,
   te dan un tiro desde un francotirador y aparecés en tu casa»). Escena con el motor de la llegada (intro.js): te agachás junto a él, levantás su
   AK-47, un brillo en una terraza, el tiro, caés y todo se pone negro; despertás en tu casa con el AK-47 (ya no hay plano que imprimir).
   Esc la salta y deja todo igual que al terminarla. Las partidas viejas que ya tenían el plano tirado o guardado siguen como antes. */
const CMSC={};
function cmsFin(){ const S=A(); if(!own('ak47')){ give('ak47',true); S.plano=1; S.pp=null; S.akT=0; }
  if(!CMSC.casa){ CMSC.casa=1; wakeHome(); TY.hp=70; TY.en=Math.max(TY.en,30); CLK.min+=120; }
  const e=window.__intro&&window.__intro.el; if(e) e.classList.remove('hit','dark'); }
function* cmsEscena(c){ const I=window.__intro, {wait,line,move,pose,yawTo}=I.S, p=c.root.p, fr=c.root.fr?1:0;
  const dx=p[0]-cam.p[0], dz=p[2]-cam.p[2], d=Math.hypot(dx,dz)||1, ux=dx/d, uz=dz/d, ax=p[0]-ux*.95, az=p[2]-uz*.95;
  GUN.on=false; gunLook();
  move([ax,1.02,az,yawTo(p[0],p[2],ax,az),-.62],1.5);
  yield line('vos','(Se terminó, Comisario.)',2.2);
  yield line('vos','(Su fierro. Un AK-47 con el número limado y el sello de la comisaría en la culata.)');
  give('ak47',true); const S=A(); S.plano=1; S.pp=null; S.akT=0; GUN.on=true; gunLook(); sfx.p('saca_arma'); sfx.p('rl_mete',{d:.35,v:.7});
  const q=pose(); move([q[0],1.55,q[2],q[3]+.5,-.02],1.4);
  yield line('vos','(Pesa más de lo que parece. Y está caliente todavía.)',2.4);
  /* el francotirador: en una terraza, a unos 70 m, de costado */
  const yaw=cam.yaw+.5, fx=-Math.sin(yaw), fz=-Math.cos(yaw), sn=[cam.p[0]+fx*70,13,cam.p[2]+fz*70];
  if(window.__fx){ window.__fx.add({k:8,ps:2,p:sn,fr,T:1.6,s0:.5,s1:1.1,c:[1,.95,.75],al:.9,tag:'mira'}); window.__fx.add({k:1,p:sn,fr,T:.25,s0:.4,s1:.7,c:[1,1,.9],c2:[1,.85,.4],al:.6,dl:.9,tag:'mira'}); }
  yield line('vos','(¿Qué es ese brillo en la terraza?)',1.6);
  const eye=[cam.p[0],1.4,cam.p[2]];
  sfx.at('tiro_ak',sn,{r:.62,v:1.6}); if(window.__fx){ window.__fx.add({k:1,p:sn,fr,T:.09,s0:.8,s1:1.4,c:[1,.9,.5],c2:[1,.55,.2],al:.85,tag:'fogonazo'}); }
  { const d=[eye[0]-sn[0],eye[1]-sn[1],eye[2]-sn[2]], L=Math.hypot(d[0],d[1],d[2]), T=.11; CMSC.bala=[sn,eye];   // la bala, una raya de luz que viene de la terraza
    if(window.__fx) window.__fx.add({k:2,md:1,p:sn.slice(),fr,v:[d[0]/T,d[1]/T,d[2]/T],ax:[d[0]/L,d[1]/L,d[2]/L],len:2.2,T,ln:1,s0:.03,s1:.03,c:[1,.95,.7],c2:[1,.6,.2],al:0,tag:'bala'}); }
  yield wait(.12);
  I.el.classList.add('hit'); sfx.p('golpe_carne',{v:1.4}); sfx.dolor&&sfx.dolor(); GUN.on=false; gunLook();
  const q2=pose(); move([q2[0]-fx*.4,.32,q2[2]-fz*.4,q2[3]+.9,.75],1.0);
  yield wait(.35); I.el.classList.add('dark');
  yield line('radio','«Le di. El fierro dejalo, que está marcado. Que lo levante la ambulancia del barrio.»',3.4);
  CMSC.caida={y:+cam.p[1].toFixed(2),dark:I.el.classList.contains('dark'),zona:ZONE};   // cómo estaba al caer (para la prueba)
  yield line('radio','«Avisale al Tano: el Comisario ya no habla.»',2.6);
  cmsFin(); yield wait(.4);
  I.el.classList.remove('hit','dark'); yield wait(.9);
  yield line('vos','(...Estoy en mi casa. ¿Quién me trajo? El AK-47 sigue acá.)');
}
{ const cd=cmsDown; cmsDown=function(c){ cd(c); const I=window.__intro;
    if(!c||!c.root||!I||!I.run||own('ak47')||I.on){ if(!own('ak47')){ give('ak47',true); const S=A(); S.plano=1; S.pp=null; } return; }
    CMSC.casa=0; CMSC.caida=null; CMSC.n=(CMSC.n||0)+1; I.skipF=cmsFin; I.endF=()=>{ cmsFin(); CMSC.aviso=(CMSC.aviso||0)+1; toast('El AK-47 del Comisario es tuyo. Automático: dejá apretado para tirar en ráfaga. ('+stat(NEW[2])+')',false,6000); };
    setTimeout(()=>{ if(!I.on) I.run(cmsEscena(c),'comisario'); },700); }; }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); pkTick(dt); }; }
/* partidas: el machete siempre es tuyo; las nuevas arrancan con él en la mano */
{ const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); if(!TY.gun) TY.gun='machete'; gunLook(); }; }
if(!TY.gun) TY.gun='machete'; gunLook();
Object.assign(AR,{look:()=>gunLook(),NEW,FP,PG,PL,PM,MP,BUS,MELEE,pkTick,CMSC,cmsFin,cmsDown:c=>cmsDown(c)});
}
