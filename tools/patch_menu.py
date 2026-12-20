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

# la mesa de la impresora y la estantería pasan a ser muebles (tools/rigs.js): con window.__RIGS la pieza no las dibuja fijas (lo resuelve buildRoom)
rep("const nearPS=()=>Math.hypot(cam.p[0]-1.73,cam.p[2]+2.03)<1.5;", "const nearPS=()=>{ const q=window.RIGW?RIGW('est',1.73,0,-2.03):[1.73,0,-2.03]; return Math.hypot(cam.p[0]-q[0],cam.p[2]-q[2])<1.5; };")
rep("cpz?proj(1.73,1.12,-2.03):proj(AIM.p[0],AIM.p[1]+.17,AIM.p[2])", "cpz?proj(...RIGW('est',1.73,1.12,-2.03)):proj(...RIGW('est',AIM.p[0],AIM.p[1]+.17,AIM.p[2]))")
rep("Math.atan2(-.05-c.root.p[0],-1.62-c.root.p[2])", "(q=>Math.atan2(q[0]-c.root.p[0],q[2]-c.root.p[2]))(RIGW('mesa',-.05,0,-1.62))")
rep("{ tx=-.05;ty=1.15;tz=-1.62; }", "{ [tx,ty,tz]=RIGW('mesa',-.05,1.15,-1.62); }")
rep("{x:1.6,z:-1.5,fx:1.6,fz:-2.03,", "{...RIGK(1.6,-1.5,1.6,-2.03),", 2)

# los trastos del principio (cajas de pizza y de la mudanza, window.__TRQ) y la puerta al taller de al lado (window.__obOn, __obPUE) los resuelve buildRoom en la base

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

# el barrio (terrenos, pedazos, revisión de fachadas y los ganchos __LOTS, __COLL, __DOORS, __CHK, __lineVAO, __barrioDraw)
# ya viene resuelto en la base: se arma desde un plano y no hace falta corregirlo después (ver «El barrio» en CLAUDE.md)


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

parts = ''.join(open(P + f, encoding='utf-8').read() + '\n' for f in ['rigs.js', 'pc.js', 'casa.js', 'obras.js', 'grilla.js', 'ambiente.js', 'dialogos.js', 'menu.js', 'intro.js', 'primerdia.js', 'armas.js', 'inventario.js', 'combate.js', 'glock.js', 'empresa.js', 'equipo.js', 'linea.js', 'clientes.js','negocio.js','caminos.js','proveedor.js','negro.js','jefe.js','final.js','manejo.js','calle.js','escenas.js'] + sys.argv[3:] if os.path.exists(P + f))
rep("\nrequestAnimationFrame(frame);\n})();\n</script>", "\n" + parts + "requestAnimationFrame(frame);\n})();\n</script>")
open(dst, 'w', encoding='utf-8').write(s)
print('ok', n0, '->', len(s))
