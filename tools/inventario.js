/* ============ la mochila: con Tab se ve todo lo que tenés ============ */
/* Pedido de Facu (diciembre 2026): «el inventario con Tab». Antes Tab mostraba el HUD completo unos segundos (eso sigue con H).
   La mochila muestra las armas (las que tenés, con daño, cadencia, alcance y puntería, y las que te faltan con dónde se
   consiguen), los objetos que juntaste, el filamento y los muebles guardados. Tocar un arma (o los números 1 a 7) la pone en la
   mano. Tab o Esc la cierran. */
{
const MO=window.__mochila={on:false};
const AR=()=>window.__armas;
const st=document.createElement('style'); st.textContent=`
#mochila{position:fixed;inset:0;z-index:8;background:rgba(21,16,31,.62);display:grid;place-items:center;padding:14px}
#mochila[hidden]{display:none}
#mochila .mw{width:min(980px,100%);max-height:calc(100vh - 28px);overflow:auto;background:var(--paper,#fff6e0);border:4px solid var(--ink,#15101f);border-radius:20px;box-shadow:8px 8px 0 var(--ink,#15101f);padding:16px 18px 18px;color:var(--ink,#15101f)}
#mochila .mh{display:flex;align-items:center;gap:12px;margin-bottom:6px}
#mochila .mh h2{font-family:var(--display,inherit);font-size:30px;letter-spacing:1px;margin:0;flex:1}
#mochila .mh .pl{font-weight:800;background:var(--sun,#ffd23f);border:3px solid var(--ink,#15101f);border-radius:12px;padding:3px 10px}
#mochila .mh button{border:3px solid var(--ink,#15101f);border-radius:12px;background:#fff;color:var(--ink,#15101f);font:800 14px system-ui,sans-serif;padding:4px 12px;cursor:pointer;width:auto;min-width:0;height:auto;box-shadow:none;text-indent:0}
#mochila h3{margin:14px 0 8px;font-size:15px;text-transform:uppercase;letter-spacing:1px;opacity:.75}
#mochila .ag{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
#mochila .ar{position:relative;text-align:left;border:3px solid var(--ink,#15101f);border-radius:14px;background:#fff;padding:8px 10px 9px;font:inherit;color:inherit;cursor:pointer;box-shadow:3px 3px 0 var(--ink,#15101f)}
#mochila .ar:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--ink,#15101f)}
#mochila .ar.cur{background:#fff3b0;outline:4px solid var(--hot,#ff4d6d);outline-offset:1px}
#mochila .ar.lock{background:#ece8de;cursor:default;box-shadow:none;opacity:.86}
#mochila .ar.lock svg{filter:grayscale(1) brightness(.35);opacity:.45}
#mochila .ar svg{display:block;width:100%;height:62px}
#mochila .ar b{display:block;font-size:15px}
#mochila .ar .k{position:absolute;top:6px;left:8px;font-size:11px;font-weight:800;border:2px solid var(--ink,#15101f);border-radius:6px;padding:0 5px;background:#fff}
#mochila .ar .tag{position:absolute;top:6px;right:8px;font-size:11px;font-weight:800;border-radius:6px;padding:1px 6px;background:var(--hot,#ff4d6d);color:#fff}
#mochila .ar .how{font-size:12px;margin-top:4px;line-height:1.25}
#mochila .bars{display:grid;grid-template-columns:auto 1fr auto;gap:2px 6px;align-items:center;font-size:11px;margin-top:4px}
#mochila .bar{height:7px;border:2px solid var(--ink,#15101f);border-radius:5px;background:#eee;overflow:hidden}
#mochila .bar i{display:block;height:100%;background:var(--hot,#ff4d6d)}
#mochila .og{display:flex;flex-wrap:wrap;gap:8px}
#mochila .ob{border:3px solid var(--ink,#15101f);border-radius:12px;background:#fff;padding:6px 10px;font-size:13px;max-width:300px}
#mochila .ob b{display:block}
#mochila .fil{display:flex;flex-wrap:wrap;gap:8px}
#mochila .fil span{display:flex;align-items:center;gap:6px;border:3px solid var(--ink,#15101f);border-radius:12px;background:#fff;padding:4px 10px;font-weight:800}
#mochila .fil i{width:18px;height:18px;border-radius:50%;border:2px solid var(--ink,#15101f)}
#mochila .vac{opacity:.6;font-size:13px}
#mochila .pie{margin-top:12px;font-size:12px;opacity:.7}`;
document.head.appendChild(st);
const el=document.createElement('div'); el.id='mochila'; el.hidden=true; document.body.appendChild(el);
/* dibujitos de cada arma (de costado, mirando a la derecha) */
const SVG={
  machete:'<path d="M8 33 l24-4 2 7-24 4z" fill="#2a2b30"/><circle cx="12" cy="35" r="2" fill="#ddd"/><path d="M34 27 l6-2 2 9-6 2z" fill="#1c1d22"/><path d="M42 25 C70 20 95 14 114 9 C112 20 100 28 80 33 C62 37 50 37 43 35z" fill="#1c1d22"/><path d="M44 33 C62 35 84 32 100 25 C108 20 112 14 114 9 C112 20 100 30 80 35 C62 39 50 38 44 36z" fill="#c9ced6"/><path d="M48 25 l2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3" stroke="#1c1d22" stroke-width="2" fill="none"/><circle cx="102" cy="15" r="2.6" fill="#fff"/>',
  trabuco:'<path d="M14 26 h40 v10 h-40z" fill="#ff8c42"/><path d="M54 24 l46-4 v14 l-46-2z" fill="#ff8c42"/><circle cx="102" cy="27" r="9" fill="#ffd23f"/><path d="M14 30 l-8 14 h10 l8-10z" fill="#7a4a2b"/>',
  revolver:'<path d="M40 20 h56 v7 h-56z" fill="#4a4e5a"/><rect x="36" y="18" width="18" height="14" rx="4" fill="#4a4e5a"/><path d="M38 30 l-10 16 h12 l8-14z" fill="#7a4a2b"/><path d="M44 32 q4 8 10 0" stroke="#4a4e5a" stroke-width="3" fill="none"/>',
  escopeta:'<path d="M10 26 l30-4 v10 l-30 6z" fill="#7a4a2b"/><path d="M40 21 h62 v5 h-62z M40 27 h62 v5 h-62z" fill="#4a4e5a"/><path d="M48 32 q4 8 10 0" stroke="#4a4e5a" stroke-width="3" fill="none"/>',
  ametra:'<path d="M18 22 h58 v12 h-58z" fill="#4a4e5a"/><path d="M76 25 h34 v6 h-34z" fill="#2b2d42"/><path d="M36 34 l-4 14 h8 l4-14z" fill="#2b2d42"/><path d="M18 26 l-10 6 v8 l12-4z" fill="#4a4e5a"/>',
  glock:'<path d="M30 16 h66 v12 h-66z" fill="#b3202a"/><path d="M30 28 h58 v6 h-58z" fill="#b3202a"/><path d="M34 34 l-6 16 h14 l4-16z" fill="#b3202a"/><path d="M48 34 q3 9 12 0" stroke="#b3202a" stroke-width="3" fill="none"/><path d="M96 18 h6 v8 h-6z" fill="#ff8a1f"/><path d="M50 18 c10 4 18 -2 30 4 c-8 4 -18 2 -26 6z M36 40 c4 -2 6 2 4 6z" fill="#3ec8e0"/><path d="M60 16 h14 v3 h-14z" fill="#141419"/>',
  ak47:'<path d="M6 30 l26-6 v10 l-24 8z" fill="#b5532a"/><path d="M32 22 h36 v12 h-36z" fill="#1e1e24"/><path d="M68 23 h22 v10 h-22z" fill="#b5532a"/><path d="M68 20 h18 v4 h-18z" fill="#b5532a"/><path d="M90 26 h22 v4 h-22z" fill="#1e1e24"/><path d="M106 21 h3 v6 h-3z" fill="#1e1e24"/><path d="M112 25 h5 v6 h-5z" fill="#ff8a1f"/><path d="M52 34 c0 8 4 14 10 16 l4-5 c-4-2-6-6-6-11z" fill="#1e1e24"/><path d="M38 34 l-4 12 h6 l4-12z" fill="#1e1e24"/>',
  minigun:'<path d="M8 22 l14 -6 v24 l-14 4z" fill="#24251f"/><rect x="22" y="14" width="38" height="24" rx="8" fill="#3d3f3a"/><rect x="28" y="36" width="24" height="12" fill="#4a4b35"/><path d="M60 18 h52 v3 h-52z M60 23 h52 v3 h-52z M60 28 h52 v3 h-52z M60 33 h52 v3 h-52z" fill="#8d9094"/><path d="M66 15 h4 v24 h-4z M86 15 h4 v24 h-4z M106 14 h6 v26 h-6z" fill="#24251f"/><path d="M30 10 h22 v4 h-22z" fill="#24251f"/><rect x="40" y="18" width="4" height="3" fill="#ffd23f"/>'};
const svg=id=>'<svg viewBox="0 0 120 54">'+(SVG[id]||SVG.trabuco)+'</svg>';
/* lo que juntaste (solo lo que tenés) */
const OBJ=[['plano','Plano del AK-47','Con sello de la comisaría. Imprimilo frente a tu impresora.',()=>TY.arm&&TY.arm.plano&&!(TY.guns&&TY.guns.ak47)],
  ['rin','Riñonera de Marta','El arma va con vos también afuera.',()=>ST().pk.rin],['tuercas','Bolsa de tuercas','Recargás más rápido.',()=>ST().pk.tuercas],
  ['chaleco','Chaleco casero','Guías telefónicas y cinta: te pegan menos.',()=>ST().pk.chaleco],['mira','Mira de feria','Torcida, pero ayuda a apuntar.',()=>TY.mira],
  ['permiso','Permiso de portación','El sello es de una pizzería.',()=>TY.permiso],['collar','El collar de Marta','',()=>ST().pk.collar],['escudo','El escudo','',()=>ST().pk.escudo],
  ['mate','Yerba todas las mañanas','',()=>ST().pk.mate],['map','Mapa del barrio','',()=>ST().pk.map],['correo','Rollos más rápido','',()=>ST().pk.correo],['recic','Recicladora','Las fallas se vuelven rollo multicolor.',()=>ST().pk.recic]];
const own=g=>AR()?AR().own(g.id):(g.id==='trabuco'||!!(TY.guns&&TY.guns[g.id]));
const pct=v=>Math.round(clamp(v,0,1)*100);
function armCard(g,i){ const o=own(g), cur=gunW().id===g.id, rate=1/(1.5*g.cool), rng=g.melee?.15:clamp((g.cone||.85)>0?1-(1-g.cone)*2.2:.5,.2,1);
  const bars=[['Daño',pct(g.dmg/2.2),String(g.dmg).replace('.',',')],['Cadencia',pct(Math.log(1+rate)/Math.log(23)),(rate<10?rate.toFixed(1).replace('.',','):Math.round(rate))+'/s'],['Alcance',pct(g.melee?.12:.9),g.melee?'cerca':'lejos'],['Puntería',pct(rng),'']];
  const how=g.how||(g.p?'Se compra en la armería ($'+g.p+').':'');
  return '<button type="button" class="ar'+(cur?' cur':'')+(o?'':' lock')+'" data-gun="'+g.id+'">'+(o&&i<9?'<span class="k">'+(i+1)+'</span>':'')+(cur?'<span class="tag">En la mano</span>':g.auto&&o?'<span class="tag" style="background:#2f4aa8">Automática</span>':'')+svg(g.id)+'<b>'+(g.t||g.n)+'</b>'+
    (o?'<div class="bars">'+bars.map(b=>'<span>'+b[0]+'</span><span class="bar"><i style="width:'+b[1]+'%"></i></span><span>'+b[2]+'</span>').join('')+'</div>':'<div class="how">🔒 '+how+'</div>')+'</button>'; }
function html(){ const G=GUNS.slice(), L=G.filter(own), K=[...L,...G.filter(g=>!own(g))];
  const obs=OBJ.filter(o=>{ try{ return !!o[3](); }catch(e){ return false; } });
  const fil=(typeof FILA!=='undefined'?FILA:[]).filter(c=>STOCK[c]>0).map(c=>'<span><i style="background:'+c+'"></i>'+STOCK[c]+'</span>');
  const S=TY.ginv||{}, mu=Object.keys(S).filter(k=>S[k]>0).map(k=>{ const d=FDEF.find(x=>x.id===k); return d?'<div class="ob"><b>'+d.name+(S[k]>1?' × '+S[k]:'')+'</b>Se saca desde la compu.</div>':''; });
  return '<div class="mw"><div class="mh"><h2>MOCHILA</h2><span class="pl">$'+money+'</span><button type="button" data-x>Cerrar (Tab)</button></div>'+
    '<h3>Armas · '+L.length+' de '+G.length+'</h3><div class="ag">'+K.map(g=>armCard(g,L.indexOf(g))).join('')+'</div>'+
    '<h3>Objetos</h3>'+(obs.length?'<div class="og">'+obs.map(o=>'<div class="ob"><b>'+o[1]+'</b>'+o[2]+'</div>').join('')+'</div>':'<p class="vac">Todavía nada. Lo que juntes en las misiones aparece acá.</p>')+
    '<h3>Filamento</h3>'+(fil.length?'<div class="fil">'+fil.join('')+'</div>':'<p class="vac">Sin rollos. Se compran en la compu.</p>')+
    '<h3>Muebles guardados</h3>'+(mu.length?'<div class="og">'+mu.join('')+'</div>':'<p class="vac">Nada guardado.</p>')+
    '<p class="pie">'+(isTouch?'Tocá un arma para tenerla en la mano.':'Tocá un arma o apretá su número para tenerla en la mano · Z cambia de arma sin abrir la mochila · Tab o Esc cierra')+'</p></div>'; }
function draw(){ el.innerHTML=html(); }
function equip(id){ const g=GUNS.find(x=>x.id===id); if(!g||!own(g)) { sfx.no&&sfx.no(); return; } TY.gun=id; gunLook(); sfx.draw&&sfx.draw(); draw(); }
function open(v){ v=v==null?!MO.on:v; if(v&&(!started||shopOpen||mapOpen||(typeof cpOpen!=='undefined'&&cpOpen)||(typeof dayOpen!=='undefined'&&dayOpen)||placing)) return; MO.on=v; el.hidden=!v;
  if(v){ draw(); if(document.pointerLockElement) try{ document.exitPointerLock(); }catch(e){} } else canvas.focus(); }
el.addEventListener('click',e=>{ if(e.target===el||e.target.closest('[data-x]')){ open(false); return; } const b=e.target.closest('[data-gun]'); if(b) equip(b.dataset.gun); });
addEventListener('keydown',e=>{ const M=window.__menu&&window.__menu.MNU; if(M&&M.open) return;
  if(e.code==='Tab'){ if(!started) return; e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) open(); return; }
  if(!MO.on) return; e.stopImmediatePropagation();
  if(e.code==='Escape'){ e.preventDefault(); open(false); return; }
  const m=/^Digit([1-9])$/.exec(e.code); if(m){ const L=GUNS.filter(own), g=L[+m[1]-1]; if(g) equip(g.id); } },true);
Object.assign(MO,{open,draw,html,equip,SVG});
}
{ const k=document.getElementById('h2k'); if(k) k.textContent='Tab: mochila'; }
