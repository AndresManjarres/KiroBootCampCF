# Implementation Plan: todo-features

## Overview

Extensión incremental de la TODO app vanilla JS existente para añadir cinco funcionalidades: sistema de categorías, filtros por categoría, persistencia de categorías, toggle de tema oscuro/claro y exportación a JSON. Todas las modificaciones se realizan únicamente sobre los tres archivos existentes (`index.html`, `style.css`, `app.js`), sin crear carpetas ni dependencias externas. Las pruebas se ejecutarán con Vitest + fast-check desde la raíz del proyecto.

## Tasks

- [x] 1. Extender el modelo de datos y la persistencia para soportar categorías
  - [x] 1.1 Añadir la propiedad `categoria` al objeto `Tarea` y actualizar `cargarTareas()`
    - En `app.js`, modificar `cargarTareas()` para normalizar tareas antiguas sin `categoria` asignándoles `null` con `tareas = tareas.map(t => ({ categoria: null, ...t }))`
    - Actualizar el JSDoc del typedef `Tarea` para incluir `@property {string|null} categoria`
    - _Requirements: 3.3_

  - [ ] 1.2 Escribir property test — Migración backward-compat (Property 5)
    - **Property 5: Migración hacia atrás asigna null a categoria ausente**
    - **Validates: Requirements 3.3**
    - Crear `app.test.js`; usar `fc.array(tareaArbitrariaSinCategoria)` y verificar que tras la normalización todas las tareas tienen `categoria === null`
    - Tag: `// Feature: todo-features, Property 5: migración hacia atrás asigna null a categoria ausente`

  - [ ] 1.3 Escribir property test — Round-trip de serialización (Property 4)
    - **Property 4: Round-trip de serialización preserva todos los campos**
    - **Validates: Requirements 3.1, 3.2, 5.2, 5.3**
    - Usar `fc.array(tareaArbitraria)` con `categoria` incluida; verificar `JSON.parse(JSON.stringify(arr))` produce estructura equivalente
    - Tag: `// Feature: todo-features, Property 4: round-trip de serialización preserva todos los campos`

- [ ] 2. Implementar el selector de categoría en el formulario de nueva tarea
  - [x] 2.1 Añadir `<select id="selectCategoria">` al formulario en `index.html`
    - Insertar el `<select>` con opciones `""` (Sin categoría), `trabajo`, `personal`, `urgente` dentro de `#formTarea`, antes del botón de envío
    - Añadir `aria-label="Categoría de la tarea"` al `<select>`
    - _Requirements: 1.1_

  - [x] 2.2 Modificar `agregarTarea()` en `app.js` para leer y guardar la categoría
    - Leer `selectCategoria.value` al crear la tarea; asignar `null` si el valor es `""`
    - Resetear `selectCategoria.value` a `""` junto con `inputTarea` tras el envío
    - Actualizar JSDoc de `agregarTarea` para documentar el nuevo comportamiento
    - _Requirements: 1.1, 3.1_

- [ ] 3. Implementar badges de categoría en la lista de tareas
  - [x] 3.1 Actualizar `crearElementoTarea()` en `app.js` para renderizar el badge
    - Cuando `tarea.categoria` sea no nulo, crear `<span class="badge badge-{categoria}">` con el texto de la categoría
    - Insertar el `<span>` entre el `<label>` y el botón `.btn-eliminar`
    - Cuando `tarea.categoria` sea `null`, no insertar ningún elemento `.badge`
    - Actualizar JSDoc de `crearElementoTarea`
    - _Requirements: 1.2, 1.3, 1.5_

  - [x] 3.2 Añadir estilos de badge en `style.css`
    - Añadir clase base `.badge` (padding, border-radius, font-size pequeño, font-weight 600)
    - Añadir `.badge-urgente` (background `#ef4444`, color `#fff`)
    - Añadir `.badge-trabajo` (background `#3b82f6`, color `#fff`)
    - Añadir `.badge-personal` (background `#22c55e`, color `#fff`)
    - _Requirements: 1.4_

  - [ ] 3.3 Escribir property test — Badge refleja categoría (Property 1)
    - **Property 1: Badge de categoría refleja el valor almacenado**
    - **Validates: Requirements 1.2, 1.4**
    - Usar `fc.constantFrom('trabajo','personal','urgente')` para generar tareas; verificar que el elemento generado contiene exactamente un `<span>` con la clase y texto correctos
    - Tag: `// Feature: todo-features, Property 1: badge de categoría refleja el valor almacenado`

  - [ ] 3.4 Escribir property test — Sin badge para null (Property 2)
    - **Property 2: Tareas sin categoría no muestran badge**
    - **Validates: Requirements 1.3, 1.5**
    - Generar tareas con `categoria: null`; verificar ausencia de cualquier elemento con clase `.badge` en el elemento generado
    - Tag: `// Feature: todo-features, Property 2: tareas sin categoría no muestran badge`

- [ ] 4. Checkpoint — Verificar badges y persistencia de categorías
  - Asegurar que todos los tests pasan hasta este punto. Consultar al usuario si hay dudas.

- [ ] 5. Implementar filtros por categoría
  - [ ] 5.1 Añadir la sección de filtros de categoría en `index.html`
    - Insertar `<section class="filtros filtros-categoria" aria-label="Filtros por categoría">` con cuatro `<button class="filtro-cat">` (`Todas`, `Trabajo`, `Personal`, `Urgente`) inmediatamente después de la sección de filtros de estado existente
    - El botón `Todas` debe tener la clase `.activo` por defecto
    - _Requirements: 2.1_

  - [x] 5.2 Añadir variable de estado `filtroCategoriaActivo` y función `cambiarFiltroCategoria()` en `app.js`
    - Declarar `let filtroCategoriaActivo = 'todas';` junto a las demás variables de estado globales
    - Implementar `cambiarFiltroCategoria(categoria)` análoga a `cambiarFiltro`: actualizar variable, aplicar clase `.activo` al botón correspondiente, llamar a `renderizar()`
    - Añadir JSDoc completo
    - Añadir event listeners a los botones `.filtro-cat` en la sección de inicialización
    - _Requirements: 2.1, 2.5_

  - [x] 5.3 Extender `obtenerTareasFiltradas()` para aplicar filtrado combinado
    - Conservar la lógica de filtro de estado existente
    - Añadir el paso de filtro de categoría: si `filtroCategoriaActivo !== 'todas'`, filtrar por `t.categoria === filtroCategoriaActivo`
    - El resultado es la intersección de ambos filtros en un único recorrido del array
    - _Requirements: 2.2, 2.3, 2.4_

  - [x] 5.4 Añadir estilos para `.filtros-categoria` y `.filtro-cat` en `style.css`
    - Reutilizar los mismos estilos de `.filtros` y `.filtro` para mantener consistencia visual
    - Aplicar el estado `.activo` con el mismo tratamiento visual (borde y color `--color-primary`)
    - _Requirements: 2.5_

  - [ ] 5.5 Escribir property test — Filtrado combinado es intersección (Property 3)
    - **Property 3: Filtrado combinado es la intersección de ambos filtros**
    - **Validates: Requirements 2.2, 2.3, 2.4**
    - Usar `fc.array(tareaArbitraria)` y combinaciones aleatorias de `filtroActivo` / `filtroCategoriaActivo`; comparar resultado de `obtenerTareasFiltradas()` con filtrado manual por ambos criterios
    - Tag: `// Feature: todo-features, Property 3: filtrado combinado es la intersección de ambos filtros`

- [ ] 6. Checkpoint — Verificar filtros combinados
  - Asegurar que todos los tests pasan hasta este punto. Consultar al usuario si hay dudas.

- [ ] 7. Implementar toggle de tema oscuro/claro
  - [ ] 7.1 Añadir el botón `#btnTema` en `index.html`
    - Insertar `<button id="btnTema" class="btn-tema" aria-label="Cambiar a modo claro">` en el `<header>`, junto al elemento `#contador`
    - _Requirements: 4.1_

  - [x] 7.2 Implementar `toggleTema()` y `cargarTema()` en `app.js`
    - Declarar `let temaActivo = 'oscuro';`
    - `cargarTema()`: leer `todo_tema` de localStorage; si el valor es `'claro'` añadir clase `.tema-claro` a `document.documentElement`; si el valor no existe o no es reconocido, aplicar tema oscuro sin mostrar error; actualizar `temaActivo`
    - `toggleTema()`: alternar clase `.tema-claro` en `document.documentElement`, actualizar `temaActivo`, persistir en `localStorage` bajo `todo_tema`, actualizar `aria-label` del botón (`"Cambiar a modo claro"` / `"Cambiar a modo oscuro"`); capturar errores de localStorage con `mostrarError('Error: no se pudo guardar la preferencia de tema.')`
    - Añadir event listener a `#btnTema`
    - Llamar a `cargarTema()` en la inicialización, antes de `renderizar()`
    - Añadir JSDoc completo a ambas funciones
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 7.3 Añadir variables CSS de tema claro y estilos de `.btn-tema` en `style.css`
    - Añadir bloque `.tema-claro { ... }` con las variables: `--color-bg: #f9fafb`, `--color-surface: #ffffff`, `--color-surface2: #f3f4f6`, `--color-border: #e5e7eb`, `--color-text: #111111`, `--color-muted: #9ca3af`, `--color-done: #d1d5db`
    - Estilo base de `.btn-tema` (aspecto ghost similar a `.btn-ghost`, con ícono o texto corto)
    - _Requirements: 4.3, 4.6_

  - [ ] 7.4 Escribir property test — Toggle de tema como involución (Property 6)
    - **Property 6: Toggle de tema es una involución**
    - **Validates: Requirements 4.2, 4.3**
    - Usar `fc.constantFrom('oscuro','claro')` como estado inicial; invocar `toggleTema()` dos veces; verificar que `temaActivo` y la presencia de `.tema-claro` en `document.documentElement` vuelven al estado original
    - Tag: `// Feature: todo-features, Property 6: toggle de tema es una involución`

- [ ] 8. Implementar exportación a JSON
  - [ ] 8.1 Añadir el botón `#btnExportar` en `index.html`
    - Insertar `<button id="btnExportar" class="btn-ghost">Exportar JSON</button>` en `.acciones-footer`, junto a `#btnLimpiar`
    - _Requirements: 5.1_

  - [x] 8.2 Implementar `exportarJSON()` en `app.js`
    - Serializar `tareas` con `JSON.stringify(tareas, null, 2)`
    - Crear un `Blob` con tipo `application/json`, generar una URL temporal con `URL.createObjectURL`
    - Crear un `<a>` temporal con atributo `download="tareas.json"`, hacer clic programático y revocar la URL
    - Capturar cualquier error con `mostrarError('Error: no se pudo generar el archivo de exportación.')`
    - Registrar fallos al revocar URL con `console.warn` sin interrumpir la UI
    - Añadir event listener a `#btnExportar`
    - Añadir JSDoc completo
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [ ] 8.3 Escribir property test — Export contiene todas las tareas (Property 7)
    - **Property 7: El archivo exportado contiene todas las tareas en memoria**
    - **Validates: Requirements 5.2, 5.3, 5.5**
    - Usar `fc.array(tareaArbitraria)` (incluyendo el array vacío); mockear Blob/URL; parsear el JSON resultante y verificar que longitud y campos son idénticos al array de entrada en el mismo orden
    - Tag: `// Feature: todo-features, Property 7: el archivo exportado contiene todas las tareas en memoria`

- [x] 9. Configurar Vitest y fast-check, y completar la suite de tests
  - [x] 9.1 Crear `package.json` mínimo con Vitest y fast-check como devDependencies
    - Añadir script `"test": "vitest --run"` para ejecución única sin watcher
    - Versiones exactas: `vitest` y `@vitest/ui` en la última versión estable, `fast-check` en la última versión estable
    - Configurar entorno `jsdom` en `vitest.config.js` (o dentro de `package.json`)
    - _Requirements: (infraestructura de testing — cubre todas las propiedades del diseño)_

  - [x] 9.2 Refactorizar `app.js` para exportar las funciones que necesitan ser testeadas
    - Exportar condicionalmente (guard `if (typeof module !== 'undefined')`) las funciones: `crearElementoTarea`, `obtenerTareasFiltradas`, `exportarJSON`, `toggleTema`, y la lógica de normalización de `cargarTareas`
    - Mantener compatibilidad total con el uso en navegador sin bundler
    - _Requirements: (habilita todos los property tests y unit tests)_

  - [ ] 9.3 Escribir unit tests concretos en `app.test.js`
    - Tarea con categoría `urgente` genera badge con clase `.badge-urgente`
    - Tarea sin categoría no genera badge
    - Combinación filtro `completadas` + `trabajo` devuelve solo tareas completadas de trabajo
    - `cargarTema()` con localStorage vacío aplica tema oscuro; con `'claro'` aplica tema claro
    - `exportarJSON()` con array vacío produce JSON `[]`; con tareas produce JSON indentado con 2 espacios
    - El `aria-label` de `#btnTema` refleja el tema contrario al activo
    - _Requirements: 1.2, 1.3, 2.2, 2.4, 4.1, 4.5, 5.3, 5.5_

- [ ] 10. Checkpoint final — Verificar que todos los tests pasan
  - Ejecutar `npm test` y asegurar que todos los tests (unitarios y de propiedades) pasan sin errores. Consultar al usuario si hay dudas.

## Notes

- Las tareas marcadas con `*` son opcionales y pueden omitirse para un MVP más rápido
- Cada tarea referencia los criterios de aceptación específicos del `requirements.md` para trazabilidad completa
- Los property tests usan fast-check con un mínimo de 100 iteraciones por propiedad
- Los unit tests y los property tests son complementarios: los unit tests cubren casos concretos, los property tests garantizan invariantes universales
- La restricción de 3 archivos (`index.html`, `style.css`, `app.js`) aplica a los archivos de la app; `app.test.js`, `package.json` y `vitest.config.js` son infraestructura de testing y no rompen esta convención
- El color primario `#a855f7` se mantiene igual en ambos temas (requisito 4.6)
- El guard de exportación condicional en `app.js` (tarea 9.2) es la clave para que el mismo archivo funcione en navegador y en Vitest/Node

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "9.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "2.1", "9.2"] },
    { "id": 2, "tasks": ["2.2", "5.1", "7.1", "8.1"] },
    { "id": 3, "tasks": ["3.1", "5.2", "7.2", "8.2"] },
    { "id": 4, "tasks": ["3.2", "5.3", "5.4", "7.3"] },
    { "id": 5, "tasks": ["3.3", "3.4", "5.5", "7.4", "8.3", "9.3"] }
  ]
}
```
