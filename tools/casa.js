/* ============ la casa a tu gusto: inventario, muebles con efecto y goteras con la lluvia ============ */
{
/* ---------- muebles nuevos (se compran en la Tienda de la compu) ---------- */
FDEF.push(
 {id:'radio',short:'la radio',name:'Radio PÏBA',desc:'Prendela con E: música tranquila en el taller. Prendida, confort +2.',price:40,w:.5,d:.34,comfort:0,radio:1,col:'#ff8c42',parts:MUEB.radio},
 {id:'ventilador',short:'el ventilador',name:'Ventilador VIENTØ',desc:'De pie. Con la ola de calor las impresoras fallan menos. Confort +1.',price:35,w:.46,d:.46,comfort:1,fan:1,col:'#4cc9f0',parts:MUEB.ventilador},
 {id:'tablero',short:'el tablero de herramientas',name:'Tablero de herramientas TÄLLER',desc:'Con todo a mano: sellar goteras cuesta la mitad y es más fácil. Confort +1.',price:50,w:1.0,d:.4,comfort:1,tools:1,col:'#3a6ea5',parts:MUEB.tablero},
 {id:'seco',short:'el deshumidificador',name:'Deshumidificador SËCO',desc:'Cuando llueve, el filamento no chupa humedad: las impresoras fallan menos. Confort +1.',price:70,w:.4,d:.32,comfort:1,dry:1,col:'#f4f0dc',parts:MUEB.seco},
 {id:'potus',short:'el potus',name:'Potus TREPÄ',desc:'Uno de verdad. Lo regás cuando te acordás y aguanta igual. Confort +2.',price:20,w:.44,d:.44,comfort:2,col:'#3ddc97',parts:MUEB.potus});

/* ---------- inventario: lo que guardás sale de la casa y queda en la compu ---------- */
const INVS=()=>TY.ginv||(TY.ginv={});
const canStore=o=>{ const d=o.def; if(d.unit||d.fixed) return 0; if(d.bed&&FURN.filter(f=>f.def.bed).length<2) return -1; return 1; };
function storePlace(){ if(!placing||placing.isNew) return; const o=placing.obj, k=canStore(o);
  if(k<=0){ toast(k<0?'Sin cama no hay dónde dormir: comprá otra antes de guardar esta':'Esto no se guarda',true,2600); sfx.no(); return; }
  INVS()[o.def.id]=(INVS()[o.def.id]||0)+1; placing=null; rmFurn(o); setComf(); sfx.place(); toast('Guardaste '+o.def.short+': la sacás desde la compu (Inventario)',false,3200); TYC.save&&TYC.save(1); }
function takeOut(id){ const d=FDEF.find(x=>x.id===id); if(!d||!INVS()[id]) return; if(ZONE||inTall()){ toast('Lo guardado se saca adentro de tu casa',true); return; } if(placing) return;
  INVS()[id]--; if(!INVS()[id]) delete INVS()[id]; togglePhone(false); const o=mkFurn(d,cam.p[0],cam.p[2],0); placing={obj:o,isNew:true,inv:1,ok:false}; sfx.p('caja_agarra'); }
{ const cp=cancelPlace; cancelPlace=function(){ if(placing&&placing.inv){ const o=placing.obj; INVS()[o.def.id]=(INVS()[o.def.id]||0)+1; placing=null; rmFurn(o); setComf(); sfx.p('caja_deja',{v:.6}); return; } return cp(); }; }
window.__invLab=K=>placing&&!placing.isNew&&canStore(placing.obj)>0?K('B')+'Guardar en el inventario':null;
addEventListener('keydown',e=>{ if(e.code==='KeyB'&&!e.repeat&&placing&&!placing.isNew&&!(window.__menu&&window.__menu.MNU.open)){ e.preventDefault(); storePlace(); } });
$('mv').addEventListener('click',e=>{ if(placing&&!placing.isNew){ e.stopImmediatePropagation(); storePlace(); } },true);
const icoOf=d=>'<span class="sw" style="background:'+d.col+'"></span>';
window.__inv={ html(){ const S=INVS(), ks=Object.keys(S).filter(k=>S[k]>0);
    const top='<div class="po"><div class="poh"><span>Inventario</span><span>'+(n=>n===1?'1 cosa':n+' cosas')(ks.reduce((a,k)=>a+S[k],0))+'</span></div><p>Para guardar algo: acercate, apretá F para moverlo y después '+(isTouch?'tocá «Guardar en el inventario»':'B')+'. Las impresoras se guardan aparte, desde la Tienda.</p></div>';
    if(!ks.length) return top+'<p class="phe">No tenés nada guardado. La casa entera está a la vista.</p>';
    return top+ks.map(k=>{ const d=FDEF.find(x=>x.id===k); if(!d) return ''; const eff=/confort|paciencia/i.test(d.desc)?'':[d.comfort?'Confort +'+d.comfort:'',d.pat?'Paciencia +'+Math.round(d.pat*100)+'%':''].filter(Boolean).join(' · ');
      return '<div class="po"><div class="poh"><span>'+icoOf(d)+d.name+'</span><span>×'+S[k]+'</span></div><p>'+d.desc+(eff?' <b>'+eff+'</b>':'')+'</p><div class="pob"><button type="button" data-x="inv" data-v="'+k+'">Sacar y ubicar</button></div></div>'; }).join(''); },
  store:storePlace, take:takeOut };
window.__PCB=window.__PCB||{}; window.__PCB.inv=v=>takeOut(v);

/* ---------- efectos de los muebles nuevos ---------- */
const has=k=>FURN.some(f=>f.def[k]&&!(placing&&placing.obj===f&&placing.isNew));
const radioF=()=>FURN.find(f=>f.def.radio&&!(placing&&placing.obj===f));
{ const fk=TYC.failK; TYC.failK=()=>fk()*(TY.ev==='calor'&&!REFO.aire&&has('fan')?.75:1)*(WX.r>.2&&has('dry')?.8:1)*Math.pow(1.12,LK.open()); }
{ const f0=fx; fx=function(){ const e=f0(), k=(TY.radio&&radioF()?2:0)-LK.open(); if(!k) return e; const c=e.comfort+k, m=moodOf(c);
    return Object.assign(e,{comfort:c,mood:m,moodN:MOODS[m][1],tipP:clamp(c*.04,0,.75),tipPct:.3+clamp(c*.012,0,.3)}); }; }

/* ---------- goteras: con lluvia aparecen agujeros en el techo; balde, vaciar y sellar ---------- */
REFS.push({id:'techo',n:'Impermeabilizar el techo',d:'Membrana nueva arriba: con lluvia no aparecen más goteras. +1 de confort.',p:120,c:1});
MGK.sellar={t:'Sellá la gotera',w:.2,pw:.05,v:1.3,to:3}; MGK.sellar2={t:'Sellá la gotera',w:.28,pw:.07,v:1.05,to:3.4};
const LK={T:40,N:0,
  list:()=>TY.lk||(TY.lk=[]),
  open:()=>(TY.lk||[]).filter(l=>!l.b||l.f>=1).length,
  free(x,z){ if(Math.abs(x)>X-.35||Math.abs(z)>ZR-.35) return false; const r=[x-.25,x+.25,z-.25,z+.25];
    for(const b of BLOCK) if(ovl(r,b)) return false; for(const b of KEEP) if(ovl(r,b)) return false; for(const f of FURN) if(!f.def.flat&&ovl(r,f.rect)) return false;
    if(Math.hypot(x+1.05,z+.25)<.6) return false; for(const l of LK.list()) if(Math.hypot(l.x-x,l.z-z)<.9) return false; return true; },
  spawn(){ for(let i=0;i<60;i++){ const x=(Math.random()*2-1)*(X-.4), z=(Math.random()*2-1)*(ZR-.4); if(LK.free(x,z)){ LK.list().push({id:++LK.N+Date.now()%1e5,x:+x.toFixed(2),z:+z.toFixed(2),b:0,f:0,p:0,t:Math.random()*3}); sfx.p('gota'); toast('Empezó a gotear el techo. Poné un balde o sellala',true,3800); return true; } } return false; } };
const lkN=[];
function lkNodes(i){ if(lkN[i]) return lkN[i]; const g=node(scene,{p:[0,0,0]}), w=hex('#4cc9f0');
  const n={g, drop:node(g,{g:'sph',p:[0,1,0],s:[.04,.07,.04],c:w,ol:0}), ring:node(g,{g:'cyl',p:[0,.01,0],s:[.1,.002,.1],c:w,ol:0}),
    pud:node(g,{g:'cyl',p:[0,.014,0],s:[.2,.003,.2],c:hex('#3a6ea5'),ol:0}), stain:node(g,{g:'cyl',p:[0,H-.006,0],s:[.42,.004,.42],c:hex('#6b5a3a'),ol:0}),
    bk:node(g,{g:'bucket',p:[0,.15,0],s:[.3,.3,.3],c:hex('#b8c0d8')}), wat:node(g,{g:'cyl',p:[0,.1,0],s:[.25,.004,.25],c:w,ol:0})};
  return lkN[i]=n; }
function lkTick(dt){ const L=LK.list(), rain=WX.r;
  if(started&&TUT.done&&!REFO.techo&&rain>.25){ LK.T-=dt*rain; if(LK.T<=0){ LK.T=50+Math.random()*80; if(L.length<3) LK.spawn(); } }
  for(let i=0;i<Math.max(L.length,lkN.length);i++){ const l=L[i];
    if(!l){ if(lkN[i]) lkN[i].g.vis=false; continue; }
    const n=lkNodes(i); n.g.vis=true; n.g.p[0]=l.x; n.g.p[2]=l.z; n.bk.vis=!!l.b; n.wat.vis=!!l.b&&l.f>.05;
    const sp=.35+rain*1.6; l.t+=dt*sp; if(l.b&&rain>.05) l.f=Math.min(1,l.f+dt*rain/220);
    if(!l.b||l.f>=1) l.p=Math.min(1,l.p+dt*(rain>.05?rain/90:0)); else l.p=Math.max(0,l.p-dt/400); if(rain<.05) l.p=Math.max(0,l.p-dt/600);
    n.wat.p[1]=.02+.24*l.f; n.wat.s[0]=n.wat.s[2]=.2+.06*l.f; n.pud.vis=l.p>.02; n.pud.s[0]=n.pud.s[2]=.12+.5*l.p;
    const fl=l.b?.02+.25*l.f:.01, c=l.t%2.4;
    if(c<.6){ const q=c/.6; n.drop.vis=true; n.drop.p[1]=H-.02-(H-.02-fl)*q*q; n.ring.vis=false; }
    else if(c<1){ const q=(c-.6)/.4; if(n.drop.vis){ n.drop.vis=false; if(Math.hypot(cam.p[0]-l.x,cam.p[2]-l.z)<3) sfx.p(l.b?'gota_balde':'gota',{at:[l.x,.2,l.z]}); } n.ring.vis=true; n.ring.p[1]=fl+.002; n.ring.s[0]=n.ring.s[2]=.05+.22*q; }
    else { n.drop.vis=false; n.ring.vis=false; } }
  const off=ZONE||inTall(); for(const n of lkN) if(n&&off) n.g.vis=false; }
sfx.drip2=()=>sfx.p('gota_balde');
function lkNear(){ if(ZONE||placing||!TUT.done||inTall()) return null; let b=null, bd=.85; for(const l of LK.list()){ const d=Math.hypot(cam.p[0]-l.x,cam.p[2]-l.z); if(d<bd){ bd=d; b=l; } } return b; }
let LKA=null;
const sealP=()=>has('tools')?6:12;
{ const ha=TYC.houseAct; TYC.houseAct=function(){ const a=ha.call(TYC); if(a!==undefined&&!(a==='refix'&&lkNear())) return a;
    if(radioNear()) return 'radio';
    LKA=lkNear(); if(!LKA) return undefined; if(!LKA.b) return 'lkb'; if(LKA.f>=.6) return 'lke'; return 'lkf'; };
  const hd=TYC.houseDo; TYC.houseDo=function(a){
    if(a==='radio'){ TY.radio=TY.radio?0:1; setComf(); sfx.p('radio_on',{r:TY.radio?1:.8}); toast(TY.radio?'Radio prendida: «FM Capa, la que suena en los talleres».':'Radio apagada. Se escucha la impresora, que también tiene su ritmo.',false,2600); return true; }
    const l=LKA; if(!l||!['lkb','lke','lkf'].includes(a)) return hd.call(TYC,a);
    if(a==='lkb'){ l.b=1; l.f=0; l.p=Math.max(0,l.p-.3); sfx.p('escudo_imp',{r:.8}); toast('Balde puesto. Ploc, ploc: es lo que hay',false,2200); setComf(); return true; }
    if(a==='lke'){ l.f=0; sfx.p('balde_vacia'); toast('Balde vaciado en la pileta',false,1800); return true; }
    if(a==='lkf'){ const p=sealP(); if(money<p){ sfx.no(); toast('Te faltan $'+(p-money)+' para la membrana',true,2200); return true; } money-=p; bump(); __DAY.spent+=p;
      mgOpen(has('tools')?'sellar2':'sellar',r=>{ if(!r){ toast('Se despegó el parche. Probá de nuevo (la membrana ya la gastaste)',true,3000); return; }
        const i=LK.list().indexOf(l); if(i>=0) LK.list().splice(i,1); setComf(); sfx.done(); toast(r===2?'Sellada perfecta. Ni una gota':'Sellada. Por ahora aguanta',false,2600); TYC.save&&TYC.save(1); });
      return true; }
    return true; };
  Object.assign(TYC.lab,{radio:()=>TY.radio?'Apagar la radio':'Prender la radio',lkb:()=>'Poner un balde abajo de la gotera',lke:()=>'Vaciar el balde',lkf:()=>'Sellar la gotera · $'+sealP()+(LKA&&LKA.b&&LKA.f>.3?' (el balde está por la mitad)':'')}); }
function radioNear(){ const r=radioF(); if(!r||ZONE||placing) return false; const q=r.rect, dx=Math.max(q[0]-cam.p[0],0,cam.p[0]-q[1]), dz=Math.max(q[2]-cam.p[2],0,cam.p[2]-q[3]); return Math.hypot(dx,dz)<.7&&!lkNear(); }

/* ---------- cada cuadro: goteras, aspas del ventilador, luz de la radio ---------- */
{ const ar=animRoom; animRoom=function(dt){ ar(dt); lkTick(dt);
    for(const f of FURN){ if(f.def.fan) for(const n of f.ns){ if(n.blade) n.r[2]=time*14+(n.blade===2?PI/2:0); }
      if(f.def.radio) for(const n of f.ns) if(n.led) n.c=hex(TY.radio?'#3ddc97':'#2b2d42'); }
    const r=radioF(); window.__radio=TY.radio&&r&&!ZONE?[r.x,r.z]:null; }; }
window.__casa={_proj:(a,b,c)=>proj(a,b,c),_node:node,_hex:hex,_scene:scene,LK,lkN,lkTick,lkNear,radioNear,has,get TY(){return TY;},get WX(){return WX;},get placing(){return placing;},grab:grabFurn,cancel:()=>cancelPlace(),act:a=>TYC.houseDo(a),get money(){return money;},set money(v){money=v;},TUT,FURN,cam,get comfort(){return fx().comfort;},failK:()=>TYC.failK(),get REFO(){return REFO;},houseAct:()=>TYC.houseAct()};
}

/* ---------- trastos del principio: cajas de pizza, cajas de la mudanza y el balde ---------- */
/* Pedido de Facu: «estas cosas están desde el comienzo y no se las puede sacar». Se sacan con E (gratis) y no vuelven;
   el balde se va arreglando la gotera del techo, desde cerca y sin tener que mirarlo de frente. */
{ const TRQ=window.__TRQ={pizza:0,cajas:0};
  const TRS=[{id:'pizza',x:-.75,z:.55,r:.75,b:2,lab:'Tirar las cajas de pizza',msg:'Cajas de pizza al tacho. La de muzza de anteayer también, con dolor.'},
             {id:'cajas',x:2.24,z:.11,r:.85,b:3,lab:'Desarmar las cajas de la mudanza',msg:'Cajas desarmadas y al reciclaje. Ya vivís acá, oficialmente.'}];
  const BL0=BLOCK.map(b=>b.slice());
  function trSync(){ const t=TY.trq||{}; let ch=0;
    for(const r of TRS){ const v=t[r.id]?1:0; if(TRQ[r.id]===v) continue; TRQ[r.id]=v; ch=1; const b=BLOCK[r.b]; if(v){ b[0]=b[1]=b[2]=b[3]=99; } else BL0[r.b].forEach((x,i)=>b[i]=x); }
    if(ch){ NAV.G={}; NAV.S={}; restatic(); } }
  let TRN=null;
  function trNear(){ if(!started||ZONE||placing||inTall()) return null; let best=null, bd=1e9;
    for(const r of TRS){ if(TRQ[r.id]) continue; const dx=r.x-cam.p[0], dz=r.z-cam.p[2], d=Math.hypot(dx,dz); if(d>r.r+.45) continue;
      const fw=(-dx*sin(cam.yaw)-dz*cos(cam.yaw))/Math.max(d,.01); if(d>.5&&fw<.25) continue; if(d<bd){ bd=d; best=r; } }
    return best; }
  /* el balde: cerca, la gotera se arregla aunque no lo estés mirando de frente */
  const balde=()=>!ZONE&&!placing&&TUT.done&&!inTall()&&!REFO.gotera&&Math.hypot(cam.p[0]+1.05,cam.p[2]+.25)<.95;
  const ha=TYC.houseAct; TYC.houseAct=function(){ TRN=trNear(); if(TRN&&!placing) return 'trq';
    const a=ha.call(TYC); if(a!==undefined) return a; if(balde()){ FIXN='gotera'; return 'refix'; } return undefined; };
  const hd=TYC.houseDo; TYC.houseDo=function(a){ if(a!=='trq') return hd.call(TYC,a); const r=TRN||trNear(); if(!r) return true;
    (TY.trq||(TY.trq={}))[r.id]=1; trSync(); setComf(); sfx.p('caja_agarra'); sfx.p('caja_deja',{d:.35,r:.9}); toast(r.msg,false,2600); TYC.save&&TYC.save(1); return true; };
  TYC.lab.trq=()=>TRN?TRN.lab:'';
  const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); trSync(); };
  window.__trq={TRS,trSync,trNear,get TRQ(){ return TRQ; }}; }
