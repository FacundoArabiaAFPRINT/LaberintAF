/* ============ mensajes del celular: conversaciones con la gente del barrio, con respuestas para elegir ============ */
/* Llegan de a una, a lo sumo una por día (más la primera). Cada conversación es una lista de pasos:
   {t:'lo que te escriben'} o {o:[{r:'lo que contestás', a:['lo que te responden',…], fx}]}.
   Tono: serio, de barrio, con algo de humor de grandes, sin pasarse. No adelantan nada de la historia de Marta. */
{
const CV=[
 {id:'vieja1', de:'Mamá', dia:1, m:[
   {t:'¿Llegaste bien a la casa nueva? Tu tía dice que ese barrio es peligroso. Tu tía piensa que todo es peligroso, hasta el yogur vencido un día.'},
   {o:[{r:'Llegué bien, ma. La casa es chica pero tiene un taller.',a:['¿Un taller? ¿Y vos qué sabés de talleres?','No me contestes, ya sé: lo viste en un video.']},
       {r:'Bien, ma. Tiene goteras, pero por lo que pago, ni me quejo.',a:['Lo que es tuyo se arregla. Lo que es alquilado, se aguanta y se reclama.','Eso me lo decía tu abuelo. Él tampoco arreglaba nada, pero lo decía lindo.']}]},
   {t:'Te dejé plata para el primer mes. No la gastes toda en plástico.'},
   {o:[{r:'Te prometo que el plástico va a dar plata.',a:['Eso me dijo tu padre del bitcoin. Te quiero igual.']},
       {r:'Gracias, ma. En serio.',a:['De nada. Comé algo que no venga en sobre, por favor.']}]}]},
 {id:'chola1', de:'Doña Chola', dia:2, h:[8,20], m:[
   {t:'[[Nene/Nena/Nene]], soy la de enfrente, la del jardín con los enanos. Te vi llegar con cajas. ¿Sos [[pariente/pariente/pariente]] de Marta?'},
   {o:[{r:'No, no la conozco. Alquilé la casa.',a:['Ah. Bueno, mejor. Digo, mejor para vos: los parientes siempre terminan peleando por las cosas.','Marta era un sol. Se fue de un día para el otro. No se despidió de nadie, y eso no era de ella.']},
       {r:'¿Quién es Marta?',a:['La que vivía antes ahí. Hacía muñequitos de plástico con una máquina que zumbaba toda la noche.','Se fue de golpe. Yo le había prestado una fuente de horno y todavía la espero, a la fuente y a ella.']}]},
   {t:'Cualquier cosa que necesites, tocás el timbre. El timbre no anda, así que gritás.'},
   {o:[{r:'Gracias, Doña Chola. Si sabe algo de Marta, avíseme.',a:['Yo sé de todo, [[nene/nena/nene]]. El tema es qué te cuento y qué me guardo.']},
       {r:'¿Y su marido no se molesta si grito?',a:['Mi marido no escucha ni cuando le hablo yo. Hace cuarenta años. Es el secreto del matrimonio.']}]}]},
 {id:'profe1', de:'El Profe', dia:3, h:[9,22], m:[
   {t:'Me dijeron que hay alguien imprimiendo otra vez en esa casa. Te escribo porque esa máquina zumbando me trae recuerdos.'},
   {o:[{r:'¿Usted conoce el oficio?',a:['Enseñé treinta años. Primero carpintería, después esto, que es carpintería sin astillas.','La primera regla es la más aburrida: la primera capa es la casa entera. Si sale torcida, lo demás no importa.']},
       {r:'Todavía no sé bien lo que hago.',a:['Bien. Los que dicen que saben son los que me traen piezas con hilos.','Andá despacio. La impresora no tiene apuro: el apurado sos vos.']}]},
   {t:'Te voy a dar un consejo que no me pediste, que es la mejor clase de consejo: cobrá lo que vale. En este barrio todos quieren lo bueno al precio de lo malo.'},
   {o:[{r:'Pero si cobro mucho no me compran.',a:['Si cobrás poco te compran y te fundís con una sonrisa. Elegí cómo querés fundirte, por lo menos.']},
       {r:'Anotado, Profe.',a:['No lo anotes. Hacelo. Anotar es lo que hace uno para sentir que ya lo hizo.']}]}]},
 {id:'ruben1', de:'Rubén', dia:4, h:[17,23], m:[
   {t:'Hola. Soy Rubén, el del pasacalle de la esquina. Sí, el de "PERDONAME". No es para vos, tranquilo.'},
   {o:[{r:'¿Para quién es?',a:['Para alguien que ya no lo lee, supongo. Pero lo dejo. Hay cosas que uno cuelga para no tener que decirlas en voz alta.']},
       {r:'Lo vi. Es un pasacalle muy grande.',a:['Las disculpas chicas no sirven. Mi ex decía eso. Mi ex también decía que el pasacalle era ridículo. Las dos cosas eran ciertas.']}]},
   {t:'Te escribía por otra cosa: ¿me imprimirías un llavero con una torre de ajedrez? Una torre sola. Es una tontería.'},
   {o:[{r:'Claro. Pasate por el taller y lo vemos.',a:['Gracias. Lo de la torre te lo explico otro día. O nunca, depende cómo me agarre.'],fx:()=>{ TY.rep=Math.min(5,(TY.rep||0)+.05); }},
       {r:'¿Por qué una torre?',a:['Porque es la única pieza que va derecho y no se hace la loca. Ojalá uno fuera así.']}]}]},
 {id:'nelly1', de:'La Nelly', dia:5, h:[9,19], m:[
   {t:'Buen día, soy la Nelly, tesorera del Centro de Jubilados Los Pibes. Chola me pasó tu número sin preguntarme, como hace con todo.'},
   {t:'Necesitamos fichas nuevas para el bingo de los jueves. Las de cartón se nos mojan con el mate.'},
   {o:[{r:'Le hago un precio de jubilado.',a:['Eso es lo que me gusta escuchar. Nosotros pagamos con puntualidad y con quejas, las dos cosas.'],fx:()=>{ TY.rep=Math.min(5,(TY.rep||0)+.05); }},
       {r:'¿Y no tienen fichas viejas?',a:['Tuvimos unas muy lindas, de plástico. Mejor no hablemos de esas fichas. Fue un año difícil para la caja del Centro.','Las termas las vamos a ver por foto, como siempre.']}]},
   {t:'Cuando pueda, venga a jugar un cartón. Hay pastelitos y nadie pregunta nada que no tenga que preguntar.'},
   {o:[{r:'Voy un jueves, prometido.',a:['No prometa. Venga. Los que prometen son los candidatos.']},
       {r:'¿Puedo llevar a mi gato?',a:['Si no se sienta en los cartones, sí. El último gato que vino ganó dos líneas y se fue sin saludar.']}]}]},
 {id:'tomi1', de:'Tomi', dia:6, h:[14,23], m:[
   {t:'Che, ¿vos imprimís cosas? Necesito una carcasa para el celu que no diga "la quiero" en strass. Fue una relación muy corta para tanto strass.'},
   {o:[{r:'Te hago una lisa, negra, sin preguntas.',a:['Sos [[un profesional/una profesional/une profesional]]. Negra como mi corazón esta semana.']},
       {r:'¿Y si le ponemos "la superé"?',a:['Jaja. Todavía no. Ponele "en proceso". Como las impresiones, ¿no? Capa por capa.']}]},
   {t:'Posta, gracias. Mi vieja dice que tengo que hablar más de lo que me pasa. Le dije que ya hablo: con vos, de carcasas.'},
   {o:[{r:'Tu vieja tiene razón, eh.',a:['Las viejas siempre tienen razón. Es agotador.']},
       {r:'Cuando quieras, pasate y tomamos unos mates.',a:['Dale. Llevo bizcochitos. De los de grasa, que las penas con dulce no se arreglan.']}]}]},
 {id:'anselmo1', de:'Don Anselmo', dia:7, h:[7,13], m:[
   {t:'[[Joven/Joven/Joven]], buen día. Soy Anselmo, el de la ferretería. Le escribo porque usted compra tornillos de a cinco y eso me preocupa.'},
   {o:[{r:'Compro lo que necesito.',a:['Eso dice todo el mundo y vuelve a las dos horas. Compre de a cincuenta: lo que sobra se guarda en un frasco, como hacía mi padre.','El frasco de tornillos es la herencia más honesta que hay.']},
       {r:'Es que la plata no me sobra.',a:['Lo sé. A nadie le sobra. Por eso le fío: me paga cuando cobre. Si no me paga, le hago la cruz y lo nombro en misa.']}]},
   {t:'Y otra cosa: si llueve, fíjese el techo de esa casa. Marta lo sellaba siempre en abril. Este año no lo hizo nadie.'},
   {o:[{r:'Gracias por avisar. ¿Qué uso para sellar?',a:['Membrana en pasta y paciencia. La membrana la vendo yo; la paciencia, no.']},
       {r:'¿Usted la conocía bien a Marta?',a:['Le vendía de todo. Doce placas de yeso fue lo último que salió para esa casa, y ella nunca compraba yeso.','Pero bueno, uno vende y no pregunta. Así se mantiene un negocio cuarenta años.']}]}]},
 {id:'vieja2', de:'Mamá', dia:8, h:[19,23], m:[
   {t:'¿Estás comiendo? Te veo [[flaco/flaca/flaque]] en las fotos. Bueno, no me mandás fotos. Te imagino [[flaco/flaca/flaque]].'},
   {o:[{r:'Como bien, ma. Fideos, más que nada.',a:['Los fideos no son una dieta, son una emergencia.','Te mando una vianda con el Correo. Llega tarde pero llega, como tu tío a los cumpleaños.']},
       {r:'Ma, estoy laburando mucho. Estoy bien.',a:['Ya sé que estás bien. Igual me preocupo: es lo que hago desde que naciste, no lo voy a dejar ahora.','Una cosa nomás: no te olvides de dormir. El que no duerme, después atiende mal a todos, empezando por él mismo.']}]},
   {t:'Te quiero. No lo digo mucho porque en esta familia se dice con comida.'},
   {o:[{r:'Yo también te quiero, ma.',a:['Ay. Ahora me hiciste llorar y tengo la salsa en el fuego.']},
       {r:'Mandá la vianda, entonces.',a:['Eso fue un te quiero, ¿no? Lo tomo.']}]}]},
 {id:'af1', de:'Facu · AF PRINT', dia:9, h:[10,20], m:[
   {t:'Hola, somos Facu y André, de AF PRINT. Nos llegó que hay alguien trabajando en esa casa. Perdón la pregunta: ¿cómo anda la máquina vieja que había ahí?'},
   {o:[{r:'¿Ustedes conocían la casa?',a:['Aprendimos a imprimir ahí, los sábados. Llegábamos en bici y nos íbamos con las manos llenas de plástico y la cabeza llena de ideas.','Hace mucho que no pasamos. Tendríamos que haber pasado más.']},
       {r:'¿Por qué les interesa?',a:['Por cariño, más que nada. Y por culpa, un poco. La culpa es como la humedad: no la ves y un día está en todas las paredes.']}]},
   {t:'Si necesitás algo, filamento, un consejo, una mano, escribinos. Esta vez contestamos rápido. Prometido.'},
   {o:[{r:'¿"Esta vez"?',a:['Es una historia larga. Otro día, con un café de por medio. Mejor dos.']},
       {r:'Gracias. Lo tengo en cuenta.',a:['A vos. Y una regla que nos enseñaron ahí: la pieza no miente. Si sale mal, algo se hizo mal. Con la gente es parecido.']}]}]},
 {id:'chola2', de:'Doña Chola', dia:10, h:[8,21], m:[
   {t:'[[Nene/Nena/Nene]], hoy es el aniversario de casada. Cuarenta y dos años. Mi marido se acordó a las siete de la tarde, que para él es un récord.'},
   {o:[{r:'¡Felicidades! ¿Cuál es el secreto?',a:['Dormir en camas separadas y pelear siempre por lo mismo, así no hay sorpresas.','No, en serio: aguantarse en los días malos. En los buenos se aguanta cualquiera.']},
       {r:'¿Y qué le regaló?',a:['Un repasador. Nuevo, eso sí. Yo le regalé silencio toda la tarde, que es lo que más le gusta.']}]},
   {t:'Te cuento algo que no le cuento a nadie: a veces lo miro dormir y pienso que un día me voy a quedar sola en esta casa. Y me da un miedo que no se lo digo ni al cura.'},
   {o:[{r:'Para eso estamos los vecinos, Doña Chola.',a:['Ay, [[nene/nena/nene]]. Gracias. No le digas a nadie que me puse sentimental. Tengo una reputación de bruja que cuidar.'],fx:()=>{ TY.rep=Math.min(5,(TY.rep||0)+.05); }},
       {r:'Disfrútelo mientras ronca, entonces.',a:['Eso hago. Ronca como un camión de basura, pero es mi camión de basura.']}]}]},
 {id:'profe2', de:'El Profe', dia:12, h:[18,23], m:[
   {t:'Hoy me tocó ir al médico. Me dijo que tengo el corazón de un hombre de setenta. Tengo setenta y ocho, así que lo tomé como un piropo.'},
   {o:[{r:'¿Todo bien, Profe?',a:['Todo bien. A cierta edad, "todo bien" quiere decir "nada nuevo que te mate esta semana".','Me puse a pensar en los alumnos. Tuve muy buenos. A la mejor la tuve en esa casa donde estás vos.']},
       {r:'Me alegra que esté con ganas de chistes.',a:['El humor es lo último que se pierde, después de las llaves y de los anteojos.']}]},
   {t:'Te digo algo y no me preguntes más: lo que se hace con las manos dice quién sos mejor que lo que decís con la boca. Hacé cosas que puedas firmar.'},
   {o:[{r:'Lo voy a tener en cuenta.',a:['Bien. Y si un día te ofrecen plata fácil por algo que no podrías firmar, acordate de este viejo pesado.']},
       {r:'¿Lo dice por alguien en especial?',a:['Lo digo por todos. Por mí también. Nadie llega a viejo sin algo que no firmaría.']}]}]},
 {id:'ruben2', de:'Rubén', dia:14, h:[20,23], m:[
   {t:'No puedo dormir. ¿Vos tampoco? Veo la luz del taller prendida.'},
   {o:[{r:'Estoy terminando un pedido. ¿Qué pasa?',a:['Nada. Pensaba que hay gente que se va sin que le alcances a decir lo que tenías que decirle.','Y después cuelgas un pasacalle. Y la gente se ríe. Y está bien que se rían, la verdad.']},
       {r:'No. La impresora hace ruido y yo pienso.',a:['Qué mala combinación. La mía es la heladera y la culpa. Hacen un dúo bárbaro a las tres de la mañana.']}]},
   {t:'Perdón por escribirte esto. Apenas te conozco.'},
   {o:[{r:'No pidas perdón. Escribí cuando quieras.',a:['Gracias. En serio. A veces uno necesita que alguien conteste, aunque sea con un "ok".'],fx:()=>{ TY.rep=Math.min(5,(TY.rep||0)+.05); }},
       {r:'Para eso está el pasacalle, ¿no?',a:['Jaja. Tenés razón. Ya pedí perdón en tamaño grande. Ahora me falta perdonarme en tamaño chico.']}]}]},
 {id:'tomi2', de:'Tomi', dia:16, h:[15,23], m:[
   {t:'Te cuento: conseguí laburo. Repartidor. En bici. Con este barrio, es más un deporte extremo que un laburo.'},
   {o:[{r:'¡Bien, Tomi! ¿Contento?',a:['Contento y con las piernas de un ciclista del Tour. Bueno, de un ciclista del barrio.','Mi vieja lloró. Dice que es el primer recibo de sueldo de la familia que no es de ella.']},
       {r:'Cuidate en las esquinas, que acá no frena nadie.',a:['Ya me di cuenta. El semáforo de la avenida es decorativo, como el florero de la Chola.']}]},
   {t:'Si algún día necesitás mandar algo, avisame. Te hago precio de amigo. O sea, caro pero con cariño.'},
   {o:[{r:'Trato hecho.',a:['Así me gusta. Capa por capa, ¿no? Lo dice todo el barrio y nadie sabe de dónde salió.']},
       {r:'¿Precio de amigo no era más barato?',a:['En la teoría, sí. En la práctica, la amistad también tiene inflación.']}]}]}];
VGOS.push('Hay gente que te sonríe y te cuenta los centavos. Fijate siempre las manos, no la boca.',
  'El del 7 se separó. Se llevó el perro y le dejó a ella la hipoteca. Para mí, ella ganó.',
  'A mi edad uno ya no le tiene miedo a la muerte. Le tiene miedo a las escaleras.',
  'Lo que no se arregla se aguanta, y lo que no se aguanta se cuenta en la vereda. Para eso estoy yo.',
  'Mi marido dice que tengo que salir más. Lo dice para quedarse solo con la tele.',
  'Los domingos a la tarde son tristes en todos lados. Acá, con la radio, un poquito menos.');

const MS=()=>TY.msg||(TY.msg={done:[],cur:null,th:{},un:0,last:0});
const D={q:[],view:null,sg:0};
const TR=()=>{ let t; try{ t=(JSON.parse(localStorage.getItem('capa_run_v1')||'{}').pj||{}).trato; }catch(e){} t=t||(window.__menu&&window.__menu.MNU.pj||{}).trato||'o'; return {o:0,a:1,e:2}[t]||0; }, gx=t=>t.replace(/\[\[([^\]]*)\]\]/g,(m,x)=>x.split('/')[TR()]);
function push(de,who,t){ t=gx(t); const M=MS(); (M.th[de]=M.th[de]||[]).push([who,t]); if(M.th[de].length>60) M.th[de].splice(0,M.th[de].length-60); D.sg++; }
function arrive(de,t){ push(de,0,t); const M=MS(); if(!(phOpen&&!window.__pcx.on&&phTab==='msg'&&(D.view||de)===de)) M.un++; sfx.vib(); if(!phOpen||window.__pcx.on) toast('Mensaje de '+de+(isTouch?'':' (C)'),false,2600); }
/* avanza la conversación: lo que te escriben va llegando de a poco, como si escribieran */
function step(){ const M=MS(), c=M.cur; if(!c) return; const C=CV.find(x=>x.id===c.id); if(!C){ M.cur=null; return; }
  while(c.i<C.m.length){ const s=C.m[c.i]; if(s.t){ D.q.push([C.de,s.t]); c.i++; continue; } c.wait=1; break; }
  if(c.i>=C.m.length&&!D.q.length){ M.done.push(c.id); M.cur=null; } }
function choose(k){ const M=MS(), c=M.cur; if(!c||!c.wait||D.q.length) return; const C=CV.find(x=>x.id===c.id), s=C.m[c.i], o=s&&s.o&&s.o[k]; if(!o) return;
  c.wait=0; c.i++; push(C.de,1,o.r); sfx.p('enviado'); if(o.fx) try{ o.fx(); }catch(e){} for(const a of o.a) D.q.push([C.de,a]); step(); }
setInterval(()=>{ if(!started) return; const M=MS();
  if(D.q.length){ D.t=(D.t||0)-.5; if(D.t<=0){ const [de,t]=D.q.shift(); arrive(de,t); D.t=Math.min(4,1+t.length/45); if(!D.q.length) step(); } return; }
  if(M.cur){ if(!M.cur.wait) step(); return; }
  if(!TUT.done&&M.done.length) return; if(window.__menu&&window.__menu.MNU.paused) return;
  const h=CLK.min/60, today=CLK.day; if(M.last===today&&M.done.length>1) return;
  const C=CV.find(x=>!M.done.includes(x.id)&&today>=x.dia&&(!x.h||(h>=x.h[0]&&h<x.h[1]))&&(x.id==='vieja1'?TUT.bought:TUT.done)); if(!C) return;
  M.cur={id:C.id,i:0,wait:0}; M.last=today; D.view=C.de; D.t=2; step(); },500);

const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
window.__dlg={ CV, unread:()=>MS().un, sig:()=>D.sg+'|'+D.q.length+'|'+(MS().cur?MS().cur.wait:''),
  seen(){ MS().un=0; }, pending:()=>{ const M=MS(); return M.un>0||!!(M.cur&&M.cur.wait)||D.q.length>0; },
  html(){ const M=MS(), ks=Object.keys(M.th); if(!ks.length) return '<p class="phe">No tenés mensajes. Ya te va a escribir alguien: en este barrio todos tienen tu número.</p>';
    const cur=M.cur&&CV.find(x=>x.id===M.cur.id), de=D.view&&M.th[D.view]?D.view:cur?cur.de:ks[ks.length-1];
    let h='<div class="mth"><div class="mtt">'+esc(de)+'</div>'+M.th[de].slice(-14).map(([w,t])=>'<div class="mb'+(w?' me':'')+'">'+esc(t)+'</div>').join('');
    if(cur&&cur.de===de){ if(D.q.length) h+='<div class="mb typ">escribiendo…</div>'; else if(M.cur.wait){ const s=cur.m[M.cur.i]; h+='<div class="mop">'+s.o.map((o,i)=>'<button type="button" data-x="msgo" data-v="'+i+'">'+esc(o.r)+'</button>').join('')+'</div>'; } }
    h+='</div>'; const otr=ks.filter(k=>k!==de);
    if(otr.length) h+='<div class="mlist">'+otr.map(k=>{ const L=M.th[k], l=L[L.length-1]; return '<button type="button" data-x="msgv" data-v="'+esc(k)+'"><b>'+esc(k)+'</b><span>'+esc(l[1]).slice(0,60)+'</span></button>'; }).join('')+'</div>';
    return h; } };
window.__PCB=window.__PCB||{}; window.__PCB.msgo=v=>choose(+v); window.__PCB.msgv=v=>{ D.view=v; };
{ const st=document.createElement('style'); st.textContent=`
.mth{display:flex;flex-direction:column;gap:7px}
.mtt{width:fit-content;margin:0 auto 4px;font:400 17px/1 var(--display);letter-spacing:1px;background:var(--sun);border:2px solid var(--ink);border-radius:4px 6px 4px 6px;padding:2px 11px 1px;transform:rotate(-1.5deg)}
#phbody .mb{max-width:86%;align-self:flex-start;background:var(--blanco);border:2.5px solid var(--ink);border-radius:15px 18px 16px 4px/17px 14px 18px 4px;box-shadow:2px 3px 0 rgba(21,16,31,.25);padding:6px 11px 7px;font-size:13.5px;font-weight:500;line-height:1.3}
#phbody .mb.me{align-self:flex-end;background:#d8f7ee;border-radius:17px 15px 4px 16px/15px 18px 4px 17px}
#phbody .mb.typ{color:var(--gris);font-style:italic;border-style:dashed;box-shadow:none}
.mop{display:flex;flex-direction:column;gap:7px;margin-top:5px;padding:0 3px 3px 0}
.mop button{text-align:left;font:700 13.5px var(--body);background:var(--sun);border:2.5px solid var(--ink);border-radius:var(--r1);box-shadow:2px 3px 0 var(--ink);padding:7px 11px;color:var(--ink);cursor:pointer}
.mop button:hover{transform:translate(-1px,-1px);box-shadow:3px 4px 0 var(--ink)}
.mlist{display:flex;flex-direction:column;gap:7px;margin-top:12px;border-top:2px dashed #d7c98f;padding:10px 3px 3px 0}
.mlist button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;font:700 13.5px var(--body);background:var(--blanco);border:2.5px solid var(--ink);border-radius:var(--r1);padding:6px 11px;color:var(--ink);cursor:pointer}
.mlist button:hover{background:#fff3b8}
.mlist span{font-size:12px;font-weight:500;color:var(--gris)}
`; document.head.appendChild(st); }
window.__dlgT={step,choose,D,MS,flush(){ let n=0; while(D.q.length&&n++<50){ const [de,t]=D.q.shift(); arrive(de,t); if(!D.q.length) step(); } }};
}
