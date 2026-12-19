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

## Parte 4: el negro

- Productos turbios propios, la red de contactos y la plata negra que hay que lavar (pasarla por la caja del negocio con su costo y su riesgo).
- Redadas que escalan según la afinidad y la sospecha.
- Mercado negro de máquinas.
- La protección de los capos.

## Parte 5: de las manos a jefe

- Más de un empleado por puesto, encargados por área, automatizar el empaque y lo de la web.
- Un tablero de jefe: qué falta, qué se traba, dónde se pierde plata.

## Parte 6: el final y volver a empezar

- Al llegar arriba (la fábrica con la línea entera y un ritmo grande), aparece la frase del final según el camino:
  - Confianza: «Capa a Capa, el taller que el pueblo quiere».
  - Proveedor: «el que abastece a todo el país».
  - Negro: «el que maneja todo desde las sombras».
- Opciones:
  - **Seguir creciendo**: metas sin techo.
  - **Empezar de nuevo**: una partida nueva con un legado permanente (más ritmo, una máquina de arranque mejor, el camino ya iniciado).
- Los objetivos viejos (`GOALS`, la fábrica de $8000 y `TYC.win`) se unifican con las etapas de la empresa.
