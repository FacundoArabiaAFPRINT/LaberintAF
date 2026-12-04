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

## Grilla de ubicación

Pedido de Facu (diciembre 2026): «un motor de ubicación de elementos en la casa/taller y todos los entornos donde se puede interactuar: al seleccionar una impresora o mueble para colocar, el suelo se ve con un trazado ortogonal de cuadrícula que permite ubicar los elementos perfectamente dentro de esas grillas; una impresora ocupa 2×2 cuadros, la mesa donde se apoya 4×2, sobre esa mesa se forma la misma cuadrícula; los pedidos ocupan 1 de base; los muebles, la cama, las estanterías, todo». `tools/grilla.js` (`window.__grilla`).

- **Cuadros de 30 cm** alineados a la casa (origen en la esquina `-X`, `-ZR`). **La habitación mide 5,10 × 4,50 m por dentro** (`X`=2,55, `ZR`=2,25; pedido de Facu: «ajustá el tamaño de la casa para que las medidas de la grilla coincidan con la pared»): 17 × 15 cuadros justos, así las paredes caen en las líneas de la grilla. Antes medía 5,20 × 4,40. `patch_menu.py` lo cambia sin mover las caras de afuera: las paredes de los costados se engrosaron hacia adentro (15 cm), las de adelante y atrás quedaron de 5 cm, las tablas del piso son de 30 cm, con las juntas sobre las líneas de la grilla (antes eran de 55 cm y se veían líneas dobles) y las ménsulas de los estantes de bobinas llegan a la pared. Lo que ocupa cada cosa: lo que mide redondeado hacia arriba con 3 cm de tolerancia (`cellsOf`): impresora 2×2, mesa de trabajo 4×2, compu 4×2, estantería 4×2, cama de una plaza 4×7, sofá 6×3; girada, se invierte.
- **En el piso**: mientras ubicás algo (envoltorio de `placeTick`), se dibuja la grilla de la habitación (`AREAS`) y la pieza se encastra en cuadros enteros dentro de ella. Lo ocupado por otros muebles se ve en violeta y las zonas fijas de la casa (`KEEP`, `BLOCK`) en gris; la huella propia en verde o en rojo. No se puede pisar un cuadro ocupado (además de `canPlace`). Las alfombras no ocupan.
- **Sobre las mesas**: mueble nuevo «Mesa de trabajo APOYÅ» (`mesatrab`, $40, 4×2, `top` 0,76 m). Una impresora cerca de una mesa con `top` se apoya en la grilla de arriba (su marco gira con la mesa), con `rk`/`ry` como en el rack; entran dos. La mesa con impresoras no se mueve. Al cargar la partida vuelven a su altura (`TY.ury`).
- **Pedidos**: con una pieza terminada en la mano, cerca de la estantería de terminadas se ven sus 15 casillas de 1 cuadro: gris ocupada, verde la que va a usar (`PSLOT`), celeste libre.
- El rack sigue con sus dos pisos (no dibuja grilla).

## Trastos del principio

Facu (diciembre 2026), con captura: «estas cosas están desde el comienzo y no se las puede sacar, añadí opción de arreglar o quitar». Al final de `tools/casa.js` (`window.__trq`): frente a las **cajas de pizza** («Tirar las cajas de pizza») y a las **cajas de la mudanza** («Desarmar las cajas de la mudanza») E las saca, gratis y también durante el tutorial; quedan anotadas en `TY.trq` y no vuelven (`patch_menu.py` envuelve su geometría en `window.__TRQ`; se libera su `BLOCK`, así entran muebles ahí). El **balde** se va arreglando la gotera (reforma `gotera`, $25): ahora se ofrece estando cerca, sin tener que mirarlo de frente (después del tutorial). Prueba: `node tests/t-trastos.mjs`.

## La llegada (cinemática del principio)

Pedido de Facu (diciembre 2026): «Marta no aparece, supuestamente está muerta. Hacé la cinemática toda en el motor real del juego: al entrar a la casa, debajo de una cantidad de mantas había una impresora, y esta chica viene buscando a Marta, pero en realidad ya no está, entonces se lo hace el jugador. Que todas las frases tengan subtítulo». `tools/intro.js` (`window.__intro`), inyectado después de `menu.js`.

- En una partida nueva (sin impresora comprada) la cámara del juego recorre la calle, la puerta de calle (se abre con `HD.keep`), el pasillo y la pieza hasta la **montaña de mantas** sobre la mesa (`heapMk`, nodos de la escena). Usa `FREE` para que no corra `movePlayer` y se ve la calle desde adentro de la casa.
- Ahí te devuelve el control: «Destapá lo que hay arriba de la mesa» y E «Sacar las mantas» (`mantas`, cerca de la mesa). Las mantas vuelan y aparece **la impresora de Marta** (se instala con `phAct('install')`, `TUT.bought`/`sent` en verdadero: ya no se compra ni hay repartidor) con su rollo.
- **Mora** (del `ROSTER`) golpea la ventana buscando a Marta; Marta no aparece nunca. Al irse queda su maceta amarilla como primer pedido, ya aceptado (`mkPh(true)` con `sp` Mora, `o.intro`), y sigue el tutorial de siempre: imprimir, estantería, avisar en la compu y dársela por la ventana.
- **Todas las frases tienen subtítulo** (`#cin .sb`: quién habla en color, lo que piensa el jugador en cursiva; `INS.log`). Lo que dice Mora cuando vuelve a buscar la maceta también (envoltorio de `say`, hasta 8 s después del tutorial).
- Franjas de cine y sin HUD (`body.cin`). Mientras corre no llega ninguna tecla al juego; E, Espacio, Enter o un toque pasan el subtítulo; **Esc** o «Saltar» salta todo y deja el juego listo para el pedido de Mora. Va con el reloj de verdad (`performance.now`), así en una compu lenta no se hace lenta; `INS.k` la apura en las pruebas.
- Bajo `navigator.webdriver` no arranca salvo con `localStorage` `capa_intro_force` = `1` (las demás pruebas siguen con el tutorial de comprar). Prueba: `node tests/t-intro.mjs` (capturas en `.salidas/intro/`).

## El primer día (pedidos para Marta)

Pedido de Facu (diciembre 2026): «se arma un caos el primer día, que sea paulatino; el primer día solo pedidos a la PC, dirigidos a Marta… y se va corriendo la voz hasta que saben que no sos Marta, y en el día 2 empezás a averiguar quién es». `tools/primerdia.js` (`window.__pd`): el día 1 no hay pedidos web (la pestaña Web de la compu aparece el día 2) ni envíos, urgentes, grandes ni turbios; los de la compu llegan de a uno y espaciados (`TYC.ordK` × 2,6, el primero a los 32 s de terminar el tutorial). Cada uno trae una nota para Marta (`o.note`, `NOTA[o.marta]`, se ve en la tarjeta del pedido) según cuánto se corrió la voz (`TY.rumor`); al venir a buscarlo el cliente descubre que no sos ella (`RETIRO`, con subtítulos) y el rumor sube. Al pasar al día 2 se cierra con «Ya todo el barrio sabe que no sos Marta» y arranca la trama «¿Quién es Marta?» de siempre. Prueba: `node tests/t-primerdia.mjs`.

## Mesa de la impresora y estantería movibles

Pedido de Facu (diciembre 2026): «la mesa con la impresora se debe poder mover también, al igual que los estantes». `tools/rigs.js` (`window.__rigs`, va primero en las partes): son muebles (`FDEF` `mesaimp` y `estanteria`, `start` para que no salgan en la tienda, `rig` para que no se vendan) y la pieza ya no los dibuja fijos (`window.__RIGS` en las reps de `patch_menu.py`). Lo que vive en ellos se cuelga del mueble: la impresora (`PR`), las bobinas y las piezas terminadas (los nodos de la escena en el volumen de la estantería) y los carteles (quads de la caja y las listas, que se recalculan cada cuadro). El resto del juego sigue pensando en los lugares de siempre: `RIGW(id,x,y,z)` pasa uno de esos puntos a donde está el mueble ahora (impresora, ayudante, cerca de la impresora y de la estantería, apuntar a bobinas y piezas). Las zonas libres de adelante (`KEEP[0]` y `KEEP[1]`) se mueven con su mueble ya ubicado; al ubicarlo, su propia zona no lo frena pero la nueva zona de adelante tiene que quedar libre y adentro de la casa. Se guardan con los demás muebles. Prueba: `node tests/t-rigs.mjs`.

## Armas para defenderse

Pedido de Facu (diciembre 2026): «el machete es el arma con la que se arranca, la Glock se encuentra por la ciudad, el plano del AK-47 te lo dropea el jefe de policía y la minigun está escondida en la oficina de Marta; modelos detallados, con diferentes cadencias de tiro y daño». `tools/armas.js` (`window.__armas`, va última en las partes): suma a `GUNS` el machete (primero: es el de arranque, cuerpo a cuerpo, solo pega hasta `MELEE` = 1,9 m, daño 2), la Glock (semiautomática, daño 1), el AK-47 (automático, daño 1,3) y la minigun (automática, daño 0,6, tarda `spin` en girar). Todos los combates usan `gunW()` (daño `dmg`, espera `cool` × 1,5, puntería `cone`); el corte de distancia del machete envuelve `foeHit`, `shotDown`, `cfHit`, `wnHit` y `turHit`. Las automáticas tiran mientras E, el clic o el botón de acción siguen apretados (`HOLD`). Modelos en primera persona (`FP`, uno por arma, hijos de `wpG`; la mano y el brazo de siempre van a la empuñadura, `hand`) y en el mundo (`MK[id](grupo, fp)`). Dónde se consiguen (`TY.arm`): la Glock con la historia de tres misiones (ver «La historia de la Glock»: la suelta El Pintor, `TY.arm.gp`, y se agarra con E); el plano del AK-47 lo suelta El Comisario al caer (`cmsDown`, queda en el piso, `TY.arm.pp`) y con el plano, frente a la impresora, se imprime ($120, 40 s); la minigun en un cajón tapado con una lona en el taller de Marta (`MP`, con `window.__AMPL`). En la armería dicen «No se vende» y dónde están. Z cambia de arma. Prueba: `node tests/t-armas.mjs`.

## Inventario (Tab) y versión de prueba

Pedido de Facu (diciembre 2026): «el inventario es únicamente para poner armadura entre las desbloqueadas, con el personaje en el medio, y solamente se toca en la pechera y se elige entre las desbloqueadas; al igual el arma; no hay debajo una barra de herramientas». `tools/inventario.js` (`window.__mochila`; lo puesto en `TY.mc.e` = `{head, chest, legs, feet, shield}` — ojo: `TY.inv` es del juego, las piezas impresas): Tab abre una ventana al estilo Minecraft con el personaje en el medio (dibujado con lo puesto y el arma), a la izquierda casco, pecho, piernas y pies, a la derecha el arma y la otra mano. Se toca una casilla y abajo aparecen las piezas desbloqueadas para ese lugar («Nada» la saca); el arma, entre las armas desbloqueadas (`TY.gun`). Armaduras (`ARM`: cada una protege un porcentaje `r` y aguanta `dur` golpes; ver «Combate»): casco de moto, chaleco casero (el de siempre, `pk.chaleco`), chaleco antibalas, rodilleras, botines; escudos: tapa de tacho y el escudo impreso (`pk.escudo`, sigue abriendo el galpón; protege y se ve solo si está puesto). Los nuevos se compran en la armería y la primera vez se ponen solos si su lugar está libre. Sin barra de herramientas. **Versión de prueba**: `npm run build:prueba` arma `prueba.html` con `tools/prueba.js` (`patch_menu.py` acepta partes de más como tercer argumento): sin la llegada, tutorial hecho, día 2, $9.999, todas las armas, armaduras, objetos y filamento, con un cartel «VERSIÓN DE PRUEBA». No se publica (`.gitignore`). Prueba: `node tests/t-mochila.mjs` (necesita `prueba.html`).

## Combate (vida, clic y E, escudo, armaduras, munición, mejoras, enemigos, fin del día)

Pedido de Facu (diciembre 2026), después del análisis de las mecánicas: «Lo de la vida de los enemigos arreglalo. Agregá todo». `tools/combate.js` (`window.__combate`, va después de `inventario.js`):
- **Vida de los enemigos**: `secDps` ya no mira el arma (con la minigun eran esponjas): 0,75 + 0,1 por día, hasta 1,6. La ola del final (`f47Wave`) no se triplica con la ametralladora.
- **Clic y E**: con el arma afuera el clic tira; la E (y el botón de acción) usa lo que tengas cerca (`actNoGun`, captura de teclado antes del juego) y, si no hay nada, tira. El letrero dice «Clic Disparar» o la acción.
- **Escudo levantado** (clic derecho, `SH`): con la tapa o el escudo puestos, sube al medio, protege el doble con tope del 75 %, no deja tirar y caminás más lento (`SKF.spd`).
- **Armaduras** (`inventario.js`): protección sumada con tope del 50 % (nunca menos de la mitad del daño); desgaste (`TY.mc.d`: cada golpe le saca un punto a una pieza; rota no protege y avisa); reparar y reforzar (`TY.mc.rf`: +5 puntos y la mitad más de aguante) en el Banco de armas.
- **Munición** (`TY.am[id] = {m, r}`): Glock 15, revólver 6, escopeta 2, AK-47 30, minigun 150; el machete, el trabuco y la ametralladora de tuercas no gastan. R recarga y se recarga sola al vaciarse (`RL`); contador abajo a la derecha (`#amm`). Los enemigos que caen a veces dejan balas (`trDrop`).
- **Banco de armas** (`PANELS.banco3d`; desde el inventario o frente a la impresora sin nada que hacer, solo en el taller): balas, mejoras (`TY.wu[id]`: mira, cañón, cargador, gatillo; filo y mango para el machete; las aplica `gunW`), reparaciones y refuerzos, con filamento de la estantería (`useFil`) y algo de plata.
- **Enemigos distintos** en los tiroteos de la ciudad (`cfStart`, `setType`): de lejos (más puntería), de cerca (corre y pega, `aiFoe`) y con escudo (un cartel de PARE: de frente le entra el 20 %, `hitK`; se rompe).
- **Mira y bala** (pedido de Facu: «añadir punto central como mira y dibujar la bala cuando se dispara; se muere cualquiera aunque no esté en el punto de mira»): cada tiro es un rayo desde los ojos al centro de la pantalla (giro e inclinación) con una dispersión chica según el arma (`spreadOf`: sale de `cone`; la mira impresa y la de feria la achican) y pega en el primer cuerpo que cruza (`body`: cilindro desde el piso hasta arriba de la cabeza; `rayT`, `pick`) si no hay pared (`trLos`). Reemplaza a `aimHit` (casa), `cfShot` y `wnShot` (ciudad) y a la elección de `glock.js`. El machete pega a lo que tengas adelante a menos de 1,9 m. Punto de mira `#mira` en el centro (un aro si el arma dispersa) y la bala (`tracer`: puntitos sin sombra, `unlit`, del caño al impacto y un chispazo).
- **Fin del día**: suma enemigos bajados, balas, daño recibido, armaduras rotas y la historia de la Glock (`TYC.dayCosts`, `CB.rows`).

## La historia de la Glock (tres misiones)

Pedido de Facu (diciembre 2026): «la Glock podrías agregarle una historia, con 3 misiones para encontrarla, estilo GTA, que involucre ir en sigilo, investigar, robar, matar» (el AK-47 queda como está: es un secreto). `tools/glock.js` (`window.__glock`, va después de `combate.js`). Desde el día 2, Doña Chela en la parada del colectivo con un «!»; cada misión tiene su «!» de inicio, objetivo arriba al medio con flecha y distancia (`#gkh`), barra de sospecha o reloj, y una flecha amarilla sobre el objetivo.
1. **La pintada** (investigar y seguir): tres pintadas de Los Bichos (`wallSpot` busca una pared cerca de cada punto); después seguir a El Grafa por `TAIL` (juguetería → ruta norte) sin que te vea cuando se da vuelta ni pegarte (sospecha) ni perderlo (30 m).
2. **El corte de ruta** (sigilo y robar): gomas que cortan la ruta norte (colisiones propias en `BARRIO.dyn`, y los autos frenan: `BARRIO.tick` con obstáculos), tres guardias que patrullan con lo que ven dibujado en el piso (`cone`); por la espalda se los reduce sin ruido (E o el machete). Un tiro, que te vean o que encuentren a uno tirado arma la pelea (`alarm`: los tres pasan a enemigos de lejos, de cerca y con escudo). Hay que robar la caja y alejarse 38 m.
3. **El Pintor** (matar y perseguir): en el cartel de la ruta oeste, con tres guardaespaldas; herido (45 %), corre a su moto y hay 24 s para bajarlo. Suelta la Glock (`TY.arm.gp`), que se agarra con E (`armas.js` llama `__glock.got`).
Lo hecho se guarda en `TY.gk.m` (0 a 3); la misión en curso vive en memoria: si te bajan, volvés a casa o salís, se empieza de nuevo desde su «!». Las partidas que ya tenían la Glock (antes estaba tirada en la parada) quedan con la historia hecha. Prueba: `node tests/t-glock.mjs` (también el combate; capturas en `.salidas/glock/`).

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
- `node tests/t-grilla.mjs [archivo]`: la grilla (piso, mesa con dos impresoras, casillas de pedidos, guardar y volver; capturas en `.salidas/grilla/`).
- `node tests/t-glock.mjs [archivo]`: el combate y las tres misiones de la Glock (capturas en `.salidas/glock/`).
- `node tests/t-revisor.mjs [archivo]`: el revisor del barrio (capturas de antes y después en `.salidas/revisor/`).
- `node tests/t-movimiento.mjs [archivo]` (por defecto `vista-desde-arriba.html`): W A S D en la casa y en la calle (velocidad, se frena al soltar, dirección según la pantalla). Maneja el bucle a mano en cuadros de 1/60 s: en el navegador de prueba (SwiftShader) el juego corre a ~2 fps y medir con tiempo real no sirve.
- `tests/iso1.mjs`: la prueba de la vista que vino del otro chat (14 comprobaciones). Todavía usa rutas de aquel entorno (`/home/claude/...`, una partida guardada `taller.json` que no está acá): hay que adaptarla.
- Ganchos de prueba del juego: `window.__capa` (cámara `cam`, `ZONE`, `goZone`, `PEDS`, `CH`, …) y `window.__ty` (`ISO`, `keys`, `MOV`, `move`, …).

## Pendiente

- Solo PC. Manejar vehículos con esta cámara no está probado.
- Adaptar `tests/iso1.mjs`.

## Cómo trabajar

1. Cambios del juego: `juego-v35-base.html`; del menú: `tools/menu.js` o `tools/patch_menu.py`; de la compu, la casa, la grilla, el sonido y los mensajes: `tools/pc.js`, `casa.js`, `grilla.js`, `ambiente.js`, `dialogos.js`; de la vista desde arriba: `tools/iso.js` o `tools/patch_iso.py`. Después `npm run build`.
2. Probar y mirar capturas.
3. Commit y push, PR a `main` y fusionarlo.
