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

parts = ''.join(open(P + f, encoding='utf-8').read() + '\n' for f in ['pc.js', 'casa.js', 'grilla.js', 'ambiente.js', 'dialogos.js', 'menu.js'] if os.path.exists(P + f))
rep("\nrequestAnimationFrame(frame);\n})();\n</script>", "\n" + parts + "requestAnimationFrame(frame);\n})();\n</script>")
open(dst, 'w', encoding='utf-8').write(s)
print('ok', n0, '->', len(s))
