# El negocio: el corazón del juego

Pedido de Facu (diciembre 2026): «El juego es un incremental, esa es su idea principal y fuerte, es lo que más desarrollado y bien hecho debería estar: arrancás con una impresora, comprás otras mejores, automatizás, contratás empleados, cambiás de local, expandís el rubro a vender filamentos y máquinas, poder decidir qué camino elegir (impresiones, proveedor, camino oscuro). Las misiones son un plus para entender el lote, no es lo principal».

Lo que definió Facu:

- **Sin jugar también se gana**, con tope: al volver cobrás lo que hicieron las máquinas y la gente mientras no estabas (hasta 8 horas, a menor ritmo) y te muestra un resumen.
- **Los caminos se eligen en el árbol de habilidades**: cada camino te acerca a unos clientes y te aleja de otros, con pros y contras con profundidad. No alcanza con «perdés reputación y te compran menos»: tiene que cambiar el mundo (redadas, allanamientos; o que la gente te salude en la calle y pague más, que te regalen cosas, que otras empresas quieran trabajar con vos). Muchas cosas se modifican según el camino.
- **El final**: una frase de que te volviste el mejor negocio, y de ahí empezás de nuevo o seguís creciendo.
- **Tu rol**: de las manos a jefe. Al principio imprimís, despegás y entregás vos; después lo hacen las máquinas y la gente, y vos decidís, comprás, negociás y salís a las misiones. Siempre podés meter mano.

## Lo que había (relevamiento, diciembre 2026)

Mucho, pero desparramado y chato:

- 12 impresoras todas a la venta desde el día 1 (solo cambian tiempo, falla y paga).
- La demanda tiene techo (`TYC.cap()`, máximo 14 pedidos): con muchas máquinas no hay qué imprimir. El depósito (`TY.inv`) solo se vacía con pedidos o con la feria.
- Las impresoras de la casa no pagan luz: crecer no cuesta nada por mes.
- Nada avanza con el juego cerrado.
- No se vende filamento ni máquinas; nadie es proveedor.
- Lo turbio es una barra de sospecha y cinco encargos; no hay un camino con progreso propio.
- Dos sistemas de metas en paralelo (los objetivos viejos con la fábrica de $8000 y las etapas de la empresa).

## La rueda

```
  máquinas ──> piezas ──> depósito ──> canales de venta ──> plata
     ^                                                       │
     └───── mejores máquinas, gente, local, automatizar <────┘
```

Todo lo que se agrega tiene que hacer girar esta rueda más rápido, o abrir una rueda nueva (filamento, máquinas, lo negro).

## Parte 1: el motor del negocio (hecha: `tools/negocio.js`)

1. **Canales de venta del depósito**: lo que tenés hecho se vende solo, cada canal a su ritmo y a su precio. Se mejoran por niveles en la pestaña **Ventas** de la compu.
   - **Vidriera** (desde el día 2: el primero es solo de pedidos a la compu): en horario de local (9 a 20) vende una cada 40 s, más seguido con reputación, con local a la calle y con cada nivel (×0,8). Paga el precio de lista (más con «Labia» y el local).
   - **Tienda online** (desde el día 2): a toda hora, una cada 70 s (×0,8 por nivel, por «Vendedor online» y con el community manager). Paga 110 % menos $2 del envío.
   - **Mayorista** (con el taller de al lado): se firma el contrato y a las 11 se lleva un lote (8 + 8 por nivel) a 65 % del precio, una vez por día.
   - **Publicidad**: todos los canales venden 25 % más seguido por nivel y llegan 12 % más pedidos.
2. **Plan de producción**: cuántas piezas de cada producto y color querés tener siempre en el depósito (el color se cambia tocando la muestra). Cada 2 s, lo que falta se pone en cola como pedido de depósito (el mismo de siempre). Lo imprime quien atienda las máquinas (Kevin, Mirta, la línea); sin empleados, lo imprimís vos.
3. **Escalones de impresoras**: hogareñas (Cacharro, Fender, Culebra, Neptuno, Borón), prosumer con el fondo (Magma, Bambula), profesionales con el taller (Prosa, Carbón) e industriales con la fábrica (Última). En la tienda cada una dice su escalón y las bloqueadas dicen con qué se abren. Las que ya tenías no se tocan.
4. **La luz**: cada impresora de la casa gasta por día ($0,5, $0,8, $1,2 o $2 según el escalón), fila «Luz de las impresoras» en el fin del día.
5. **Ritmo del negocio** (pestaña Ventas): plata por hora, piezas por hora, máquinas atendidas y depósito, con una barra por canal (incluye pedidos y pedidos web), sobre los últimos 10 minutos.
6. **Mientras no estabas**: al cargar la partida se anota cuánto pasó desde que se guardó (más de 2 minutos, tope de 8 horas) y, ya jugando, se calcula a la mitad del ritmo: fabrican solo las máquinas atendidas y solo lo que pide el plan, hasta lo que se puede vender o guardar; venden la vidriera (11 de 24 horas) y la tienda online; se gasta filamento (si no hay quien compre rollos, no se fabrica más de lo que hay); se descuenta la mitad de los gastos fijos del tiempo que pasó. Nunca da pérdida. Sale un resumen.

## Parte 2: los caminos (hecha: `tools/caminos.js`)

El árbol de habilidades (K) suma, abajo, la sección **Caminos** con tres ramas de cuatro habilidades cada una. Cada camino tiene su **afinidad** de 0 a 100: 14 por cada punto de habilidad del camino más la **fama** de lo que hacés (de −20 a 40; se apaga 5 % por día). Cada barra muestra la afinidad que vale y, debajo, la lista de lo que te pasa (en verde lo bueno que ya tenés, en rosa las contras activas, en gris lo que todavía no llegó, con el número desde el que pasa). **El negro y la confianza se restan**: la mitad de uno le baja al otro.

Qué suma fama: cada pedido bien entregado, +0,5 de confianza (+2 los grandes, los contratos, las sociedades y los clientes grandes); tarde o del color equivocado, −1,5. Cada encargo turbio cobrado, +2,5 de negro (+4 los de El Capo); aceptar uno en la Puerta sin cartel, +1. Cada lote del mayorista, +2 de proveedor; cada rollo que les vendés a los talleres, +1; cada máquina vendida, +3.

- **El taller de confianza**
  - Habilidades: *Cara conocida* (mostrador +5 % por nivel), *Palabra de honor* (25 % menos de reputación perdida por nivel), *Proveedor del Estado* (la escuela, el club y la Municipalidad llegan sin recomendación), *Nota en el diario* (con 60, cada 7 días: ese día el doble de pedidos).
  - Con la afinidad:
    - Desde 25 los vecinos te saludan por tu nombre al pasar (el nombre del personaje).
    - Desde 30 te regalan cosas, una vez por día: en la calle (desde 50) o en la puerta a la mañana. Facturas (+20 de energía), un rollo, una propina atrasada o yerba.
    - En el mostrador pagan +afinidad/4 % y dejan +afinidad/3 % de propina.
    - Desde 60 la escuela, el club y la Municipalidad llegan solos.
    - Desde 70 otras empresas te mandan un pedido grande para trabajar juntos (cada 6 días).
  - Contras desde 40:
    - Los turbios no te encargan nada y la Puerta sin cartel te dice «Acá no te conocemos».
    - El Tano te tiene en la mira: los chorros vienen 30 % más seguido y a veces anda diciendo que tus piezas se rompen.
    - Cada error cuesta el doble de reputación.
- **El proveedor** (la rueda de insumos se completa en la parte 3)
  - Habilidades: *Reventa de rollos* (a las 15 los talleres del barrio te compran 2 rollos por nivel a $19, de los colores de los que tengas más de un rollo), *Vendedor de máquinas* (vendés las impresoras guardadas a vecinos, con 25 o 35 % de ganancia, desde la pestaña Ventas), *Importación directa* (rollos 25 % más baratos), *Garantía en regla* (reclamos a la mitad, y suman confianza).
  - Contras:
    - Desde 30, Don Rollo pasa a ser competidor: los rollos te salen 15 % más (salvo con importación).
    - Desde 50, PlastiMundo te declara la guerra de precios: se hace más fuerte cada día.
    - Cada vecino que te compró una máquina deja de encargarte: 3 % menos de pedidos por máquina, hasta 30 %.
    - Reclamos de garantía: cada máquina vendida tiene 5 % por día de volver con un problema ($40).
- **El negro** (la rueda negra se completa en la parte 4)
  - Habilidades: *Contactos* (+10 % de encargos turbios por nivel, que pagan 15 % más por nivel), *Protección* (con 40, ningún chorro entra), *Favores* (con 50, cada 4 a 6 días amanece una impresora «caída de un camión»; sube la sospecha), *Abogado de la noche* (las redadas se llevan 35 % menos por nivel y la clausura dura un día menos).
  - Con la afinidad, llegan más encargos turbios solos (+afinidad/4 %).
  - Contras desde 30:
    - La gente cruza de vereda: se aparta de vos y te lo dice («Mejor cruzo…»); Tomi: «Mi mamá no me deja hablar más con vos».
    - Entra menos gente al local.
    - La escuela, el club y la Municipalidad no te contratan.
  - Desde 35, **redadas** (como mucho una cada 3 días, menos con el arreglo de la comisaría):
    - Allanamiento: se llevan una impresora 3 días «para peritaje» y la mitad del depósito.
    - Clausura: hasta 3 días sin vidriera y con menos gente.
    - Multa.

## Parte 3: el proveedor (hecha: `tools/proveedor.js`)

La rueda de insumos: pellets (o tus fallas) → extrusora → rollos propios → tus impresoras, los talleres, la web y los contratos; y la marca propia de impresoras. Estado en `TY.pv`; gancho `window.__proveedor`.

- **Extrusora HILÄ** (mueble de la Tienda, $160, `FDEF` `extrusora`, modelo `MUEB.extrusora`: gabinete de chapa, motor, cañón con resistencias, tolva con pellets, batea de agua, tirador y la bobina adelante, que crece con el rollo). Un rollo cada 90 s de juego; la bolsa de pellets ($25, ×0,75 con Importación directa) rinde 5 rollos (un rollo sale $5 contra los $10 de Don Rollo) y tres piezas fallidas se reciclan en un rollo (`TY.stats.fails`). Cada rollo va primero a tu estante (si «Primero a mi estante: sí» y hay lugar) y si no queda como **rollo CAPA** para vender; con todo lleno se para. Dos mejoras desde Ventas: tornillo largo ($300, 60 % más rápida, guarda 20) y doble cabezal ($800, ×2,5, guarda 40). Frente a ella, E cambia el color. Gasta luz (fila «Luz de la extrusora»).
- **Rollos CAPA**: la web vende uno cada ~110 s (más rápido con el nivel de la tienda online y la publicidad) a ~$17, desde el día 2; los talleres del barrio («Reventa de rollos», parte 2) se llevan primero los CAPA; y van a los contratos.
- **Contratos de abastecimiento** (`QUIEN`): ferretería, escuela técnica (no con negro 30), club de makers, librería, una cadena de talleres (con la extrusora mejorada) y la distribuidora (kits). Llegan dos ofertas cada 3 días a la mañana; tope de 2 a la vez (+1 con importación, +1 con el doble cabezal). A las 10 del día que toca se llevan su cantidad (primero los CAPA, después tu estante) y pagan; al terminar, un premio y fama. Si no llegás: multa del 25 % y mala fama; con dos, se cae y baja la reputación.
- **Marca propia** (con proveedor 15 o «Vendedor de máquinas»): kits CAPA-1 (6 piezas + $35 de partes, se vende a ~$95) y CAPA-2 (10 piezas + $70, ~$190, con el taller de al lado). Las piezas se imprimen como trabajo «Para vos» (`CB.job`, producto `g_kit`); al terminar queda el kit, que se vende desde Ventas. El vecino que compra cuenta como máquina vendida (deja de encargarte, parte 2) y cada mañana algunos piden repuestos (14 % cada uno, hasta 40, $6–11).
- **Mientras no estabas**: la extrusora y la web siguen a la mitad (fila en el resumen).
- **En la compu**: pestaña Ventas, secciones «Fábrica de insumos» y «Contratos de abastecimiento».
- Prueba: `node tests/t-proveedor.mjs` (29 comprobaciones, capturas en `.salidas/proveedor/`).

## Parte 4: el negro (hecha: `tools/negro.js`)

La rueda negra: encargos turbios y la línea trucha → plata negra → lavarla por la caja → contactos, máquinas sin factura y protección. Cuanto más se nota, más **calor**, y con calor las redadas escalan. Estado en `TY.nx`; gancho `window.__negro`. Todo se maneja desde la pestaña **Trastienda** de la compu, que aparece con negro 10 o con plata negra.

- **Plata negra**: lo que pagan los encargos turbios (también los de El Capo) y lo que vende el puesto de la feria no entra a la caja: queda aparte y se ve debajo de la plata, en violeta. No sirve para la Tienda ni para el alquiler.
- **Lavar**: se pasa por la caja como si fueran ventas. Cupo por día: $60 + la mitad de lo vendido en blanco ese día (+$80 con Norma). Comisión 30 % (15 % con Norma). Lo que pasa del cupo «se nota»: sube el calor y a la mañana puede venir una **inspección de Rentas** (multa del 60 % de lo excedido, baja la reputación, +10 de calor).
- **Contactos** (se conocen con afinidad negra, 5 menos por nivel de «Contactos», y la presentación se paga en negro):
  - **El Turco** (negro 15, $40): el **puesto de la feria**, de 16 a 2, vende lo trucho del depósito, uno cada ~60 s, al 130 % del precio y en negro. Abre la **línea trucha** en el plan de producción: relojes «suizos», medallas de maratón (que nadie corrió) y figuras de colección «originales» (más las fichas, la copa, los llaveros y el trofeo de siempre). La vidriera y la web ya no venden nada trucho. Sin jugar sigue vendiendo, a la mitad.
  - **Norma, la contadora** (negro 25, $120): comisión 15 %, +$80 de cupo y, si querés, lava sola a la noche lo que entra en el cupo.
  - **El Flaco** (negro 30, $150): impresoras sin factura al 55 % del precio, en negro, hasta un escalón antes de que se abran en la Tienda; quedan guardadas. Son **truchas**: suben el calor (+5 cada una) y en un allanamiento son lo primero que se llevan (con multa). También compra las guardadas al 60 %, en negro.
- **Protección** (cuota semanal en negro, por adelantado): **Los Bichos** (negro 20, $35: ningún chorro) o **El Capo** (negro 45 o tres trabajos para él, $110: ningún chorro, redadas ×0,35 y el 60 % de las veces te avisan antes: solo una multa y la negra a salvo). Si no hay negra para la cuota, te la cobran en blanco con 50 % de recargo; si tampoco hay, **represalia**: se llevan la mitad del depósito y ya no te cuidan.
- **Calor** (0 a 100): afinidad negra × 0,45 + sospecha × 7 + la negra guardada (hasta 25) + 5 por cada trucha + lo que hiciste hace poco (presentaciones, ventas del puesto, el cupo pasado, Rentas; se calma 15 % por día). Con calor 40 llegan redadas aunque la afinidad negra sea baja (`CAM.riesgo`). Escalan (`CAM.redada`): desde 55 además se llevan la mitad de la negra; desde 80, **operativo grande**: allanamiento, clausura, toda la negra y las truchas.
- **Fin del día**: filas de plata negra del día, lavado y negra sin lavar con el calor.
- Prueba: `node tests/t-negro.mjs` (31 comprobaciones, capturas en `.salidas/negro/`).

## Parte 5: de las manos a jefe (hecha: `tools/jefe.js`)

Al principio hacés todo vos; de a poco cada área del negocio pasa a tu gente y vos mirás el tablero, decidís y salís a las misiones. Siempre podés meter mano. Estado en `TY.jf`; gancho `window.__jefe`.

- **Más gente por puesto**: **Yamila**, segunda impresora (con Kevin y el fondo, $18): hace lo mismo que Kevin (cargar, imprimir, despegar, limpiar) a la par, sin pisarse, porque los trabajos se reservan (`sjClaimed`).
- **Empaque y tienda online automáticos**: **Kiara** (con la mesa de empaquetado, $16):
  - embala los envíos terminados y los deja en el canasto del correo (si no está el Bocha, que los lleva él);
  - atiende la tienda online: lo que está en el depósito lo embala y lo manda en el día; lo que no, lo pone en cola para imprimir (un pedido de depósito) y el pedido queda «en cola» con más plazo. Si Kiara se va, lo que estaba en cola vuelve a esperarte.
- **Encargados por área** (Patricia, producción, ya estaba):
  - **Ramiro, logística** (con el taller de al lado, $22): rollos 10 % más baratos, compra los pellets de la extrusora cuando se acaban y Kiara embala el doble de rápido.
  - **Lorena, ventas** (con la oficina, $24): contesta sola los pedidos (hasta 10 aceptados), la vidriera y la web venden 20 % más seguido y cada pedido paga 5 % más.
- **El tablero del jefe** (pestaña **Jefe** de la compu, antes de Empresa; se marca con «!» si hay algo grave):
  - **De las manos a jefe**: 11 áreas (imprimir, despegar, contestar pedidos, la ventana, comprar filamento, envíos, tienda online, llenar el depósito, limpieza y mantenimiento, seguridad, las cuentas), cuál hace tu gente y quién la haría si no. Según cuántas: «Hacés todo vos» (0), «Tenés quien te dé una mano» (2), «Encargado» (5), «Jefe» (8) y «Dueño: el taller anda solo» (11). Al subir, un aviso; el fin del día lo dice.
  - **Qué falta**: filamento para los pedidos, atrasos, pedidos sin contestar, espagueti, piezas sin despegar, impresoras paradas, depósito lleno, envíos sin embalar, la extrusora sin pellets, calor o negra sin lavar, no llegar a los gastos de mañana, sospecha; cada uno con qué hacer.
  - **Dónde se traba**: lo que espera en cada paso (pedidos sin contestar, piezas por imprimir, para despegar, para entregar o enviar, en el depósito para vender), cuánto sale por minuto según tu gente y tus máquinas, y el **cuello de botella** marcado con un consejo.
  - **Dónde se pierde plata**: hoy y los últimos 7 días, de mayor a menor, con un consejo: sueldos, alquiler, luz y lo demás del fin del día, fallas (lo que vale el plástico), pedidos sin contestar, la mitad de lo que se pierde por atraso o color equivocado, clientes que se fueron, pedidos web vencidos, multas (y las otras partes anotan Rentas, redadas, comisión del lavado y contratos con `window.__jfLoss(categoría, $)`).
- Prueba: `node tests/t-jefe.mjs` (31 comprobaciones, capturas en `.salidas/jefe/`).

## Parte 6: el final y volver a empezar (hecha: `tools/final.js`)

Estado en `TY.fin` (`{d, cam, r, b, seguir}`) y el legado en `TY.leg`; gancho `window.__final`.

- **La cima** (las cuatro juntas, se mira cada 1,5 s fuera de ventanas, minijuegos y peleas): la fábrica de la manzana (etapa 5), la línea entera (cinta, brazo y control de calidad), las cuatro metas de la última etapa y un ritmo de $1.500 por hora. Desde la etapa 3 la pestaña Empresa muestra «La cima» con lo que falta.
- **La frase** según el camino más fuerte (afinidad mayor a 19):
  - Confianza: «Capa a Capa, el taller que el pueblo quiere».
  - Proveedor: «Capa a Capa, el que abastece a todo el país».
  - Negro: «Capa a Capa, el que maneja todo desde las sombras».
  - Sin camino: «Capa a Capa, de un colchón en el piso a la manzana entera».
  Cada una con su texto, los números de la partida (días, pedidos, facturado, impresoras, empleados, afinidades, título) y lo que te llevás si empezás de nuevo.
- **Seguir creciendo**: metas sin techo por rondas (entregar 40 + 20 × ronda pedidos más, facturar $2.000 + 1.500 × ronda más, llegar a un ritmo 500 × ronda más alto); cada ronda paga $250 × ronda. Se ven en Empresa («Sin techo · ronda N», con «Ver el final» y «Empezar de nuevo»).
- **Empezar de nuevo** (pide confirmación): borra la partida (también la de la nube) y suma al **legado** (`localStorage` `capa_legado_v1` = `{n finales, cams caminos, r rondas}`, no se borra nunca):
  - imprimís 10 % más rápido por final (tope 30 %) y 2 % por ronda sin techo (tope 10 %);
  - arrancás con una impresora mejor que la cacharra (Fender 3, Neptuno, Bambula según los finales);
  - el camino del último final ya empezado (su primera habilidad y fama 15).
  El menú de inicio lo muestra debajo de las opciones («Legado · N finales»).
- Los objetivos viejos se unificaron: el último objetivo es «Llegá a la cima», la fábrica del parque industrial de la Inmobiliaria ya no está y `TYC.win` lleva al final nuevo.
- Prueba: `node tests/t-final.mjs` (17 comprobaciones, capturas en `.salidas/final/`).
