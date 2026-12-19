/* ============ Clientes con historia: nuevos por etapa y recomendaciones ============
   Pedido de Facu (diciembre 2026): «clientes con historia», «clientes nuevos por etapa» y «te recomiendan».
   Cada etapa de la empresa trae un cliente grande nuevo (con su historia) y otro que llega solo si alguien te recomienda:
   cuando entregás bien (a tiempo, del color pedido, prolijo) el primer pedido de un cliente, te recomienda con el siguiente.
   Los clientes que ya conocés vuelven cada pocos días con pedidos más grandes; los recomendados pagan 10% más la primera vez.
   La pestaña Empresa muestra la cadena: quién te recomendó con quién y quién falta conocer.
   Estado: TY.cl = {m: {id: {d: entregas, nx: día del próximo pedido, by: quién lo recomendó}}, r: {id: quién lo recomendó (pendiente)}}. */
{
const CLI=window.__clientes={};
const S=()=>{ const s=TY.cl||(TY.cl={m:{},r:{}}); if(!s.o) s.o={}; return s; };   // o: pedido → cliente (la partida guardada no guarda las marcas de cada pedido)
const EMPR=()=>window.__empresa, stg=()=>EMPR().stage();
// s: etapa desde la que aparece (0 = el cuarto); via: 'etapa' o el id de quien lo recomienda; rec: a quién recomienda
const CL=[
 {id:'arq',s:1,via:'etapa',n:'Estudio Línea Fina',w:'dos arquitectas recién recibidas',pr:['torre','porta','maceta'],q:[2,3],k:1.25,rec:'esc',
  hi:'Somos dos arquitectas recién recibidas. El cliente quiere ver todo en chiquito antes de pagar en grande. Como todos.',
  rc:'Las de Línea Fina le pasaron tu número a la seño de la Escuela 214. Dicen que «le hacés precio a la educación».'},
 {id:'esc',s:1,via:'arq',n:'Escuela N.º 214',w:'la seño Graciela y la feria de ciencias',pr:['cohete','vaso','trompo'],q:[3,4],k:1.15,rec:'club',
  hi:'Hola, soy la seño de 5.º. Necesitamos cohetes para la feria de ciencias. Que no vuelen, por favor. El año pasado voló uno.',
  rc:'La seño Graciela te recomendó en la comisión del club. Ahí todos son padres de alguien.'},
 {id:'inmo',s:2,via:'etapa',n:'Inmobiliaria Cimientos',w:'cada casa que venden, un regalo',pr:['maceta','florero','porta'],q:[4,6],k:1.3,rec:'constr',
  hi:'Por cada casa que vendemos regalamos algo lindo. Este mes vendimos un montón: el mercado está loco. Nosotros también.',
  rc:'En Cimientos les gustó tanto que le pasaron tu contacto a la Constructora Pirca. «Un pibe que cumple», dijeron. Raro.'},
 {id:'club',s:2,via:'esc',n:'Club Atlético Humedad',w:'la comisión directiva',pr:['peon','trofeo','vaso'],q:[4,6],k:1.25,rec:'muni',
  hi:'La comisión necesita premios para el torneo de bochas. Presupuesto hay. Poco, pero hay. Bah, hay voluntad.',
  rc:'El presidente del club es primo del secretario de Cultura. Ya le habló de vos en el asado.'},
 {id:'constr',s:3,via:'inmo',n:'Constructora Pirca',w:'la obra no espera',pr:['porta','bol','torre'],q:[6,10],k:1.35,rec:'cadena',
  hi:'Necesitamos piezas para la maqueta de un edificio de doce pisos. Que se entienda dónde va el balcón; el arquitecto no lo sabe.',
  rc:'El ingeniero de Pirca le contó a su cuñado, que compra para la cadena de jugueterías Rondín. Llamado importante en camino.'},
 {id:'muni',s:3,via:'club',n:'Municipalidad · Cultura',w:'el aniversario del pueblo',pr:['jarron','candelabro','mate'],q:[6,8],k:1.3,rec:'expo',
  hi:'Para el aniversario del pueblo queremos souvenirs para las autoridades. Que digan «orgullo local». Y que lleguen antes del acto.',
  rc:'En la Municipalidad te mencionaron en el acto. Una distribuidora del Litoral estaba ahí y anotó tu nombre.'},
 {id:'cadena',s:4,via:'constr',n:'Jugueterías Rondín',w:'una cadena con nueve sucursales',pr:['trompo','cohete','peon'],q:[12,16],k:1.45,rec:'expo',
  hi:'Tenemos nueve sucursales y un problema: los juguetes importados no llegan. Vos estás acá. Eso ya es mucho.',
  rc:'Rondín te recomendó con la Distribuidora del Litoral. Si les gusta, tus piezas van a estar en tres provincias.'},
 {id:'expo',s:4,via:'cadena',alt:'muni',n:'Distribuidora del Litoral',w:'tres provincias y un camión',pr:['lampara','jarron','candelabro'],q:[16,22],k:1.6,
  hi:'Tenemos un camión, tres provincias y ganas. Si cumplís esta, sos proveedor oficial. Si no, sos anécdota.'}];
CLI.CL=CL;
const byId=id=>CL.find(c=>c.id===id);
const prOf=c=>{ const L=LEGAL.filter(p=>(p.lv||1)<=SK.lv), P=c.pr.map(id=>L.find(p=>p.id===id)).filter(Boolean); return pick(P.length?P:L.length?L:LEGAL); };
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function order(c,first){ const s=S(), m=s.m[c.id], pr=prOf(c), qty=ri(c.q[0],c.q[1])+Math.min(4,(m&&m.d)||0);
  const o={ph:1,id:PH.n++,nick:c.n,sp:pick(CLIENTS),pr,col:pr.gold?'#ffd23f':pickCol(),col2:pick(SHELFA()),state:'new',left:260,max:260,tut:false,shady:false,qty,done:0,inp:0,bulk:qty>=4?1:0,cl:c.id,
    bonus:c.k*(first&&m&&m.by?1.1:1)};
  TYC.price(o); return o; }
CLI.order=order;
function meet(c,by){ const s=S(); if(s.m[c.id]) return; s.m[c.id]={d:0,nx:CLK.day,by:by||''}; delete s.r[c.id]; }
// quién está listo para pedir hoy: los de la etapa, los recomendados que ya tienen su etapa, y los conocidos que vuelven
function due(){ const s=S(), i=stg(), out=[];
  for(const c of CL){ const m=s.m[c.id];
    if(window.__camVeto&&window.__camVeto(c)) continue;   // con el negro, la escuela y el municipio no te llaman (caminos.js)
    if(!m){ if(c.s>i) continue; if(c.via==='etapa') out.push([c,1]); else if(s.r[c.id]||(window.__camVip&&window.__camVip(c))) out.push([c,1]); }
    else if(CLK.day>=m.nx&&!PH.list.some(o=>o.cl===c.id)) out.push([c,0]); }
  return out; }
CLI.due=due;
function send(c,first){ const s=S(); if(first) meet(c,s.r[c.id]); const m=s.m[c.id]; m.nx=CLK.day+ri(3,5); const o=order(c,first); s.o[o.id]=c.id; phNew(o);
  if(first) setTimeout(()=>toast('Cliente nuevo: '+c.n+'. «'+c.hi+'»',false,6500),400); return o; }
CLI.send=send;
// a la mañana llega como mucho uno (primero los nuevos)
{ const nd=TYC.newDay; TYC.newDay=function(){ const r=nd.apply(TYC,arguments); if(!TUT.done) return r; const L=due().sort((a,b)=>b[1]-a[1]);
    if(L.length&&PH.list.filter(o=>!o.stk).length<TYC.cap()+2){ const [c,f]=L[0]; send(c,!!f); } return r; }; }
// el primer pedido llega apenas se abre la etapa (sin esperar a la mañana)
let chk=0; { const tk=TYC.tick; TYC.tick=function(dt){ tk.apply(TYC,arguments); if(!started||!TUT.done) return; chk-=dt; if(chk>0) return; chk=4;
    const L=due().filter(x=>x[1]); if(L.length&&isOpen()&&!PH.list.some(o=>o.cl&&!S().m[o.cl]?.d&&o.state==='new')) send(L[0][0],true); }; }
// entregado bien: suma, y el primero recomienda
{ const ap=TYC.apply; TYC.apply=function(sv){ ap.apply(TYC,arguments); const s=S(), keep={}; for(const o of PH.list) if(s.o[o.id]){ o.cl=s.o[o.id]; keep[o.id]=o.cl; } s.o=keep; }; }
{ const op=TYC.onPaid; TYC.onPaid=function(o,amt){ op.apply(TYC,arguments); if(!o||!o.cl) return; const s=S(); delete s.o[o.id]; const c=byId(o.cl), m=s.m[o.cl]; if(!c||!m) return; m.d++;
    const bien=!o.late&&!o.wrong&&!o.mix&&!o.rough;
    if(bien&&c.rec&&m.d===1){ const id=c.rec; if(byId(id)&&!s.m[id]&&!s.r[id]){ s.r[id]=c.id; setTimeout(()=>toast('¡Te recomendaron! '+c.rc,false,6500),1200); } }
    if(!bien&&m.d===1) toast(c.n+': «Bien, pero esperábamos más.» No te van a recomendar por ahora.',true,4200);
    phSig=''; }; }

/* la sección de la pestaña Empresa: la cadena de clientes */
CLI.html=function(){ const s=S(), i=stg(); if(i<1&&!Object.keys(s.m).length) return '';
  const known=CL.filter(c=>s.m[c.id]), lock=CL.filter(c=>!s.m[c.id]);
  let h='<div class="po emp-wide"><div class="poh"><span>Clientes grandes</span><span>'+known.length+' de '+CL.length+'</span></div><div class="clg">';
  h+=CL.map(c=>{ const m=s.m[c.id]; if(m){ const by=m.by&&byId(m.by); return '<div class="clc ok"><b>'+c.n+'</b><small>'+c.w+'</small><small>'+m.d+' pedido'+(m.d!==1?'s':'')+' entregado'+(m.d!==1?'s':'')+(by?' · te recomendó '+by.n:'')+'</small></div>'; }
      const pend=s.r[c.id]; const why=c.s>i?'Llega en la etapa '+(c.s+1)+(c.via!=='etapa'&&pend?' (ya te recomendaron)':''):c.via==='etapa'?'Está por escribirte':pend?'Te recomendaron: está por escribirte':'Alguien te tiene que recomendar ('+byId(c.via).n+(c.alt?' o '+byId(c.alt).n:'')+')';
      return '<div class="clc"><b>'+(c.s>i?'???':c.n)+'</b><small>'+why+'</small></div>'; }).join('');
  return h+'</div><p class="eqtip">Entregá a tiempo, del color pedido y prolijo: el primer pedido bien hecho de cada cliente grande te consigue una recomendación.</p></div>'; };
EMPR().extra.push(CLI.html);

{ const st=document.createElement('style'); st.textContent=`
.clg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:6px} .clc{display:flex;flex-direction:column;gap:2px;padding:6px 9px;border:2px dashed var(--gris);border-radius:var(--r1);background:var(--raya),var(--paper2);color:var(--gris)}
.clc.ok{background:var(--paper);border:2px solid var(--ink);color:var(--ink);box-shadow:2px 3px 0 var(--sun)} .clc small{font-size:11px;font-weight:600} .clw{margin:2px 0 0;font-size:11px;font-weight:600}`; document.head.appendChild(st); }
}
