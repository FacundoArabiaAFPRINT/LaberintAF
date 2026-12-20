/* ============ el primer día: tranquilo, solo por la compu, y todos creen que sos Marta ============ */
/* Pedido de Facu (diciembre 2026): «se arma un caos el primer día, que sea paulatino. El primer día solo pedidos a la PC; deben
   ser dirigidos a Marta: "hola Marta, haceme esto, como la otra vez"… y luego todos los personajes descubren que ya no es Marta
   y se va corriendo la voz, hasta que ya sí saben que no sos Marta, y ahí empezás a averiguar quién es Marta en el día 2».
   - Día 1: no hay pedidos web ni envíos; los pedidos de la compu llegan de a uno y bien espaciados (hasta 4), todos legales.
   - Cada pedido del día 1 viene con una nota para Marta. Al venir a buscarlo, el cliente descubre que no sos ella (TY.rumor sube)
     y las notas siguientes ya lo saben a medias, hasta que todo el barrio lo sabe. Al pasar al día 2 se cierra con eso,
     y la trama («Hola, Marta») arranca sola ese día. Lo que dicen al retirar también sale con subtítulo. */
{
const PD=window.__pd={};
const d1=()=>CLK.day===1&&TUT.done;
const nm=o=>o.pr.name.replace(/^(unas|unos|una|un) /,m=>m);
const rum=()=>TY.rumor||0;
const pk=a=>a[Math.floor(Math.random()*a.length)];
/* lo que escriben en el pedido, según cuánto se corrió la voz */
const NOTA=[
  o=>pk(['Hola Marta, ¿me hacés '+nm(o)+' como la otra vez? Paso a buscarlo.','Marta querida: necesito '+nm(o)+'. Lo de siempre, vos ya sabés.','¡Hola Marti! ¿Tenés para hacerme '+nm(o)+'? Igualito al de la vez pasada.','Marta, soy yo. Otra vez '+nm(o)+', que el anterior lo rompió el gato.']),
  o=>pk(['Marta, me dijeron que hay alguien nuevo en tu casa. ¿Es verdad? Igual necesito '+nm(o)+'.','¿Marta? Mora anda diciendo que ya no vivís ahí. Debe ser un chisme. Haceme '+nm(o)+', porfa.']),
  o=>pk(['Hola. Vos no sos Marta, ¿no? Ya se sabe en todo el barrio. ¿Me hacés '+nm(o)+' igual?','Ya sé que Marta no está. Si vos imprimís como ella, necesito '+nm(o)+'.'])];
/* lo que dicen al venir a buscarlo */
const RETIRO=[
  ['¡Marta! ¿Está Marta? ...¿Y vos quién sos?','¿Cómo que se fue? Marta no se iba ni al almacén sin avisar.'],
  ['Así que es cierto: no sos Marta. Me lo dijo Mora.','¿Y ella dónde se metió? Nadie sabe nada.'],
  ['Ah, vos sos quien vive en lo de Marta. Ya me contaron.','Hace meses que nadie la ve. Raro, ¿no?']];

/* día 1: los pedidos nacen tranquilos y legales, con su nota para Marta */
{ const g0=TYC.gen; TYC.gen=function(tut){ let o=g0.call(TYC,tut); if(tut||!d1()) return o;
    for(let i=0;i<12&&(o.shady||o.dlv!=null||o.bulk||o.urg||o.big||o.ptut);i++){ PH.n--; o=g0.call(TYC,tut); }
    if(o.ptut){ o.ptut=0; TY.ptut=0; } o.urg=0; o.due=0; o.rum=Math.min(2,rum()); o.note=NOTA[o.rum](o); o.left=o.max=Math.max(o.max,160); return o; };
  const ok0=TYC.ordK; TYC.ordK=function(){ return ok0.call(TYC)*(d1()?2.6:1); };
  const ft=finishTut; finishTut=function(){ ft(); if(CLK.day===1) PH.t=Math.max(PH.t,32); };
  /* la nota se ve en la tarjeta del pedido */
  const cd=TYC.card; TYC.card=function(o,sw){ const h=cd.call(TYC,o,sw); if(!o.note) return h; return h.replace('</div><p>','</div><p class="nota">«'+o.note+'»</p><p>'); };
  const st=document.createElement('style'); st.textContent='#phbody .po .nota{font-style:italic;font-weight:600;background:#fff3b8;border:2px solid var(--ink);border-radius:3px 9px 3px 9px;padding:4px 9px;margin:4px 3px 4px 0;transform:rotate(-.6deg);box-shadow:2px 2px 0 rgba(21,16,31,.2)}'; document.head.appendChild(st); }
/* día 1: nada de pedidos web (la pestaña Web aparece el día 2) */
{ const wt=webTick; webTick=function(dt){ if(CLK.day<2) WEB.t=Math.max(WEB.t,12); return wt(dt); }; }
/* al retirar: descubren que no sos Marta */
{ const sy=say; say=function(c,html,sec){ const o=c&&c.order;
    if(o&&o.rum!=null&&CLK.day===1&&!o.rDone&&/^Vengo a buscar/.test(String(html))){ o.rDone=1; const L=RETIRO[Math.min(2,rum())]; sy(c,L[0],3.4); sub(c,L[0],3.4);
      setTimeout(()=>{ if(CH.includes(c)){ sy(c,L[1],3.6); sub(c,L[1],3.6); } },3500); TY.rumor=rum()+1; return; }
    return sy(c,html,sec); };
  function sub(c,t,s){ const I=window.__intro; if(I&&I.subtitle) I.subtitle(c.sp.name,t,s); } }
/* pasar al día 2: ya lo sabe todo el barrio */
{ const nd=TYC.newDay; TYC.newDay=function(){ nd.call(TYC); if(CLK.day===2&&!TY.rumorD){ TY.rumorD=1; TY.rumor=Math.max(3,rum());
    $('dayl').insertAdjacentHTML('beforeend','<p><b>Ya todo el barrio sabe que no sos Marta.</b> Y nadie sabe dónde está. Hoy empezás a averiguarlo.</p>'); } }; }
Object.assign(PD,{card:o=>TYC.card(o,c=>''),phDone:o=>phDone(o),newDay:()=>TYC.newDay(),NOTA,RETIRO}); Object.defineProperty(PD,'rumor',{get:rum});
}
