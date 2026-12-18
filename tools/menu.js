/* ============ menú de inicio: jugar, personaje, dificultad, opciones, cómo se juega y pausa ============ */
/* Va inyectado al final del juego (adentro de la misma función), así ve todo. Lo propio se guarda en
   localStorage: capa_opts_v1 (opciones, valen para todas las partidas) y capa_run_v1 (personaje y dificultad de la partida). */
{
const MNU={open:1,scr:'main',paused:0,from:'main',pj:null,dif:'normal'};
const OPT0={vol:.8,mute:0,sens:1,inv:0,fov:0,q:'alta',fps:0};
const ICO=(d,x)=>'<svg class="mico" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#15101f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+d+'</svg>';
const ICS={
  mate:ICO('<path d="M9 17 Q6 37 20 37 Q34 37 31 17 Z" fill="#b5651d"/><path d="M8 17 H32" stroke-width="5" stroke="#15101f"/><path d="M9.5 17 H30.5" stroke="#c8cfe6" stroke-width="2"/><path d="M22 16 L31 3" stroke-width="5"/><path d="M22 16 L31 3" stroke="#c8cfe6" stroke-width="2"/><path d="M13 24 Q14 31 19 32" stroke="#e8a35a" stroke-width="2"/>'),
  llave:ICO('<path d="M27 4 a8.5 8.5 0 0 0 -9.5 11.5 L4.5 28.5 a4 4 0 0 0 7 7 L24.5 22.5 a8.5 8.5 0 0 0 11.5 -9.5 l-6 5.5 -5.5 -2 -2 -5.5 z" fill="#c8cfe6"/><circle cx="8.5" cy="31.5" r="1.2" fill="#15101f"/>'),
  fuego:ICO('<path d="M20 3 Q31 13 30 24 Q29 37 20 37 Q10 37 10 25 Q10 17 15 13 Q15 19 19 20 Q16 11 20 3 Z" fill="#ff8c42"/><path d="M20 21 Q26 27 24 32 Q22 36 18.5 34 Q14.5 30 20 21 Z" fill="#ffd23f" stroke-width="2"/>'),
  dado:ICO('<rect x="6" y="6" width="28" height="28" rx="6" fill="#fffdf5" transform="rotate(-8 20 20)"/><g fill="#15101f" stroke="none" transform="rotate(-8 20 20)"><circle cx="13.5" cy="13.5" r="2.6"/><circle cx="26.5" cy="26.5" r="2.6"/><circle cx="20" cy="20" r="2.6"/><circle cx="26.5" cy="13.5" r="2.6"/><circle cx="13.5" cy="26.5" r="2.6"/></g>')};
const DIFS={
  tranqui:{n:'Tranqui',ic:ICS.mate,money:80,dano:.5,rob:1.7,d:['Arrancás con $80','Los golpes duelen la mitad','Los chorros vienen menos seguido'],t:'Para disfrutar el barrio y la historia.'},
  normal:{n:'Normal',ic:ICS.llave,money:30,dano:1,rob:1,d:['Arrancás con $30','Los golpes duelen lo normal','Los chorros vienen cada tanto'],t:'Como fue pensado.'},
  bravo:{n:'Bravo',ic:ICS.fuego,money:10,dano:1.5,rob:.6,d:['Arrancás con $10','Los golpes duelen el doble y un poco','Los chorros vuelven enseguida'],t:'El barrio no perdona.'}};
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

/* ---------- la vista previa: el personaje de verdad (mkChar, proporciones reales), parado en tu pieza ---------- */
/* Se arma con las mismas piezas que la gente del barrio y se lo para en el lugar libre de adelante de la mesa. Mientras está abierta
   la pantalla «Tu personaje» la cámara lo mira de frente y, al terminar cada cuadro, se copia ese pedazo de la imagen al cuadro de la
   vista previa (así sale con la tinta, el rayado y la luz del juego). Se lo gira arrastrando; suelto, se mece solo. */
const PV={c:null,k:'',yaw:.3,t:0,sv:null,drag:null,n:0,at:[.15,-.62],cam:[.15,1.62,-.13]};
function pvSpec(p){ const hs={corto:'none',largo:'long',rapado:'buzz',rulos:'afro',rodete:'bun'}[p.pein]||'none', ht={gorra:'cap',lana:'beanie'}[p.gorra];
  return {name:'vos',skin:p.piel,hair:p.pelo,top:p.buzo,pants:'#34406b',shoes:'#f4f0dc',hat:ht||hs,hs,hatc:p.gorra!=='no'?p.gorraC:'',ex:p.gorra==='vincha'?'vincha':''}; }
function pvSet(p){ const sp=pvSpec(Object.assign({},PJ0,p)), k=JSON.stringify(sp); if(PV.c&&PV.k===k) return; if(PV.c) killChar(PV.c);
  const c=PV.c=mkChar(sp); PV.k=k; c.state='idle'; c.bi=1; c.root.p=[PV.at[0],0,PV.at[1]]; c.yaw=c.faceYaw=PV.yaw; c.bub.hidden=true; }
function pvOff(){ if(PV.c){ killChar(PV.c); PV.c=null; PV.k=''; } if(PV.sv){ cam.p[0]=PV.sv[0]; cam.p[2]=PV.sv[1]; cam.pitch=PV.sv[2]; PV.sv=null; } PV.drag=null; }
function pvPre(now){ const c=PV.c, dt=Math.min(.05,Math.max(0,(now-(PV.t||now))/1000)); PV.t=now;
  if(!PV.sv) PV.sv=[cam.p[0],cam.p[2],cam.pitch]; cam.p[0]=PV.cam[0]; cam.p[2]=PV.cam[1]; cam.pitch=PV.cam[2];
  c.faceYaw=PV.yaw+(PV.drag?0:Math.sin(now/1000*.55)*.5); if(PV.drag) c.yaw=c.faceYaw; animChar(c,dt); }
function pvPost(){ const cv=$('mnuCv'); if(!cv) return; const a=proj(PV.at[0],-.03,PV.at[1]), b=proj(PV.at[0],1.9,PV.at[1]); if(!a||!b) return;
  const k=canvas.width/Math.max(1,canvas.clientWidth), h=(a[1]-b[1])*1.03, w=h*cv.width/cv.height, x=(a[0]+b[0])/2-w/2, y=b[1];
  const g=cv.getContext('2d'); g.fillStyle='#15101f'; g.fillRect(0,0,cv.width,cv.height); try{ g.drawImage(canvas,x*k,y*k,w*k,h*k,0,0,cv.width,cv.height); PV.n++; }catch(_){} }
function pvWire(){ const cv=$('mnuCv'); if(!cv) return;
  cv.addEventListener('pointerdown',e=>{ PV.drag={x:e.clientX,y:PV.yaw}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
  cv.addEventListener('pointermove',e=>{ if(PV.drag) PV.yaw=PV.drag.y+(e.clientX-PV.drag.x)*.014; });
  const up=()=>{ PV.drag=null; }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up); }

/* ---------- estilos ---------- */
{ const st=document.createElement('style'); st.textContent=`
#start{display:none!important}
#mnu{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:flex-start;padding:24px clamp(16px,5vw,64px);font-family:var(--body);color:var(--ink);
  background:linear-gradient(100deg,rgba(43,36,64,.9) 0%,rgba(43,36,64,.62) 34%,rgba(43,36,64,.12) 62%,rgba(43,36,64,0) 100%)}
#mnu::before{content:'';position:absolute;inset:0;pointer-events:none;background:var(--trama) 0 0/7px 7px;-webkit-mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.7) 30%,transparent 58%);mask-image:linear-gradient(100deg,#000 0%,rgba(0,0,0,.7) 30%,transparent 58%)}
#mnu.pz::before,#mnu.pjs::before{-webkit-mask-image:none;mask-image:none}
#mnu[hidden]{display:none!important}
#mnu.pz,#mnu.pjs{background:rgba(43,36,64,.8);justify-content:center}
#mnu.pjs{background:var(--ink2)}
#mnu .mb{position:relative;width:min(540px,100%);max-height:calc(100vh - 48px);overflow:auto;background:var(--hoja);border:4px solid var(--ink);border-radius:var(--r3);box-shadow:9px 10px 0 var(--ink);padding:20px 30px 26px 24px}
#mnu .mb.wide{width:min(860px,100%)}
#mnu .mb.logo{background:none;border:0;box-shadow:none;padding:0;overflow:visible;width:min(470px,100%)}
#mnu h1{margin:0 0 4px;font-family:var(--display);font-weight:400;font-size:clamp(62px,11vw,112px);letter-spacing:3px;line-height:.86;color:var(--sun);text-shadow:var(--tk2),7px 9px 0 var(--ink);transform:rotate(-3deg);transform-origin:0 100%}
#mnu h1 span{display:block} #mnu h1 span+span{color:var(--hot);margin-left:.34em} #mnu h1 small{font-size:.62em;color:var(--blanco);letter-spacing:2px;margin-right:.14em}
#mnu h2{display:inline-block;margin:0 0 14px -6px;font-family:var(--display);font-weight:400;font-size:34px;letter-spacing:1.5px;line-height:1;color:var(--ink);background:var(--sun);border:3px solid var(--ink);border-radius:var(--r1);box-shadow:3px 4px 0 var(--ink);padding:5px 16px 3px;transform:rotate(-1.5deg)}
#mnu h3{margin:14px 0 6px;font-family:var(--display);font-weight:400;font-size:17px;letter-spacing:1.2px;color:var(--violet)}
#mnu h3 small{font-family:var(--body);font-size:12px;font-weight:500;letter-spacing:0;color:var(--gris)}
#mnu .tag{margin:10px 0 16px;font-size:16px;font-weight:500;line-height:1.35}
#mnu .logo .tag{display:inline-block;max-width:400px;margin:18px 0 16px;background:var(--paper);border:3px solid var(--ink);border-radius:var(--r1);box-shadow:4px 5px 0 var(--ink);padding:8px 13px;font-size:15px}
#mnu .sv{margin:0 0 12px;font-weight:700;font-size:13px;background:var(--ink);color:var(--paper);border-radius:var(--r1);padding:5px 11px;display:inline-block}
#mnu .mlist{display:flex;flex-direction:column;gap:11px;align-items:stretch}
#mnu .logo .mlist{width:min(330px,100%)}
#mnu .mbt{font-family:var(--display);font-size:27px;letter-spacing:1.2px;line-height:1.1;background:var(--blanco);color:var(--ink);border:3px solid var(--ink);border-radius:var(--r2);box-shadow:4px 5px 0 var(--ink);padding:8px 20px 6px;cursor:pointer;text-align:left;transition:transform .08s,box-shadow .08s}
#mnu .mbt:hover{background:var(--sun);transform:translate(-1px,-2px);box-shadow:5px 7px 0 var(--ink)} #mnu .mbt:active{transform:translate(3px,4px);box-shadow:1px 1px 0 var(--ink)}
#mnu .mbt.pri{background:var(--teal)} #mnu .mbt.pri:hover{background:#5fe0d2} #mnu .mbt.hot{background:var(--hot);color:#fff}
#mnu .logo .mbt.pri{font-size:36px;padding:10px 22px 7px}
#mnu .mbt:disabled{opacity:.45;cursor:default;transform:none}
#mnu .mbt:focus-visible,#mnu .mch:focus-visible,#mnu .msw:focus-visible,#mnu .mdif:focus-visible{outline:4px solid var(--violet);outline-offset:3px}
#mnu .mbt .mico{width:26px;height:26px;vertical-align:-4px;margin-right:8px}
#mnu .mrow{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:18px} #mnu .mrow .mbt{font-size:24px;text-align:center}
#mnu .mch{font-family:var(--body);font-weight:700;font-size:15px;color:var(--ink);background:var(--blanco);border:2.5px solid var(--ink);border-radius:var(--r1);padding:4px 13px;cursor:pointer}
#mnu .mch:hover{background:var(--paper2)}
#mnu .mch[aria-pressed=true]{background:var(--sun);box-shadow:2.5px 3.5px 0 var(--ink);transform:translate(-1px,-1px)}
#mnu .mchs{display:flex;flex-wrap:wrap;gap:8px}
#mnu .msw{width:34px;height:34px;border-radius:50% 46% 52% 48%;border:3px solid var(--ink);cursor:pointer;padding:0;background-image:linear-gradient(135deg,rgba(255,255,255,.34) 0 46%,transparent 47%)}
#mnu .msw[aria-pressed=true]{box-shadow:0 0 0 3px var(--paper),0 0 0 6.5px var(--ink);transform:scale(1.06)}
#mnu .mpj{display:grid;grid-template-columns:250px 1fr;gap:24px;align-items:start}
#mnu .pv{position:relative}
#mnu .pv canvas{display:block;width:100%;aspect-ratio:10/17;background:var(--ink2);border:4px solid var(--ink);border-radius:var(--r2);box-shadow:5px 6px 0 var(--ink);cursor:grab;touch-action:none}
#mnu .pv canvas:active{cursor:grabbing}
#mnu .pv .nm{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%) rotate(-2deg);white-space:nowrap;max-width:112%;overflow:hidden;text-overflow:ellipsis;font-family:var(--display);font-size:27px;letter-spacing:1.2px;line-height:1;background:var(--hot);color:#fff;text-shadow:var(--tk);border:3px solid var(--ink);border-radius:var(--r1);box-shadow:3px 4px 0 var(--ink);padding:6px 16px 3px}
#mnu .pv .gi{position:absolute;right:9px;top:9px;font-size:11px;font-weight:700;background:var(--paper);border:2px solid var(--ink);border-radius:var(--r1);padding:1px 7px;pointer-events:none}
#mnu .min{font:700 18px var(--body);width:100%;border:3px solid var(--ink);border-radius:var(--r1);padding:7px 12px;background:var(--blanco);color:var(--ink);box-shadow:inset 3px 3px 0 rgba(21,16,31,.12);-webkit-user-select:text;user-select:text}
#mnu .min::placeholder{color:var(--gris);opacity:.7}
#mnu .mdifs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
#mnu .mdif{position:relative;text-align:left;background:var(--blanco);border:3px solid var(--ink);border-radius:var(--r2);padding:12px 14px;cursor:pointer;font-family:var(--body);color:var(--ink);transition:transform .08s,box-shadow .08s}
#mnu .mdif:hover{background:var(--paper2)}
#mnu .mdif[aria-pressed=true]{background:var(--raya),var(--sun);background:linear-gradient(var(--sun),var(--sun)) 0 0/calc(100% - 7px) calc(100% - 7px) no-repeat,var(--raya),#f0b90b;box-shadow:5px 6px 0 var(--ink);transform:translate(-2px,-3px) rotate(-.6deg)}
#mnu .mdif b{display:block;font-family:var(--display);font-weight:400;font-size:32px;letter-spacing:1.2px;line-height:1.05} #mnu .mdif .ic .mico{width:44px;height:44px;display:block;margin-bottom:2px}
#mnu .mdif ul{margin:8px 0 8px;padding:0;list-style:none;font-size:14px;line-height:1.3;font-weight:500} #mnu .mdif li{padding-left:15px;position:relative;margin:3px 0}
#mnu .mdif li::before{content:'';position:absolute;left:1px;top:.42em;width:7px;height:7px;background:var(--ink);transform:rotate(45deg)}
#mnu .mdif i{font-size:13px;color:var(--gris);font-weight:600}
#mnu .mwarn{margin-top:14px;background:var(--rayab),var(--hot);color:#fff;border:3px solid var(--ink);border-radius:var(--r1);padding:8px 12px;font-weight:700;font-size:14px;text-shadow:0 1px 0 rgba(21,16,31,.5)}
#mnu .mopt{display:grid;grid-template-columns:1fr auto;gap:10px 16px;align-items:center;font-weight:600;font-size:15px}
#mnu .mopt input[type=range]{-webkit-appearance:none;appearance:none;width:min(230px,44vw);height:12px;background:var(--raya),var(--paper2);border:2.5px solid var(--ink);border-radius:7px;vertical-align:middle}
#mnu .mopt input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:26px;background:var(--teal);border:3px solid var(--ink);border-radius:7px 8px 6px 9px;box-shadow:2px 2px 0 var(--ink);cursor:pointer}
#mnu .mopt input[type=range]::-moz-range-thumb{width:15px;height:20px;background:var(--teal);border:3px solid var(--ink);border-radius:7px;box-shadow:2px 2px 0 var(--ink);cursor:pointer}
#mnu .mopt output{display:inline-block;min-width:52px;text-align:right;font-family:var(--display);font-size:19px;letter-spacing:.5px}
#mnu .mkeys{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;font-size:14.5px;font-weight:500;align-items:center}
#mnu .mkeys kbd{display:inline-block;font-family:var(--display);font-size:15px;letter-spacing:.6px;line-height:1.35;background:var(--ink);color:var(--paper);border-radius:6px 7px 5px 7px;padding:1px 8px 0;white-space:nowrap;box-shadow:0 2.5px 0 var(--gris)}
#mnu .mb.wide .mkeys{grid-template-columns:auto 1fr auto 1fr}
@media (max-width:820px){ #mnu .mb.wide .mkeys{grid-template-columns:auto 1fr} }
#mnu .mcred{font-family:var(--display);font-size:30px;letter-spacing:1.2px;line-height:1.05;color:var(--hot);text-shadow:var(--tk)}
#pzb{pointer-events:auto;cursor:pointer}
@media (max-width:700px){ #mnu{padding:12px;justify-content:center} #mnu .mb{padding:16px 22px 20px 16px} #mnu .mpj{grid-template-columns:1fr} #mnu .pv{max-width:170px;margin:0 auto 14px} #mnu .mdifs{grid-template-columns:1fr} #mnu .mbt{font-size:24px} }
@media (max-height:640px){ #mnu h1{font-size:clamp(48px,13vh,84px)} #mnu .logo .tag{margin:10px 0} #mnu .mlist{gap:8px} #mnu .mbt{font-size:23px;padding:5px 18px 4px} #mnu .logo .mbt.pri{font-size:28px;padding:6px 20px 4px} }
`; document.head.appendChild(st); }

/* ---------- la caja del menú ---------- */
const M=document.createElement('div'); M.id='mnu'; M.setAttribute('role','dialog'); M.setAttribute('aria-modal','true'); M.setAttribute('aria-label','Menú'); document.body.appendChild(M);
const pzB=document.createElement('button'); pzB.className='chip'; pzB.id='pzb'; pzB.type='button'; pzB.textContent='Pausa (P)'; pzB.hidden=true; $('tools').appendChild(pzB);
pzB.addEventListener('click',()=>pause(1));

const B=(id,txt,cls)=>'<button type="button" class="mbt'+(cls?' '+cls:'')+'" data-a="'+id+'">'+txt+'</button>';
const ch=(grp,val,txt,on)=>'<button type="button" class="mch" data-g="'+grp+'" data-v="'+val+'" aria-pressed="'+(on?'true':'false')+'">'+txt+'</button>';
const sw=(grp,col,on,lab)=>'<button type="button" class="msw" data-g="'+grp+'" data-v="'+col+'" style="background:'+col+'" aria-label="'+lab+' '+col+'" aria-pressed="'+(on?'true':'false')+'"></button>';
function tutOk(){ return typeof TUT==='undefined'||!!TUT.done; }
function saveInfo(){ const sv=$('savn'); return !sv.hidden&&sv.textContent?sv.textContent:''; }

function draw(){ const s=MNU.scr, P=MNU.pj||PJ0; let h='';
  M.classList.toggle('pz',MNU.paused&&s!=='main'); M.classList.toggle('pjs',s==='pj'); if(s==='pj') pvSet(P); else pvOff();
  if(s==='main'){ const cn=$('cont'), info=saveInfo();
    h='<div class="mb logo"><h1 aria-label="Capa a Capa"><span>CAPA</span><span><small>A</small>CAPA</span></h1><p class="tag">Te llega una carta sin remitente: «Hola Marta: imprimime esto». No sos Marta.</p><br>'+(info?'<p class="sv" id="mnuSv">'+esc(info)+'</p>':'')+
      '<div class="mlist">'+(!cn.hidden?B('cont','Continuar','pri'):'')+B('new',cn.hidden?'Jugar':'Nueva partida',cn.hidden?'pri':'')+B('opts','Opciones')+B('help','Cómo se juega')+B('cred','Créditos')+'</div></div>'; }
  else if(s==='pause'){ h='<div class="mb"><h2>PAUSA</h2><p class="tag">'+esc(pjName(RUN&&RUN.pj))+' · '+esc((DIFS[window.__crun.dif]||DIFS.normal).n)+'</p><div class="mlist">'+B('resume','Seguir jugando','pri')+B('opts','Opciones')+B('help','Cómo se juega')+B('quit',tutOk()?'Guardar y salir al menú':'Salir al menú (sin guardar)')+'</div>'+(tutOk()?'':'<div class="mwarn">La partida se empieza a guardar cuando terminás el tutorial.</div>')+'</div>'; }
  else if(s==='pj'){ h='<div class="mb wide"><h2>TU PERSONAJE</h2><div class="mpj"><div class="pv"><div id="mnuPv"><canvas id="mnuCv" width="340" height="578" aria-label="Tu personaje, de cuerpo entero"></canvas></div><span class="gi">Arrastrá para girar</span><div class="nm" id="mnuNm">'+esc(pjName(P))+'</div></div><div>'+
      '<h3>Cómo te llaman</h3><input class="min" id="mnuNom" maxlength="16" placeholder="Tu nombre" value="'+esc(P.nombre)+'" autocomplete="off">'+
      '<h3>Te tratan de</h3><div class="mchs">'+TRATO.map(t=>ch('trato',t[0],t[1],P.trato===t[0])).join('')+'</div>'+
      '<h3>Piel</h3><div class="mchs">'+PIEL.map(c=>sw('piel',c,P.piel===c,'Piel')).join('')+'</div>'+
      '<h3>Pelo</h3><div class="mchs">'+PEIN.map(t=>ch('pein',t[0],t[1],P.pein===t[0])).join('')+'</div><div class="mchs" style="margin-top:8px">'+PELO.map(c=>sw('pelo',c,P.pelo===c,'Pelo')).join('')+'</div>'+
      '<h3>En la cabeza</h3><div class="mchs">'+GORR.map(t=>ch('gorra',t[0],t[1],P.gorra===t[0])).join('')+'</div>'+(P.gorra!=='no'?'<div class="mchs" style="margin-top:8px">'+ROPA.map(c=>sw('gorraC',c,P.gorraC===c,'Color')).join('')+'</div>':'')+
      '<h3>Buzo <small>(son las mangas que ves al jugar)</small></h3><div class="mchs">'+ROPA.map(c=>sw('buzo',c,P.buzo===c,'Buzo')).join('')+'</div>'+
      '</div></div><div class="mrow">'+B('back','Atrás')+B('rnd',ICS.dado+'Al azar')+B('next','Siguiente','pri')+'</div></div>'; }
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
  else if(s==='help'){ const k=(a,b)=>'<span>'+a.split(' ').map(x=>'<kbd>'+x.replace('_',' ')+'</kbd>').join(' ')+'</span><span>'+b+'</span>';
    h='<div class="mb wide"><h2>CÓMO SE JUEGA</h2><p class="tag" style="margin-top:0">Tenés un taller de impresión 3D. Tomá pedidos, imprimí, cobrá y hacé crecer el negocio. Y averiguá qué le pasó a Marta.</p><div class="mkeys">'+
      k('W A S D','Moverse')+k('Mouse','Mirar (hacé clic en la pantalla para tomarlo)')+k('E','Acción: tomar, imprimir, entregar, abrir')+k('Espacio','Saltar')+k('Shift','Correr')+k('C','Celular: misiones y mensajes')+k('E','Frente a la compu: pedidos, tienda, negocio, empresa e inventario de muebles')+k('F','Mover un mueble (B lo guarda)')+k('Tab','Inventario: armadura, arma y el Banco de armas')+k('Z','Cambiar de arma')+k('Clic','Con el arma afuera: tirar (la E sigue usando lo que tengas cerca)')+k('Clic_derecho','Levantar el escudo')+k('R','Recargar')+k('M','Mapa del barrio')+k('K','Habilidades')+k('X','Sacar o guardar el arma')+k('H','Pantalla fija o dinámica (los datos se apagan solos cuando no hacen falta)')+k('N','Sonido sí o no')+k('P','Pausa')+
      '</div><div class="mrow">'+B('back','Volver','pri')+'</div></div>'; }
  else if(s==='cred'){ h='<div class="mb"><h2>CRÉDITOS</h2><p class="tag">Capa a Capa es un juego de <b>AF PRINT 3D</b>, de Villa Carlos Paz, Córdoba.<br>Idea y dirección: Facu.<br>Programado con Claude.<br>Letras: Bangers y Fredoka (licencia SIL Open Font).</p><p class="mcred">«Capa a capa»</p><p class="tag" style="margin-top:4px">es lo que Marta les repetía a sus alumnos.</p><div class="mrow">'+B('back','Volver','pri')+'</div></div>'; }
  M.innerHTML=h; wire(); }

function upPreview(){ const nm=$('mnuNm'); if(MNU.scr==='pj') pvSet(MNU.pj); if(nm) nm.textContent=pjName(MNU.pj); }
function go(s){ MNU.from=MNU.scr; MNU.scr=s; draw(); const f=M.querySelector(s==='pj'?'#mnuNom':'.mbt.pri,.mbt'); if(f&&!isTouch) try{ f.focus({preventScroll:true}); }catch(_){} }
function wire(){
  M.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.a)));
  M.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.g,b.dataset.v)));
  const nom=$('mnuNom'); if(nom) nom.addEventListener('input',()=>{ MNU.pj.nombre=nom.value.slice(0,16); upPreview(); });
  const rng=(id,k,f)=>{ const e=$(id); if(e) e.addEventListener('input',()=>{ OPT[k]=+e.value; $(id+'O').textContent=f(OPT[k]); optSave(); }); };
  pvWire();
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
function close(){ MNU.open=0; MNU.scr=''; M.hidden=true; pzB.hidden=false; pvOff(); }
function startNew(){ RUN={pj:Object.assign({},MNU.pj,{nombre:(MNU.pj.nombre||'').trim().slice(0,16)}),dif:MNU.dif}; wr('capa_run_v1',RUN); setRun(RUN); pjApply(RUN.pj);
  try{ TYC.newOK=1; }catch(_){} close(); $('go').click(); money=DIFS[RUN.dif].money; bump(); greet(1); }
function startCont(){ if(!RUN) RUN={pj:Object.assign({},PJ0),dif:'normal'}; setRun(RUN); pjApply(RUN.pj); close(); $('cont').click(); greet(0); }

/* ---------- pausa: el juego se congela (el reloj del barrio no corre) ---------- */
function pause(on){ if(!started) return; on=!!on; if(on===!!MNU.paused) return;
  if(on){ MNU.paused=1; MNU.open=1; for(const k in window.__ty.keys) window.__ty.keys[k]=false; try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(_){} M.hidden=false; pzB.hidden=true; go('pause'); }
  else { MNU.paused=0; close(); canvas.focus(); lockReq(); } }
{ const fr=frame; frame=function(now){ if(MNU.paused){ lastT=now; requestAnimationFrame(frame); return; } const pv=MNU.open&&MNU.scr==='pj'&&PV.c; if(pv) pvPre(now); fr(now); if(pv) pvPost(); }; }
/* con el menú abierto, las teclas no le llegan al juego (escribir el nombre no prende el celular) */
addEventListener('keydown',e=>{ if(!MNU.open){ if(started&&e.code==='KeyP'&&!e.repeat&&!shopOpen&&!mapOpen&&!skOpen&&!cpOpen&&!dayOpen){ e.preventDefault(); pause(1); } return; }
  e.stopImmediatePropagation(); if(e.code==='Tab') return;
  if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat&&e.target.id!=='mnuNom'){ e.preventDefault(); if(MNU.paused&&MNU.scr==='pause') pause(0); else if(MNU.scr!=='main'&&MNU.scr!=='pause') act('back'); } },true);
/* el inicio copia lo que el juego ya decide: si hay partida guardada, si todavía la está buscando */
let sig=''; setInterval(()=>{ if(!MNU.open||MNU.scr!=='main') return; const cn=$('cont'), s=[cn.hidden,cn.disabled,$('go').disabled,saveInfo()].join('|'); if(s===sig) return; sig=s; draw(); M.querySelectorAll('[data-a="cont"]').forEach(b=>b.disabled=cn.disabled); M.querySelectorAll('[data-a="new"]').forEach(b=>b.disabled=$('go').disabled); },250);
draw();
if(RUN&&RUN.pj) pjApply(RUN.pj);
window.__menu={MNU,OPT,DIFS,PJN,PV,pvSpec,pjApply,pause,act,pick,get TUT(){ return typeof TUT==='undefined'?null:TUT; },get RUN(){ return RUN; }};
}
