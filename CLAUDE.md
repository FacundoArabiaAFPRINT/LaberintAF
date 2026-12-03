# Capa a Capa

Juego de Facu (AF PRINT 3D, Villa Carlos Paz, Córdoba). Habla en castellano rioplatense: respondé así, con resúmenes cortos y capturas cuando hay cambios visibles. En diciembre de 2026 este repositorio dejó de ser **Laberint AF** (antes Umbral) y pasó a tener **Capa a Capa** (pedido de Facu: «reemplazá todo lo que hay en lo del laberinto con esto»). Lo de Laberint AF, con su migración a Unreal, sigue en la historia de git (último commit: `9f7ab20`).

## Qué es

Juego 3D en WebGL, un solo HTML: tenés un taller de impresión 3D en un barrio y la trama «Capa a capa» (Marta, El Tano, AF PRINT, 23 misiones y una secreta). El guion completo y lo que ya está programado: `docs/la-trama.md`.

## Estructura

- `juego-v35-base.html`: el juego en **primera persona**, versión 35. Es la fuente de verdad del juego.
- `index.html`: **el juego que se juega**: la base en primera persona con el menú de inicio (pedido de Facu, diciembre 2026: «mejor volvé a la vista anterior, frontal, añadí el inicio de juego: jugar, opciones, sonido, creación de personaje, dificultad»). Se genera, no se edita a mano: `npm run build` (o `python3 tools/patch_menu.py juego-v35-base.html index.html`).
- `vista-desde-arriba.html`: la copia de prueba con la cámara desde arriba (quedó como prueba aparte): `python3 tools/patch_iso.py juego-v35-base.html vista-desde-arriba.html`.
- `tools/menu.js` y `tools/patch_menu.py`: el menú (ver «Menú de inicio») y los enganches que necesita en la base.
- `tools/patch_iso.py`: los reemplazos sobre la base (cada uno tiene que coincidir una sola vez, si no corta con «NO COINCIDE») y al final mete `tools/iso.js` antes de `/* ============ bucle ============ */`.
- `tools/iso.js`: lo propio de la vista desde arriba: cámara, cortes de paredes, WASD según la pantalla, el mouse apunta, clic = acción, Q gira, rueda acerca, el personaje visible (`ISO.av` adentro y `ISO.avC` en la calle).
- `tools/dep.mjs`: busca Playwright (en `node_modules` o en `/opt/npm-tools`) y define `ROOT` y `OUT` = `.salidas/`.
- `tests/`: pruebas de navegador.
- `docs/la-trama.md`: la trama y las decisiones pendientes.

## Menú de inicio

`tools/menu.js` va inyectado justo antes de `requestAnimationFrame(frame)` al final del juego, adentro de la misma función (`(function(){'use strict'; …})()`), así ve todo lo que está a ese nivel (`TYC`, `DL`, `H2`, `muted`, `master`, `money`, `frame`…). Lo que vive dentro de un bloque no se ve (por ejemplo `budget`): eso se toca con un reemplazo en `patch_menu.py`.

- **Inicio** (`#mnu`, el cartel viejo `#start` queda oculto pero sigue haciendo su trabajo: el menú copia si hay partida guardada o si la está buscando en la nube y aprieta `#go`/`#cont`): Continuar (si hay partida), Jugar / Nueva partida, Opciones, Cómo se juega, Créditos. De fondo, el cuarto en primera persona.
- **Tu personaje**: nombre, trato (él, ella, elle: para el saludo), piel, peinado y color de pelo, gorra / gorro de lana / vincha y su color, color del buzo; vista previa dibujada (`pjSVG`) y «Al azar» (no toca el nombre ni el trato). En el juego se ve en lo que aparece en primera persona: la piel de las manos y las mangas del buzo (`PJN`: las piezas `fp` con `#f2b58a` y `#6c4bd1`).
- **Dificultad** (`DIFS`): Tranqui ($80, golpes ×0,5, chorros cada ×1,7 de días), Normal ($30, ×1, ×1), Bravo ($10, ×1,5, ×0,6). Daño en `vitHurt` y robos en `robNext` (`window.__crun`). Si hay partida guardada avisa que se pisa.
- **Opciones** (`localStorage` `capa_opts_v1`, valen para todas las partidas; `window.__copt`): volumen y sonido sí/no (el botón del HUD y la N quedan sincronizados), calidad baja/media/alta (píxeles por punto y tope de resolución en `resize`), campo de visión (−12 a +20°), mostrar fps, HUD dinámico o fijo (`capa_hud`, el mismo del juego), sensibilidad del mouse e invertir el eje vertical (`mouseLook`), Restablecer.
- **Pausa**: P o el botón «Pausa (P)» del HUD. Congela el juego entero (el envoltorio de `frame` no corre el cuadro), suelta el mouse y limpia las teclas apretadas. Seguir jugando, Opciones, Cómo se juega y salir al menú (guarda con `TYC.save` y recarga; **el juego guarda recién cuando termina el tutorial**, así que antes dice «Salir al menú (sin guardar)» y lo avisa).
- La partida guarda su personaje y dificultad en `capa_run_v1`; «Continuar» los vuelve a aplicar. Con el menú abierto las teclas no le llegan al juego (escribir el nombre no prende el celular).
- Gancho de prueba `window.__menu`.

## Vista desde arriba: cómo funciona

- Cámara fija a ~49° sobre el personaje, a 13 m (rueda: 7 a 24 m). Q gira 90°.
- WASD según la pantalla: el envoltorio de `movePlayer` cambia un momento `cam.yaw` por el giro de la cámara (`isoWY()`; adentro, menos `HM.th`). El mouse marca un punto en el piso (`isoAim`): hacia ahí mira el personaje y apunta el arma. Sin bloqueo del puntero.
- Adentro (casa, taller de Marta, nave, locales) se cortan a 1,35 m las paredes del lado de la cámara y los techos cercanos; afuera, solo una franja entre la cámara y el personaje.
- El taller de Marta se dibuja desde el principio aunque no se pueda entrar hasta la misión 3. La presentación de los jefes vuelve a primera persona.
- **El muñeco del jugador no es un peatón**: `mkCityChar` anota cada personaje en `PEDS`, y `movePlayer` empuja al jugador lejos de cada peatón; con el muñeco ahí el jugador chocaba con su propio cuerpo, el empujón pasaba a ser velocidad y en la calle salía disparado (18 m en 2/3 s y seguía de largo). `isoMk` lo saca de `PEDS` (y de `CH`). Arreglado en diciembre de 2026; prueba `tests/t-movimiento.mjs`.

## Pruebas

- `node tests/t-menu.mjs [archivo]`: el menú entero (25 comprobaciones, capturas en `.salidas/menu/`).
- `node tests/t-movimiento.mjs [archivo]` (por defecto `vista-desde-arriba.html`): W A S D en la casa y en la calle (velocidad, se frena al soltar, dirección según la pantalla). Maneja el bucle a mano en cuadros de 1/60 s: en el navegador de prueba (SwiftShader) el juego corre a ~2 fps y medir con tiempo real no sirve.
- `tests/iso1.mjs`: la prueba de la vista que vino del otro chat (14 comprobaciones). Todavía usa rutas de aquel entorno (`/home/claude/...`, una partida guardada `taller.json` que no está acá): hay que adaptarla.
- Ganchos de prueba del juego: `window.__capa` (cámara `cam`, `ZONE`, `goZone`, `PEDS`, `CH`, …) y `window.__ty` (`ISO`, `keys`, `MOV`, `move`, …).

## Pendiente

- Solo PC. Manejar vehículos con esta cámara no está probado.
- Adaptar `tests/iso1.mjs`.

## Cómo trabajar

1. Cambios del juego: `juego-v35-base.html`; del menú: `tools/menu.js` o `tools/patch_menu.py`; de la vista desde arriba: `tools/iso.js` o `tools/patch_iso.py`. Después `npm run build`.
2. Probar y mirar capturas.
3. Commit y push, PR a `main` y fusionarlo.
