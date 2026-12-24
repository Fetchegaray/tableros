# Manual de Stab

Stab sirve para diseñar tableros funcionales, tableros de distribución, planos de instalación eléctrica y cableado estructurado, todo dentro de un mismo proyecto.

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
- **Asistente:** escribí la pregunta. Con la sesión iniciada responde con IA, usando este manual, lo que fue aprendiendo y la pantalla que estás viendo. Hay un cupo de 60 preguntas por día y por persona, y otro general de la IA que se renueva a las 21 h. Las preguntas sugeridas se contestan con el manual y no gastan cupo. Sin sesión, si la IA no está activa o si se terminó el cupo, busca en el manual: entiende sinónimos y da prioridad al menú en el que estás.
- **Preguntas sugeridas:** al abrir el Asistente aparecen algunas del menú en el que estás. Tocá una para ver la respuesta.
- **👍 y 👎** le enseñan: las respuestas que sirvieron se vuelven a usar en todas las empresas, así que no escribas datos confidenciales en la pregunta.
- **Ayudas al pasar el mouse:** dejá el puntero quieto sobre un botón, un dato, un componente, un cable o un puerto y aparece qué es. Se apagan al pie del Asistente.

## Reemplazar un componente por otro

Para cambiar algo que ya está colocado: un ojo de buey de un color por otro, una bobina de relé por la de una electroválvula, una toma por una llave, un switch por otro modelo. Sirve en todos los menús: frente, esquema, interior, distribución, planos y racks.

1. Tocá el componente. En los que permiten elegir varios, podés elegir más de uno.
2. Tocá **Reemplazar**, en sus datos, o apretá `X`.
3. Tocá el nuevo. Con el buscador y `Enter` es más rápido.

**Conserva** la designación, el nombre, el lugar, el giro, las conexiones y lo que dependa de él. `Ctrl+Z` vuelve atrás.

- **Cambiar también los otros iguales** aplica el cambio a todos los que son como el elegido.
- **Darle la designación que sigue según el tipo nuevo** le cambia la letra y el número. Sin tildar, queda la que tenía.
- **Frente:** arriba aparecen los otros colores y después los que entran en el mismo calado, sin perforar de nuevo.
- **Esquema:** los cables quedan unidos a los mismos bornes. Si en el frente está el componente que le corresponde a ese símbolo, con la misma designación, cambia también.
- **Interior:** si el nuevo es más ancho, corre a los que siguen en el riel.
- **Distribución:** mantiene el circuito, la alimentación y lo que cuelga de él. Si no entra, corre a los de la derecha o busca otro lugar, y avisa.
- **Planos:** mantiene el circuito y el puesto en el rack. También se reemplazan muros, aberturas, caños y tipos de cable. Hay cajas rectangulares, cuadradas y octogonales.
- **Racks:** los cables siguen en el mismo puerto. Si el equipo nuevo no lo tiene, pasan al primero libre; si no hay lugar, avisa cuántos quedaron afuera. Tocando un cable se cambia su uso o su tipo, por ejemplo de datos a video.

## Relacionar tableros

1. En Tablero de distribución, tocá la térmica que alimenta al otro tablero.
2. En «Alimenta a» elegí el tablero, el tablero funcional o el rack.
3. La potencia del tablero de abajo sube sola al de arriba. El cortocircuito y la caída de tensión bajan solos al de abajo.

En el menú Proyecto ves el árbol completo. Un tablero con borde rojo tiene algo para corregir. A los tableros funcionales se les carga el consumo en la lista de documentos.

## Tablero funcional

Es la herramienta de mímicos y esquemas de siempre. Arriba elegís entre **Mímico**, que es el frente del tablero, **Esquema**, que es el circuito de comando, e **Interior**, que es lo que va en el fondo del gabinete. Abre los archivos `.mimico.json` de la versión de escritorio.

El mímico tiene cuatro vistas del mismo diseño: **Layout** (`1`), con los componentes como se ven; **Mímico (impresión)** (`2`), para el autoadhesivo; **Perforaciones** (`3`), con los calados acotados; y **3D**.

### Agujeros de fijación de la tapa (T1 a T4)

Son los cuatro agujeros de las esquinas, para los tornillos que sujetan la tapa. La app los pone sola: **no son elementos del dibujo**. Por eso no se pueden seleccionar ni borrar con `Supr`, y no aparecen en la lista «Elementos».

- **Para sacarlos:** en el panel izquierdo, sección **Tapa (mímico)**, destildá **Agujeros de fijación en esquinas**. Se van los cuatro juntos, del plano, de la tabla y de lo que exportes. Si la volvés a tildar, reaparecen.
- **Para cambiarlos:** debajo de esa casilla están el diámetro y la distancia al borde. Valen para los cuatro.
- **Para tener solo algunos, o en otro lugar:** destildá la casilla y colocá cada agujero con **Ø libre**, en la biblioteca de la vista Perforaciones. Esos sí se eligen, se mueven y se borran de a uno.

### Colocar componentes y perforaciones

- Arrastrá un componente de la biblioteca al mímico, o tocalo y después hacé clic donde va. Sigue colocando hasta que apretás `Esc`.
- El calado viene con el componente. En la vista Perforaciones, la biblioteca ofrece además las medidas normalizadas, **Ø libre** y **Rect. libre**.
- También un círculo o un rectángulo dibujado puede ser un calado: elegilo y tildá **Es perforación / calado** en Propiedades.
- `Alt` desactiva el imán mientras movés. El paso y el imán se cambian en **Marco, grilla y origen**.
- **Repetir en matriz**, en Propiedades, copia el componente en columnas y filas, con el paso que pongas.

### Elegir, mover, girar, copiar y borrar

- **Elegir:** clic en el elemento, o en su nombre en la lista **Elementos**. `Shift` + clic suma. Arrastrando en el vacío se elige una zona. `Ctrl+A` elige todo.
- **Mover:** arrastrá, usá las flechas (1 mm; con `Shift` 10 mm, con `Alt` 0,1 mm) o escribí la X y la Y en Propiedades.
- **Borrar:** `Supr`, el botón **Eliminar** de Propiedades, o la ✕ en la lista Elementos.
- **Copiar:** `Ctrl+C` y `Ctrl+V`, o `Ctrl+D` para duplicar. **Girar:** `R`.
- **Alinear y distribuir:** elegí dos o más, y aparecen los botones en Propiedades, con la separación fija entre centros y **Renumerar**.
- **Agrupar:** `Ctrl+G`. **Desagrupar:** `Ctrl+Shift+G`. Al tocar un elemento de un grupo se elige el grupo entero.
- **Deshacer:** `Ctrl+Z`. **Rehacer:** `Ctrl+Y`.

### Si algo no se puede borrar, mover o elegir

- **Agujeros T1 a T4 de las esquinas:** son de la tapa. Se sacan destildando **Agujeros de fijación en esquinas**, en **Tapa (mímico)**.
- **Agujeros con punto, como M1.1:** son la fijación propia de un componente. Van con él: se sacan borrando o cambiando el componente.
- **Marco y cuadrícula:** se apagan en **Marco, grilla y origen**.
- **Se elige todo junto:** está agrupado. Desagrupá con `Ctrl+Shift+G`.
- **No se elige nada y el cursor es una cruz:** hay una herramienta activa. Apretá `Esc` o `V`.
- **En Plano datos y red, lo sombreado:** es de la instalación eléctrica. Se cambia en Plano planta instalación eléctrica.

### Medidas, color y marco de la tapa

- En **Tapa (mímico)** se cambian el ancho, el alto, el radio de las esquinas y el color de fondo.
- **Leyendas por contraste automático** pone los textos claros u oscuros según el fondo.
- En **Marco, grilla y origen** se cambian el marco perimetral, la cuadrícula y el **origen de cotas**: la esquina inferior izquierda o la superior izquierda. Todas las coordenadas se miden desde ahí.

### Leyendas, textos y recuadros

- La leyenda o texto de cada componente, por ejemplo el nombre de un pulsador, se escribe en **Propiedades**, en «Rótulo / leyenda». Ahí se elige si va abajo, arriba, a un lado o sin leyenda, y el tamaño, la negrita y el portaleyenda.
- En **Dibujo: líneas, recuadros y textos** están el texto suelto, el cuadro de texto, el recuadro con título, las líneas, las curvas y las formas.
- **Recuadrar**, con varios elementos elegidos, dibuja un recuadro alrededor.

### Verificación y tabla de perforaciones

- **Verificación** avisa si dos componentes se superponen, si algo sobresale de la tapa, si queda a menos de 3 mm del borde o si hay designaciones repetidas. Tocá el aviso y elige el elemento.
- **Tabla de perforaciones** lista cada calado con su medida y las cotas X e Y del centro, en milímetros desde el origen.

### Imprimir el mímico a escala 1:1

1. Tocá **PDF** y elegí las páginas: layout, mímico para imprimir, perforaciones y tablas.
2. Si no entra en la hoja, elegí **Partir en hojas**, **Usar una hoja más grande** o **Reducir a escala**. Con la última, las medidas dejan de ser reales.
3. Al imprimir usá **Tamaño real** o **Escala 100 %**, no «Ajustar a la página». Cada hoja 1:1 trae una barra de control de 50 mm: medila con una regla.

El tamaño, la orientación y el margen de la hoja se cambian en **Hoja de impresión**.

### Láser, CNC y perforaciones desde un DXF

- **Exportar → Láser / CNC** genera DXF o SVG a escala 1:1, con capas de grabado, corte, contorno y marcas de centro. **Espejar** sirve para grabar acrílico por el reverso.
- **Archivo → Importar perforaciones desde DXF** lee círculos y rectángulos cerrados y les asigna el componente que coincide. **Reemplaza el diseño actual**, y pregunta antes. Si hay bloques, explotalos primero en el CAD.
- **Exportar → Tablas para Excel** baja las perforaciones y la lista de materiales en CSV.

### Esquema de comando

- Tocá **Esquema**, elegí un símbolo de la biblioteca y colocalo. **Cable** (`W`) une los bornes: clic en cada vértice, doble clic o `Enter` para terminar.
- **Generar mímico** crea en el frente los pulsadores, selectores, pilotos, emergencias e instrumentos del esquema. Los que ya están, por su designación, no se repiten.
- **Cargar foto para calcar** pone una foto de fondo para dibujar encima. No se imprime.
- **Borrar esquema** borra todo el circuito. Se puede deshacer con `Ctrl+Z`.

### Solo frente o en gabinete

En **Tipo de tablero**, en el panel izquierdo de Mímico y de Interior, elegís:

- **Solo frente:** el 3D muestra el frente, sin gabinete. Si en Interior hay borneras, transformadores u otros componentes, los muestra al lado, sobre una **chapa plana**. Se oculta con la casilla «Chapa con componentes».
- **En gabinete:** el frente es la puerta. El 3D muestra el gabinete, lo que tiene adentro y la puerta, que se abre con la barra «Abrir frente».

En **Medidas del gabinete** se cargan ancho, alto, profundidad, color y el margen de la placa de montaje. De entrada el gabinete mide lo mismo que el frente. Destildá **Mismo ancho y alto que el frente** para darle medidas propias: el frente queda centrado en la puerta.

**Chapa de montaje, sin gabinete:** al generar desde el esquema, la app propone la medida donde entra todo con cablecanal. Podés escribir otra: si no alcanza, avisa. **Medida sugerida** la vuelve a calcular; si ya acomodaste componentes, la deja justa alrededor de ellos.

### Componentes afuera del tablero

Presostatos, solenoides, relés, ojos de buey y cualquier otro componente del esquema pueden estar afuera. Tocalo en **Esquema** y en Propiedades elegí **Dónde está**:

- **Automático:** la app lo deduce. Pulsadores y pilotos van al frente; sensores, válvulas y motores, afuera; relés y protecciones, adentro.
- **En el frente**, **Adentro del tablero** o **Afuera del tablero**.

La ubicación vale para todos los símbolos con la misma designación. Lo que marcás como externo:

- En el esquema lleva un recuadro de trazo y punto con la leyenda **EXT**.
- Se conecta por la bornera de afuera (XC), con un borne por cada hilo.
- No va al generar el mímico ni ocupa lugar en el interior.
- Aparece debajo del plano del interior, en **Externo al tablero**, con los bornes a los que llega. También sale en el PDF y en la tabla para Excel.

Si cambiás la ubicación después de generar, usá **Agregar lo que falta** para actualizar las borneras.

### Interior del gabinete: rieles, relés y borneras

En **Interior** se distribuye el fondo del tablero, en **2D** y en **3D**.

- **Colocar:** arrastrá de la biblioteca, o tocá el componente y después el lugar. Hay rieles DIN, cablecanal, borneras, relés, zócalos, timers, contactores, protecciones, fuentes, transformadores y un componente a medida.
- **Los componentes se prenden al riel** más cercano y se pegan al de al lado. `Alt` desactiva el imán. Al mover un riel, va con todo lo que tiene montado.
- **Propiedades:** designación, función, datos y medidas. Las medidas son **típicas de catálogo**: si el tuyo es distinto, corregilas ahí. En una bornera se edita cada borne: número, afuera y adentro.
- `R` gira, `Supr` borra, `Ctrl+D` duplica, las flechas mueven 1 mm (con `Shift`, 10 mm).
- **Juntar lo que tiene montado**, en las propiedades del riel, saca los huecos.
- **Ver lo que hay en la puerta** dibuja en rojo dónde quedan los componentes del frente con la puerta cerrada.

### Generar el interior desde el esquema

1. Dibujá el circuito en **Esquema**, con la misma designación para la bobina y sus contactos.
2. En **Interior**, tocá **Generar desde el esquema**.
3. La app pregunta qué es cada bobina: **relé**, **contactor**, **solenoide de válvula** u otro equipo de afuera. También dónde está cada contacto que no tiene bobina.
4. Elegí qué pasa por bornera, la reserva, la sección y la tensión de comando, y confirmá.

Después podés mover, cambiar, agregar o borrar lo que quieras. **Agregar lo que falta** suma lo nuevo del esquema y actualiza las borneras, sin mover lo que ya acomodaste. **Generar desde el esquema** otra vez reemplaza todo.

**Cómo acomoda:** protecciones y fuentes arriba, después relés y timers, después contactores, y las borneras abajo, con cablecanal entre filas. Si no entra, propone un gabinete de medida habitual donde sí entra. Es un criterio de partida, no el único posible.

**Cómo cuenta los bornes:**

- **Afuera (XC):** un borne por cada hilo que va a un equipo de afuera. Un solenoide son dos.
- **Frente (XP):** un borne por cada conductor que cruza entre el frente y el resto. Lo que se une entre pulsadores, en la misma puerta, no pasa por bornera.
- **Los bornes dibujados en el esquema** forman su propia bornera, con su designación.
- **Tierra (XPE):** entrada, placa, puerta y una por cada solenoide y motor.
- A todas se les suma la **reserva**, 20 % de partida, redondeada para arriba.
- **Qué pasa por bornera** puede ser frente y afuera, solo lo de afuera o solo el frente.
- No agrega térmica, fuente ni transformador que no estén en el esquema.

La **Planilla de borneras** muestra qué llega a cada borne de afuera, con qué se une adentro y qué puentes lleva. Dos cables están unidos si uno termina sobre el otro. Las referencias con la misma letra también se unen. Revisala antes de cablear.

**Qué verifica:** lo que se sale de la placa, se superpone, pisa un cablecanal o no está sobre un riel; lo que no entra en profundidad o choca con el frente al cerrar; y lo que está en el esquema y falta adentro. Para el choque cuenta 46 mm detrás de un pulsador o piloto y 70 mm detrás de un instrumento: son valores típicos.

**Exportar:** con Interior abierto, **PDF** saca la placa acotada, los componentes, los materiales y la planilla de borneras. En **Exportar** están el DXF y la tabla para Excel. El PDF del proyecto completo también los incluye.

### PLC y paneles HMI

En **Esquema**, la sección **PLC y HMI** arma tableros con controlador. La biblioteca tiene Siemens, Schneider Electric, Allen-Bradley, Delta, WAGO, Omron, Mitsubishi y Panasonic: CPU, módulos, fuentes de 24 Vcc y paneles.

**Armar con PLC** hace el trabajo completo:

1. Cargá las señales. **Tomar del tablero** lee el esquema y el frente: pulsadores, selectores y sensores entran como entradas; ojos de buey, válvulas y contactores, como salidas. Los relés auxiliares no entran, porque su lógica pasa al programa. También se agregan a mano.
2. Elegí fabricante, tipo de salida, alimentación, panel y reserva.
3. Mirá la propuesta y las otras opciones, y tocá **Dibujar en el esquema**.

Dibuja la alimentación, la CPU, el panel, cada módulo con sus bornes ya cableados y los relés de interfaz. Elige la hoja más chica donde entra, hasta A0. Después, **Generar el interior** pone todo en el riel y **Generar mímico** agrega el panel al frente, con su calado.

**Insertar PLC, módulo, fuente o HMI** agrega un equipo suelto. Un módulo se suma a la CPU de su familia que ya esté en el esquema. Cada módulo se dibuja en grupos de hasta 8 canales con la misma designación.

**Lista de E/S** muestra borne, dirección, designación y función de cada canal, según lo que está cableado, y marca los libres. Sale en PDF y en tabla para Excel, y va en el PDF del proyecto. Las direcciones son las que asigna de fábrica cada marca: confirmalas en su programa.

Para cambiar una CPU, un módulo o el PLC entero por otra marca, usá **Reemplazar**. Las señales quedan conectadas en el mismo orden y las direcciones se actualizan.

### Certificación naval del PLC (Type Approval)

Si el proyecto es **a bordo** y un equipo no tiene Type Approval confirmado, la app avisa en la propuesta, al insertarlo y en la Verificación del interior. **Certificación naval** muestra el estado de cada uno:

- **Con Type Approval**: lo publica el fabricante o su hoja de datos.
- **Sin confirmar**: hay indicios, pero falta el certificado de ese modelo.
- **Sin Type Approval publicado**: no se encontró.

**Ver parecidos** lista los que lo tienen, del más parecido al menos. Nunca ofrece uno inferior: tiene las mismas entradas y salidas o más, el mismo tipo de salida y alimentación, y una gama igual o mayor. En fuentes compara la corriente y en paneles el tamaño de pantalla. **Tengo el certificado** guarda la sociedad y el número, y el aviso se va.

Revisa PLC, módulos, fuentes y paneles de la biblioteca, no el resto del tablero. Confirmá que el certificado cubra la sociedad que clasifica el buque.

### Memoria y protocolos al cambiar de PLC

Al cambiar un PLC por otro, desde **Ver parecidos** o con **Reemplazar**, la app compara la memoria y los protocolos de comunicación de las dos CPU:

- **Memoria**: dice si es suficiente, si es menos o si hay que confirmarla. En **Ver parecidos** podés cargar cuánto ocupa tu programa, y entonces dice si entra.
- **Protocolos**: dice cuáles del actual no trae el nuevo, cuáles necesitan un módulo o adaptador y cuáles suma.

Si el nuevo tiene menos memoria, le faltan protocolos o hay algo para confirmar, avisa antes de cambiarlo y espera tu decisión. Los parecidos se ordenan poniendo primero los que menos pierden.

Cada marca mide la memoria a su manera: en KB, en pasos o en bloques. Entre KB y pasos se usa un rango de 2 a 50 bytes por paso; si con ese rango no se puede decidir, dice **a confirmar**. La comprobación definitiva es compilar el programa para el equipo nuevo: pasar de una marca a otra obliga a rehacerlo. La velocidad de proceso no se compara.

Los protocolos son los que trae la CPU de fábrica. Algunos se pueden sumar por programa o con equipos de terceros, que la app no considera.

### PLC: de dónde salen los datos

- **Medidas, entradas y salidas**: hojas de datos y manuales de cada fabricante, relevados en diciembre de 2026. Las que llevan `*` son valores habituales sin confirmar: verificalas antes de calar la chapa o comprar. En el Interior se pueden editar.
- **Certificación**: hojas de datos de Siemens; certificados DNV de Schneider, WAGO (TAA0000194) y Delta CliQ M (TAA000014E); lista de modelos con LR de Omron; boletín FAM-A-0004 de Mitsubishi.
- **Memoria y protocolos**: hojas de datos de cada fabricante. En S7-1200, con firmware 4.6 o posterior; las anteriores tienen menos. Los 2 bytes por paso son de Mitsubishi y los 50, de Omron NX (80 MB, 1.600.000 pasos).
- **Fuente de 24 Vcc**: suma el consumo típico de los equipos, 6 mA por entrada digital, 20 mA por transmisor u ojo de buey, 30 mA por zumbador, 10 mA por relé de interfaz, 200 mA por bobina de contactor y 400 mA por electroválvula, y agrega 25 %. Son valores de partida, editables en la lista de señales. El arranque de cargas grandes se verifica aparte.
- **Ventilación**: deja 25 mm libres arriba y abajo del PLC, que es lo que piden habitualmente los fabricantes.

La **parada de emergencia** corta la alimentación de las salidas por hardware (`+Q`) y además le avisa al PLC. No reemplaza el análisis de seguridad de la máquina. Un Pt100 o una termocupla se conectan con transmisor de 4-20 mA, o se dibujan a mano sobre un módulo específico.

### Trabajar con dos monitores

El último botón de la barra flotante abre el área de trabajo en otra ventana, para llevarla al segundo monitor. Los paneles siguen en la principal. Si no se abre, permití las ventanas emergentes del navegador. Al lado está el de pantalla completa.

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
| Video (coaxial o HDMI) | Marrón |

## Exportar

- **PDF:** cada documento por separado, o todo el proyecto junto, con marco y rótulo.
- **DXF:** se abre y se guarda como DWG en AutoCAD. Los textos son editables y cada cosa va en su capa. El plano sale a escala real en milímetros.
- **DXF del modelo 3D:** caras 3D a escala real.
- **CSV:** materiales, cargas, puntos y conexionado, para Excel.
- **Etiquetas:** para las térmicas y para los cables, a escala 1:1.

## Usuarios

- Entrás con el mismo correo, contraseña y segundo factor que en las otras apps.
- El titular o administrador de la empresa agrega usuarios nuevos y da de baja a la gente en **Cuenta**, y elige qué **módulos** usa cada uno: Tablero funcional, Tablero de distribución, Plano planta instalación eléctrica, Plano datos y red y Detalles Racks.
- Solo se pueden repartir los módulos que tiene habilitados la empresa. Eso lo define el administrador de la plataforma.
- Los menús que no tenés habilitados no aparecen. Los documentos de esos módulos figuran en el proyecto, pero no se pueden abrir ni cambiar, y al guardar quedan como estaban.
- Dar de baja a alguien en Stab le quita solo Stab: en las otras apps sigue igual. Si no le queda ninguna app, la cuenta se bloquea.
- **Roles:** titular y administrador manejan usuarios, el proyectista edita y el de lectura solo mira.
