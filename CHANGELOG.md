# Registro de cambios · Stab

Cada versión indica qué cambió en la **app** y, cuando corresponda, en la **base de datos** (SQL de Supabase) y en el **servidor**.

**Numeración `MAYOR.MENOR.CORRECCIÓN`:** mayor, cambia la forma de trabajar. Menor, funciones nuevas. Corrección, arreglos.

## [1.6.1] · 2026-12-24
### Corregido
- Manual: la parte de PLC y HMI queda en cuatro secciones, para que el asistente la lea completa.

## [1.6.0] · 2026-12-24
### Agregado
- **PLC y HMI** en Tablero funcional: biblioteca de ocho fabricantes (Siemens, Schneider Electric, Allen-Bradley, Delta, WAGO, Omron, Mitsubishi y Panasonic) con CPU, módulos, fuentes de 24 Vcc y paneles, en el esquema, el interior, el frente y el 3D.
- **Armar con PLC**: a partir de las señales elige CPU, módulos, fuente, relés de interfaz y panel, compara las otras familias y dibuja el esquema cableado.
- **Lista de entradas y salidas** con borne, dirección, designación y función, en PDF y para Excel.
- **Certificación naval**: si el proyecto es a bordo, avisa qué equipos no tienen Type Approval confirmado y ofrece los más parecidos que lo tienen, nunca inferiores.
- **Memoria y protocolos**: al cambiar de PLC compara los dos equipos y avisa si el nuevo tiene menos memoria o le faltan protocolos. Con lo que ocupa el programa, dice si entra.
- Reemplazar un módulo, una CPU o el PLC entero por otra marca sin perder lo cableado.
- Hojas A1 y A0 en el esquema. Relé de interfaz de 6,2 mm.

## [1.5.0] · 2026-12-24
### Agregado
- **Tipo de tablero** en Tablero funcional: **solo frente** o **en gabinete**. Solo frente muestra en 3D el frente y, si hay componentes, una chapa plana con ellos, de medida sugerida y editable. En gabinete tiene ancho, alto y profundidad propios, y el frente es la puerta.
- **Interior**, una solapa nueva para distribuir el fondo del tablero en 2D y verlo en 3D: rieles DIN, cablecanal, borneras, relés, zócalos, timers, contactores, protecciones, fuentes y transformadores.
- **Generar desde el esquema** arma el interior solo: pregunta qué es cada bobina, cuenta los bornes del frente y de lo que está afuera, suma la tierra y la reserva, y acomoda todo. Después se modifica a mano. **Agregar lo que falta** suma lo nuevo sin mover lo que ya está.
- **Planilla de borneras**, con lo que llega de afuera, con qué se une adentro y los puentes.
- Verificación del interior: superposiciones, lo que no entra, lo que choca con el frente al cerrar y lo que falta del esquema.
- PDF, DXF y tabla para Excel del interior, incluidos también en el PDF del proyecto.
- **Dónde está** cada componente del esquema: automático, en el frente, adentro o afuera del tablero. Lo externo se marca en el esquema, va a su bornera y aparece en el plano del interior con sus bornes.
- **Reemplazar** (`X`), en todos los menús: cambia un componente colocado por otro sin perder designación, lugar, conexiones ni dependencias. También todos los iguales a la vez.
- Planos: cajas rectangular, cuadrada y octogonal, y tipo de cable en la canalización de red.
- Racks: cables de video (coaxial y HDMI) y telefónicos.
### Cambiado
- En el esquema, la casilla «Va en el frente del tablero» pasa a ser una opción de «Dónde está».
- Con el 3D abierto, los cambios de los paneles se ven al instante.

## [1.4.1] · 2026-12-23
### Corregido
- El asistente ya no agrega un botón «Proyecto» que no viene al caso. Ahora ofrece ir a otro menú solo cuando la respuesta es de un menú distinto del que estás usando.
### Servidor
- IA de Cloudflare activada: función `ayuda-tableros` publicada en Supabase, con `CF_ACCOUNT_ID` y `CF_API_TOKEN` cargados.

## [1.4.0] · 2026-12-23
### Cambiado
- El asistente está preparado para usar **Cloudflare Workers AI** (plan gratuito, modelo Gemma 4 26B). El proveedor se puede cambiar desde Supabase sin tocar la app.
- A la IA se le manda lo mínimo: solo las secciones del manual que tienen que ver con la pregunta, la pantalla resumida y la conversación anterior solo si la pregunta la continúa.
- Las preguntas sugeridas y las que ya tienen una respuesta aprendida igual se contestan sin gastar cupo de IA.
- Si la IA no responde, la ayuda dice el motivo y busca en el manual. El administrador ve además los tokens de cada respuesta.
### Servidor
- Función `ayuda-tableros` nueva (repositorio `prevision-datos`). Hay que publicarla en Supabase y cargar `CF_ACCOUNT_ID` y `CF_API_TOKEN`.

## [1.3.0] · 2026-12-23
### Agregado
- Manual completo del **Tablero funcional**: agujeros de fijación de la tapa (T1 a T4), qué hacer si algo no se puede borrar o mover, componentes, leyendas, impresión 1:1, láser, DXF y esquema.
- **Preguntas sugeridas** en el Asistente, según el menú en el que estás.
### Cambiado
- La búsqueda de la ayuda entiende sinónimos (sacar, borrar, eliminar; agujero, perforación, calado), da más peso a las palabras que importan y prioriza el menú en el que estás.
- Muestra los puntos que responden la pregunta, ofrece otras secciones parecidas y avisa cuando no encuentra una respuesta clara.
- Si la IA no está activa, al administrador de la plataforma le dice por qué.

## [1.2.1] · 2026-12-23
### Cambiado
- La app pasa a llamarse **Stab** (antes Tableros). Cambia el nombre en la pantalla, el ingreso, los avisos y el manual. La dirección, los archivos guardados y las cuentas siguen igual.

## [1.2.0] · 2026-12-22
### Agregado
- **Módulos por usuario** en Cuenta: el administrador de la empresa elige qué menús usa cada persona, dentro de lo que tiene habilitado la empresa.
### Cambiado
- Los permisos salen de la **Consola master** y ya no de la casilla «tableros» de Previsión meteorológica. Todos conservan el acceso que tenían.
- Las empresas se crean y se cambian solo en la Consola master.
- Una baja en Tableros quita solo Tableros.
### Seguridad
- La base también controla los módulos: al guardar, los documentos de un módulo que la persona no tiene quedan como estaban.
### Base de datos
- `019_master_tableros.sql` (repositorio `prevision-datos`).

## [1.1.2] · 2026-12-22
### Cambiado
- En **Plano datos y red**, lo de la instalación eléctrica (bocas, tomas, teclas, tableros y ahora también las cañerías) se ve sombreado y es solo referencia: no se elige, no se mueve y no se borra. Se mueve únicamente en Plano planta instalación eléctrica.
### Base de datos
- `017_tableros_ayuda.sql` ejecutado en Supabase.
### Servidor
- Función `ayuda-tableros` publicada en Supabase. Para que responda con IA falta cargar la clave `ANTHROPIC_API_KEY`; mientras tanto, la ayuda busca en el manual.

## [1.1.1] · 2026-12-22
### Corregido
- Cada archivo lleva su número de versión, para que el navegador no mezcle archivos de dos versiones después de una actualización.
- En ventanas medianas no se veía el botón para volver al inicio.

## [1.1.0] · 2026-12-22
### Agregado
- **Cerrar proyecto** y **Nuevo proyecto** en el menú Proyecto. Si hay cambios sin guardar, pregunta antes.
- Menú **Plano datos y red**, con el tendido, los puestos y la cobertura Wi-Fi, sobre la misma planta de la instalación eléctrica.
- **Panel de ayuda** (`F1`) con asistente con IA que aprende, manual con buscador, novedades y aprendizaje, igual que en Previsión meteorológica y BP-cal.
- **Ayudas al pasar el mouse** en botones, datos, componentes, puertos, cables y puntos del plano. Se pueden apagar.
- En los racks: ver los cables de un equipo o de un uso, **Patcheras junto a su switch** y **Ordenar puertos del switch**.
### Cambiado
- Nombres de los menús: Tablero funcional, Tablero de distribución, Plano planta instalación eléctrica y Detalles Racks.
- **Ruteo de cables del rack:** cada cable va por su carril, con el orden que menos se cruza, y los largos van por los costados. Igual en pantalla, PDF, DXF y 3D.
- El PDF y el CSV de cada plano salen con lo de ese plano. El DXF sale completo.
### Base de datos
- `017_tableros_ayuda.sql` (repositorio `prevision-datos`): conocimiento, consultas y cupo de la ayuda. Sin ejecutarlo, la ayuda busca en el manual.
### Servidor
- Función de IA nueva `ayuda-tableros` en `supabase/functions/`. Usa la misma clave que las otras dos.

## [1.0.0] · 2026-12-22
### Agregado
- **Primera versión web** del generador de mímicos (V6 de escritorio), que pasa a ser el modo **Funcional**. Los archivos `.mimico.json` se abren igual y las salidas son idénticas.
- **Proyectos** con varios documentos relacionados, cambio de modo en cualquier momento y árbol de alimentación entre tableros.
- **Tableros de distribución:** listado maestro, componentes propios, cajas de embutir y de aplicar, armado automático, cálculo, verificación, planilla de cargas, unifilar y etiquetas.
- **Planos:** importación de DXF e imágenes, ambientes por bloques, bocas, cañerías y creación automática de circuitos.
- **Cobertura Wi-Fi** con distribución automática, y enlaces punto a punto y multipunto.
- **Cableado estructurado:** racks, patcheras, telefonía, conexionado por color y etiquetas.
- **Vista 3D** de tableros y racks. Exportación a PDF, DXF, DXF 3D y CSV.
### Seguridad
- Ingreso con el usuario y segundo factor de Previsión meteorológica, y permiso por el módulo «tableros».
- Política de contenido estricta: el navegador bloquea cualquier código que no sea de la app.
### Base de datos
- `016_tableros.sql` (repositorio `prevision-datos`).
### Servidor
- Sin CDN: todas las bibliotecas están en `vendor/`.

## Commits de cada versión

| Versión | Commit |
|---|---|
| 1.6.1 | 80b1012 |
| 1.6.0 | c12c7bf |
| 1.5.0 | d075b23 |
| 1.4.1 | ccdba46 |
| 1.4.0 | 1ae4350 |
| 1.3.0 | 0560844 |
| 1.2.1 | efd51da |
| 1.2.0 | 9c039d2 |
| 1.1.2 | 75b169d |
| 1.1.1 | 3704608 |
| 1.1.0 | 4fee9e4 |
| 1.0.0 | db67bbc |
