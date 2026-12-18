/* ============ La línea de la fábrica: automatizar a la vista ============
   Pedido de Facu (diciembre 2026): «línea de fábrica 3D». Con la fábrica de la manzana lista, en la pestaña Empresa se compra la
   línea por partes y se ve en la nave:
   1. Cinta y empaque: las impresoras de la fábrica que terminan una pieza la dejan en la cinta, viaja hasta la mesa de empaque y
      queda lista para el pedido (como si la despegaras vos). Las cajas se apilan al final.
   2. Brazo de carga: un brazo arranca la próxima pieza en cada impresora libre de la fábrica (con el filamento que haya).
   3. Control de calidad: un arco de control limpia y vuelve a arrancar las que fallan, y todas fallan 30% menos.
   Solo atiende las impresoras que están en la nave. Estado: TY.ln = {lv: 0-3, pk: piezas empacadas}. */
{
const LN=window.__linea={};
const S=()=>TY.ln||(TY.ln={lv:0,pk:0});
const OB=()=>window.__obras, EMPR=()=>window.__empresa;
const PARTS=[{n:'Cinta y empaque',p:1200,d:'Las impresoras de la fábrica dejan cada pieza en la cinta; llega a la mesa de empaque y queda lista para el pedido.'},
  {n:'Brazo de carga',p:2000,d:'Un brazo arranca la próxima pieza en cada impresora libre de la fábrica. Vos solo traés filamento.'},
  {n:'Control de calidad',p:2800,d:'Un arco de control limpia y vuelve a arrancar las impresoras que fallan, y en toda la empresa fallan 30% menos.'}];
LN.PARTS=PARTS;
const X0=-6.0, X1=.6, ZC=-15.65, YT=.82, W=.55;            // la cinta, a lo largo de la nave
const ok=()=>!!(OB()&&OB().has('nave'));
const inNave=f=>{ const N=OB().NAVE; return f.x>N.x0&&f.x<N.x1&&f.z>N.z0&&f.z<N.z1; };
const naveU=()=>ok()?FURN.filter(f=>f.u&&f.u.m&&inNave(f)):[];
LN.naveU=naveU;

/* lo fijo: la cinta, la mesa de empaque, el brazo y el arco (según lo comprado) */
function fixed(){ const lv=S().lv; if(!ok()||lv<1) return; const dk=C.dark, gr=hex('#3a3d4d'), mt=hex('#9aa3ad'), y=YT;
  box([(X0+X1)/2,y-.03,ZC],[X1-X0,.06,W],hex('#20232c'));                                        // la banda
  for(const s of [-1,1]) box([(X0+X1)/2,y+.02,ZC+s*(W/2+.03)],[X1-X0+.1,.1,.05],C.gold);       // barandas
  for(const x of [X0+.05,X1-.05]) box([x,y-.03,ZC],[.14,.14,W+.04],mt);                        // rodillos de las puntas
  for(let x=X0+.3;x<X1;x+=1.1) for(const s of [-1,1]) box([x,(y-.06)/2,ZC+s*(W/2-.04)],[.06,y-.06,.06],gr);
  box([(X0+X1)/2,.18,ZC],[X1-X0-.2,.04,W-.12],gr);
  // mesa de empaque con cajas plegadas y cinta de embalar
  const PX=X1+.5, MAD=hex('#b9782a'), MAD2=hex('#8f5a2a'); box([PX,.84,ZC],[.9,.06,.85],MAD); for(const dx of [-.4,.4]) for(const dz of [-.36,.36]) box([PX+dx,.42,ZC+dz],[.05,.84,.05],dk);
  box([PX,.3,ZC],[.85,.03,.8],MAD2); for(let i=0;i<4;i++) box([PX-.15,.34+i*.035,ZC+.1],[.5,.03,.4],C.card);
  box([PX+.25,.9,ZC-.25],[.12,.08,.12],hex('#c9a26a'));
  // tablero de la línea
  box([X0-.35,1.0,ZC-.55],[.08,1.0,.5],gr); box([X0-.3,1.2,ZC-.55],[.02,.35,.4],hex('#4cc9f0')); box([X0-.3,.9,ZC-.55],[.02,.08,.08],hex('#9be564'));
  if(lv>=2){ box([-2.7,.25,ZC-.62],[.5,.5,.5],gr); box([-2.7,.55,ZC-.62],[.34,.1,.34],C.gold); }
  if(lv>=3){ const xa=-.6; for(const s of [-1,1]) box([xa,.75,ZC+s*(W/2+.12)],[.12,1.5,.12],mt); box([xa,1.5,ZC],[.14,.14,W+.36],mt); box([xa,1.42,ZC],[.1,.03,W],hex('#9be564')); } }
OB().extraStatic.push(fixed);

/* lo que se mueve: tacos de la banda, piezas que viajan, cajas que se apilan, el brazo y la luz del arco */
let D=null;
function dyn(){ if(D||!ok()||S().lv<1) return; D={sl:[],pc:[],bx:[],arm:null,led:null}; const L=X1-X0;
  for(let i=0;i<22;i++) D.sl.push(node(scene,{g:'box',p:[X0+L*i/22,YT+.005,ZC],s:[.035,.012,W-.06],c:hex('#4a4f5e')}));
  for(let i=0;i<12;i++){ const k=i%6, r=Math.floor(i/6); D.bx.push(node(scene,{g:'box',p:[X1+1.32+(k%2)*.42,.17+Math.floor(k/2)*.31,ZC-.25+r*.5],s:[.38,.29,.38],c:C.card,vis:false})); } }
function dynLv(){ if(!D) return; const lv=S().lv;
  if(lv>=2&&!D.arm){ const b=node(scene,{p:[-2.7,.6,ZC-.62]}); D.armR=b; node(b,{g:'box',p:[0,.35,0],s:[.12,.7,.12],c:hex('#ff8c42')}); const a=node(b,{p:[0,.7,0]}); D.arm=a;
    node(a,{g:'box',p:[0,0,.32],s:[.1,.1,.64],c:hex('#ff8c42')}); node(a,{g:'box',p:[0,-.1,.64],s:[.16,.16,.08],c:C.dark}); }
  if(lv>=3&&!D.led) D.led=node(scene,{g:'box',p:[-.6,1.36,ZC],s:[.06,.03,W-.04],c:[.3,1,.4],unlit:1}); }
LN.spawn=function(u,fx){ if(!D) return; const o=u.order, x=Math.max(X0+.1,Math.min(X1-.4,fx==null?X0+.2:fx));
  const pr=o&&o.pr, n=node(scene,{g:pr?'p_'+pr.id:'box',p:[x,YT+.01,ZC],s:pr?[1.1,1.1,1.1]:[.12,.12,.12],c:hex(o&&o.col||'#ffd23f'),clip:1e3,lines:200});
  D.pc.push({n,x}); };
let T=0, armT=0;
function tickVis(dt){ if(!D) return; const L=X1-X0, sp=.45, t=performance.now()/1000;
  D.sl.forEach((s,i)=>{ s.p[0]=X0+((L*i/22+t*sp)%L); });
  for(const q of D.pc.slice()){ q.x+=sp*dt; q.n.p[0]=q.x; if(q.x>=X1+.1){ q.n.vis=false; const k=DL.indexOf(q.n); if(k>=0) DL.splice(k,1); const j=scene.kids.indexOf(q.n); if(j>=0) scene.kids.splice(j,1); D.pc.splice(D.pc.indexOf(q),1); S().pk++; } }
  const n=S().pk%13; D.bx.forEach((b,i)=>{ b.vis=i<n; });
  if(D.arm){ armT=Math.max(0,armT-dt); D.armR.r[1]=Math.sin(t*1.3)*.9+(armT>0?Math.sin(armT*9)*.3:0); D.arm.r[0]=-.25+Math.sin(t*2.1)*.15; }
  if(D.led){ const b=.55+.45*Math.sin(t*5); D.led.c=[.3*b,1*b,.4*b]; } }
/* lo que hace */
function work(){ const lv=S().lv; if(lv<1||!ok()) return;
  for(const f of naveU()){ const u=f.u;
    if(u.st==='done'){ LN.spawn(u,f.x); unitCollect(u); }
    else if(lv>=3&&u.st==='fail'){ u.st='idle'; u.order=null; }
    else if(lv>=2&&u.st==='idle'&&TUT.done){ if(TYC.autoRun(u,'La línea',1)) armT=1.2; } }
  phSig=''; }
LN.work=()=>work();
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return; dyn(); dynLv(); tickVis(dt); T-=dt; if(T<=0){ T=.6; work(); } }; }
{ const fk=TYC.failK; TYC.failK=function(){ return fk.call(TYC)*(S().lv>=3?.7:1); }; }

LN.buy=function(){ const s=S(), P=PARTS[s.lv]; if(!ok()||!P) return false; if(money<P.p){ toast('Te faltan $'+(P.p-money),true,2200); sfx.no&&sfx.no(); return false; }
  money-=P.p; bump(); __DAY.spent+=P.p; s.lv++; blocks(true); restatic(); dyn(); dynLv(); sfx.p('maquina_deja'); sfx.arregla(); toast('Línea de fábrica: '+P.n+' instalada',false,3200); TYC.save&&TYC.save(1); return true; };
/* lo que ocupa la línea no se puede pisar ni amueblar (lo que estaba ahí se corre) */
const BK=new Set();
function blocks(nudge){ const lv=S().lv, add=[]; if(!ok()) return;
  if(lv>=1&&!BK.has(1)){ BK.add(1); add.push(OB().blk([X0-.45,X1+1.0,ZC-.48,ZC+.48]),OB().blk([X0-.45,X0-.2,ZC-.85,ZC-.25]),OB().blk([X1+1.05,X1+1.95,ZC-.5,ZC+.5])); }
  if(lv>=2&&!BK.has(2)){ BK.add(2); add.push(OB().blk([-3.0,-2.4,ZC-.92,ZC-.4])); }
  if(add.length){ if(nudge) OB().nudge(add); NAV.G={}; NAV.S={}; } }
{ const ap=TYC.apply; TYC.apply=function(sv){ ap.apply(TYC,arguments); if(S().lv>=1&&ok()){ blocks(false); restatic(); } }; }

/* la sección de la pestaña Empresa */
LN.html=function(){ if(!ok()) return ''; const s=S(), U=naveU(), P=PARTS[s.lv];
  let h='<div class="po emp-wide'+(P&&money>=P.p?' nw':'')+'"><div class="poh"><span>Línea de fábrica</span><span>'+s.lv+'/3'+(s.pk?' · '+s.pk+' empacadas':'')+'</span></div>';
  h+='<div class="lnp">'+PARTS.map((x,i)=>'<div class="'+(i<s.lv?'ok':i===s.lv?'cur':'')+'"><b>'+(i<s.lv?'✔ ':'')+x.n+'</b><small>'+x.d+'</small>'+(i===s.lv?'<button type="button" data-x="lnb"'+(money>=x.p?'':' disabled')+'>'+(money>=x.p?'Instalar · $'+x.p:'Te faltan $'+(x.p-money))+'</button>':i>s.lv?'<small>$'+x.p+'</small>':'')+'</div>').join('')+'</div>';
  h+='<p class="eqtip">'+(U.length?'En la nave hay '+U.length+' impresora'+(U.length>1?'s':'')+': '+U.filter(f=>f.u.st==='print').length+' imprimiendo.':'Poné impresoras en la nave (con la grilla, desde el inventario): la línea atiende solo las de la fábrica.')+'</p>';
  return h+'</div>'; };
EMPR().extra.unshift(LN.html);
(window.__PCB=window.__PCB||{}).lnb=()=>{ LN.buy(); };

{ const st=document.createElement('style'); st.textContent=`
.lnp{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:6px} .lnp>div{display:flex;flex-direction:column;gap:3px;padding:6px 9px;border:2px solid var(--ink);border-radius:var(--r1);background:var(--paper)}
.lnp>div.ok{background:#e2f7d2} .lnp>div.cur{box-shadow:3px 3px 0 var(--sun),0 0 0 2px var(--sun)} .lnp small{font-size:11px;font-weight:600;color:var(--gris)} .lnp button{margin-top:4px;font-size:12px;padding:4px 8px}`; document.head.appendChild(st); }
}
