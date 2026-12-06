#!/usr/bin/env python3
# Arma el juego con el menú de inicio (jugar, personaje, dificultad, opciones, cómo se juega, pausa) sobre la base en primera persona.
# uso: python3 tools/patch_menu.py juego-v35-base.html index.html
import os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
n0 = len(s)
P = os.path.dirname(os.path.abspath(__file__)) + '/'
def rep(old, new, count=1):
    global s
    c = s.count(old)
    if c != count:
        raise SystemExit('NO COINCIDE (%d, esperaba %d): %s' % (c, count, old[:160]))
    s = s.replace(old, new)

O = "(window.__copt||{})"
# sensibilidad del mouse e invertir el eje vertical

# la casa mide 5,10 x 4,50 m por dentro: 17 x 15 cuadros de la grilla de 30 cm (las caras de afuera de las paredes no se movieron)
rep('const X=2.6,ZR=2.2,H=2.7;',
    'const X=2.55,ZR=2.25,H=2.7;')
rep('for(let i=0;i<8;i++) box([0,-.05,-ZR+.275+i*.55],[5.3,.1,.536]',
    'for(let i=0;i<15;i++) box([0,-.05,-ZR+.15+i*.3],[5.3,.1,.288]')
rep('  box([0,.475,-ZR-.05],[5.4,.95,.1],C.wLo); box([0,1.825,-ZR-.05],[5.4,1.75,.1],C.wUp);',
    '  box([0,.475,-ZR-.025],[5.4,.95,.05],C.wLo); box([0,1.825,-ZR-.025],[5.4,1.75,.05],C.wUp);')
rep('  box([2.2,.475,ZR+.05],[1.0,.95,.1],C.wLo); box([2.2,1.825,ZR+.05],[1.0,1.75,.1],C.wUp); box([-.95,.475,ZR+.05],[3.5,.95,.1],C.wLo); box([-.95,1.825,ZR+.05],[3.5,1.75,.1],C.wUp); box([1.25,2.38,ZR+.05],[.9,.64,.1],C.wUp);',
    '  box([2.2,.475,ZR+.025],[1.0,.95,.05],C.wLo); box([2.2,1.825,ZR+.025],[1.0,1.75,.05],C.wUp); box([-.95,.475,ZR+.025],[3.5,.95,.05],C.wLo); box([-.95,1.825,ZR+.025],[3.5,1.75,.05],C.wUp); box([1.25,2.38,ZR+.025],[.9,.64,.05],C.wUp);')
rep('  box([-X-.05,.475,0],[.1,.95,4.6],C.wLo); box([-X-.05,1.025,0],[.1,.15,4.6],C.wUp); box([-X-.05,2.35,0],[.1,.7,4.6],C.wUp);',
    '  box([-X-.075,.475,0],[.15,.95,4.6],C.wLo); box([-X-.075,1.025,0],[.15,.15,4.6],C.wUp); box([-X-.075,2.35,0],[.15,.7,4.6],C.wUp);')
rep('  box([-X-.05,1.55,-2.025],[.1,.9,.55],C.wUp); box([-X-.05,1.55,.825],[.1,.9,2.95],C.wUp);',
    '  box([-X-.075,1.55,-2.025],[.15,.9,.55],C.wUp); box([-X-.075,1.55,.825],[.15,.9,2.95],C.wUp);')
rep('  box([X+.05,.475,-1.25],[.1,.95,2.1],C.wLo); box([X+.05,.475,1.55],[.1,.95,1.5],C.wLo); box([X+.05,.475,.3],[.1,.95,1.0],C.wLo); box([X+.05,1.5,.3],[.1,1.1,1.0],C.wUp);',
    '  box([X+.075,.475,-1.25],[.15,.95,2.1],C.wLo); box([X+.075,.475,1.55],[.15,.95,1.5],C.wLo); box([X+.075,.475,.3],[.15,.95,1.0],C.wLo); box([X+.075,1.5,.3],[.15,1.1,1.0],C.wUp);')
rep('  box([X+.05,2.025,-1.25],[.1,.05,2.1],C.wUp); box([X+.05,1.475,-2.1],[.1,1.05,.4],C.wUp); box([X+.05,1.475,-.425],[.1,1.05,.45],C.wUp); box([X+.05,1.5,1.55],[.1,1.1,1.5],C.wUp);',
    '  box([X+.075,2.025,-1.25],[.15,.05,2.1],C.wUp); box([X+.075,1.475,-2.1],[.15,1.05,.4],C.wUp); box([X+.075,1.475,-.425],[.15,1.05,.45],C.wUp); box([X+.075,1.5,1.55],[.15,1.1,1.5],C.wUp);')
rep('[5.2,.13,.04]',
    '[5.1,.13,.04]')
rep('[5.2,.05,.03]',
    '[5.1,.05,.03]')
rep('[.04,.13,4.4]',
    '[.04,.13,4.5]')
rep('[.03,.05,4.4]',
    '[.03,.05,4.5]')
rep('  box([X+.03,1.03,3.46],[.16,2.06,.08],C.rail); box([X+.03,1.03,4.54],[.16,2.06,.08],C.rail); box([X+.03,2.1,4.0],[.16,.08,1.16],C.rail);',
    '  box([2.63,1.03,3.46],[.16,2.06,.08],C.rail); box([2.63,1.03,4.54],[.16,2.06,.08],C.rail); box([2.63,2.1,4.0],[.16,.08,1.16],C.rail);')
rep('box([bx,1.47,-2.12],[.05,.16,.14],C.dark);box([bx,1.995,-2.12],[.05,.16,.14],C.dark);',
    'box([bx,1.47,-2.155],[.05,.16,.19],C.dark);box([bx,1.995,-2.155],[.05,.16,.19],C.dark);')

# la mesa de la impresora y la estantería pasan a ser muebles (tools/rigs.js): con window.__RIGS la pieza no las dibuja fijas
rep("  box([0,.78,-1.6],[1.75,.07,.82],C.wood,[0,0,.012]);", "  if(!window.__RIGS){ box([0,.78,-1.6],[1.75,.07,.82],C.wood,[0,0,.012]);")
rep("  box([0,.3,-1.95],[1.5,.05,.05],C.woodD,[0,0,.01]);", "  box([0,.3,-1.95],[1.5,.05,.05],C.woodD,[0,0,.01]); }")
rep("  cyl([-.62,.865,-1.42],[.1,.11,.1],C.cream);", "  if(!window.__RIGS){ cyl([-.62,.865,-1.42],[.1,.11,.1],C.cream);")
rep("cyl([.62,.875,-1.75],[.045,.13,.045],hex('#b388eb')); cyl([.62,.95,-1.75],[.05,.025,.05],C.cream);", "cyl([.62,.875,-1.75],[.045,.13,.045],hex('#b388eb')); cyl([.62,.95,-1.75],[.05,.025,.05],C.cream); }")
rep("for(let i=0;i<14;i++){const a=rnd()*TAU,b=rnd()*PI,r=.045;cyl(", "for(let i=0;i<14;i++){const a=rnd()*TAU,b=rnd()*PI,r=.045;(window.__RIGS?()=>{}:cyl)(")
rep("  box([1.7925,1.56,-2.06],[1.335,.045,.27],C.woodD,[0,0,-.015]);", "  if(!window.__RIGS){ box([1.7925,1.56,-2.06],[1.335,.045,.27],C.woodD,[0,0,-.015]);")
rep("box([1.73,.9,-1.866],[1.21,.1,.014],C.cream);", "box([1.73,.9,-1.866],[1.21,.1,.014],C.cream); }")
rep("const nearPS=()=>Math.hypot(cam.p[0]-1.73,cam.p[2]+2.03)<1.5;", "const nearPS=()=>{ const q=window.RIGW?RIGW('est',1.73,0,-2.03):[1.73,0,-2.03]; return Math.hypot(cam.p[0]-q[0],cam.p[2]-q[2])<1.5; };")
rep("cpz?proj(1.73,1.12,-2.03):proj(AIM.p[0],AIM.p[1]+.17,AIM.p[2])", "cpz?proj(...RIGW('est',1.73,1.12,-2.03)):proj(...RIGW('est',AIM.p[0],AIM.p[1]+.17,AIM.p[2]))")
rep("Math.atan2(-.05-c.root.p[0],-1.62-c.root.p[2])", "(q=>Math.atan2(q[0]-c.root.p[0],q[2]-c.root.p[2]))(RIGW('mesa',-.05,0,-1.62))")
rep("{ tx=-.05;ty=1.15;tz=-1.62; }", "{ [tx,ty,tz]=RIGW('mesa',-.05,1.15,-1.62); }")
rep("{x:1.6,z:-1.5,fx:1.6,fz:-2.03,", "{...RIGK(1.6,-1.5,1.6,-2.03),", 2)

# trastos del principio que se pueden sacar (cajas de pizza y cajas de la mudanza)
rep("  box([-.75,.03,.55],[.42,.045,.42],C.card,[0,.3,0]); box([-.76,.075,.56],[.42,.045,.42],C.card,[0,-.15,0]); box([-.74,.12,.54],[.42,.045,.42],C.card,[0,.6,0]);",
    "  if(!(window.__TRQ&&window.__TRQ.pizza)){ box([-.75,.03,.55],[.42,.045,.42],C.card,[0,.3,0]); box([-.76,.075,.56],[.42,.045,.42],C.card,[0,-.15,0]); box([-.74,.12,.54],[.42,.045,.42],C.card,[0,.6,0]); }")
rep("  box([2.26,.22,.12],[.6,.44,.5],C.card,[0,.2,0]); box([2.24,.6,.1],[.44,.32,.4],C.card,[0,-.25,0]);",
    "  if(!(window.__TRQ&&window.__TRQ.cajas)){ box([2.26,.22,.12],[.6,.44,.5],C.card,[0,.2,0]); box([2.24,.6,.1],[.44,.32,.4],C.card,[0,-.25,0]); }")

rep("cam.yaw-=dx*.0023; cam.pitch=clamp(cam.pitch-dy*.0023,-1.35,1.35);",
    "const MS=.0023*(" + O + ".sens||1), IY=" + O + ".inv?-1:1; cam.yaw-=dx*MS; cam.pitch=clamp(cam.pitch-dy*MS*IY,-1.35,1.35);")
# campo de visión
rep("fov=(asp<1?78:66)*PI/180+MOV.fk,", "fov=((asp<1?78:66)+(" + O + ".fov||0))*PI/180+MOV.fk,")
# volumen
rep("master=AC.createGain(); master.gain.value=.5;", "master=AC.createGain(); master.gain.value=muted?0:.5*(" + O + ".vol??1);")
rep("if(master)master.gain.value=muted?0:.5;", "if(master)master.gain.value=muted?0:.5*(" + O + ".vol??1);")
# calidad: cuántos píxeles por punto de la pantalla
rep("function resize(){ const dpr=Math.min(window.devicePixelRatio||1,2),", "function resize(){ const dpr=Math.min(window.devicePixelRatio||1,{baja:1,media:1.5}[" + O + ".q]||2),")
rep("const s=clamp(Math.sqrt(budget/(w*h)),.5,1.5),", "const s=clamp(Math.sqrt(Math.min(budget,{baja:7e5,media:1.3e6}[" + O + ".q]||9e9)/(w*h)),.5,1.5),")
# dificultad: cuánto duelen los golpes y cada cuánto vienen los chorros
R = "(window.__crun||{})"
rep("TY.hp=Math.max(0,TY.hp-n*(ST().pk.chaleco?.75:1)*escK());", "TY.hp=Math.max(0,TY.hp-n*(ST().pk.chaleco?.75:1)*escK()*(" + R + ".dano||1));")
rep("Math.min(2.5,SKF.robT())", "Math.min(2.5,SKF.robT())*(" + R + ".rob||1)")

# el revisor del barrio: corrige solo los defectos lógicos del armado (ver tools/revisor.js)
rev = open(P + 'revisor.js', encoding='utf-8').read()
rep("/* ============================ piezas del barrio ============================ */", rev + "\n/* ============================ piezas del barrio ============================ */")
rep(", D=11+fz;", ", D=11+fz; if(REV.H) REV.H.H=H;")
rep("if(chance(.8)) box(pick(['awnA','awnB','awnC']),sw+.3,.05,1.5,sx,2.62,fz+.78,{rx:.3});", "if(chance(.8)) GRP('toldo',()=>box(pick(['awnA','awnB','awnC']),sw+.3,.05,1.5,sx,2.62,fz+.78,{rx:.3}));", 2)
rep("if(i===bi){ const bw=Math.min(w/n-.2,2.6);", "if(i===bi) GRP('balcon',()=>{ const bw=Math.min(w/n-.2,2.6);")
rep("blob(chance(.3)?'flor':'leaf',.27,px,3.72,fz+.6,WHITE,.9); } }", "blob(chance(.3)?'flor':'leaf',.27,px,3.72,fz+.6,WHITE,.9); } });")

# registro de terrenos del barrio (obras.js): dónde quedó cada uno y qué dibujó, para sacar el baldío de al lado cuando construís
rep("    house(l[1],{lod:o.lod,sp,rich:rk,expL:sgn?first:last,expR:sgn?last:first,type:(first||last)&&!o.lod?pick(['local','local','casa']):null,floors:sp&&sp.floors||((first||last)&&!o.lod?2:0)});",
    "    { const R0={}; for(const k in BAT) R0[k]=BAT[k].n; const L0=LINES.n, C0=COLL.length, D0=DOORS.length, F0={gx:GX,gz:GZ,ry:GRY,gc:GC,gs:GS};\n    house(l[1],{lod:o.lod,sp,rich:rk,expL:sgn?first:last,expR:sgn?last:first,type:(first||last)&&!o.lod?pick(['local','local','casa']):null,floors:sp&&sp.floors||((first||last)&&!o.lod?2:0)});\n    (window.__LOTS||(window.__LOTS=[])).push(Object.assign(F0,{w:l[1],lod:!!o.lod,home:!!(sp&&sp.k==='home'),R:Object.keys(BAT).map(k=>[BAT[k],R0[k]||0,BAT[k].n]).filter(q=>q[2]>q[1]),L:[L0,LINES.n],C:[C0,COLL.length],D:[D0,DOORS.length]})); }")
rep("const COLL=[], LAMPS=[], POLES=[], ATT=[], PLIST=[], DOORS=[];", "const COLL=[], LAMPS=[], POLES=[], ATT=[], PLIST=[], DOORS=[]; window.__COLL=COLL; window.__DOORS=DOORS; window.__CHK=()=>CHK;")
rep("CHK.push({m:MATS[m],k:m,vao,f:off/11,n:b.n/11,c,r,far:fine===1&&m==='metal'});", "CHK.push({m:MATS[m],k:m,vao,f:off/11,n:b.n/11,c,r,far:fine===1&&m==='metal',buf:b});")
# las ampliaciones de la casa (obras.js) se arman con las mismas piezas del barrio (revoque, molduras, aberturas, carteles) y se suman como pedazos nuevos
rep("return {fuera,EXT,dyn:DYN,", """window.__barrioDraw=function(fn){ const save=BAT, sv=[PX,PZ,PRY,GX,GZ,GRY,GC,GS,UVX,UVY], n0=CHK.length, s0=SHCH.length; BAT={}; frame(0,0,0);
  try{ fn({box,plane,quad,lin,mulc,signMat,TRIMW,CURBC,IRON,WHITE,set:(ox,oz,gc,gs)=>{ GX=ox; GZ=oz; GC=gc; GS=gs; GRY=Math.atan2(gs,gc); UVX=0; UVY=0; }}); flush(); }
  finally{ BAT=save; [PX,PZ,PRY,GX,GZ,GRY,GC,GS,UVX,UVY]=sv; }
  const add=CHK.splice(n0), sh=SHCH.splice(s0); let bi=CHK.findIndex(d=>d.m.blend); if(bi<0) bi=CHK.length;
  for(const d of add){ if(d.m.blend) CHK.push(d); else CHK.splice(bi++,0,d); } SHCH.push(...sh); return {add,sh}; };
window.__barrioUndraw=function(h){ if(!h) return; for(const d of h.add){ const i=CHK.indexOf(d); if(i>=0) CHK.splice(i,1); } for(const d of h.sh){ const i=SHCH.indexOf(d); if(i>=0) SHCH.splice(i,1); } const v=new Set(h.add.map(d=>d.vao)); for(const a of v) gl.deleteVertexArray(a); };
return {fuera,EXT,dyn:DYN,""")
rep("const lineVAO=gl.createVertexArray(), lineN=LINES.n/11;", "const lineVAO=window.__lineVAO=gl.createVertexArray(), lineN=LINES.n/11;")

# la pared del fondo del cuarto tiene la puerta al taller de al lado cuando está hecho (obras.js)
rep("  box([0,.475,-ZR-.025],[5.4,.95,.05],C.wLo); box([0,1.825,-ZR-.025],[5.4,1.75,.05],C.wUp);",
    "  if(window.__obOn&&window.__obOn()) window.__obZ(); else { box([0,.475,-ZR-.025],[5.4,.95,.05],C.wLo); box([0,1.825,-ZR-.025],[5.4,1.75,.05],C.wUp); }")
rep("box([0,.065,-ZR+.02],[5.1,.13,.04],C.base);", "if(window.__obOn&&window.__obOn()) window.__obZz(); else box([0,.065,-ZR+.02],[5.1,.13,.04],C.base);")
rep("box([0,.95,-ZR+.015],[5.1,.05,.03],C.rail);", "if(!(window.__obOn&&window.__obOn())) box([0,.95,-ZR+.015],[5.1,.05,.03],C.rail);")

# la compu: los pedidos, la web, la tienda y el negocio se manejan desde la compu del taller; el celular queda para misiones y mensajes
rep("else if(a==='pc'){ shopMode='web'; toggleShop(true); }", "else if(a==='pc'){ window.__pcOpen(); }")
rep("pc:()=>'Ver pedidos web'+(nw?' ('+nw+')':'')", "pc:()=>'Usar la compu'+(nw?' ('+nw+' web)':'')")
rep("if(e.code==='KeyI'&&!e.repeat&&TUT.done){", "if(e.code==='KeyI'&&!e.repeat&&TUT.done){ if(!shopOpen&&!(window.__pcNear&&window.__pcNear())){ toast('La tienda está en la compu del taller',true,2200); return; }")
rep("put(sell,placing.isNew?null:", "put(sell,placing.isNew||placing.obj.def.fixed?null:")
rep("'Tirar')); put(mv,null); }", "'Tirar')); put(mv,window.__invLab?window.__invLab(K):null); }")
rep("put(no,K('Q')+(placing.isNew?'Cancelar compra':", "put(no,K('Q')+(placing.inv?'Volver a guardar':placing.isNew?'Cancelar compra':")
for a, b, n in [('Marcalo como terminado en el celular', 'Marcalo como terminado en la compu', 1), ('Avisale por el celular', 'Avisale desde la compu', 1),
    (' más en el celular</div>', ' más en la compu</div>', 1), ("'Comprá una impresora desde el celular'+(isTouch?'':' (C)')", "'Comprá una impresora en la compu del escritorio'", 1),
    ('Te llegó un pedido: aceptalo en el celular', 'Te llegó un pedido: aceptalo en la compu', 1), ('Marcá el pedido como terminado en el celular', 'Marcá el pedido como terminado en la compu', 1),
    ('compralo desde el celular o en Don Rollo', 'compralo desde la compu o en Don Rollo', 1), ('Te cae un pedido turbio al celular', 'Te cae un pedido turbio a la compu', 2),
    (' listo: avisale por el celular', ' listo: avisale desde la compu', 4), ('Aceptá el pedido con envío en el celular', 'Aceptá el pedido con envío en la compu', 1),
    ('Está en el celular.', 'Está en la compu.', 1), ('te llega un pedido grande al celular', 'te llega un pedido grande a la compu', 1),
    ('Ofertá desde el celular', 'Ofertá desde la compu', 1), ('Mirá la pestaña Negocio del celular', 'Mirá la pestaña Negocio de la compu', 1),
    ('desde el celular (Negocio)', 'desde la compu (Negocio)', 1), ('Decidí hoy en el celular (Negocio)', 'Decidí hoy en la compu (Negocio)', 1),
    ('comprá un rollo en la Tienda del celular', 'comprá un rollo en la Tienda de la compu', 1),
    ("toast('Pedido nuevo de '+o.nick);", "toast('Pedido nuevo de '+o.nick+': está en la compu');", 2)]:
    rep(a, b, n)

parts = ''.join(open(P + f, encoding='utf-8').read() + '\n' for f in ['rigs.js', 'pc.js', 'casa.js', 'obras.js', 'grilla.js', 'ambiente.js', 'dialogos.js', 'menu.js', 'intro.js', 'primerdia.js', 'armas.js', 'inventario.js', 'combate.js', 'glock.js', 'empresa.js', 'equipo.js', 'linea.js', 'clientes.js'] + sys.argv[3:] if os.path.exists(P + f))
rep("\nrequestAnimationFrame(frame);\n})();\n</script>", "\n" + parts + "requestAnimationFrame(frame);\n})();\n</script>")
open(dst, 'w', encoding='utf-8').write(s)
print('ok', n0, '->', len(s))
