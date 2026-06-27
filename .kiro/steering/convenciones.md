---
inclusion: always
---

# Convenciones para Proyectos Web Simples

## Estructura de archivos

- Máximo **3 archivos**: `index.html`, `style.css`, `app.js`
- No crear carpetas extra (`src/`, `dist/`, `tests/`, etc.)
- No usar `package.json` ni `node_modules`
- Todo el código va directamente en la raíz del proyecto

## JavaScript

- Nombrar variables y funciones en **camelCase** (ej: `getUserName`, `totalScore`)
- Todas las funciones deben tener comentarios **JSDoc** completos:

```js
/**
 * Descripción de lo que hace la función.
 * @param {tipo} nombreParam - Descripción del parámetro.
 * @returns {tipo} Descripción del valor retornado.
 */
function miFuncion(nombreParam) { ... }
```

- Los mensajes de error deben estar **en español**:
  - ✅ `"Error: no se pudo cargar el recurso"`
  - ❌ `"Error: failed to load resource"`

## CSS / Estilos

- **Dark mode por defecto** en todos los proyectos
- **Color principal: `#a855f7`** (morado)
- Paleta base recomendada:

```css
--color-bg:       #0d0d0d;
--color-surface:  #111111;
--color-primary:  #a855f7;
--color-text:     #e0e0e0;
--color-muted:    #555555;
```

## HTML

- Incluir siempre `lang="es"` en la etiqueta `<html>`
- Usar etiquetas semánticas (`<main>`, `<section>`, `<header>`, etc.)
- El `<title>` debe estar en español
