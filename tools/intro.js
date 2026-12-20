/* ============ la llegada: cinemática del principio, con el motor del juego ============ */
/* Pedido de Facu (diciembre 2026): «Marta no aparece, supuestamente está muerta. Hacé la cinemática toda en el motor real del juego:
   al entrar a la casa, debajo de una cantidad de mantas había una impresora, y esta chica viene buscando a Marta, pero en realidad
   ya no está, entonces se lo hace el jugador. Que todas las frases tengan subtítulo».
   En una partida nueva: la calle, la puerta, la casa, la montaña de mantas (la destapás vos, con E), la impresora de Marta
   y Mora, que llega a la ventana buscándola. Su maceta es el primer pedido. Esc salta la cinemática; E, Espacio, Enter o un
   toque pasan el subtítulo. Mientras corre no llega ninguna tecla al juego. */
{
const INS=window.__intro={on:0,stage:'',ran:0,log:[],sub:null,gen:null,wait:null,tw:null,heap:null,mora:null,free0:false};
const webd=!!navigator.webdriver, force=()=>{ try{ return localStorage.getItem('capa_intro_force')==='1'; }catch(e){ return false; } };
const MORA=ROSTER.find(r=>r.name==='Mora')||CLIENTS[0];
const DESK=[-.05,-1.62];

/* ---------- pantalla: franjas, subtítulos y fundido ---------- */
{ const css=document.createElement('style'); css.textContent=`
body.cin>*:not(#gl):not(#cin){opacity:0!important;pointer-events:none!important;transition:opacity .2s}
#cin{position:fixed;inset:0;z-index:72;pointer-events:none}
#cin .b{position:absolute;left:0;right:0;height:11vh;background:var(--ink);transition:transform .5s cubic-bezier(.2,.9,.3,1)}
#cin .b1{top:0;transform:translateY(-100%);border-bottom:4px solid var(--sun)} #cin .b2{bottom:0;transform:translateY(100%);border-top:4px solid var(--sun)}
#cin.in .b1,#cin.in .b2{transform:none}
#cin .fd{position:absolute;inset:0;background:var(--ink);opacity:0;transition:opacity .9s}
#cin.dark .fd{opacity:1}
#cin.hit .fd{background:#b3122e;opacity:.62;transition:opacity .04s} #cin.hit.dark .fd{background:var(--ink);opacity:1;transition:opacity .9s,background .9s}
#cin .sb{position:absolute;left:50%;bottom:calc(11vh + 18px);transform:translateX(-50%) rotate(-.6deg);width:max-content;max-width:min(860px,calc(100% - 40px));text-align:center;opacity:0;transition:opacity .18s;
  background:var(--paper);border:3px solid var(--ink);border-radius:var(--r2);box-shadow:5px 6px 0 var(--ink);padding:7px 18px 9px}
#cin .sb.on{opacity:1}
#cin .sb span{display:inline;font:600 clamp(16px,2.2vw,23px)/1.35 var(--body);color:var(--ink)}
#cin .sb b{font:400 1.12em/1 var(--display);letter-spacing:1px;margin-right:.4em;text-shadow:var(--tk)}
#cin .sb i{font-style:italic;color:#4a3d7a}
#cin .sk{position:absolute;right:18px;top:calc(11vh + 12px);font:700 13px var(--body);color:var(--ink);background:var(--paper);border:2.5px solid var(--ink);border-radius:var(--r1);box-shadow:2.5px 3.5px 0 var(--ink);padding:3px 11px 3px 5px}
#cin .sk kbd{font:400 14px/1.3 var(--display);letter-spacing:.5px;background:var(--ink);color:var(--paper);border-radius:5px;padding:0 6px;margin-right:7px}
`; document.head.appendChild(css);
  const e=document.createElement('div'); e.id='cin'; e.hidden=true; e.innerHTML='<i class="b b1"></i><i class="b b2"></i><div class="fd"></div><div class="sb" aria-live="polite"></div><div class="sk"><kbd>Esc</kbd>Saltar</div>'; document.body.appendChild(e); INS.el=e; }
const QUIEN={vos:['Vos','#ffd23f'],mora:['Mora','#ff8c42']};
/* un subtítulo: quién habla y qué dice. Lo que piensa el jugador va en cursiva */
function subShow(who,txt){ txt=gxT(txt); const e=INS.el.querySelector('.sb'), q=QUIEN[who]||[who,'#8fd3ff'];
  e.innerHTML='<span><b style="color:'+q[1]+'">'+q[0]+':</b>'+(who==='vos'&&txt.startsWith('(')?'<i>'+txt.slice(1,-1)+'</i>':txt)+'</span>'; e.classList.add('on'); INS.log.push(q[0]+': '+txt); }
function subHide(){ INS.el.querySelector('.sb').classList.remove('on'); }
const subDur=t=>Math.max(2.2,1+t.length*.052);

/* ---------- la montaña de mantas sobre la mesa ---------- */
/* Las mantas son tela de verdad (Facu, diciembre 2026: «la manta que cubre la impresora no parece una manta»): una malla que cae
   sobre la forma de la impresora y del rollo de arriba, se apoya en la mesa con pliegues y cuelga por los bordes de la mesa.
   Una frazada escocesa grande con sus franjas, una manta polar tirada encima que cuelga por el costado con flecos, una doblada arriba
   y otra enrollada al lado. H(x, z) es la altura de la tela sobre la tabla (la mesa mide 1,75 × 0,82). */
const MESA_W=.875, MESA_D=.41;
function hTela(x,z,sd){ const ax=.3, az=.27, top=.74;
  const dx=Math.max(0,Math.abs(x+.02)-ax), dz=Math.max(0,Math.abs(z)-az), d=Math.hypot(dx,dz), ang=Math.atan2(z,x);
  const fall=.3+.05*Math.sin(ang*3+sd), k=Math.min(1,d/fall), carpa=top*(1-k*k*(3-2*k));
  const rollo=.11*Math.exp(-((x+.02)*(x+.02)+(z+.04)*(z+.04))/.012);
  const plie=(.022*Math.sin(ang*11+sd*2.3+d*9)+.012*Math.sin(ang*23+sd))*Math.min(1,d*6)*(1-k*.6);
  const arr=.012*Math.sin(x*17+sd)*Math.sin(z*13-sd*.7);
  let y=Math.max(.012+Math.abs(arr),carpa+rollo+plie);
  const ox=Math.max(0,Math.abs(x)-MESA_W), oz=Math.max(0,Math.abs(z)-MESA_D), o=Math.max(ox,oz);
  if(o>0) y=Math.min(y,.012-Math.min(.42,o*o*9+o*1.6))+.01*Math.sin(x*31+z*23);
  return y; }
/* la malla: superior e inferior, con la normal de la tela; band = [desde, hasta] en el ancho para las franjas (se levantan un pelito) */
function geoTela(x0,x1,z0,z1,sd,lift,band,nx,nz){ nx=nx||44; nz=nz||34; const v=[], P=[], N=[];
  const H=(x,z)=>hTela(x,z,sd)+lift;
  for(let j=0;j<=nz;j++){ P.push([]); N.push([]); for(let i=0;i<=nx;i++){ const x=x0+(x1-x0)*i/nx, z=z0+(z1-z0)*j/nz, e=.006;
    const ddx=(H(x+e,z)-H(x-e,z))/(2*e), ddz=(H(x,z+e)-H(x,z-e))/(2*e), l=Math.hypot(ddx,1,ddz);
    P[j].push([x,H(x,z),z]); N[j].push([-ddx/l,1/l,-ddz/l]); } }
  const put=(j,i,s)=>{ const p=P[j][i], n=N[j][i]; v.push(p[0],p[1],p[2],n[0]*s,n[1]*s,n[2]*s,0,0,0); };
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ if(band){ const u=(i+.5)/nx; if(!band.some(b=>u>=b[0]&&u<=b[1])) continue; }
    put(j,i,1); put(j+1,i,1); put(j+1,i+1,1); put(j,i,1); put(j+1,i+1,1); put(j,i+1,1);
    put(j,i,-1); put(j+1,i+1,-1); put(j+1,i,-1); put(j,i,-1); put(j,i+1,-1); put(j+1,i+1,-1); }
  return new Float32Array(v); }
let telaOk=0;
function telas(){ if(telaOk) return; telaOk=1;
  reg('tela_a',geoTela(-.8,.66,-.47,.62,1.3,0));
  reg('tela_af',geoTela(-.8,.66,-.47,.62,1.3,.004,[[.14,.19],[.22,.24],[.58,.63],[.66,.68]]));
  reg('tela_b',geoTela(-.12,1.02,-.36,.3,4.1,.03));
  reg('tela_bf',geoTela(-.12,1.02,-.36,.3,4.1,.034,[[.9,.94]])); }
function heapMk(){ if(INS.heap) return; telas(); const g=INS.heap=node(scene,{p:[DESK[0],.815,DESK[1]]}), M=[];
  const add=(geo,p,s,c,r,o)=>{ const n=node(g,Object.assign({g:geo,p,s,c:hex(c),r:r||[0,0,0]},o||{})); n.p0=p.slice(); n.r0=(r||[0,0,0]).slice(); M.push(n); return n; };
  const TELA={mt:3,rd:0};
  /* la frazada escocesa: bordó con franjas mostaza y crema */
  add('tela_a',[0,0,0],[1,1,1],'#8c2f45',null,TELA);
  add('tela_af',[0,0,0],[1,1,1],'#e0a03a',null,TELA);
  /* la manta polar violeta, tirada encima, cuelga por la derecha; los flecos en la punta */
  add('tela_b',[0,0,0],[1,1,1],'#6b4a9b',null,TELA);
  add('tela_bf',[0,0,0],[1,1,1],'#f4f0dc',null,TELA);
  for(let i=0;i<9;i++){ const z=-.33+i*.075, y=hTela(1.0,z,4.1)+.03; add('box',[1.005,y-.045,z],[.008,.09,.012],'#f4f0dc',[0,0,.06*Math.sin(i*2.1)],{mt:3,rd:.002}); }
  /* una manta doblada arriba de todo y otra enrollada al lado, sobre la tabla */
  add('rbox',[.06,.83,.05],[.42,.07,.3],'#3a6ea5',[0,.32,.05],{mt:3,rd:.03});
  add('rbox',[.06,.88,.05],[.4,.035,.29],'#5d8fc4',[0,.3,.04],{mt:3,rd:.015});
  add('cyl',[-.68,.09,.12],[.17,.5,.17],'#c9763a',[PI/2,0,0],{mt:3,rd:.03});
  add('cyl',[-.68,.09,.12],[.12,.505,.12],'#e8c07a',[PI/2,0,0],{mt:3,rd:.02});
  g.parts=M; }
function heapFly(){ const g=INS.heap; if(!g) return; g.fly=0.001; }
function heapTick(dt){ const g=INS.heap; if(!g||!g.fly) return; g.fly+=dt; const k=Math.min(1,g.fly/.8);
  g.parts.forEach((n,i)=>{ const a=i*1.7+.4, up=sin(k*PI)*.55+k*.2; n.p[0]=n.p0[0]+cos(a)*k*(.9+i*.12); n.p[1]=n.p0[1]+up; n.p[2]=n.p0[2]+sin(a)*k*.7+k*.6; n.r[0]=n.r0[0]+k*(2+i); n.r[2]=n.r0[2]+k*(1.4-i*.3); });
  if(k>=1){ g.vis=false; g.fly=0; } }
function heapGone(){ const g=INS.heap; if(g) g.vis=false; }

/* ---------- la cámara ---------- */
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2, angD=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const pose=()=>[cam.p[0],cam.p[1],cam.p[2],cam.yaw,cam.pitch];
function camSet(q){ cam.p[0]=q[0]; cam.p[1]=q[1]; cam.p[2]=q[2]; cam.yaw=q[3]; cam.pitch=q[4]; }
/* hacia (x, z) desde donde está la cámara */
const yawTo=(x,z,fx,fz)=>Math.atan2(-(x-fx),-(z-fz));
function move(b,d){ INS.tw={a:pose(),b,t:0,d}; }
function twTick(dt){ const w=INS.tw; if(!w) return; w.t+=dt; const k=ease(Math.min(1,w.t/w.d)), a=w.a, b=w.b;
  camSet([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+angD(a[3],b[3])*k,a[4]+(b[4]-a[4])*k]); if(k>=1) INS.tw=null; }

/* ---------- el guion: un generador que espera tiempos, subtítulos o condiciones ---------- */
const wait=s=>({t:s}), line=(who,txt,s)=>({who,txt,t:s||subDur(txt)}), until=(f,max)=>({f,t:max||8});
function* llegada(){
  const ext=[9.2,1.7,4.0,PI/2,-.04];
  camSet(ext); INS.el.classList.add('dark'); yield wait(.4); INS.el.classList.remove('dark');
  move([4.9,1.66,4.0,PI/2,-.03],7.2);
  { let dir='Misiones'; try{ const h=BARRIO.places.find(p=>p.k==='home'); if(h) dir=addrOf({x:h.x}); }catch(e){}
  yield line('vos','('+dir+'. La casa que alquilé por dos mangos.)'); }
  yield line('vos','(La inmobiliaria dijo que la dueña anterior se fue de un día para el otro. Nadie sabe adónde.)');
  HD.keep=time+5; sfx.p('puerta_abre');
  yield wait(.5);
  move([2.05,1.6,4.0,PI/2+.25,-.06],2.4);
  yield line('vos','(Permiso... aunque no haya nadie.)',2.4);
  move([1.25,1.58,2.9,.05,-.08],1.6); yield wait(1.6);
  move([.55,1.56,.35,yawTo(DESK[0],DESK[1],.55,.35),-.22],2.6);
  yield line('vos','(Huele a encierro y a plástico quemado.)',2.6);
  move([.4,1.55,-.4,yawTo(DESK[0],DESK[1],.4,-.4),-.3],2.2);
  yield line('vos','(¿Y esa montaña de mantas arriba de la mesa?)');
}
function* impresora(){
  heapFly(); sfx.p('pagina',{r:.4,v:1.6}); sfx.p('caja_agarra',{r:.6,d:.1});
  move([.28,1.36,-.78,yawTo(DESK[0],DESK[1],.28,-.78),-.34],1.2);
  yield wait(.5); installMarta(); yield wait(.6);
  yield line('vos','(Una impresora 3D. Vieja, remendada, tapada como si alguien la quisiera esconder.)');
  yield line('vos','(Tiene una etiqueta escrita a mano: «MARTA · La de repuesto. Los parámetros no se tocan».)');
  yield line('vos','(Marta... la que se fue. ¿Quién se va y deja esto acá?)');
  yield line('vos','(Y un rollo '+COLN[START3[0]].toLowerCase()+' sin abrir. Algo es algo.)');
  /* golpean la ventana */
  INS.mora=moraLlega(); sfx.p('golpes_puerta',{r:1.7,v:.55});
  move([1.7,1.55,-1.2,-PI/2,-.06],1.6);
  yield line('mora','¿Hola? ¿Marta? ¡Soy yo, Mora!',2.4);
  yield until(()=>{ const c=INS.mora; return !c||!CH.includes(c)||(c.state==='idle'&&!c.path.length); },7);
  const c=INS.mora; if(c&&CH.includes(c)){ c.yaw=c.faceYaw; }
  yield line('mora','¡Hola! Perdón... ¿está Marta? Quedó en imprimirme una maceta para mi abuela.');
  yield line('vos','Marta no vive más acá. Me dijeron que se fue.');
  yield line('mora','¿Se fue? ¿Marta? Si no faltaba un día a la feria.');
  yield line('mora','Hace meses que no contesta. Pensé que estaba enojada conmigo.');
  yield line('vos','Recién encontré su impresora, abajo de un montón de mantas.');
  yield line('mora','¿Y vos sabés usarla?');
  yield line('vos','Ni idea. Pero puedo aprender.');
  yield line('mora','Te pago lo mismo que a ella. Y una torta frita, que con Marta era ley.');
  yield line('mora','Amarilla, como el patio de la abuela. Vuelvo en un rato, ¿dale?');
  moraSeVa(); pedidoMora();
  yield wait(.8);
}

/* ---------- lo que pasa en el juego ---------- */
function installMarta(){ heapGone(); if(TUT.installed) return; TUT.bought=true; TUT.sent=true; CARRY=null; phAct('install'); }
function moraLlega(){ const c=spawn(MORA); c.greeted=true; c.patMax=c.patT=999; c.intro=1; c.root.p=[4.55,0,1.6]; c.path=[[4.55,0,QP[0][2]],QP[0].slice()]; c.state='walk'; return c; }
function moraSeVa(){ const c=INS.mora; INS.mora=null; if(c&&CH.includes(c)) leave(c); }
function pedidoMora(){ if(PH.list.some(o=>o.tut)) return; const o=mkPh(true); o.sp=MORA; o.nick=MORA.name; o.state='acc'; o.intro=1; o.note='Una maceta amarilla, para el patio de la abuela. Gracias por hacerlo vos. — Mora'; PH.list.push(o); TYC.onAcc(o); phSig=''; }

/* ---------- correr y saltar ---------- */
function run(g,stage){ INS.gen=g; INS.wait=null; INS.stage=stage; INS.on=1; INS.free0=FREE; FREE=true; INS.el.hidden=false; void INS.el.offsetWidth; INS.el.classList.add('in'); document.body.classList.add('cin');
  try{ const K=window.__ty.keys; for(const k in K) K[k]=false; }catch(e){} if(document.pointerLockElement&&document.exitPointerLock) document.exitPointerLock(); step(); }
function step(){ for(;;){ const r=INS.gen.next(); if(r.done){ end(); return; } const w=r.value; if(!w) continue; INS.wait={...w,t0:w.t}; if(w.who) subShow(w.who,w.txt); else subHide(); return; } }
function end(){ const st=INS.stage; INS.on=0; INS.gen=null; INS.wait=null; INS.tw=null; subHide(); FREE=INS.free0; INS.el.classList.remove('in'); document.body.classList.remove('cin');
  setTimeout(()=>{ if(!INS.on) INS.el.hidden=true; },520); cam.p[1]=1.55; cam.pitch=clamp(cam.pitch,-.6,.4);
  if(st==='llegada'){ INS.stage='mantas'; toast('Acercate a la mesa y sacá las mantas (E)',false,3600); }
  else { INS.stage=''; INS.ran=1; } INS.skipF=null; if(INS.endF){ const f=INS.endF; INS.endF=null; f(); } lastT=performance.now(); }
/* Esc: salta todo lo que falta de la llegada y deja el juego listo para el primer pedido */
function skip(){ if(!INS.on) return; const st=INS.stage; INS.tw=null;
  if(INS.skipF){ const f=INS.skipF; INS.skipF=null; f(); end(); return; }   // otras escenas (la del Comisario) traen su propio salto
  if(st==='llegada'){ camSet([.4,1.55,-.4,yawTo(DESK[0],DESK[1],.4,-.4),-.3]); }
  installMarta(); moraSeVa(); pedidoMora(); INS.stage='impresora'; end(); }
/* la cinemática va con el reloj de verdad (en una compu lenta no se hace lenta); INS.k la apura en las pruebas */
let rT=0; function tick(){ const now=performance.now(), dt=Math.min(.12,rT?(now-rT)/1000:0)*(INS.k||1); rT=now; heapTick(dt); if(!INS.on) return; twTick(dt); const w=INS.wait; if(!w) return; w.t-=dt;
  if(w.f){ if(w.f()||w.t<=0) step(); return; } if(w.t<=0) step(); }

/* arranca sola en una partida nueva (en las pruebas, solo si se pide) */
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt);
    if(!INS.ran&&!INS.on&&!INS.stage&&started&&!TUT.done&&!TUT.bought&&!ZONE&&(!webd||force())){ INS.ran=1; heapMk(); run(llegada(),'llegada'); }
    tick(); }; }
/* E frente a la mesa: sacar las mantas */
const nearDesk=()=>!ZONE&&!placing&&Math.hypot(cam.p[0]-DESK[0],cam.p[2]-DESK[1])<1.85&&(-(DESK[0]-cam.p[0])*sin(cam.yaw)-(DESK[1]-cam.p[2])*cos(cam.yaw))>.2;
{ const ha=TYC.houseAct; TYC.houseAct=function(){ if(INS.stage==='mantas'&&!INS.on&&nearDesk()) return 'mantas'; return ha.call(TYC); };
  const hd=TYC.houseDo; TYC.houseDo=function(a){ if(a==='mantas'){ if(INS.stage==='mantas') run(impresora(),'impresora'); return true; } return hd.call(TYC,a); };
  TYC.lab.mantas=()=>'Sacar las mantas';
  const ob=objective; objective=function(){ if(INS.on) return ''; if(INS.stage==='mantas') return 'Destapá lo que hay arriba de la mesa'; return ob(); }; }
/* cuando Mora vuelve a buscar su maceta, también con subtítulo */
{ const sy=say; say=function(c,html,sec){ sy(c,html,sec); if(c&&c.sp&&c.sp.name===MORA.name&&!INS.on&&(!TUT.done||time<INS.subHasta)){ const t=String(html).replace(/<[^>]*>/g,'').trim(); if(t) moraSub(t,sec); } }; }
let msT=0; function moraSub(t,sec,who){ const e=INS.el; e.hidden=false; subShow(who||'mora',t); clearTimeout(msT); msT=setTimeout(()=>{ if(!INS.on){ subHide(); e.hidden=true; } },(sec||3)*1000); }
INS.subHasta=0;
{ const fd=finishTut; finishTut=function(){ fd(); INS.subHasta=time+8; setTimeout(()=>{ const c=CH.find(x=>x.sp&&x.sp.name===MORA.name); if(c) say(c,'¡Quedó hermosa! Marta estaría orgullosa. O celosa.',4); },900); }; }

/* ---------- teclas y toques: mientras corre, nada llega al juego ---------- */
{ const hk=ev=>{ if(!INS.on) return; ev.stopImmediatePropagation(); const k=ev.code||'';
    if(ev.target&&ev.target.closest&&ev.target.closest('#cin .sk')){ if(ev.type==='click') skip(); return; }
    if(ev.type==='keydown'){ ev.preventDefault(); if(ev.repeat) return; if(k==='Escape'){ skip(); return; }
      if((k==='Space'||k==='Enter'||k==='KeyE')&&INS.wait&&INS.wait.who&&INS.wait.t0-INS.wait.t>.35) INS.wait.t=0; }
    else if(ev.type==='pointerdown'){ if(INS.wait&&INS.wait.who&&INS.wait.t0-INS.wait.t>.35) INS.wait.t=0; }
    else if(ev.cancelable&&ev.type!=='touchstart') ev.preventDefault(); };
  for(const t of ['keydown','keyup','pointerdown','mousedown','mouseup','mousemove','click','dblclick','touchstart','wheel','contextmenu']) window.addEventListener(t,hk,{capture:true,passive:false});
  INS.el.querySelector('.sk').style.pointerEvents='auto'; }
INS.subtitle=(who,t,sec)=>{ if(!INS.on) moraSub(t,sec,/^mora$/i.test(who)?'mora':who); };
QUIEN.radio=['Radio','#ff5d73'];
INS.QUIEN=QUIEN;   // las escenas de misiones (escenas.js) suman a los suyos
/* para armar otras escenas con lo mismo (la del Comisario, en armas.js): run(generador, nombre), con skipF y endF propios */
INS.S={wait,line,until,move,camSet,pose,yawTo,subDur};   // ojo: INS.wait es la espera en curso
Object.assign(INS,{run,skip,step,llegada,impresora,heapMk,nearDesk,DESK,MORA,get TUT(){ return TUT; }});
}
