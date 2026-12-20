/* ============ la empresa: etapas, metas, ampliaciones y números (pestaña «Empresa» de la compu) ============ */
/* Pedido de Facu (diciembre 2026): «una experiencia entretenida creciendo con impresión 3D: organizarse, automatizar, sentir progreso;
   de la casa a una fábrica; la casa crece; nivel de la empresa con metas; números y gráficos; dificultad media».
   Cinco etapas: el cuarto → el fondo → el taller de al lado → la oficina de arriba → la fábrica de la manzana. Cada etapa tiene cuatro
   metas (con un premio cada una); con las cuatro cumplidas se puede pagar la obra que lleva a la etapa siguiente (obras.js; el fondo es la
   ampliación de siempre, TY.ampl). La pestaña muestra la etapa, las metas, la obra, la facturación de los últimos días y los números.
   Estado: TY.biz = {g: metas cumplidas, h: [{d, e, s, c, v}] un registro por día}. */
{
const EMP=window.__empresa={};
const B=()=>TY.biz||(TY.biz={g:{},h:[]});
const OB=()=>window.__obras;
const dur=id=>id==='ampl'?(TY.ampl|0):OB()?OB().st(id):0;
const housePr=()=>machN();
const ST=[
 {n:'El cuarto',d:'Una impresora, una cama y un sueño. El taller entra en tu pieza.',obra:'ampl',on:'El fondo',od:'Abrís la pared del fondo de la cocina, que siempre sonó hueca, y ponés en condiciones lo que haya detrás para muebles e impresoras (+4 impresoras). La obra tarda un día.',p:400,
  g:[['s1a','Entregá 6 pedidos',()=>TY.stats.sales,6,20],['s1b','Tené 2 impresoras andando',housePr,2,20],['s1c','Facturá $300 en total',()=>TY.stats.earn,300,25],['s1d','Llegá a 3 estrellas',()=>TY.rep,3,25]]},
 {n:'El fondo',d:'El patio de atrás ya es un ambiente más del taller.',obra:'lado',on:'El taller de al lado',od:'Comprás el baldío de al lado y levantás un taller de 8 × 8 m con cortina a la calle y puerta desde tu cuarto (+6 impresoras). Dos días de obra.',p:1200,
  g:[['s2a','Entregá 15 pedidos',()=>TY.stats.sales,15,30],['s2b','Tené 3 impresoras andando',housePr,3,30],['s2c','Contratá a alguien',()=>empN(),1,40],['s2d','Facturá $900 en total',()=>TY.stats.earn,900,40]]},
 {n:'El taller de al lado',d:'Ya no es un cuarto con impresoras: es un taller con cortina a la calle.',obra:'ofi',on:'La oficina de arriba',od:'Un primer piso sobre la casa y el taller, con escritorios y la pizarra de la empresa. La oficina atiende el teléfono: 20% más pedidos. Dos días de obra.',p:2000,
  g:[['s3a','Entregá 30 pedidos',()=>TY.stats.sales,30,50],['s3b','Tené 6 impresoras andando',housePr,6,50],['s3c','Sacá la habilitación municipal',()=>TY.lic?1:0,1,40],['s3d','Facturá $250 en un solo día',()=>Math.max(TY.stats.best,__DAY.earn),250,60]]},
 {n:'La oficina de arriba',d:'Oficina propia, cartel en el frente y teléfono que suena.',obra:'nave',on:'La fábrica de la manzana',od:'Le comprás la casa al vecino, se tira y se levanta una nave alta pegada al taller, con portón (+10 impresoras). Tres días de obra.',p:4500,
  g:[['s4a','Entregá 50 pedidos',()=>TY.stats.sales,50,80],['s4b','Tené 10 impresoras andando',housePr,10,80],['s4c','Tené 3 empleados',()=>empN(),3,80],['s4d','Completá 5 pedidos por mayor',()=>TY.stats.bulk,5,100]]},
 {n:'La fábrica de la manzana',d:'La cuadra es tuya: casa, taller, oficina y una nave con tu nombre.',
  g:[['s5a','Entregá 100 pedidos',()=>TY.stats.sales,100,150],['s5b','Tené 16 impresoras andando',housePr,16,150],['s5c','Facturá $600 en un solo día',()=>Math.max(TY.stats.best,__DAY.earn),600,200],['s5d','Llegá a 5 estrellas',()=>TY.rep,4.9,200]]}];
EMP.ST=ST; EMP.extra=[];   // secciones que suman otros módulos (equipo, línea de fábrica, clientes)
function stage(){ let i=0; for(;i<ST.length-1;i++){ if(dur(ST[i].obra)<2) break; } return i; }
EMP.stage=stage;
const gv=g=>{ try{ return +g[2]()||0; }catch(e){ return 0; } };
const gOk=g=>B().g[g[0]]||gv(g)>=g[3];
const allOk=i=>!!window.__pruebaEmp||ST[i].g.every(gOk);   // en la versión de prueba las metas no frenan las obras
EMP.allOk=allOk;

/* premios: cada meta se cobra una vez, apenas se cumple */
function checkGoals(quiet){ const b=B(), i=stage(); let n=0;
  for(let k=0;k<=i;k++) for(const g of ST[k].g) if(!b.g[g[0]]&&gv(g)>=g[3]){ b.g[g[0]]=1; n++; if(!quiet){ money+=g[4]; bump(); toast('Meta cumplida: '+g[1]+' · +$'+g[4],false,3600); sfx.coin&&sfx.coin(0); } }
  if(n&&!quiet&&allOk(i)&&ST[i].obra&&!dur(ST[i].obra)) setTimeout(()=>toast('¡Empresa lista para crecer! Mirá la pestaña Empresa de la compu',false,4200),1600);
  return n; }
setInterval(()=>{ if(started&&TUT.done&&!G.on) checkGoals(false); },1500);

/* ---------- comprar la obra ---------- */
EMP.build=function(){ const i=stage(), s=ST[i]; if(!s.obra||dur(s.obra)) return false; if(!allOk(i)){ toast('Te faltan metas de esta etapa',true,2400); sfx.no(); return false; }
  if(money<s.p){ toast('Te faltan $'+(s.p-money)+' para la obra',true,2600); sfx.no(); return false; }
  money-=s.p; bump(); __DAY.spent+=s.p;
  if(s.obra==='ampl'){ TY.ampl=1; TY.amplD=CLK.day+1; } else OB().start(s.obra);
  sfx.done&&sfx.done(); toast('Arrancó la obra: '+s.on+'. '+(s.obra==='ampl'?'Mañana está lista.':'Termina en '+OB().daysLeft(s.obra)+' días.'),false,4200); TYC.save&&TYC.save(1); return true; };
/* la ampliación del fondo ya no se compra en la Inmobiliaria: es la primera obra de la empresa */
{ const it=PANELS.inmo.items; PANELS.inmo.items=()=>it().filter(x=>!/Ampliar la casa/.test(x.n)); }

/* ---------- los números de cada día ---------- */
let SNAP=null;
{ const dc=TYC.dayCosts; TYC.dayCosts=function(){ const r=dc.apply(TYC,arguments); SNAP={d:CLK.day,e:__DAY.earn,s:__DAY.spent,c:(r.rent||0)+(r.luz||0)+(r.extra||0),v:__DAY.sales};
    const i=stage(), s=ST[i], ok=s.g.filter(gOk).length; r.rows.push(['Empresa: '+s.n,ok+'/4 metas',false]); return r; };
  const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.apply(TYC,arguments); if(SNAP&&SNAP.d===CLK.day-1){ const h=B().h; h.push(SNAP); if(h.length>30) h.splice(0,h.length-30); } SNAP=null; return r; }; }

/* ---------- la pestaña ---------- */
const money$=v=>(v<0?'-$':'$')+Math.abs(Math.round(v));
function chart(){ const h=B().h.slice(-10).concat([{d:CLK.day,e:__DAY.earn,s:__DAY.spent,c:0,v:__DAY.sales,hoy:1}]), W=520, Hh=150, pad=24;
  const mx=Math.max(50,...h.map(x=>x.e),...h.map(x=>x.s+x.c)), bw=(W-pad*2)/h.length;
  let s='<svg viewBox="0 0 '+W+' '+(Hh+28)+'" width="100%" style="display:block">';
  for(let k=0;k<=4;k++){ const y=8+Hh*(1-k/4); s+='<line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+y+'" y2="'+y+'" stroke="#15101f" stroke-opacity=".18" stroke-width="1.2" stroke-dasharray="4 4"/><text x="'+(pad-4)+'" y="'+(y+4)+'" font-size="10" font-weight="700" text-anchor="end" fill="#5b5470">'+Math.round(mx*k/4)+'</text>'; }
  const pts=[];
  h.forEach((x,i)=>{ const X=pad+i*bw, eh=Hh*x.e/mx, ch=Hh*(x.s+x.c)/mx, net=x.e-x.s-x.c;
    s+='<rect x="'+(X+bw*.14)+'" y="'+(8+Hh-eh)+'" width="'+(bw*.36)+'" height="'+eh+'" rx="1.5" stroke="#15101f" stroke-width="1.6" fill="'+(x.hoy?'#a8ece2':'#2ec4b6')+'"/>';
    s+='<rect x="'+(X+bw*.52)+'" y="'+(8+Hh-ch)+'" width="'+(bw*.3)+'" height="'+ch+'" rx="1.5" stroke="#15101f" stroke-width="1.6" fill="'+(x.hoy?'#ffc2cf':'#ff4d6d')+'"/>';
    s+='<text x="'+(X+bw/2)+'" y="'+(Hh+22)+'" font-size="10" font-weight="700" text-anchor="middle" fill="#15101f">'+(x.hoy?'hoy':'d'+x.d)+'</text>';
    pts.push((X+bw/2)+','+(8+Hh-Hh*Math.max(0,net)/mx)); });
  if(pts.length>1) s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#15101f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><polyline points="'+pts.join(' ')+'" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  return s+'</svg><div class="emleg"><span><i style="background:#2ec4b6"></i>Ingresos</span><span><i style="background:#ff4d6d"></i>Gastos</span><span><i style="background:#ffd23f;height:5px"></i>Ganancia</span></div>'; }
function html(){ const i=stage(), s=ST[i], b=B(), ok=s.g.filter(gOk).length;
  let h='<div class="po emp-top"><div class="poh"><span>Etapa '+(i+1)+' de '+ST.length+' · '+s.n+'</span><span>'+ok+'/4 metas</span></div><p>'+s.d+'</p><div class="emst">'+ST.map((x,k)=>'<i class="'+(k<i?'ok':k===i?'cur':'')+'" title="'+x.n+'">'+(k+1)+'</i>').join('<b></b>')+'</div></div>';
  h+='<div class="po"><div class="poh"><span>Metas de esta etapa</span><span>'+ok+'/4</span></div>'+s.g.map(g=>{ const v=gv(g), d=gOk(g), pc=Math.min(1,v/g[3]);
      return '<div class="emg'+(d?' ok':'')+'"><div><span>'+(d?'✔ ':'')+g[1]+'</span><span>'+(d?'premio cobrado':'+$'+g[4])+'</span></div><div class="bars"><i style="width:'+(pc*100).toFixed(0)+'%"></i></div><small>'+(g[3]<=5&&g[3]%1?v.toFixed(1):Math.floor(v))+' / '+g[3]+'</small></div>'; }).join('')+'</div>';
  if(s.obra){ const st=dur(s.obra), left=s.obra==='ampl'?Math.max(0,(TY.amplD||0)-CLK.day):OB().daysLeft(s.obra);
    h+='<div class="po'+(allOk(i)&&!st?' nw':'')+'"><div class="poh"><span>Próxima obra: '+s.on+'</span><span>$'+s.p+'</span></div><p>'+s.od+'</p><div class="pob">'+
      (st===1?'<button type="button" disabled>En obra: '+(left?'faltan '+left+' día'+(left>1?'s':''):'termina mañana')+'</button>':
       '<button type="button" data-x="empb"'+(allOk(i)&&money>=s.p?'':' disabled')+'>'+(allOk(i)?money>=s.p?'Arrancar la obra':'Te faltan $'+(s.p-money):'Cumplí las 4 metas')+'</button>')+'</div></div>'; }
  else h+='<div class="po"><div class="poh"><span>La manzana es tuya</span><span>★</span></div><p>Casa, taller, oficina y fábrica. Ahora: la línea de la fábrica, el turno noche y los clientes grandes.</p></div>';
  const H=b.h, last=H.slice(-7), sum=k=>last.reduce((a,x)=>a+x[k],0), net=last.reduce((a,x)=>a+x.e-x.s-x.c,0);
  h+='<div class="po emp-wide"><div class="poh"><span>Facturación de los últimos días</span><span>hoy '+money$(__DAY.earn)+'</span></div>'+chart()+'</div>';
  const tiles=[['Pedidos entregados',TY.stats.sales],['Impresoras andando',machN()+' / '+(TYC.uCap?TYC.uCap()+(PR.vis?1:0):'')],['Empleados',empN()],['Reputación',TY.rep.toFixed(1)+' ★'],['Mejor día',money$(Math.max(TY.stats.best,__DAY.earn))],
    ['Ganancia de la semana',money$(net)],['Ingresos de la semana',money$(sum('e'))],['Pedidos por mayor',TY.stats.bulk]];
  h+='<div class="po emp-wide"><div class="poh"><span>Números</span><span>día '+CLK.day+'</span></div><div class="emt">'+tiles.map(t=>'<div><small>'+t[0]+'</small><b>'+t[1]+'</b></div>').join('')+'</div></div>';
  for(const f of EMP.extra) try{ h+=f()||''; }catch(e){ console.error(e); }
  return h; }
EMP.html=html;
const TB=document.querySelector('#phone .phtabs');
const tab=document.createElement('button'); tab.type='button'; tab.id='ptEmp'; tab.dataset.pt='emp'; tab.textContent='Empresa'; tab.hidden=true;
{ const neg=$('ptNeg'); if(neg&&neg.nextSibling) TB.insertBefore(tab,neg.nextSibling); else TB.appendChild(tab); }
const pc=()=>!!(window.__pcx&&window.__pcx.on);
{ const dp=drawPhone; drawPhone=function(){ const want=phTab==='emp'&&pc()&&TUT.done; if(want) phTab='neg'; dp(); if(want) phTab='emp';
    tab.hidden=!(pc()&&TUT.done); const i=stage(); tab.innerHTML='Empresa'+(ST[i].obra&&allOk(i)&&!dur(ST[i].obra)?'<i>!</i>':'');
    if(want){ for(const b of TB.querySelectorAll('button')) b.classList.toggle('on',b===tab); $('phbody').innerHTML=html(); } else tab.classList.remove('on'); }; }
(window.__PCB=window.__PCB||{}).empb=()=>{ EMP.build(); };
EMP.open=function(){ TYC.modal('EMPRESA · '+ST[stage()].n,'<div class="emp-modal">'+html()+'</div>','Cerrar'); };

/* la pizarra de la oficina: la misma facturación, dibujada en la pared */
let PIZ=null;
EMP.piz=function(){ const O=OB()&&OB().OFI; if(!O) return; if(!PIZ){ PIZ=mkTex(512,210,(x,w,h)=>{ x.fillStyle='#f8f8f2'; x.fillRect(0,0,w,h); const i=stage(), s=ST[i];
      x.fillStyle='#15101f'; x.font='bold 22px '+FD; x.textAlign='left'; x.fillText('CAPA A CAPA · etapa '+(i+1)+': '+s.n,16,30);
      const H=B().h.slice(-10), mx=Math.max(50,...H.map(q=>q.e)); H.forEach((q,k)=>{ const bh=120*q.e/mx; x.fillStyle='#2ec46b'; x.fillRect(20+k*30,175-bh,18,bh); x.fillStyle='#3a3d4d'; x.font='11px '+FD; x.fillText('d'+q.d,20+k*30,192); });
      x.font='12px '+FD; s.g.forEach((g,k)=>{ x.fillStyle=gOk(g)?'#2a8a4a':'#b3202e'; x.fillText((gOk(g)?'✔ ':'○ ')+g[1],330,64+k*28,174); }); });
    quad(PIZ,[O.x0+.08,1.55,-1.2],[2.45,1.0],[0,PI/2,0]); } PIZ.draw&&PIZ.up&&PIZ.up(); };
{ const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.apply(TYC,arguments); if(OB()&&OB().has('ofi')) EMP.piz(); return r; };
  const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); TY.biz=TY.biz||{g:{},h:[]}; checkGoals(true); if(OB()&&OB().has('ofi')) EMP.piz(); }; }
setInterval(()=>{ if(OB()&&OB().has('ofi')&&OB().inOfi()&&PIZ&&PIZ.up) PIZ.up(); },5000);

{ const st=document.createElement('style'); st.textContent=`
#phbody .emp-wide,#phbody .emp-top{grid-column:1/-1}
.emst{display:flex;align-items:center;gap:5px;margin-top:8px}.emst i{font-style:normal;width:27px;height:27px;border-radius:50%;display:grid;place-items:center;background:var(--paper2);color:var(--gris);border:2px solid var(--ink);font:400 15px/1 var(--display)}
.emst i.ok{background:var(--lima);color:var(--ink)}.emst i.cur{background:var(--sun);color:var(--ink);box-shadow:2px 2px 0 var(--ink);transform:scale(1.15) rotate(-4deg)}.emst b{flex:1;height:4px;background:var(--ink);border-radius:2px;opacity:.25}
.emg{margin:6px 0 9px}.emg>div:first-child{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:600}.emg>div:first-child span:last-child{color:#127a4d;font-weight:700;white-space:nowrap}
.emg.ok>div:first-child span:first-child{color:#127a4d}.emg small{color:var(--gris);font-size:11px;font-weight:600}.emg .bars{margin-top:3px}.emg.ok .bars i{background:linear-gradient(#c5f2a0 0 40%,var(--lima) 40%)}
.emleg{display:flex;gap:14px;font-size:11.5px;font-weight:600;color:var(--ink);margin-top:3px}.emleg i{display:inline-block;width:13px;height:10px;border:1.5px solid var(--ink);border-radius:2px;margin-right:5px;vertical-align:middle}
.emt{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.emt div{background:var(--paper);border:2px solid var(--ink);border-radius:var(--r1);padding:6px 10px}.emt small{display:block;font-size:11px;font-weight:600;color:var(--gris)}.emt b{font:400 21px/1.1 var(--display);letter-spacing:.8px}
.emp-modal{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;max-height:60vh;overflow:auto;text-align:left}.emp-modal .emp-wide,.emp-modal .emp-top{grid-column:1/-1}.emp-modal .pob{display:none}
`; document.head.appendChild(st); }
}
