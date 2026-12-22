# Registro de cambios · Tableros

Cada versión indica qué cambió en la **app** y, cuando corresponda, en la **base de datos** (SQL de Supabase) y en el **servidor**.

**Numeración `MAYOR.MENOR.CORRECCIÓN`:** mayor, cambia la forma de trabajar. Menor, funciones nuevas. Corrección, arreglos.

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
| 1.0.0 | db67bbc |
