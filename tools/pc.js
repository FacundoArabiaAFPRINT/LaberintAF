/* ============ la compu del taller: pedidos, web, tienda, negocio e inventario. El celular queda para misiones y mensajes ============ */
/* La compu usa la misma pantalla del celular (así todos los botones de pedidos y de la tienda siguen andando igual),
   pero con forma de monitor y otras pestañas. Se abre con E frente a la compu, y se apaga sola si te alejás. */
{
const PCX=window.__pcx={on:0,t:0};
/* la compu viene con la casa: no se compra, no se vende y no se guarda */
const PCD=FDEF.find(d=>d.id==='compu');
if(PCD){ PCD.start=1; PCD.fixed=1; PCD.desc='La compu del taller. Acá llegan los pedidos y se compra todo.'; }
function pcPlace(){ if(!PCD||FURN.some(f=>f.def.pc)) return; const o=mkFurn(PCD,0,0,0); let best=null, bd=1e9;
  for(const rot of [0,1,2,3]) for(let x=-2.3;x<=2.3;x+=.1) for(let z=-1.9;z<=1.9;z+=.1){ o.x=x; o.z=z; o.rot=rot; setRect(o); if(!canPlace(o)) continue;
    const r=o.rect, wall=Math.min(r[0]+X,X-r[1],r[2]+ZR,ZR-r[3]), back=rot===0?r[2]+ZR:rot===2?ZR-r[3]:rot===1?r[0]+X:X-r[1], d=wall*3+back*4+Math.hypot(x-1.2,z-.4)*.4;
    if(d<bd){ bd=d; best=[x,z,rot]; } }
  if(best){ o.x=best[0]; o.z=best[1]; o.rot=best[2]; } else { o.x=-1.0; o.z=1.6; o.rot=2; } setRect(o); o.g.p[0]=o.x; o.g.p[2]=o.z; o.g.r[1]=o.rot*PI/2; }
/* la compu mira al cuarto: con el giro 1 el frente da a +X y con el 3 a -X (antes estaban al revés y quedaba con la pantalla contra la pared).
   En las partidas que ya la tenían de espaldas al cuarto, se da vuelta sola si entra. */
const pcFrente=o=>{ const r=o.rect; return [r[3]<ZR?ZR-r[3]:0, r[1]<X?X-r[1]:0, r[2]+ZR, r[0]+X][o.rot]; };
const pcAtras=o=>{ const r=o.rect; return [r[2]+ZR, r[0]+X, ZR-r[3], X-r[1]][o.rot]; };
function pcFix(){ const o=FURN.find(f=>f.def.pc); if(!o||placing&&placing.obj===o) return; if(!(pcFrente(o)<.35&&pcAtras(o)>pcFrente(o)+.3)) return;
  const r0=o.rot; o.rot=(o.rot+2)%4; setRect(o); if(!canPlace(o)){ o.rot=r0; setRect(o); return; } o.g.r[1]=o.rot*PI/2; }
window.__pcFix=()=>{ pcFix(); const o=FURN.find(f=>f.def.pc); return o?{rot:o.rot,frente:+pcFrente(o).toFixed(2),atras:+pcAtras(o).toFixed(2)}:null; };
pcPlace();
{ const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); pcPlace(); pcFix(); }; }
/* los pedidos web empiezan después del tutorial */
{ const wt=webTick; webTick=function(dt){ if(!TUT.done) WEB.t=Math.max(WEB.t,12); return wt(dt); }; }
/* la compu no se guarda ni se vende */
{ const sp=sellPlace; sellPlace=function(){ if(placing&&placing.obj.def.fixed){ toast('La compu no se vende: es donde llega todo',true,2400); sfx.no(); return; } return sp(); }; }

/* ---------- las pestañas ---------- */
const TB=document.querySelector('#phone .phtabs');
const mkTab=(id,pt,txt)=>{ const b=document.createElement('button'); b.type='button'; b.id=id; b.dataset.pt=pt; b.textContent=txt; b.hidden=true; TB.appendChild(b); return b; };
const T={ped:$('ptPed'),tie:$('ptTie'),neg:$('ptNeg'),web:mkTab('ptWeb','web','Web'),inv:mkTab('ptInv','inv','Inventario'),mis:mkTab('ptMis','mis','Misiones'),msg:mkTab('ptMsg','msg','Mensajes')};
const PCT=['ped','web','tie','neg','inv'], PHT=['mis','msg'];
const isMis=t=>/^(Misiones|Encargos|AF PRINT|Historia|Marta)/i.test(t);
function negCards(){ const d=document.createElement('div'); d.innerHTML=TYC.negHTML(); const all=[...d.children], mis=[], rest=[];
  for(const e of all){ const h=e.querySelector('.poh span'); (h&&isMis(h.textContent.trim())?mis:rest).push(e.outerHTML); } return {mis:mis.join(''),rest:rest.join('')}; }
function webHTML(){ const busy=P.state!=='idle', L=WEB.list;
  const top='<div class="po"><div class="poh"><span>Tienda online</span><span>$'+WEB.paid+' cobrado</span></div><p>Compras de gente que no conocés. Se imprimen, se embalan en la mesa de empaquetado y se dejan en el canasto del correo. En el canasto: '+WEB.box.length+'.</p></div>';
  if(!L.length) return top+'<p class="phe">No hay pedidos web por ahora. Van llegando solos.</p>';
  return top+L.map(o=>{ const st=o.state, nm=o.pr.name.replace(/^(unas|unos|una|un) /,''), left=Math.max(0,Math.ceil(o.left));
    const btn=st==='new'?(busy?'<button type="button" disabled>Impresora ocupada</button>':'<button type="button" data-x="webp" data-v="'+o.id+'">Mandar a imprimir</button>')+'<button type="button" class="alt" data-x="webx" data-v="'+o.id+'">Rechazar</button>':
      '<button type="button" disabled>'+(st==='printing'?'Imprimiendo':st==='printed'?'Lista: embalala':'En tus manos: al correo')+'</button>';
    return '<div class="po'+(st==='new'?' nw':'')+'"><div class="poh"><span><span class="sw" style="background:'+o.col+'"></span>#'+o.id+' · '+nm+'</span><span>$'+o.price+'</span></div><p>Compra de '+o.nick+' · vence en '+left+' s</p><div class="bars"><i style="width:'+(o.left/o.max*100).toFixed(1)+'%"></i></div><div class="pob">'+btn+'</div></div>'; }).join(''); }
const dp=drawPhone;
drawPhone=function(){ const pc=!!PCX.on, show={ped:pc,tie:pc,neg:pc&&TUT.done,web:pc&&TUT.done&&CLK.day>=2,inv:pc&&TUT.done,mis:!pc,msg:!pc};
  if(!show[phTab]) phTab=pc?(TUT.bought?'ped':'tie'):'mis';
  const fix=()=>{ for(const k in T){ T[k].hidden=!show[k]; T[k].classList.toggle('on',phTab===k); }
    const nw=WEB.list.filter(o=>o.state==='new').length; T.web.innerHTML='Web'+(nw?'<i>'+nw+'</i>':'');
    const un=window.__dlg?window.__dlg.unread():0; T.msg.innerHTML='Mensajes'+(un?'<i>'+un+'</i>':''); };
  const B=$('phbody');
  if(phTab==='ped'||phTab==='tie'){ dp(); fix(); return; }
  fix();
  if(phTab==='neg'){ B.innerHTML=negCards().rest; return; }
  if(phTab==='web'){ B.innerHTML=webHTML(); return; }
  if(phTab==='inv'){ B.innerHTML=window.__inv?window.__inv.html():''; return; }
  if(phTab==='mis'){ const m=TUT.done?negCards().mis:''; B.innerHTML=m||'<p class="phe">Todavía no hay misiones. Arrancá con el taller: los pedidos y la tienda están en la compu.</p>'; return; }
  if(phTab==='msg'){ if(window.__dlg){ if(phOpen) window.__dlg.seen(); B.innerHTML=window.__dlg.html(); fix(); } return; } };
/* botones propios (data-x): van antes que los del celular */
const PCB=window.__PCB=window.__PCB||{};
PCB.webp=v=>{ webPrint(+v); };
PCB.webx=v=>{ const o=WEB.list.find(x=>x.id===+v); if(o&&o.state==='new') cancelWeb(o); };
$('phone').addEventListener('click',e=>{ const b=e.target.closest('button[data-x]'); if(!b) return; e.stopPropagation(); audioInit(); const f=PCB[b.dataset.x]; if(f) f(b.dataset.v,b); phSig=''; if(phOpen) drawPhone(); },true);

/* ---------- abrir y cerrar ---------- */
const tp=togglePhone;
togglePhone=function(v){ const pcWant=PCX.want; PCX.want=0; if(!pcWant&&!(v===true&&PCX.on)) PCX.on=0; tp(v);
  if(!phOpen){ PCX.on=0; document.body.classList.remove('pcm'); $('phx').textContent='Bloquear'; return; }
  document.body.classList.toggle('pcm',!!PCX.on); $('phx').textContent=PCX.on?'Apagar la pantalla':'Bloquear';
  if(PCX.on){ if(!PCT.includes(phTab)) phTab=TUT.bought?'ped':'tie'; if(!TUT.bought) phTab='tie'; else if(PH.list.some(o=>o.state==='new'||o.state==='bid')) phTab='ped'; }
  else phTab=window.__dlg&&window.__dlg.pending()?'msg':'mis';
  phSig=''; drawPhone(); };
function pcOpen(){ if(!started) return; PH.hint=1; if(phOpen&&PCX.on) return; PCX.on=1; PCX.want=1; if(phOpen){ document.body.classList.add('pcm'); $('phx').textContent='Apagar la pantalla'; if(!PCT.includes(phTab)) phTab=TUT.bought?'ped':'tie'; phSig=''; drawPhone(); sfx.p('compu_on'); } else { togglePhone(true); sfx.p('toque'); } }
window.__pcOpen=pcOpen;
window.__pcNear=()=>!ZONE&&nearPC();
TYC.lab.pc=()=>'Usar la compu';
/* si te alejás, la pantalla se apaga; si hay algo nuevo, la de la compu titila */
setInterval(()=>{ if(PCX.on&&phOpen&&(ZONE||!nearPC())) togglePhone(false);
  if(phOpen&&((PCX.on&&phTab==='web')||phTab==='msg')){ const sg=phTab+'|'+WEB.list.map(o=>o.id+o.state+Math.ceil(o.left)).join(',')+'|'+(window.__dlg?window.__dlg.sig():''); if(sg!==PCX.sig){ PCX.sig=sg; drawPhone(); } } },500);

/* ---------- estilos: el celular hecho monitor ---------- */
{ const st=document.createElement('style'); st.textContent=`
#shopb{display:none!important}
body.pcm #phone{left:50%;right:auto;top:50%;bottom:auto;transform:translate(-50%,-50%);width:min(840px,calc(100% - 24px));height:min(610px,calc(100% - 40px));border-radius:var(--r3);padding:12px 13px 36px 12px;background:var(--rayab),#3b3552;box-shadow:9px 10px 0 rgba(21,16,31,.6);animation:none}
body.pcm #phone::after{content:'KOMPUTÅ';position:absolute;left:0;right:0;bottom:7px;text-align:center;font:400 15px/1.2 var(--display);letter-spacing:5px;color:var(--paper)}
body.pcm #phone::before{content:'';position:absolute;right:22px;bottom:13px;width:9px;height:9px;border-radius:50%;background:var(--lima);border:2px solid var(--ink)}
body.pcm #phone .phs{border-radius:var(--r1);background:var(--trama) 0 0/9px 9px,#dff3ee}
body.pcm #phone .phbar{background:var(--teal);color:var(--ink);padding:6px 14px 5px;font-size:13px}
body.pcm #phone .phtabs{padding:10px 12px 9px;gap:8px;background:var(--paper);border-bottom:2.5px solid var(--ink)}
body.pcm #phbody{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));align-content:start;gap:12px;padding:12px 14px 12px 12px}
body.pcm #phbody>.phe{grid-column:1/-1;background:var(--paper);border:2.5px dashed var(--ink);border-radius:var(--r2);padding:18px 14px;color:var(--gris);margin:6px 0}
body.pcm #phone #phx{margin:8px 14px 12px 12px}
body.pcm #acts{right:16px}
@media (max-width:640px){ body.pcm #phone{height:calc(100% - 24px)} body.pcm #phbody{grid-template-columns:1fr} }
`; document.head.appendChild(st); }
}
