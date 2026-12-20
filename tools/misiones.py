#!/usr/bin/env python3
"""Versiones de prueba que arrancan en cada misión de la trama (no se publican).
Toma prueba.html (npm run build:prueba) y arma .salidas/misiones/capa-mision-01.html … 23 y capa-mision-secreta.html:
cada una con window.__MISION y su propia partida guardada (así no se pisan entre sí). Lo que hace cada una: tools/prueba.js, mision()."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'prueba.html')
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(R, '.salidas', 'misiones')
s = open(src, encoding='utf-8').read()
assert s.count("const SKEY='capa_save_v1';") == 1 and s.count('<script>') >= 1
os.makedirs(out, exist_ok=True)
for n in range(1, 25):
    nm = 'secreta' if n == 24 else '%02d' % n
    t = s.replace("const SKEY='capa_save_v1';", "const SKEY='capa_save_mision_%s';" % nm, 1)
    i = t.index('<script>')
    t = t[:i] + '<script>window.__MISION=%d;</script>\n' % n + t[i:]
    open(os.path.join(out, 'capa-mision-%s.html' % nm), 'w', encoding='utf-8').write(t)
print('ok', out)
