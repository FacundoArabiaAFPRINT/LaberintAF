#!/usr/bin/env python3
# Copia de prueba con vista isométrica (sobre capa35): cámara desde arriba, paredes cortadas a media altura, WASD según la pantalla y el mouse apunta.
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
n0 = len(s)
import os
P = os.path.dirname(os.path.abspath(__file__)) + '/'
def rep(old, new, count=1):
    global s
    c = s.count(old)
    if c != count:
        raise SystemExit('NO COINCIDE (%d, esperaba %d): %s' % (c, count, old[:160]))
    s = s.replace(old, new)

# --- apuntar con el mouse en vez del centro de la pantalla ---
rep("const cx=innerWidth/2, cy=innerHeight/2;", "const cx=SCX(), cy=SCY();", 2)
rep("Math.hypot(q[0]-innerWidth/2,q[1]-innerHeight/2)", "Math.hypot(q[0]-SCX(),q[1]-SCY())")
rep("cx=canvas.clientWidth/2, cy=canvas.clientHeight/2;", "cx=SCX(), cy=SCY();")
# --- la cámara ---
rep("fov=(asp<1?78:66)*PI/180+MOV.fk, near=.07, far=900;", "fov=isoNow()?ISO.fov:(asp<1?78:66)*PI/180+MOV.fk, near=isoNow()?.6:.07, far=900;")
rep("M4.view(VW,eye,CW[3],cam.pitch+cos(cam.ph)*.002*cam.bob+MOV.pk);", "if(isoNow()){ isoEye(eye); M4.view(VW,eye,isoWY(),ISO.pitch); } else { window.__ISOC.mode=0; M4.view(VW,eye,CW[3],cam.pitch+cos(cam.ph)*.002*cam.bob+MOV.pk); }")
rep("if(MOV.roll){ const c=cos(MOV.roll)", "if(MOV.roll&&!isoNow()){ const c=cos(MOV.roll)")
rep("OUTV=ZONE||FREE||outSeen()?1:0;", "OUTV=ZONE||FREE||(isoNow()&&!inTall())||outSeen()?1:0;")
# --- paredes cortadas: la casa, la nave y lo que se dibuja con nodos ---
rep("uniform vec3 uL; uniform float uClip,uLines,uAmb,", "uniform vec3 uL; uniform float uCut,uCutN,uIsoM,uIsoH,uIsoR; uniform vec3 uIsoP; uniform vec2 uIsoF; uniform float uClip,uLines,uAmb,")
rep("vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}\nfloat hsh(vec3 p)", "vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}\nbool isoCut(vec3 w,float lo){ if(uIsoM<0.5) return false; vec2 d=w.xz-uIsoP.xz; float al=dot(d,uIsoF); if(uIsoM<1.5) return (w.y>lo&&al<0.35)||(w.y>uIsoH&&length(d)<uIsoR); float la=abs(d.x*uIsoF.y-d.y*uIsoF.x); return w.y>lo&&al<0.35&&al>-18.0&&la<2.4; }\nfloat hsh(vec3 p)")
rep("if(!gl_FrontFacing){ oC=vec4(c*0.45*uAmb*uTint,1.0); return; }", "if(!gl_FrontFacing){ oC=vec4(c*(uIsoM>0.5?0.8:0.45)*uAmb*uTint,1.0); return; }")
rep("void main(){ if(vLY>uClip) discard; vec3 c=vCol;", "void main(){ if(vLY>uClip||isoCut(vW,uStat>0.5?uCut:uCutN)) discard; vec3 c=vCol;")
rep("const TU=TOON.u; gl.useProgram(TOON.p); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);",
    "const TU=TOON.u; gl.useProgram(TOON.p); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); { const IC=window.__ISOC; gl.uniform1f(TU.uCut,ISO.cut); gl.uniform1f(TU.uCutN,ISO.cutN); gl.uniform1f(TU.uIsoM,isoNow()?IC.mode:0); gl.uniform1f(TU.uIsoH,IC.hi); gl.uniform1f(TU.uIsoR,IC.R); gl.uniform3fv(TU.uIsoP,IC.pw); gl.uniform2fv(TU.uIsoF,IC.f); }")
rep("bindMesh(sbuf,48,true); gl.drawArrays(gl.TRIANGLES,0,SBN);", "bindMesh(sbuf,48,true); if(isoNow()) gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES,0,SBN); gl.enable(gl.CULL_FACE);")
rep("for(const n of DL){ if(!n.v||n.fr!==fr||(n.ns&&n.ch&&n.ch.lod)) continue;", "const io=isoNow(); for(const n of DL){ if(!n.v||n.fr!==fr||(n.ns&&n.ch&&n.ch.lod)||(io&&n.fp)) continue;")
rep("for(const q of quads){ if(q.blend!==!!pass) continue; if(q.node&&!q.node.v) continue;", "for(const q of quads){ if(q.blend!==!!pass) continue; if(q.node&&!q.node.v) continue; if(q.fp&&isoNow()) continue;")
# --- la gente: carteles que miran a la cámara de arriba ---
rep("uniform mat4 uVP; uniform mat4 uSVP; uniform vec3 uC,uR,uL; uniform vec2 uS;\nout vec2 vUV; out vec3 vW; out vec4 vSh;\nvoid main(){ vec3 w=uC+uR*(aPos.x*uS.x)+vec3(0.0,(aPos.y+0.5)*uS.y,0.0);",
    "uniform mat4 uVP; uniform mat4 uSVP; uniform vec3 uC,uR,uL,uUp; uniform vec2 uS;\nout vec2 vUV; out vec3 vW; out vec4 vSh;\nvoid main(){ vec3 w=uC+uR*(aPos.x*uS.x)+uUp*((aPos.y+0.5)*uS.y);")
rep("const SU=SPR.u; gl.useProgram(SPR.p);", "const SU=SPR.u; gl.useProgram(SPR.p); if(isoNow()){ const ux=VW[1], uy=VW[5], uz=VW[9], k=.55; gl.uniform3f(SU.uUp,ux*k,uy*k+(1-k),uz*k); } else gl.uniform3f(SU.uUp,0,1,0);")
rep("fr=c.root.fr, K=fr?CW:CI,", "fr=c.root.fr, K=isoNow()?(fr?ISO.ew:ISO.ei):fr?CW:CI,")
# --- el barrio: cortado a la misma altura; el follaje solo cerca tuyo; los cortes se ven macizos ---
rep("uniform vec4 uM; uniform vec2 uM2; uniform float uNight,uFogD,uWT;", "uniform vec4 uM; uniform vec2 uM2; uniform float uNight,uFogD,uWT,uCut,uIsoM,uIsoH,uIsoR; uniform vec3 uPC; uniform vec2 uIsoF;")
rep("vec3 tono(vec3 c){ vec3 h=max(c-0.8,0.0); return pow(min(min(c,vec3(0.8))+h/(1.0+2.5*h),1.0),vec3(1.0/2.2)); }", "vec3 tono(vec3 c){ vec3 h=max(c-0.8,0.0); return pow(min(min(c,vec3(0.8))+h/(1.0+2.5*h),1.0),vec3(1.0/2.2)); }\nbool isoCut(vec3 w,float lo){ if(uIsoM<0.5) return false; vec2 d=w.xz-uPC.xz; float al=dot(d,uIsoF); if(uIsoM<1.5) return (w.y>lo&&al<0.35)||(w.y>uIsoH&&length(d)<uIsoR); float la=abs(d.x*uIsoF.y-d.y*uIsoF.x); return w.y>lo&&al<0.35&&al>-18.0&&la<2.4; }\n")
rep("  vec4 t=texture(uTex,vUV*uM.x);\n  if(uM2.y>0.5&&t.a<0.02) discard;\n  vec3 n=normalize(vN);\n  vec3 alb=t.rgb*vC;",
    "  if(isoCut(vW,uCut)) discard;\n  vec4 t=texture(uTex,vUV*uM.x);\n  if(uM2.y>0.5&&t.a<0.02) discard;\n  vec3 n=normalize(vN);\n  vec3 alb=t.rgb*vC;\n  if(!gl_FrontFacing&&uIsoM>0.5){ oC=vec4(tono(alb*0.8),1.0); oN=vec4(0.5,1.0,0.5,1.0); return; }")
rep("gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.useProgram(MAIN.p);",
    "gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.useProgram(MAIN.p); { const IC=window.__ISOC; const on=!!(IC&&IC.mode); gl.uniform1f(MAIN.u.uCut,IC?IC.lo:1e6); gl.uniform1f(MAIN.u.uIsoM,on?IC.mode:0); gl.uniform1f(MAIN.u.uIsoH,IC?IC.hi:1e6); gl.uniform1f(MAIN.u.uIsoR,IC?IC.R:0); gl.uniform3fv(MAIN.u.uPC,IC?IC.pc:[0,0,0]); gl.uniform2fv(MAIN.u.uIsoF,IC?IC.f:[0,1]); if(on) gl.disable(gl.CULL_FACE); }")
rep("layout(location=0) in vec3 aPos; uniform mat4 uSVP; uniform mat4 uMod; void main(){ gl_Position=uSVP*uMod*vec4(aPos,1.0); }`,`#version 300 es\nprecision mediump float; void main(){}`);",
    "layout(location=0) in vec3 aPos; uniform mat4 uSVP; uniform mat4 uMod; out float vY; void main(){ vec4 w=uMod*vec4(aPos,1.0); vY=w.y; gl_Position=uSVP*w; }`,`#version 300 es\nprecision mediump float; uniform float uCut; in float vY; void main(){ if(vY>uCut) discard; }`);")
rep("gl.useProgram(SHAD.p); gl.uniformMatrix4fv(SHAD.u.uSVP,false,SVP);", "gl.useProgram(SHAD.p); gl.uniform1f(SHAD.u.uCut,window.__ISOC&&window.__ISOC.mode===1?window.__ISOC.hi:1e6); gl.uniformMatrix4fv(SHAD.u.uSVP,false,SVP);")
# --- la gente de la calle se ve alrededor tuyo, no solo adelante ---
rep("c.root.vis=d<85&&(d<7||(c.root.p[0]-CW[0])*fwx+(pz-CW[2])*fwz>-.1*d);", "c.root.vis=d<85&&(isoNow()?d<48:(d<7||(c.root.p[0]-CW[0])*fwx+(pz-CW[2])*fwz>-.1*d));")
# --- lo que se elegía mirando para arriba ---
rep("if(B.lamp&&cam.pitch>.45&&", "if(B.lamp&&(isoNow()?!!ISO.hit&&Math.hypot(ISO.hit[0]-.3,ISO.hit[1]+.3)<.9:cam.pitch>.45)&&")
rep("y=RKY[cam.pitch>-.2?1:0]", "y=RKY[isoNow()?isoRackUp(best[1],best[2]):(cam.pitch>-.2?1:0)]")
rep("<title>Capa a Capa</title>", "<title>Capa a Capa · vista desde arriba (prueba)</title>")

parts = open(P+'iso.js', encoding='utf-8').read()
rep("\n/* ============ bucle ============ */", "\n" + parts + "\n/* ============ bucle ============ */")
open(dst, 'w', encoding='utf-8').write(s)
print('ok', n0, '->', len(s))
