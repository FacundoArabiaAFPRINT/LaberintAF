# Capa a Capa

Juego de Facu (AF PRINT 3D, Villa Carlos Paz, Córdoba). Habla en castellano rioplatense: respondé así, con resúmenes cortos y capturas cuando hay cambios visibles. En diciembre de 2026 este repositorio dejó de ser **Laberint AF** (antes Umbral) y pasó a tener **Capa a Capa** (pedido de Facu: «reemplazá todo lo que hay en lo del laberinto con esto»). Lo de Laberint AF, con su migración a Unreal, sigue en la historia de git (último commit: `9f7ab20`).

## Qué es

Juego 3D en WebGL, un solo HTML: tenés un taller de impresión 3D en un barrio y la trama «Capa a capa» (Marta, El Tano, AF PRINT, 23 misiones y una secreta). El guion completo y lo que ya está programado: `docs/la-trama.md`.

## Estructura

- `juego-v35-base.html`: el juego en **primera persona**, versión 35. Es la fuente de verdad del juego.
- `index.html`: **el juego que se juega**: la base en primera persona con el menú de inicio (pedido de Facu, diciembre 2026: «mejor volvé a la vista anterior, frontal, añadí el inicio de juego: jugar, opciones, sonido, creación de personaje, dificultad»). Se genera, no se edita a mano: `npm run build` (o `python3 tools/patch_menu.py juego-v35-base.html index.html`).
- `vista-desde-arriba.html`: la copia de prueba con la cámara desde arriba (quedó como prueba aparte): `python3 tools/patch_iso.py juego-v35-base.html vista-desde-arriba.html`.
- `tools/menu.js` y `tools/patch_menu.py`: el menú (ver «Menú de inicio») y los enganches que necesita en la base. `patch_menu.py` inyecta, en este orden, `pc.js`, `casa.js`, `ambiente.js`, `dialogos.js` y `menu.js` (ver «La compu, la casa, el barrio y los mensajes»).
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

## La compu, la casa, el barrio y los mensajes

Pedido de Facu (diciembre 2026): «añadí el 7 y el 8 [taller a tu gusto y sonido según hora y clima], las reparaciones de goteras y el reordenamiento de todos los objetos de la casa o almacenar (en un inventario que se abre desde la PC); añadí esta PC: acá llegan los pedidos; al celular solo llegan misiones y mensajes; en la PC, compras y el resto; diálogos más profundos y serios, con toques de humor para adultos, ni ácido ni cringe».

- **La compu** (`tools/pc.js`): viene con la casa (`FDEF` `compu` con `start` y `fixed`: no está en la Tienda, no se vende ni se guarda; `pcPlace` la ubica contra una pared libre si no está, también en partidas viejas). Con E frente a ella (`doAction` 'pc' → `window.__pcOpen`) se abre la misma pantalla del celular con forma de monitor (`body.pcm`) y las pestañas Pedidos, Web (los pedidos de la tienda online, antes en `toggleShop('web')`), Tienda, Negocio (sin las misiones) e Inventario; en el tutorial, solo Pedidos y Tienda. Si te alejás se apaga. La I solo abre la tienda frente a la compu. Los textos que decían «en el celular» para pedidos y compras ahora dicen «en la compu» (reemplazos en `patch_menu.py`). Los pedidos web arrancan después del tutorial.
- **El celular** (C): solo **Misiones** (las tarjetas de misión que antes estaban en Negocio) y **Mensajes**. Abre en Mensajes si hay una charla esperando respuesta.
- **Inventario** (`tools/casa.js`, `TY.ginv`; ojo: `TY.inv` es el stock de piezas del juego): al mover un mueble (F), B o el botón «Guardar en el inventario» lo guarda; se saca desde la compu (pestaña Inventario) y se ubica; Q lo vuelve a guardar. No se guardan las impresoras (tienen su depósito en la Tienda), la compu ni la última cama.
- **Muebles nuevos con efecto** (Tienda): Radio PÏBA (E la prende: música y confort +2 prendida, `TY.radio`), Ventilador VIENTØ (con ola de calor, fallas ×0,75), Tablero de herramientas TÄLLER (sellar goteras a mitad de precio y más fácil), Deshumidificador SËCO (con lluvia, fallas ×0,8) y Potus TREPÄ. Los efectos van por envoltorios de `TYC.failK` y `fx`.
- **Goteras** (`TY.lk`): con lluvia (`WX.r` > 0,25) aparecen hasta 3 en lugares libres del techo, con mancha, gota, salpicadura y charco. Abierta: confort −1 y fallas ×1,12 cada una. Acciones: poner un balde (que se llena con la lluvia y hay que vaciar), y sellarla ($12 de membrana, $6 con el tablero) con el minijuego `MGK.sellar`. Reforma nueva «Impermeabilizar el techo» ($120): no aparecen más. La gotera vieja del balde (`REFO.gotera`) sigue igual.
- **Sonido del barrio** (`tools/ambiente.js`, `window.__amb`): tránsito y colectivos según la hora, viento según nubes y tormenta, pájaros de día (más a la mañana, no con lluvia), grillos de noche, perros y bocinazos; adentro de la casa suena apagado (filtro). Cuelga del volumen general (respeta Sonido y el volumen de Opciones) y en pausa se baja. La radio toca música hecha en el momento (acordes, bajo, platillo, melodía) y se escucha según la distancia.
- **Mensajes** (`tools/dialogos.js`, `TY.msg`, `window.__dlg`): 13 conversaciones (Mamá, Doña Chola, El Profe, Rubén, La Nelly, Tomi, Don Anselmo, Facu de AF PRINT), una por día como mucho, cada una con 2 respuestas por turno; lo que te contestan llega de a poco («escribiendo…»). Algunas respuestas suben un poco la reputación. No adelantan la trama de Marta. Usan el trato elegido (`[[nene/nena/nene]]`). Doña Chola suma chismes nuevos (`VGOS`).
- Ganchos de prueba: `window.__casa`, `window.__dlgT`, `window.__amb`, `window.__pcx`.

## Revisor del barrio (correcciones automáticas)

Pedido de Facu (diciembre 2026): «un motor de correcciones automáticas de defectos lógicos en la creación de entornos (hay carteles ocultos por balcones y cosas así por todos lados)». `tools/revisor.js` va adentro del armado del barrio (`BARRIO`, antes de «piezas del barrio»; lo inyecta `patch_menu.py`).

- **Grupos**: cada pieza de fachada se arma dentro de `GRP(tipo, fn)`, que anota qué triángulos (rangos de cada `Buf` de `BAT`) y qué colisiones (`COLL`) son suyos y el marco de la fachada. Se agrupan solos `winEl` (ventana), `doorEl` (puerta), `acUnit` (aire), `meters` (medidor), `treePit` (árbol), los planos con material de cartel (`signMat`) y los grafitis; el toldo y el balcón de los locales con dos reemplazos en `house`. `REV.H` guarda el ancho y el alto de la casa (límites para mover).
- **Revisión**: antes de cada `flush` (cuando el tramo se sube a la placa de video) se ordenan los grupos por prioridad (`REV.K`: cartel 10, puerta 9, ventana 7, medidor 6, balcón 5, toldo 4, árbol 3, aire 2, grafiti 1) y cada uno se mira contra los más importantes: **tapa** (está adelante de la cara del otro, a menos de 4 m, y le cubre más del 5 % de un cartel o del 12 % de lo demás; solo lo que figura en su `cuida`) o **encimado** (los volúmenes se meten más del 20 %).
- **Arreglos**, en orden por tipo: correr a lo largo de la fachada dentro del lote, subir (el balcón, arriba del cartel), bajar (el toldo, debajo del cartel) y, si nada sirve, quitar (los triángulos quedan en un punto y la colisión se va lejos). Se acepta un arreglo solo si no choca con nada ya resuelto y entra en el lote y debajo del techo. No usa el azar del barrio: el pueblo sale igual, corregido. Al final cuenta lo que quedó (`REV.n.quedan`).
- `window.__revisor` (`n`: revisados, conflictos, corridos, subidos, bajados, quitados, sinArreglo, quedan; `log`: tipo, arreglo, qué tapaba y dónde). Con `localStorage` `capa_rev_off` = `1` no corre (para comparar). En el barrio de hoy: 908 piezas, 132 defectos, todos arreglados (20 balcones subidos, 42 toldos bajados, aires, grafitis y árboles corridos o sacados).
- Para sumar un defecto nuevo: envolver la pieza en `GRP('tipo', …)` y darle su entrada en `REV.K` (prioridad, arreglos y qué cuida).

## Vista desde arriba: cómo funciona

- Cámara fija a ~49° sobre el personaje, a 13 m (rueda: 7 a 24 m). Q gira 90°.
- WASD según la pantalla: el envoltorio de `movePlayer` cambia un momento `cam.yaw` por el giro de la cámara (`isoWY()`; adentro, menos `HM.th`). El mouse marca un punto en el piso (`isoAim`): hacia ahí mira el personaje y apunta el arma. Sin bloqueo del puntero.
- Adentro (casa, taller de Marta, nave, locales) se cortan a 1,35 m las paredes del lado de la cámara y los techos cercanos; afuera, solo una franja entre la cámara y el personaje.
- El taller de Marta se dibuja desde el principio aunque no se pueda entrar hasta la misión 3. La presentación de los jefes vuelve a primera persona.
- **El muñeco del jugador no es un peatón**: `mkCityChar` anota cada personaje en `PEDS`, y `movePlayer` empuja al jugador lejos de cada peatón; con el muñeco ahí el jugador chocaba con su propio cuerpo, el empujón pasaba a ser velocidad y en la calle salía disparado (18 m en 2/3 s y seguía de largo). `isoMk` lo saca de `PEDS` (y de `CH`). Arreglado en diciembre de 2026; prueba `tests/t-movimiento.mjs`.

## Pruebas

- `node tests/t-menu.mjs [archivo]`: el menú entero (25 comprobaciones, capturas en `.salidas/menu/`).
- `node tests/t-casa.mjs [archivo]`: la compu, el celular, los mensajes, el inventario, los muebles nuevos, las goteras y el sonido (capturas en `.salidas/casa/`).
- `node tests/t-revisor.mjs [archivo]`: el revisor del barrio (capturas de antes y después en `.salidas/revisor/`).
- `node tests/t-movimiento.mjs [archivo]` (por defecto `vista-desde-arriba.html`): W A S D en la casa y en la calle (velocidad, se frena al soltar, dirección según la pantalla). Maneja el bucle a mano en cuadros de 1/60 s: en el navegador de prueba (SwiftShader) el juego corre a ~2 fps y medir con tiempo real no sirve.
- `tests/iso1.mjs`: la prueba de la vista que vino del otro chat (14 comprobaciones). Todavía usa rutas de aquel entorno (`/home/claude/...`, una partida guardada `taller.json` que no está acá): hay que adaptarla.
- Ganchos de prueba del juego: `window.__capa` (cámara `cam`, `ZONE`, `goZone`, `PEDS`, `CH`, …) y `window.__ty` (`ISO`, `keys`, `MOV`, `move`, …).

## Pendiente

- Solo PC. Manejar vehículos con esta cámara no está probado.
- Adaptar `tests/iso1.mjs`.

## Cómo trabajar

1. Cambios del juego: `juego-v35-base.html`; del menú: `tools/menu.js` o `tools/patch_menu.py`; de la compu, la casa, el sonido y los mensajes: `tools/pc.js`, `casa.js`, `ambiente.js`, `dialogos.js`; de la vista desde arriba: `tools/iso.js` o `tools/patch_iso.py`. Después `npm run build`.
2. Probar y mirar capturas.
3. Commit y push, PR a `main` y fusionarlo.
