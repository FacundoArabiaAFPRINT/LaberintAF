# Capa a Capa

Juego de Facu (AF PRINT 3D, Villa Carlos Paz, Córdoba). Habla en castellano rioplatense: respondé así, con resúmenes cortos y capturas cuando hay cambios visibles. En diciembre de 2026 este repositorio dejó de ser **Laberint AF** (antes Umbral) y pasó a tener **Capa a Capa** (pedido de Facu: «reemplazá todo lo que hay en lo del laberinto con esto»). Lo de Laberint AF, con su migración a Unreal, sigue en la historia de git (último commit: `9f7ab20`).

## Qué es

Juego 3D en WebGL, un solo HTML: tenés un taller de impresión 3D en un barrio y la trama «Capa a capa» (Marta, El Tano, AF PRINT, 23 misiones y una secreta). El guion completo y lo que ya está programado: `docs/la-trama.md`.

## Estructura

- `juego-v35-base.html`: el juego en **primera persona**, versión 35. Es la fuente de verdad del juego.
- `index.html`: la **copia de prueba con vista desde arriba**. Se genera, no se edita a mano: `python3 tools/patch_iso.py juego-v35-base.html index.html`.
- `tools/patch_iso.py`: los reemplazos sobre la base (cada uno tiene que coincidir una sola vez, si no corta con «NO COINCIDE») y al final mete `tools/iso.js` antes de `/* ============ bucle ============ */`.
- `tools/iso.js`: lo propio de la vista desde arriba: cámara, cortes de paredes, WASD según la pantalla, el mouse apunta, clic = acción, Q gira, rueda acerca, el personaje visible (`ISO.av` adentro y `ISO.avC` en la calle).
- `tools/dep.mjs`: busca Playwright (en `node_modules` o en `/opt/npm-tools`) y define `ROOT` y `OUT` = `.salidas/`.
- `tests/`: pruebas de navegador.
- `docs/la-trama.md`: la trama y las decisiones pendientes.

## Vista desde arriba: cómo funciona

- Cámara fija a ~49° sobre el personaje, a 13 m (rueda: 7 a 24 m). Q gira 90°.
- WASD según la pantalla: el envoltorio de `movePlayer` cambia un momento `cam.yaw` por el giro de la cámara (`isoWY()`; adentro, menos `HM.th`). El mouse marca un punto en el piso (`isoAim`): hacia ahí mira el personaje y apunta el arma. Sin bloqueo del puntero.
- Adentro (casa, taller de Marta, nave, locales) se cortan a 1,35 m las paredes del lado de la cámara y los techos cercanos; afuera, solo una franja entre la cámara y el personaje.
- El taller de Marta se dibuja desde el principio aunque no se pueda entrar hasta la misión 3. La presentación de los jefes vuelve a primera persona.
- **El muñeco del jugador no es un peatón**: `mkCityChar` anota cada personaje en `PEDS`, y `movePlayer` empuja al jugador lejos de cada peatón; con el muñeco ahí el jugador chocaba con su propio cuerpo, el empujón pasaba a ser velocidad y en la calle salía disparado (18 m en 2/3 s y seguía de largo). `isoMk` lo saca de `PEDS` (y de `CH`). Arreglado en diciembre de 2026; prueba `tests/t-movimiento.mjs`.

## Pruebas

- `node tests/t-movimiento.mjs [archivo]`: W A S D en la casa y en la calle (velocidad, se frena al soltar, dirección según la pantalla). Maneja el bucle a mano en cuadros de 1/60 s: en el navegador de prueba (SwiftShader) el juego corre a ~2 fps y medir con tiempo real no sirve.
- `tests/iso1.mjs`: la prueba de la vista que vino del otro chat (14 comprobaciones). Todavía usa rutas de aquel entorno (`/home/claude/...`, una partida guardada `taller.json` que no está acá): hay que adaptarla.
- Ganchos de prueba del juego: `window.__capa` (cámara `cam`, `ZONE`, `goZone`, `PEDS`, `CH`, …) y `window.__ty` (`ISO`, `keys`, `MOV`, `move`, …).

## Pendiente

- Solo PC. Manejar vehículos con esta cámara no está probado.
- Adaptar `tests/iso1.mjs`.

## Cómo trabajar

1. Cambios de la vista desde arriba: `tools/iso.js` o `tools/patch_iso.py`; cambios del juego: `juego-v35-base.html`. Después regenerar `index.html`.
2. Probar y mirar capturas.
3. Commit y push, PR a `main` y fusionarlo.
