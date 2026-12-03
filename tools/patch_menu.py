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

menu = open(P + 'menu.js', encoding='utf-8').read()
rep("\nrequestAnimationFrame(frame);\n})();\n</script>", "\n" + menu + "\nrequestAnimationFrame(frame);\n})();\n</script>")
open(dst, 'w', encoding='utf-8').write(s)
print('ok', n0, '->', len(s))
