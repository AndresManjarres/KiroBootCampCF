# Design Document: todo-features

## Overview

Este documento describe el diseño técnico para extender la TODO app web existente con cinco nuevas funcionalidades: sistema de categorías, filtros por categoría, persistencia de categorías, toggle de tema oscuro/claro y exportación a JSON.

La app es vanilla JS puro (sin frameworks ni herramientas de build), compuesta por exactamente tres archivos: `index.html`, `style.css` y `app.js`. Todas las extensiones deben respetar este contrato arquitectónico y los patrones ya establecidos en el código existente.

Las cinco funcionalidades son incrementales y comparten estado central (`tareas[]`), lo que permite integrarlas con mínima fricción sobre la estructura actual.

---

## Architecture

### Modelo mental actual

```
index.html  ──→  app.js  ──→  localStorage
                   │
                   └──→  DOM (renderizar / crearElementoTarea)
```

El estado vive enteramente en dos variables globales: `tareas[]` y `filtroActivo`. Toda mutación de estado termina en `guardarTareas()` + `renderizar()`.

### Extensiones del modelo

```
index.html  ──→  app.js  ──→  localStorage
                   │            ├── 'todo_tareas'   (array de tareas con categoria)
                   │            └── 'todo_tema'     (string 'oscuro'|'claro')
                   │
                   └──→  DOM
                          ├── crearElementoTarea  (badge de categoría)
                          ├── filtros de estado   (sin cambios)
                          ├── filtros de categoría (nuevo grupo de botones)
                          ├── toggle de tema      (nuevo botón en header)
                          └── botón exportar JSON  (nuevo botón en footer)
```

Se añaden dos nuevas variables de estado global:
- `filtroCategoriaActivo` — categoría seleccionada (`'todas'` | `'trabajo'` | `'personal'` | `'urgente'`)
- `temaActivo` — tema activo (`'oscuro'` | `'claro'`)

### Decisiones de diseño

**Sin módulos ES6**: la app no usa un bundler ni `type="module"`, por lo que todo el código permanece en el scope global de `app.js`, igual que el código existente.

**Filtrado combinado**: `obtenerTareasFiltradas()` se extiende para aplicar ambos filtros (estado + categoría) en un único paso, evitando dos pasadas sobre el array.

**Tema vía clase CSS en `<html>`**: intercambiar el tema añadiendo/quitando la clase `.tema-claro` en `document.documentElement` permite sobrescribir las CSS custom properties con un selector de mayor especificidad, sin tocar el JS del render ni los elementos individuales.

**Export sin dependencias**: la exportación a JSON usa la API nativa `URL.createObjectURL` + `<a download>`, patrón bien soportado en todos los navegadores modernos y que no requiere librerías externas.

---

## Components and Interfaces

### 1. Selector de categoría en el formulario

**HTML** — `<select id="selectCategoria">` añadido dentro de `#formTarea`, antes del botón de envío. Opciones: `""` (sin categoría), `trabajo`, `personal`, `urgente`.

**JS** — `agregarTarea(texto)` lee `selectCategoria.value` al crear la tarea. Se resetea a `""` tras el envío junto con `inputTarea`.

```js
/**
 * @param {string} texto - Texto de la tarea.
 * @returns {void}
 */
function agregarTarea(texto) { /* ... */ }
```

### 2. Badge de categoría en cada tarea

**JS** — `crearElementoTarea(tarea)` genera un `<span class="badge badge-{categoria}">` cuando `tarea.categoria` es no nulo. El badge se inserta entre el `<label>` y el botón de eliminar.

```
[checkbox] [label texto] [badge] [btn-eliminar]
```

**CSS** — Tres variantes de color:
- `.badge-urgente` → fondo rojo (`#ef4444` bg, texto blanco)
- `.badge-trabajo` → fondo azul (`#3b82f6` bg, texto blanco)
- `.badge-personal` → fondo verde (`#22c55e` bg, texto blanco)

### 3. Barra de filtros por categoría

**HTML** — Nueva `<section class="filtros filtros-categoria">` con cuatro `<button class="filtro-cat">`, insertada inmediatamente después de la sección de filtros de estado existente.

**JS** — `cambiarFiltroCategoria(categoria)` análogo a `cambiarFiltro(filtro)`: actualiza `filtroCategoriaActivo`, aplica clase `.activo` al botón correspondiente y llama a `renderizar()`.

```js
/** @type {'todas'|'trabajo'|'personal'|'urgente'} */
let filtroCategoriaActivo = 'todas';

/**
 * @param {'todas'|'trabajo'|'personal'|'urgente'} categoria
 * @returns {void}
 */
function cambiarFiltroCategoria(categoria) { /* ... */ }
```

**`obtenerTareasFiltradas()`** se extiende:

```js
function obtenerTareasFiltradas() {
  let resultado = tareas;
  // Filtro de estado (lógica existente)
  if (filtroActivo === 'pendientes')   resultado = resultado.filter(t => !t.completada);
  if (filtroActivo === 'completadas')  resultado = resultado.filter(t =>  t.completada);
  // Filtro de categoría (nuevo)
  if (filtroCategoriaActivo !== 'todas')
    resultado = resultado.filter(t => t.categoria === filtroCategoriaActivo);
  return resultado;
}
```

### 4. Toggle de tema

**HTML** — `<button id="btnTema" class="btn-tema">` en el `<header>` junto al contador. Incluye `aria-label` dinámico: `"Cambiar a modo claro"` / `"Cambiar a modo oscuro"`.

**JS** — `toggleTema()` alterna la clase `.tema-claro` en `document.documentElement`, actualiza `temaActivo`, persiste en `localStorage` y actualiza el `aria-label`.

```js
/** @type {'oscuro'|'claro'} */
let temaActivo = 'oscuro';

/** @returns {void} */
function toggleTema() { /* ... */ }

/** @returns {void} */
function cargarTema() { /* ... */ }
```

**CSS** — La clase `.tema-claro` en `:root` sobrescribe las variables de color:

```css
.tema-claro {
  --color-bg:       #f9fafb;
  --color-surface:  #ffffff;
  --color-surface2: #f3f4f6;
  --color-border:   #e5e7eb;
  --color-text:     #111111;
  --color-muted:    #9ca3af;
  --color-done:     #d1d5db;
  /* --color-primary: #a855f7  — se mantiene igual en ambos temas */
}
```

### 5. Exportación a JSON

**HTML** — `<button id="btnExportar" class="btn-ghost">Exportar JSON</button>` en `.acciones-footer`, junto a "Limpiar completadas".

**JS** — `exportarJSON()` serializa `tareas` con `JSON.stringify(tareas, null, 2)`, crea un `Blob`, genera una URL temporal y dispara la descarga programática. Captura errores y llama a `mostrarError()`.

```js
/** @returns {void} */
function exportarJSON() { /* ... */ }
```

---

## Data Models

### Objeto `Tarea` (extendido)

```js
/**
 * @typedef {Object} Tarea
 * @property {number}  id         - Identificador único (Date.now()).
 * @property {string}  texto      - Descripción de la tarea.
 * @property {boolean} completada - Estado de completado.
 * @property {string|null} categoria - Categoría: 'trabajo'|'personal'|'urgente'|null.
 */
```

**Compatibilidad hacia atrás**: `cargarTareas()` normaliza cualquier tarea que carezca de la propiedad `categoria` asignándole `null`:

```js
tareas = tareas.map(t => ({ categoria: null, ...t }));
```

### localStorage

| Clave | Tipo | Descripción |
|---|---|---|
| `todo_tareas` | `string` (JSON) | Array serializado de objetos `Tarea` (ya existía) |
| `todo_tema` | `string` | `'oscuro'` o `'claro'`. Si no existe → `'oscuro'` |

### Estado global en `app.js`

```js
let tareas               = [];           // array de Tarea
let filtroActivo         = 'todas';      // estado existente
let filtroCategoriaActivo = 'todas';     // nuevo
let temaActivo           = 'oscuro';     // nuevo
```

---

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe mantenerse verdadero en todas las ejecuciones válidas del sistema — esencialmente, un enunciado formal sobre lo que el sistema debe hacer. Las propiedades sirven como puente entre especificaciones legibles por humanos y garantías de corrección verificables automáticamente.*

### Property 1: Badge de categoría refleja el valor almacenado

*Para cualquier* objeto tarea con una categoría asignada (`trabajo`, `personal` o `urgente`), el elemento HTML generado por `crearElementoTarea` debe contener exactamente un `<span>` con la clase `badge-{categoria}` y cuyo texto sea el nombre de la categoría.

**Validates: Requirements 1.2, 1.4**

---

### Property 2: Tareas sin categoría no muestran badge

*Para cualquier* objeto tarea cuya propiedad `categoria` sea `null` o `undefined`, el elemento HTML generado por `crearElementoTarea` no debe contener ningún elemento con clase `badge`.

**Validates: Requirements 1.3, 1.5**

---

### Property 3: Filtrado combinado es la intersección de ambos filtros

*Para cualquier* array de tareas, filtro de estado y filtro de categoría, el resultado de `obtenerTareasFiltradas()` debe ser igual al conjunto de tareas que satisfacen simultáneamente ambos criterios (intersección), sin duplicados ni omisiones.

**Validates: Requirements 2.2, 2.3, 2.4**

---

### Property 4: Round-trip de serialización preserva todos los campos

*Para cualquier* array de objetos `Tarea` (incluyendo el campo `categoria`), serializar con `JSON.stringify` y luego deserializar con `JSON.parse` debe producir un array con objetos estructuralmente equivalentes al original (mismos `id`, `texto`, `completada` y `categoria`).

**Validates: Requirements 3.1, 3.2, 5.2, 5.3**

---

### Property 5: Migración hacia atrás asigna null a categoria ausente

*Para cualquier* array de objetos tarea almacenados sin la propiedad `categoria`, tras ejecutar `cargarTareas()` todas las tareas del array resultante deben tener `categoria === null`.

**Validates: Requirements 3.3**

---

### Property 6: Toggle de tema es una involución

*Para cualquier* tema activo (`oscuro` o `claro`), invocar `toggleTema()` dos veces consecutivas debe dejar el tema y las CSS custom properties exactamente en el estado inicial, sin efectos secundarios residuales.

**Validates: Requirements 4.2, 4.3**

---

### Property 7: El archivo exportado contiene todas las tareas en memoria

*Para cualquier* array de tareas en memoria (incluyendo el array vacío), el JSON descargado por `exportarJSON()` debe deserializarse a un array con la misma longitud y los mismos valores de `id`, `texto`, `completada` y `categoria` que el array original, en el mismo orden.

**Validates: Requirements 5.2, 5.3, 5.5**

---

## Error Handling

| Situación | Comportamiento |
|---|---|
| `localStorage` no disponible al guardar tareas | `mostrarError('Error: no se pudieron guardar las tareas. Almacenamiento no disponible.')` (ya existente) |
| `localStorage` no disponible al guardar tema | `mostrarError('Error: no se pudo guardar la preferencia de tema.')` |
| `localStorage` corrupto al cargar tareas | Reset a `[]` + `mostrarError('Error: no se pudieron recuperar las tareas guardadas.')` (ya existente) |
| `localStorage` valor inválido para `todo_tema` | Silencioso: se aplica tema oscuro por defecto sin mostrar error |
| Fallo en la creación del Blob / URL al exportar | `mostrarError('Error: no se pudo generar el archivo de exportación.')` |
| Fallo al revocar la URL del objeto exportado | Se registra en `console.warn` sin interrumpir la UI |

**Principios aplicados:**
- Los errores de persistencia no interrumpen el flujo principal (la UI sigue operativa).
- Los errores se muestran en el elemento `#mensajeError` existente mediante `mostrarError()`.
- Todos los mensajes de error están en español, siguiendo las convenciones del proyecto.
- El estado en memoria nunca se corrompe por un error de exportación o persistencia.

---

## Testing Strategy

### Enfoque dual: unit tests + property-based tests

La app es vanilla JS sin framework de testing. Para ejecutar las pruebas se utilizará **[Vitest](https://vitest.dev/)** en modo browser-less (JSDOM), que no requiere bundler y puede ejecutarse con `npx vitest --run`. Para las propiedades se usará **[fast-check](https://fast-check.io/)**, la librería de PBT más madura del ecosistema JS.

> Las pruebas se colocan en archivos `.test.js` en la raíz del proyecto (para no crear carpetas extra según convenciones). Los imports apuntan directamente a las funciones exportadas de `app.js` o a versiones extraídas de ellas.

### Unit tests (ejemplos concretos)

Cubren comportamientos deterministas con entradas fijas:

- **Categorías**: tarea con categoría `urgente` genera badge con clase `.badge-urgente`; tarea sin categoría no genera badge.
- **Filtros**: combinación `completadas` + `trabajo` devuelve solo tareas completadas de trabajo.
- **Persistencia**: `cargarTareas()` sobre datos sin campo `categoria` asigna `null`.
- **Tema**: `cargarTema()` con `localStorage` vacío aplica tema oscuro; con `'claro'` aplica tema claro.
- **Export**: `exportarJSON()` con array vacío descarga `[]`; con tareas produce JSON con 2 espacios de indentación.
- **Accesibilidad**: el `aria-label` del toggle refleja el tema contrario al activo.

### Property-based tests (fast-check, mínimo 100 iteraciones)

Cada test referencia la propiedad del diseño con el tag:
`// Feature: todo-features, Property N: <texto>`

**Propiedad 1 — Badge refleja categoría:**
Genera objetos `Tarea` con `fc.constantFrom('trabajo','personal','urgente')`. Verifica que `crearElementoTarea` produce exactamente un elemento con la clase y texto correctos.
`// Feature: todo-features, Property 1: badge de categoría refleja el valor almacenado`

**Propiedad 2 — Sin badge para null:**
Genera tareas con `categoria: null`. Verifica ausencia de `.badge` en el elemento generado.
`// Feature: todo-features, Property 2: tareas sin categoría no muestran badge`

**Propiedad 3 — Filtrado combinado es intersección:**
Genera arrays de tareas con `fc.array(tareaArbitraria)` y combinaciones aleatorias de filtros. Compara el resultado de `obtenerTareasFiltradas()` con el resultado de filtrar manualmente por ambos criterios.
`// Feature: todo-features, Property 3: filtrado combinado es la intersección de ambos filtros`

**Propiedad 4 — Round-trip de serialización:**
Genera arrays de `Tarea` completos (con `categoria`). Verifica `JSON.parse(JSON.stringify(arr))` produce estructura equivalente.
`// Feature: todo-features, Property 4: round-trip de serialización preserva todos los campos`

**Propiedad 5 — Migración backward-compat:**
Genera arrays de objetos tarea sin la propiedad `categoria`. Simula `cargarTareas()` (la lógica de normalización) y verifica que todas las tareas resultantes tienen `categoria === null`.
`// Feature: todo-features, Property 5: migración hacia atrás asigna null a categoria ausente`

**Propiedad 6 — Toggle tema como involución:**
Genera tema inicial aleatorio (`fc.constantFrom('oscuro','claro')`). Invoca `toggleTema()` dos veces. Verifica que el tema y la clase en `document.documentElement` retornan al estado original.
`// Feature: todo-features, Property 6: toggle de tema es una involución`

**Propiedad 7 — Export contiene todas las tareas:**
Genera arrays de tareas. Invoca `exportarJSON()` con un Blob/URL mock. Parsea el JSON resultante y verifica que longitud y campos son idénticos al array de entrada.
`// Feature: todo-features, Property 7: el archivo exportado contiene todas las tareas en memoria`
