/* ============ menú de inicio: jugar, personaje, dificultad, opciones, cómo se juega y pausa ============ */
/* Va inyectado al final del juego (adentro de la misma función), así ve todo. Lo propio se guarda en
   localStorage: capa_opts_v1 (opciones, valen para todas las partidas) y capa_run_v1 (personaje y dificultad de la partida). */
{
const MNU={open:1,scr:'main',paused:0,from:'main',pj:null,dif:'normal'};
const OPT0={vol:.8,mute:0,sens:1,inv:0,fov:0,q:'alta',fps:0};
const DIFS={
  tranqui:{n:'Tranqui',ic:'☕',money:80,dano:.5,rob:1.7,d:['Arrancás con $80','Los golpes duelen la mitad','Los chorros vienen menos seguido'],t:'Para disfrutar el barrio y la historia.'},
  normal:{n:'Normal',ic:'🛠️',money:30,dano:1,rob:1,d:['Arrancás con $30','Los golpes duelen lo normal','Los chorros vienen cada tanto'],t:'Como fue pensado.'},
  bravo:{n:'Bravo',ic:'🔥',money:10,dano:1.5,rob:.6,d:['Arrancás con $10','Los golpes duelen el doble y un poco','Los chorros vuelven enseguida'],t:'El barrio no perdona.'}};
const QUAL={baja:{n:'Baja'},media:{n:'Media'},alta:{n:'Alta'}};   /* los píxeles de cada una están en resize() (tools/patch_menu.py) */
const PIEL=['#f7d2b0','#f2b58a','#e0a57a','#c98a5e','#9c6644','#6b4226'];
const PELO=['#15101f','#3a2a1a','#7a4a2b','#b5651d','#e8c170','#d9d9e8','#ff4d6d','#2ec4b6'];
const ROPA=['#6c4bd1','#2ec4b6','#ff4d6d','#ffd23f','#3a6ea5','#2b2d42','#3d5a3a','#f4f0dc','#ff8c42'];
const PEIN=[['corto','Corto'],['largo','Largo'],['rapado','Rapado'],['rulos','Rulos'],['rodete','Rodete']];
const GORR=[['no','Sin nada'],['gorra','Gorra'],['lana','Gorro de lana'],['vincha','Vincha']];
const TRATO=[['o','Él'],['a','Ella'],['e','Elle']];
const PJ0={nombre:'',trato:'o',piel:'#f2b58a',pelo:'#3a2a1a',pein:'corto',gorra:'gorra',gorraC:'#ff8c42',buzo:'#6c4bd1'};
const rd=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v&&typeof v==='object'?v:d; }catch(_){ return d; } };
const wr=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(_){} };
const OPT=window.__copt=Object.assign({},OPT0,rd('capa_opts_v1',{}));
let RUN=rd('capa_run_v1',null);
const setRun=r=>{ const D=DIFS[r&&r.dif]||DIFS.normal; window.__crun={dif:r&&DIFS[r.dif]?r.dif:'normal',dano:D.dano,rob:D.rob}; };
setRun(RUN);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- las manos y las mangas que se ven en primera persona ---------- */
/* la piel y el buzo se ven en los dos brazos (FPV.setPj cambia su paleta); PJN deja leer el color que quedó puesto en cada uno */
const PJN={skin:ARMS.map(a=>({get c(){ return [a.pal[0],a.pal[1],a.pal[2]]; }})),buzo:ARMS.map(a=>({get c(){ return [a.pal[3],a.pal[4],a.pal[5]]; }}))};
function pjApply(pj){ pj=Object.assign({},PJ0,pj||{}); FPV.setPj(pj.piel,pj.buzo); }
const pjName=pj=>(pj&&pj.nombre||'').trim()||'Vos';

/* ---------- opciones ---------- */
function optApply(){ muted=!!OPT.mute; if(master) master.gain.value=muted?0:.5*OPT.vol; $('fps').hidden=!OPT.fps; labels(); }
function optSave(){ wr('capa_opts_v1',OPT); optApply(); }
{ const mb=$('mute'); mb.addEventListener('click',()=>{ OPT.mute=muted?1:0; wr('capa_opts_v1',OPT); if(master) master.gain.value=muted?0:.5*OPT.vol; if(MNU.scr==='opts') draw(); }); }
optApply();

/* ---------- la figura del personaje (vista previa) ---------- */
function pjSVG(p){ p=Object.assign({},PJ0,p); const K='#15101f', sw='stroke="'+K+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  let back='', front='';
  if(p.pein==='largo') back='<path d="M58 92 Q52 168 74 190 L146 190 Q168 168 162 92 Z" fill="'+p.pelo+'" '+sw+'/>';
  if(p.pein==='rodete') back='<circle cx="110" cy="38" r="20" fill="'+p.pelo+'" '+sw+'/>';
  if(p.pein==='rulos') back='<g fill="'+p.pelo+'" '+sw+'>'+[[66,70],[80,50],[100,40],[120,40],[140,50],[154,70],[60,95],[160,95]].map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="17"/>').join('')+'</g>';
  if(p.pein==='corto'||p.pein==='largo') front='<path d="M62 92 Q60 46 110 44 Q160 46 158 92 Q140 70 112 72 Q86 66 62 92 Z" fill="'+p.pelo+'" '+sw+'/>';
  if(p.pein==='rodete') front='<path d="M62 90 Q64 50 110 48 Q156 50 158 90 Q130 66 62 90 Z" fill="'+p.pelo+'" '+sw+'/>';
  if(p.pein==='rapado') front='<path d="M64 86 Q66 52 110 50 Q154 52 156 86 Q110 68 64 86 Z" fill="'+p.pelo+'" opacity=".55" '+sw+'/>';
  if(p.pein==='rulos') front='<path d="M66 84 Q80 58 110 58 Q140 58 154 84 Q110 70 66 84 Z" fill="'+p.pelo+'" '+sw+'/>';
  let hat='';
  if(p.gorra==='gorra') hat='<path d="M64 82 Q64 40 110 40 Q156 40 156 82 Z" fill="'+p.gorraC+'" '+sw+'/><path d="M140 80 Q180 78 186 90 L140 90 Z" fill="'+p.gorraC+'" '+sw+'/><circle cx="110" cy="40" r="5" fill="'+K+'"/>';
  if(p.gorra==='lana') hat='<path d="M62 84 Q60 34 110 32 Q160 34 158 84 Z" fill="'+p.gorraC+'" '+sw+'/><rect x="58" y="72" width="104" height="18" rx="8" fill="'+p.gorraC+'" '+sw+'/><circle cx="110" cy="28" r="10" fill="#f4f0dc" '+sw+'/>';
  if(p.gorra==='vincha') hat='<path d="M62 78 Q110 60 158 78" fill="none" stroke="'+K+'" stroke-width="15" stroke-linecap="round"/><path d="M62 78 Q110 60 158 78" fill="none" stroke="'+p.gorraC+'" stroke-width="8" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 220 250" aria-hidden="true">'+
    '<circle cx="110" cy="122" r="104" fill="#fff6d6" stroke="'+K+'" stroke-width="5"/>'+back+
    '<path d="M36 250 Q40 176 110 168 Q180 176 184 250 Z" fill="'+p.buzo+'" '+sw+'/>'+
    '<path d="M84 176 Q110 206 136 176" fill="none" '+sw+'/><path d="M98 196 L96 222 M122 196 L124 222" fill="none" stroke="#f4f0dc" stroke-width="4" stroke-linecap="round"/>'+
    '<rect x="96" y="140" width="28" height="34" rx="8" fill="'+p.piel+'" '+sw+'/>'+
    '<circle cx="62" cy="108" r="13" fill="'+p.piel+'" '+sw+'/><circle cx="158" cy="108" r="13" fill="'+p.piel+'" '+sw+'/>'+
    '<ellipse cx="110" cy="102" rx="48" ry="54" fill="'+p.piel+'" '+sw+'/>'+front+hat+
    '<circle cx="92" cy="104" r="6" fill="'+K+'"/><circle cx="128" cy="104" r="6" fill="'+K+'"/>'+
    '<path d="M108 112 Q104 124 112 124" fill="none" stroke="'+K+'" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M94 134 Q110 146 126 134" fill="none" stroke="'+K+'" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="80" cy="122" r="7" fill="#ff4d6d" opacity=".35"/><circle cx="140" cy="122" r="7" fill="#ff4d6d" opacity=".35"/></svg>'; }

/* ---------- estilos ---------- */
{ const st=document.createElement('style'); st.textContent=`
#start{display:none!important}
#mnu{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:flex-start;padding:24px clamp(16px,5vw,64px);
  background:radial-gradient(120% 90% at 85% 50%,rgba(21,16,31,0) 0%,rgba(21,16,31,.25) 45%,rgba(21,16,31,.78) 100%);font-family:var(--body);color:var(--ink)}
#mnu[hidden]{display:none!important}
#mnu.pz{background:rgba(21,16,31,.62);justify-content:center}
.mb{width:min(560px,100%);max-height:calc(100vh - 48px);overflow:auto;background:var(--paper);border:4px solid var(--ink);border-radius:22px;box-shadow:8px 8px 0 var(--ink);padding:22px 24px 20px}
.mb.wide{width:min(820px,100%)}
.mb h1{margin:0;font-family:var(--display);font-weight:400;font-size:clamp(48px,9vw,82px);letter-spacing:2px;line-height:.92;color:var(--hot);-webkit-text-stroke:2px var(--ink);text-shadow:5px 5px 0 var(--ink)}
.mb h2{margin:0 0 12px;font-family:var(--display);font-weight:400;font-size:40px;letter-spacing:1.5px;line-height:1;color:var(--violet);-webkit-text-stroke:1.5px var(--ink);text-shadow:3px 3px 0 var(--ink)}
.mb h3{margin:14px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:1.5px;font-weight:700}
.mb .tag{margin:10px 0 16px;font-size:16px;font-weight:500;line-height:1.35}
.mb .sv{margin:0 0 12px;font-weight:700;font-size:14px;background:#fff;border:3px solid var(--ink);border-radius:10px;padding:6px 10px;display:inline-block}
.mlist{display:flex;flex-direction:column;gap:10px;align-items:stretch}
.mbt{font-family:var(--display);font-size:28px;letter-spacing:1px;background:#fff;color:var(--ink);border:3px solid var(--ink);border-radius:14px;box-shadow:4px 4px 0 var(--ink);padding:7px 20px;cursor:pointer;text-align:left}
.mbt:hover{background:var(--sun)} .mbt:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--ink)}
.mbt.pri{background:var(--teal)} .mbt.pri:hover{background:#5fe0d2} .mbt.hot{background:var(--hot);color:#fff}
.mbt:disabled{opacity:.45;cursor:default} .mbt:focus-visible,.mch:focus-visible,.msw:focus-visible{outline:4px solid var(--violet);outline-offset:3px}
.mrow{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:18px} .mrow .mbt{font-size:24px;text-align:center}
.mch{font-family:var(--body);font-weight:700;font-size:15px;color:var(--ink);background:#fff;border:3px solid var(--ink);border-radius:999px;padding:5px 13px;cursor:pointer}
.mch[aria-pressed=true]{background:var(--sun);box-shadow:3px 3px 0 var(--ink)}
.mchs{display:flex;flex-wrap:wrap;gap:8px}
.msw{width:34px;height:34px;border-radius:50%;border:3px solid var(--ink);cursor:pointer;padding:0}
.msw[aria-pressed=true]{box-shadow:0 0 0 3px var(--paper),0 0 0 6px var(--ink)}
.mpj{display:grid;grid-template-columns:230px 1fr;gap:20px;align-items:start}
.mpj .pv svg{width:100%;height:auto;display:block}
.mpj .pv .nm{font-family:var(--display);font-size:30px;text-align:center;margin-top:6px;letter-spacing:1px}
.min{font:700 18px var(--body);width:100%;border:3px solid var(--ink);border-radius:12px;padding:8px 12px;background:#fff;color:var(--ink);-webkit-user-select:text;user-select:text}
.mdifs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.mdif{text-align:left;background:#fff;border:3px solid var(--ink);border-radius:16px;padding:12px 14px;cursor:pointer;font-family:var(--body);color:var(--ink)}
.mdif[aria-pressed=true]{background:var(--sun);box-shadow:5px 5px 0 var(--ink);transform:translate(-2px,-2px)}
.mdif b{display:block;font-family:var(--display);font-weight:400;font-size:30px;letter-spacing:1px} .mdif .ic{font-size:30px}
.mdif ul{margin:8px 0 6px;padding-left:18px;font-size:14px;line-height:1.35} .mdif i{font-size:13px}
.mwarn{margin-top:12px;background:#ffe1e7;border:3px solid var(--ink);border-radius:12px;padding:8px 12px;font-weight:700;font-size:14px}
.mopt{display:grid;grid-template-columns:1fr auto;gap:10px 16px;align-items:center;font-weight:500}
.mopt input[type=range]{width:min(240px,46vw);accent-color:var(--violet)}
.mopt output{display:inline-block;min-width:48px;text-align:right;font-weight:700}
.mkeys{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:15px}
.mkeys kbd{font:700 13px var(--body);background:#fff;border:2px solid var(--ink);border-radius:7px;padding:1px 8px;box-shadow:2px 2px 0 var(--ink);white-space:nowrap}
@media (max-width:640px){ #mnu{padding:12px;justify-content:center} .mb{padding:16px} .mpj{grid-template-columns:1fr} .mpj .pv{max-width:170px;margin:0 auto} .mdifs{grid-template-columns:1fr} .mbt{font-size:24px} }
`; document.head.appendChild(st); }

/* ---------- la caja del menú ---------- */
const M=document.createElement('div'); M.id='mnu'; M.setAttribute('role','dialog'); M.setAttribute('aria-modal','true'); M.setAttribute('aria-label','Menú'); document.body.appendChild(M);
const pzB=document.createElement('button'); pzB.className='chip'; pzB.id='pzb'; pzB.type='button'; pzB.textContent='Pausa (P)'; pzB.style.cssText='pointer-events:auto;cursor:pointer;font-family:var(--body);color:var(--ink)'; pzB.hidden=true; $('tools').appendChild(pzB);
pzB.addEventListener('click',()=>pause(1));

const B=(id,txt,cls)=>'<button type="button" class="mbt'+(cls?' '+cls:'')+'" data-a="'+id+'">'+txt+'</button>';
const ch=(grp,val,txt,on)=>'<button type="button" class="mch" data-g="'+grp+'" data-v="'+val+'" aria-pressed="'+(on?'true':'false')+'">'+txt+'</button>';
const sw=(grp,col,on,lab)=>'<button type="button" class="msw" data-g="'+grp+'" data-v="'+col+'" style="background:'+col+'" aria-label="'+lab+' '+col+'" aria-pressed="'+(on?'true':'false')+'"></button>';
function tutOk(){ return typeof TUT==='undefined'||!!TUT.done; }
function saveInfo(){ const sv=$('savn'); return !sv.hidden&&sv.textContent?sv.textContent:''; }

function draw(){ const s=MNU.scr, P=MNU.pj||PJ0; let h='';
  M.classList.toggle('pz',MNU.paused&&s!=='main');
  if(s==='main'){ const cn=$('cont'), info=saveInfo();
    h='<div class="mb"><h1>CAPA A CAPA</h1><p class="tag">Te llega una carta sin remitente: «Hola Marta: imprimime esto». No sos Marta.</p>'+(info?'<p class="sv" id="mnuSv">'+esc(info)+'</p>':'')+
      '<div class="mlist">'+(!cn.hidden?B('cont','Continuar','pri'):'')+B('new',cn.hidden?'Jugar':'Nueva partida',cn.hidden?'pri':'')+B('opts','Opciones')+B('help','Cómo se juega')+B('cred','Créditos')+'</div></div>'; }
  else if(s==='pause'){ h='<div class="mb"><h2>PAUSA</h2><p class="tag">'+esc(pjName(RUN&&RUN.pj))+' · '+esc((DIFS[window.__crun.dif]||DIFS.normal).n)+'</p><div class="mlist">'+B('resume','Seguir jugando','pri')+B('opts','Opciones')+B('help','Cómo se juega')+B('quit',tutOk()?'Guardar y salir al menú':'Salir al menú (sin guardar)')+'</div>'+(tutOk()?'':'<div class="mwarn">La partida se empieza a guardar cuando terminás el tutorial.</div>')+'</div>'; }
  else if(s==='pj'){ h='<div class="mb wide"><h2>TU PERSONAJE</h2><div class="mpj"><div class="pv"><div id="mnuPv">'+pjSVG(P)+'</div><div class="nm" id="mnuNm">'+esc(pjName(P))+'</div></div><div>'+
      '<h3>Cómo te llaman</h3><input class="min" id="mnuNom" maxlength="16" placeholder="Tu nombre" value="'+esc(P.nombre)+'" autocomplete="off">'+
      '<h3>Te tratan de</h3><div class="mchs">'+TRATO.map(t=>ch('trato',t[0],t[1],P.trato===t[0])).join('')+'</div>'+
      '<h3>Piel</h3><div class="mchs">'+PIEL.map(c=>sw('piel',c,P.piel===c,'Piel')).join('')+'</div>'+
      '<h3>Pelo</h3><div class="mchs">'+PEIN.map(t=>ch('pein',t[0],t[1],P.pein===t[0])).join('')+'</div><div class="mchs" style="margin-top:8px">'+PELO.map(c=>sw('pelo',c,P.pelo===c,'Pelo')).join('')+'</div>'+
      '<h3>En la cabeza</h3><div class="mchs">'+GORR.map(t=>ch('gorra',t[0],t[1],P.gorra===t[0])).join('')+'</div>'+(P.gorra!=='no'?'<div class="mchs" style="margin-top:8px">'+ROPA.map(c=>sw('gorraC',c,P.gorraC===c,'Color')).join('')+'</div>':'')+
      '<h3>Buzo <small style="text-transform:none;letter-spacing:0;font-weight:500">(son las mangas que ves al jugar)</small></h3><div class="mchs">'+ROPA.map(c=>sw('buzo',c,P.buzo===c,'Buzo')).join('')+'</div>'+
      '</div></div><div class="mrow">'+B('back','Atrás')+B('rnd','🎲 Al azar')+B('next','Siguiente','pri')+'</div></div>'; }
  else if(s==='dif'){ const cn=$('cont'), info=saveInfo();
    h='<div class="mb wide"><h2>DIFICULTAD</h2><div class="mdifs">'+Object.keys(DIFS).map(k=>{ const d=DIFS[k]; return '<button type="button" class="mdif" data-g="dif" data-v="'+k+'" aria-pressed="'+(MNU.dif===k)+'"><span class="ic">'+d.ic+'</span><b>'+d.n+'</b><ul>'+d.d.map(x=>'<li>'+x+'</li>').join('')+'</ul><i>'+d.t+'</i></button>'; }).join('')+'</div>'+
      (!cn.hidden?'<div class="mwarn">Ojo: empezar de nuevo pisa tu partida guardada'+(info?' ('+esc(info.replace(/^Partida guardada: /,''))+')':'')+'.</div>':'')+
      '<div class="mrow">'+B('back','Atrás')+B('play','¡A jugar!','pri')+'</div></div>'; }
  else if(s==='opts'){ const pc=v=>Math.round(v*100)+'%';
    h='<div class="mb"><h2>OPCIONES</h2>'+
      '<h3>Sonido</h3><div class="mopt"><label for="moVol">Volumen</label><span><input type="range" id="moVol" min="0" max="1" step="0.05" value="'+OPT.vol+'"> <output id="moVolO">'+pc(OPT.vol)+'</output></span>'+
      '<span>Sonido</span><span class="mchs">'+ch('mute','0','Sí',!OPT.mute)+ch('mute','1','No',!!OPT.mute)+'</span></div>'+
      '<h3>Imagen</h3><div class="mopt"><span>Calidad</span><span class="mchs">'+Object.keys(QUAL).map(k=>ch('q',k,QUAL[k].n,OPT.q===k)).join('')+'</span>'+
      '<label for="moFov">Campo de visión</label><span><input type="range" id="moFov" min="-12" max="20" step="1" value="'+OPT.fov+'"> <output id="moFovO">'+(OPT.fov>0?'+':'')+OPT.fov+'°</output></span>'+
      '<span>Mostrar cuadros por segundo</span><span class="mchs">'+ch('fps','1','Sí',!!OPT.fps)+ch('fps','0','No',!OPT.fps)+'</span>'+
      '<span>Pantalla</span><span class="mchs">'+ch('hud','0','Dinámica',!(H2&&H2.fix))+ch('hud','1','Fija',!!(H2&&H2.fix))+'</span></div>'+
      '<h3>Controles</h3><div class="mopt"><label for="moSen">Sensibilidad del mouse</label><span><input type="range" id="moSen" min="0.3" max="2.5" step="0.05" value="'+OPT.sens+'"> <output id="moSenO">'+pc(OPT.sens)+'</output></span>'+
      '<span>Invertir el mouse para arriba y abajo</span><span class="mchs">'+ch('inv','0','No',!OPT.inv)+ch('inv','1','Sí',!!OPT.inv)+'</span></div>'+
      '<div class="mrow">'+B('reset','Restablecer')+B('back','Volver','pri')+'</div></div>'; }
  else if(s==='help'){ const k=(a,b)=>'<span>'+a.split(' ').map(x=>'<kbd>'+x+'</kbd>').join(' ')+'</span><span>'+b+'</span>';
    h='<div class="mb"><h2>CÓMO SE JUEGA</h2><p class="tag" style="margin-top:0">Tenés un taller de impresión 3D. Tomá pedidos, imprimí, cobrá y hacé crecer el negocio. Y averiguá qué le pasó a Marta.</p><div class="mkeys">'+
      k('W A S D','Moverse')+k('Mouse','Mirar (hacé clic en la pantalla para tomarlo)')+k('E','Acción: tomar, imprimir, entregar, abrir')+k('Espacio','Saltar')+k('Shift','Correr')+k('C','Celular: pedidos, tienda, mensajes')+k('Tab','Inventario: armadura, arma y el Banco de armas')+k('Z','Cambiar de arma')+k('Clic','Con el arma afuera: tirar (la E sigue usando lo que tengas cerca)')+k('Clic derecho','Levantar el escudo')+k('R','Recargar')+k('M','Mapa del barrio')+k('K','Habilidades')+k('X','Sacar o guardar el arma')+k('Tab','Ver todo el HUD')+k('H','HUD fijo o dinámico')+k('N','Sonido sí o no')+k('P','Pausa')+
      '</div><div class="mrow">'+B('back','Volver','pri')+'</div></div>'; }
  else if(s==='cred'){ h='<div class="mb"><h2>CRÉDITOS</h2><p class="tag">Capa a Capa es un juego de <b>AF PRINT 3D</b>, de Villa Carlos Paz, Córdoba.<br>Idea y dirección: Facu.<br>Programado con Claude.</p><p class="tag">«Capa a capa» es lo que Marta les repetía a sus alumnos.</p><div class="mrow">'+B('back','Volver','pri')+'</div></div>'; }
  M.innerHTML=h; wire(); }

function upPreview(){ const pv=$('mnuPv'), nm=$('mnuNm'); if(pv) pv.innerHTML=pjSVG(MNU.pj); if(nm) nm.textContent=pjName(MNU.pj); }
function go(s){ MNU.from=MNU.scr; MNU.scr=s; draw(); const f=M.querySelector(s==='pj'?'#mnuNom':'.mbt.pri,.mbt'); if(f&&!isTouch) try{ f.focus({preventScroll:true}); }catch(_){} }
function wire(){
  M.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.a)));
  M.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.g,b.dataset.v)));
  const nom=$('mnuNom'); if(nom) nom.addEventListener('input',()=>{ MNU.pj.nombre=nom.value.slice(0,16); upPreview(); });
  const rng=(id,k,f)=>{ const e=$(id); if(e) e.addEventListener('input',()=>{ OPT[k]=+e.value; $(id+'O').textContent=f(OPT[k]); optSave(); }); };
  rng('moVol','vol',v=>Math.round(v*100)+'%'); rng('moSen','sens',v=>Math.round(v*100)+'%'); rng('moFov','fov',v=>(v>0?'+':'')+v+'°'); }
function pick(g,v){ if(g==='dif'){ MNU.dif=v; draw(); return; }
  if(['trato','piel','pelo','pein','gorra','gorraC','buzo'].includes(g)){ MNU.pj[g]=v; if(g==='gorra') draw(); else { M.querySelectorAll('[data-g="'+g+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v?'true':'false')); upPreview(); } return; }
  if(g==='mute'){ OPT.mute=+v; } else if(g==='q') OPT.q=v; else if(g==='fps') OPT.fps=+v; else if(g==='inv') OPT.inv=+v;
  else if(g==='hud'){ if(!!(H2&&H2.fix)!==(v==='1')){ const hb=$('h2f'); if(hb) hb.click(); } }
  optSave(); draw(); }
function act(a){
  if(a==='new'){ MNU.pj=Object.assign({},PJ0,RUN&&RUN.pj||{}); MNU.dif=RUN&&DIFS[RUN.dif]?RUN.dif:'normal'; go('pj'); }
  else if(a==='opts'||a==='help'||a==='cred') go(a);
  else if(a==='back'){ go(MNU.scr==='dif'?'pj':MNU.scr==='pj'?'main':MNU.paused?'pause':'main'); }
  else if(a==='next') go('dif');
  else if(a==='rnd'){ const r=A=>A[Math.floor(Math.random()*A.length)]; Object.assign(MNU.pj,{piel:r(PIEL),pelo:r(PELO),pein:r(PEIN)[0],gorra:r(GORR)[0],gorraC:r(ROPA),buzo:r(ROPA)}); draw(); }
  else if(a==='reset'){ Object.assign(OPT,OPT0); if(H2&&H2.fix){ const hb=$('h2f'); if(hb) hb.click(); } optSave(); draw(); }
  else if(a==='play') startNew();
  else if(a==='cont') startCont();
  else if(a==='resume') pause(0);
  else if(a==='quit'){ try{ TYC.save(0); }catch(_){} location.reload(); } }

/* ---------- arrancar ---------- */
function greet(nuevo){ const pj=RUN&&RUN.pj||PJ0, n=pjName(pj), t=pj.trato||'o';
  setTimeout(()=>toast(nuevo?'¡Bienvenid'+t+', '+n+'!':'¡Volviste, '+n+'!',false,3200),700); }
function close(){ MNU.open=0; MNU.scr=''; M.hidden=true; pzB.hidden=false; }
function startNew(){ RUN={pj:Object.assign({},MNU.pj,{nombre:(MNU.pj.nombre||'').trim().slice(0,16)}),dif:MNU.dif}; wr('capa_run_v1',RUN); setRun(RUN); pjApply(RUN.pj);
  try{ TYC.newOK=1; }catch(_){} close(); $('go').click(); money=DIFS[RUN.dif].money; bump(); greet(1); }
function startCont(){ if(!RUN) RUN={pj:Object.assign({},PJ0),dif:'normal'}; setRun(RUN); pjApply(RUN.pj); close(); $('cont').click(); greet(0); }

/* ---------- pausa: el juego se congela (el reloj del barrio no corre) ---------- */
function pause(on){ if(!started) return; on=!!on; if(on===!!MNU.paused) return;
  if(on){ MNU.paused=1; MNU.open=1; for(const k in window.__ty.keys) window.__ty.keys[k]=false; try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(_){} M.hidden=false; pzB.hidden=true; go('pause'); }
  else { MNU.paused=0; close(); canvas.focus(); lockReq(); } }
{ const fr=frame; frame=function(now){ if(MNU.paused){ lastT=now; requestAnimationFrame(frame); return; } fr(now); }; }
/* con el menú abierto, las teclas no le llegan al juego (escribir el nombre no prende el celular) */
addEventListener('keydown',e=>{ if(!MNU.open){ if(started&&e.code==='KeyP'&&!e.repeat&&!shopOpen&&!mapOpen&&!skOpen&&!cpOpen&&!dayOpen){ e.preventDefault(); pause(1); } return; }
  e.stopImmediatePropagation(); if(e.code==='Tab') return;
  if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat&&e.target.id!=='mnuNom'){ e.preventDefault(); if(MNU.paused&&MNU.scr==='pause') pause(0); else if(MNU.scr!=='main'&&MNU.scr!=='pause') act('back'); } },true);
/* el inicio copia lo que el juego ya decide: si hay partida guardada, si todavía la está buscando */
let sig=''; setInterval(()=>{ if(!MNU.open||MNU.scr!=='main') return; const cn=$('cont'), s=[cn.hidden,cn.disabled,$('go').disabled,saveInfo()].join('|'); if(s===sig) return; sig=s; draw(); M.querySelectorAll('[data-a="cont"]').forEach(b=>b.disabled=cn.disabled); M.querySelectorAll('[data-a="new"]').forEach(b=>b.disabled=$('go').disabled); },250);
draw();
if(RUN&&RUN.pj) pjApply(RUN.pj);
window.__menu={MNU,OPT,DIFS,PJN,pjApply,pause,act,pick,get TUT(){ return typeof TUT==='undefined'?null:TUT; },get RUN(){ return RUN; }};
}
