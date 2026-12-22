# Manual de Tableros

Tableros sirve para diseñar tableros funcionales, tableros de distribución, planos de instalación eléctrica y cableado estructurado, todo dentro de un mismo proyecto.

## Cómo se organiza

- Un **proyecto** es una obra o un buque. Adentro tiene los documentos que quieras.
- Arriba están los menús, y podés cambiar en cualquier momento: **Proyecto**, **Tablero funcional**, **Tablero de distribución**, **Plano planta instalación eléctrica**, **Plano datos y red** y **Detalles Racks**.
- Los dos planos comparten la misma planta: lo que cargás o dibujás en uno está en el otro.
- El selector de la barra elige entre varios documentos del mismo tipo, y el botón `+` agrega otro.
- Al crear el proyecto elegís si la instalación es **terrestre** o **a bordo**. Cambia las tablas de cables y los límites. Se puede cambiar después en Proyecto.

## Guardar, cerrar y empezar otro proyecto

- **Se guarda solo** a los pocos segundos de cada cambio. También podés tocar **Guardar** o `Ctrl+S`. Con la sesión iniciada queda en la base de tu empresa. Sin sesión, solo en ese navegador.
- **Cerrar proyecto**, en el menú Proyecto, cierra el actual y vuelve al inicio.
- **Nuevo proyecto**, en el mismo lugar, cierra el actual y abre el formulario para arrancar otro.
- En los dos casos, si quedó algo sin guardar pregunta: **Guardar y cerrar**, **Cerrar sin guardar** o **Cancelar**. «Cerrar sin guardar» descarta solo lo que cambiaste después del último guardado automático.
- Si otra persona guardó el mismo proyecto mientras lo tenías abierto, la app avisa y no pisa nada: elegís guardar una copia, abrir la otra versión o reemplazarla.
- Un proyecto borrado va a la **Papelera**, en el inicio, y se puede recuperar.

## Ayuda

- El botón **Ayuda** (o `F1`) abre el panel, con cuatro partes: **Asistente**, **Manual**, **Novedades** y, para el administrador de la plataforma, **Aprendizaje**.
- **Asistente:** escribí la pregunta. Con la sesión iniciada responde con IA, usando este manual, lo que fue aprendiendo y la pantalla que estás viendo. Hay un cupo de 60 preguntas por día. Sin sesión, busca en el manual.
- **👍 y 👎** le enseñan: las respuestas que sirvieron se vuelven a usar en todas las empresas, así que no escribas datos confidenciales en la pregunta.
- **Ayudas al pasar el mouse:** dejá el puntero quieto sobre un botón, un dato, un componente, un cable o un puerto y aparece qué es. Se apagan al pie del Asistente.

## Relacionar tableros

1. En Tablero de distribución, tocá la térmica que alimenta al otro tablero.
2. En «Alimenta a» elegí el tablero, el tablero funcional o el rack.
3. La potencia del tablero de abajo sube sola al de arriba. El cortocircuito y la caída de tensión bajan solos al de abajo.

En el menú Proyecto ves el árbol completo. Un tablero con borde rojo tiene algo para corregir. A los tableros funcionales se les carga el consumo en la lista de documentos.

## Tablero funcional

Es la herramienta de mímicos y esquemas de siempre: layout, mímico para imprimir, perforaciones, láser y esquema de comando. Abre los archivos `.mimico.json` de la versión de escritorio. Se agregó la vista 3D.

## Tablero de distribución

- **Armar desde los circuitos:** decís cuántos circuitos de cada tipo querés y arma el tablero completo, con diferenciales, protecciones, secciones y la caja que corresponde.
- **A mano:** tocá un componente del listado y después el lugar en el riel, o arrastralo. Si no entra, agrega una fila.
- **Alimentado desde:** cada componente depende de otro. Con eso se arma el unifilar y se suman las cargas.
- **Caja:** de 2 a 288 módulos en tamaños estándar, o a medida por filas y módulos. De embutir o de aplicar, plástica o de chapa, con puerta opaca, transparente o sin puerta.
- **Agregar componente al listado:** para equipos que no están. Se cargan medidas, función, corriente y disipación, y quedan para todos los proyectos de la empresa.
- **Dimensionar todo:** elige la protección y la sección más chicas que cumplen todos los controles.
- **Equilibrar fases:** reparte los circuitos monofásicos.

### Qué controla

- Corriente del circuito, protección y corriente admisible del cable (Ib ≤ In ≤ Iz).
- Caída de tensión acumulada desde el origen.
- Sección mínima, protección máxima y cantidad de bocas según el tipo de circuito.
- Poder de corte contra el cortocircuito en barras.
- Que un corto al final de la línea alcance a disparar la magnética.
- Diferencial de 30 mA en iluminación y tomas (terrestre), selectividad por corriente, desequilibrio de fases, reserva de espacio y temperatura estimada.

### De dónde salen los valores

- **Terrestre:** corrientes admisibles de IEC 60364-5-52, con 40 °C de ambiente, corregidas por temperatura y agrupamiento.
- **A bordo:** IEC 60092-352, anexo B, a 45 °C. Fórmula I = α · S^0,625, con 0,85 para bipolares y 0,70 para tripolares o tetrapolares.
- **Límites por tipo de circuito:** son valores de partida, según el uso habitual de la AEA 90364-7-771. **Verificalos contra la edición vigente.** Se cambian en Proyecto → Criterios de cálculo.
- **XLPE en método B2:** aproximado como 1,28 veces el valor de PVC.
- La temperatura y la selectividad son estimaciones simples: no reemplazan los datos del fabricante.

El cálculo ayuda a proyectar. La verificación final es del profesional responsable.

## Planta: subirla o dibujarla

Vale para los dos planos. La cargás una sola vez, desde cualquiera de los dos.

- **Subir plano DXF:** en AutoCAD guardalo como DXF. Lee líneas, arcos, textos, bloques y capas. Si el archivo no indica la unidad, usá «Calibrar escala» sobre una medida conocida. No abre DWG.
- **Subir imagen:** una foto o captura del plano, para calcar. Después hay que calibrarla.
- **Sin plano:** dibujá los ambientes arrastrando rectángulos, y sumá muros, puertas y ventanas.
- `R` gira, `Alt` desactiva el imán, `Shift` suma a la selección.
- Lo del otro plano se ve en gris, para no superponer recorridos. Se apaga en el panel de la derecha, en «Plano».
- El PDF y el CSV salen con lo del plano en el que estás. El DXF sale con todo, cada cosa en su capa.

## Plano planta instalación eléctrica

1. Colocá bocas, tomas, llaves y equipos.
2. Tocá **Crear circuitos y tablero**: agrupa los puntos, crea el tablero de distribución y calcula el largo de cada circuito.
3. **Tender cañerías** dibuja los recorridos y propone el diámetro. Si movés algo, volvé a tender.

## Plano datos y red

1. Colocá el **rack** y los puestos de red, teléfonos, cámaras, impresoras y accesos.
2. Ubicá los puntos de acceso Wi-Fi a mano, o con el cálculo automático de abajo.
3. Tocá **Tender canalización de red**: dibuja el recorrido desde el rack hasta cada punto. Con «Canalización» lo dibujás a mano.
4. Cada punto muestra su largo de cable, y avisa si pasa los 90 m.
5. En Detalles Racks, **Traer puestos del plano y conectar** arma el conexionado.

Las bocas, tomas, teclas, tableros y cañerías de la instalación eléctrica se ven **sombreadas, solo como referencia**: acá no se eligen, no se mueven ni se borran. Para moverlas, andá a **Plano planta instalación eléctrica**. Los ambientes, muros y aberturas son los mismos en los dos planos. Para no ver lo eléctrico, destildá «Ver sombreada la instalación eléctrica» en los datos del plano.

### Cobertura Wi-Fi

- Elegí banda, modelo, señal mínima y usuarios, y tocá **Calcular cantidad y ubicación**. Después podés mover, agregar o sacar puntos de acceso, y el mapa se recalcula.
- Cuentan como paredes los ambientes, los muros y las capas del DXF que marques como muro.
- **Modelos de antenas:** los que vienen son genéricos. Para uno real, cargá potencia, ganancia y ancho del haz de su hoja técnica.
- **Pérdida por pared:** valores orientativos y editables. Si medís en obra, corregilos.
- Es una estimación con espacio libre más paredes. Muebles, techos metálicos e interferencias no están incluidos: confirmá con una medición.

### Antenas punto a punto y multipunto

Colocá las antenas y unilas con «Enlazar antenas». Muestra distancia, azimut, señal recibida y altura libre necesaria (60 % de la primera zona de Fresnel). Si la otra punta está fuera del plano, cargá la distancia real.

## Detalles Racks

- **Traer puestos del plano y conectar:** asigna cada puesto a un puerto de patchera, lo conecta a un switch con el color de su uso y agrega los equipos que falten.
- **A mano:** tocá un puerto y después el otro.
- **Conexionado:** la tabla completa, con puesto, uso, color, categoría y largos.
- **Controles:** potencia PoE, carga de la UPS, enlaces de más de 90 m, puestos sin conectar, cables a switches alejados y reserva del rack.

### Ver y ordenar los cables

- Cada cable va por su propio carril entre los equipos. Los que tienen que saltear equipos van por los costados, como en un organizador vertical.
- **Separar los equipos para ver cada cable** abre espacio entre las unidades. Es solo del dibujo: las U son las reales. Sin marcar, se ve a escala y los cables van en mazos.
- **Mostrar** y **Uso** dejan a la vista solo los cables del equipo elegido, o los de un uso. Al tocar un equipo o un cable, los demás se atenúan.
- **Patcheras junto a su switch** acomoda los equipos para que cada patchera quede pegada al switch con el que más se conecta. Es lo que más cruces evita. No cambia las conexiones.
- **Ordenar puertos del switch** cambia de puerto los cables, dentro del mismo switch, para que bajen lo más derecho posible desde la patchera. **Cambia las conexiones**: si el rack ya está armado, revisalo antes de usarlo.
- Los dos se deshacen con `Ctrl+Z`.
- Un **organizador de cables** entre la patchera y el switch deja más lugar para el mazo, en el dibujo y en la realidad.

### Colores

Los colores de los patch cords son los habituales y se pueden cambiar: **no hay una norma única para eso**. El código que sí es norma, ANSI/TIA-606-C, es para los campos de terminación y está en la misma pestaña.

| Uso | Color de partida |
|---|---|
| Datos | Azul |
| Telefonía VoIP | Amarillo |
| Telefonía analógica | Blanco |
| Wi-Fi | Verde |
| Cámaras | Naranja |
| Accesos y alarmas | Rosa |
| Servidores | Gris |
| Enlaces entre switches | Rojo |
| Gestión | Violeta |
| Internet | Negro |
| Fibra | Aguamarina |

## Exportar

- **PDF:** cada documento por separado, o todo el proyecto junto, con marco y rótulo.
- **DXF:** se abre y se guarda como DWG en AutoCAD. Los textos son editables y cada cosa va en su capa. El plano sale a escala real en milímetros.
- **DXF del modelo 3D:** caras 3D a escala real.
- **CSV:** materiales, cargas, puntos y conexionado, para Excel.
- **Etiquetas:** para las térmicas y para los cables, a escala 1:1.

## Usuarios

- Entrás con el mismo correo, contraseña y segundo factor que en las otras apps.
- El titular o administrador de la empresa da de alta y de baja a la gente en Cuenta, y elige qué **módulos** usa cada uno: Tablero funcional, Tablero de distribución, Plano planta instalación eléctrica, Plano datos y red y Detalles Racks.
- Solo se pueden repartir los módulos que tiene habilitados la empresa. Eso lo define el administrador de la plataforma.
- Los menús que no tenés habilitados no aparecen. Los documentos de esos módulos figuran en el proyecto, pero no se pueden abrir ni cambiar, y al guardar quedan como estaban.
- Dar de baja a alguien en Tableros le quita solo Tableros: en las otras apps sigue igual. Si no le queda ninguna app, la cuenta se bloquea.
- **Roles:** titular y administrador manejan usuarios, el proyectista edita y el de lectura solo mira.
