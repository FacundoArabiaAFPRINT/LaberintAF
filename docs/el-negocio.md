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

## Parte 2: los caminos

El árbol de habilidades suma tres caminos. Cada punto en un camino sube su **afinidad** (0 a 100). Las cosas que hacés también la mueven: cada encargo turbio aceptado suma al negro; los contratos con el municipio y la escuela suman a la confianza; vender filamento suma al proveedor. La afinidad cambia el mundo:

- **El taller de confianza** (imprimir por encargo, con calidad):
  - La gente te saluda en la calle por tu nombre.
  - Los vecinos pagan más y dejan propina.
  - Te regalan cosas: facturas, un mate, un rollo que les sobró.
  - El municipio, la escuela y las empresas te buscan con contratos.
  - Salís en el diario: un día de pedidos a montones.
  - Contra: los turbios no te ofrecen nada (la Puerta sin cartel se te cierra) y El Tano te tiene en la mira. Cobrar de más o entregar mal cuesta el doble de reputación.
- **El proveedor** (filamento y máquinas): abre la rueda de los insumos (Parte 3).
  - Los talleres del barrio te compran.
  - Don Rollo pasa de vendedor a competidor.
  - PlastiMundo te declara la guerra de precios.
  - Contra: los clientes que se compran una impresora tuya dejan de encargarte piezas. La plata queda inmovilizada en stock y hay reclamos de garantía.
- **El negro** (lo turbio como empresa): abre la rueda negra (Parte 4).
  - Paga mucho.
  - Los capos te regalan máquinas robadas y te protegen de los chorros.
  - Contra:
    - La gente cruza de vereda y los chicos dejan de venir.
    - La escuela y el municipio no te contratan.
    - La policía arma redadas: allanamiento (se llevan máquinas o stock), clausura del local por días y multas.
    - La plata negra hay que lavarla a través del negocio.

Los caminos no se excluyen, pero chocan: el negro y la confianza se restan entre sí, y ser proveedor te hace competir con tus propios clientes.

## Parte 3: el proveedor

- **Extrusora de filamento**: comprás pellets (o reciclás fallas) y hacés rollos propios para usar o vender a talleres del barrio y por la web.
- **Marca propia de impresoras**: armás kits con piezas impresas más motores y placas, y los vendés. Cada impresora vendida da garantías y repuestos (ingreso que sigue), pero ese cliente deja de encargarte piezas.
- **Mayoristas y distribuidores**: contratos de abastecimiento mensual.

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
