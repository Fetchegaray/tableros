# Stab · reglas del proyecto

La app se llama Stab desde la 1.2.1 (antes Tableros). El repositorio, la dirección, la base, el módulo `tableros` y la marca `TABLEROS-STI` de los archivos conservan el nombre viejo: no cambiarlos, porque se perderían proyectos y accesos.

Herramienta web de Fernando Etchegaray. Es la tercera del paquete (`prevision-meteo`, `BP-cal`, `tableros`). Se publica en GitHub Pages y más adelante pasa al VPS.

## Estructura
- `index.html`: toda la estructura de pantalla. Sin código en línea: la CSP (`script-src 'self'`) lo bloquea.
- `js/func/`: modo Funcional, extraído de la V6 de escritorio. Tocar lo mínimo: sus salidas tienen que seguir idénticas.
- `js/func/interior.js`: gabinete e interior del tablero funcional (`S.gab`, `S.int`). Se carga después de `catalogo.js`, porque usa sus componentes. Los valores de partida y la limpieza de datos están en `gabRevisar`, en `core.js`.
- `js/func/plcdatos.js`: catálogo de PLC, módulos, fuentes y HMI (`PLCD`). `v:1` = medida leída del fabricante; `na` = certificación naval, `si` solo con fuente. Nunca cambiar la referencia de un equipo: de ella sale su clave guardada. `js/func/plc.js`: armado, símbolos `p*`, direcciones, lista de E/S y equivalentes. La configuración queda en `S.plc`.
- `js/reemplazar.js`: «Reemplazar» de todos los menús. Cada módulo tiene su `reem()`, que dice por qué se puede cambiar lo elegido. Nunca cambiar el `id`: de él dependen circuitos, planos y racks.
- `js/app.js`: proyecto abierto, documentos, modos y guardado. `js/sesion.js`: ingreso y Cuenta. `js/comun.js`: lienzo, historial y campos.
- `js/catalogo.js`: listado maestro. `js/calculo.js`: cálculo eléctrico. `js/dist.js` y `js/unifilar.js`: distribución.
- `js/plano.js` y `js/radio.js`: planos y cobertura. «Plano planta instalación eléctrica» (`plano`) y «Plano datos y red» (`red`) son dos vistas del mismo documento: ver `MENU` en `app.js`. `js/rack.js`: racks. `js/ruteo.js`: recorrido de los cables. `js/vista3d.js`: 3D. `js/exportar.js`: PDF, DXF y CSV. `js/inicio.js`: inicio y proyecto. `js/ayuda.js`: panel de ayuda. `js/pistas.js`: ayudas al pasar el mouse.
- Los archivos son scripts clásicos que comparten el ámbito global: importa el orden en `index.html`.

## Datos
- Todo pasa por `App.almacen` (local o Supabase, misma interfaz). A la base se entra solo por `public.tableros_*`.
- La base está en `prevision-datos/supabase/016_tableros.sql` y siguientes, con las reglas de ese repositorio.
- El permiso de los usuarios de meteo sale del módulo `tableros`, no de BP-cal.
- Cada `revisar()` completa los campos que falten: al sumar un campo, darle valor por defecto ahí para no romper proyectos viejos.

## Reglas
- Escapar con `esc()` (o dibujar con `txt()`) todo texto del usuario.
- Lo que se dibuja lleva `data-layer`: es la capa del DXF.
- Todo coeficiente nuevo se explica en `docs/manual.md`, con su fuente. Lo aproximado se marca y se puede editar.
- Todo control nuevo lleva su texto en `js/pistas.js`. El manual es lo que lee el asistente: si no está ahí, no lo sabe.

## Checklist
1. Subir `VERSION`, `APP_VERSION` (`js/app.js`) y el `?v=` de todos los archivos en `index.html`. Los tres tienen que coincidir.
2. Entrada en `CHANGELOG.md` y manual al día.
3. Probar: `node --check`, los cinco menús en navegador automático, DXF en ezdxf, un `.mimico.json` real y el ingreso con Supabase simulado.
4. Commit, push a `main`, fila en «Commits de cada versión» y verificar en Pages.

## Estilo
- Español rioplatense, claro y sin jerga. Fernando prefiere validar antes de cambiar algo que funciona.
