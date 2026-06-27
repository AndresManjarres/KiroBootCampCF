---
inclusion: manual
---

# Skill: Accesibilidad Web (a11y)

Aplica estas reglas y patrones siempre que revises o generes código HTML, CSS o JavaScript.

---

## 1. Elementos semánticos

Usa etiquetas HTML que describan el propósito del contenido. El orden correcto de landmarks permite a los lectores de pantalla navegar por secciones.

```html
<header>   <!-- encabezado del sitio o sección -->
<nav>      <!-- menú de navegación principal -->
<main>     <!-- contenido principal, único por página -->
<section>  <!-- sección temática con encabezado propio -->
<article>  <!-- contenido autocontenido (post, tarjeta) -->
<aside>    <!-- contenido complementario -->
<footer>   <!-- pie de página o sección -->
```

**Reglas:**
- Solo un `<main>` por página.
- Los headings (`h1`–`h6`) deben seguir jerarquía lógica, sin saltar niveles.
- No usar `<div>` o `<span>` donde exista una etiqueta semántica adecuada.

---

## 2. Atributos ARIA

Usa ARIA solo cuando el HTML semántico no sea suficiente. La primera regla de ARIA: si puedes usar HTML nativo, úsalo.

| Situación | Atributo recomendado |
|---|---|
| Elemento sin texto visible | `aria-label="descripción"` |
| Descripción más detallada ya en el DOM | `aria-describedby="id-del-texto"` |
| Controla otro elemento (menú, modal) | `aria-controls="id-del-panel"` |
| Estado expandido/colapsado | `aria-expanded="true\|false"` |
| Elemento oculto para AT | `aria-hidden="true"` |
| Región de mensajes dinámicos | `role="alert"` + `aria-live="polite\|assertive"` |
| Botón con solo ícono | `aria-label="Cerrar"` |
| Diálogo modal | `role="dialog"` + `aria-modal="true"` + `aria-labelledby` |

```html
<!-- Ejemplo: botón ícono accesible -->
<button aria-label="Eliminar tarea">✕</button>

<!-- Ejemplo: mensaje de error dinámico -->
<p role="alert" aria-live="polite" id="error"></p>

<!-- Ejemplo: menú desplegable -->
<button aria-expanded="false" aria-controls="menu-nav">Menú</button>
<ul id="menu-nav" hidden>...</ul>
```

---

## 3. Contraste de color (WCAG AA)

Ratios mínimos según WCAG 2.1 nivel AA:

| Tipo de texto | Ratio mínimo |
|---|---|
| Texto normal (< 18px o < 14px bold) | **4.5 : 1** |
| Texto grande (≥ 18px o ≥ 14px bold) | **3 : 1** |
| Componentes UI y gráficos | **3 : 1** |

**Paleta del proyecto y sus ratios sobre `#0d0d0d`:**
- `#e0e0e0` sobre `#0d0d0d` → ~16.5 : 1 ✅
- `#a855f7` sobre `#0d0d0d` → ~6.5 : 1 ✅
- `#555555` sobre `#0d0d0d` → ~3.4 : 1 ⚠️ solo apto para texto grande o decorativo

**Herramientas:**
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- DevTools → Accessibility panel → Color contrast

---

## 4. Focus visible

Todo elemento interactivo debe tener un indicador de foco claro. No usar `outline: none` sin reemplazarlo.

```css
/* ✅ Focus visible personalizado */
:focus-visible {
  outline: 2px solid #a855f7;
  outline-offset: 3px;
  border-radius: 4px;
}

/* ❌ Nunca hacer esto sin alternativa */
:focus { outline: none; }
```

**Reglas:**
- Usar `:focus-visible` en lugar de `:focus` para evitar el anillo en clics con ratón pero mantenerlo en teclado.
- El indicador debe contrastar al menos 3:1 con el fondo adyacente.
- Los modales deben recibir foco al abrirse (`element.focus()`).

---

## 5. Labels asociados a inputs

Cada campo de formulario debe tener un label programáticamente asociado.

```html
<!-- ✅ Asociación explícita con for/id -->
<label for="email">Correo electrónico</label>
<input type="email" id="email" name="email" />

<!-- ✅ Asociación implícita (label wrapping) -->
<label>
  Nombre
  <input type="text" name="nombre" />
</label>

<!-- ✅ Cuando no hay label visible -->
<input type="search" aria-label="Buscar tareas" />

<!-- ❌ Incorrecto: placeholder no reemplaza al label -->
<input type="text" placeholder="Correo electrónico" />
```

**Adicional para formularios:**
- Marcar campos requeridos con `required` y `aria-required="true"`.
- Asociar mensajes de error con `aria-describedby`:

```html
<input id="campo" aria-describedby="campo-error" aria-invalid="true" />
<p id="campo-error" role="alert">Error: el campo no puede estar vacío.</p>
```

---

## 6. Texto alternativo en imágenes

```html
<!-- ✅ Imagen informativa: alt descriptivo -->
<img src="grafica.png" alt="Gráfica de ventas del primer trimestre 2024" />

<!-- ✅ Imagen decorativa: alt vacío (el AT la ignora) -->
<img src="separador.png" alt="" role="presentation" />

<!-- ✅ Ícono SVG informativo -->
<svg aria-label="Notificaciones" role="img" focusable="false">...</svg>

<!-- ✅ Ícono SVG decorativo -->
<svg aria-hidden="true" focusable="false">...</svg>

<!-- ❌ Nunca omitir el atributo alt -->
<img src="foto.jpg" />
```

**Criterios para el texto alt:**
- Describir la función, no la apariencia ("Botón de búsqueda", no "lupa gris").
- Máximo ~150 caracteres; para imágenes complejas, usar `aria-describedby` apuntando a un párrafo detallado.
- No incluir "imagen de" o "foto de" — los lectores de pantalla ya lo anuncian.

---

## 7. Navegación por teclado

**Orden de tabulación:**
- Debe ser lógico y seguir el flujo visual del documento.
- Usar `tabindex="0"` para hacer focusable un elemento no interactivo.
- Usar `tabindex="-1"` para elementos que reciben foco solo por JavaScript (modales, drawers).
- Nunca usar `tabindex` positivo (> 0).

**Gestión de foco en componentes dinámicos:**

```js
// Al abrir un modal: mover foco al primer elemento interactivo
modal.removeAttribute('hidden');
modal.querySelector('button, [href], input, select, textarea, [tabindex="0"]').focus();

// Al cerrar un modal: devolver foco al elemento que lo abrió
modal.setAttribute('hidden', '');
botonQueAbrioElModal.focus();
```

**Trampa de foco (focus trap) en modales:**

```js
/**
 * Atrapa el foco dentro de un contenedor mientras está activo.
 * @param {HTMLElement} contenedor - Elemento que contiene el foco.
 * @param {KeyboardEvent} e - Evento de teclado.
 * @returns {void}
 */
function trapFocus(contenedor, e) {
  const focusables = contenedor.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex="0"]'
  );
  const primero = focusables[0];
  const ultimo  = focusables[focusables.length - 1];

  if (e.key === 'Tab') {
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  }

  if (e.key === 'Escape') cerrarModal();
}
```

**Interacciones de teclado estándar por componente:**

| Componente | Teclas esperadas |
|---|---|
| Botón | `Enter`, `Space` |
| Enlace | `Enter` |
| Checkbox / Radio | `Space` para seleccionar |
| Select nativo | `↑↓` para navegar |
| Modal | `Escape` para cerrar |
| Tabs | `←→` para cambiar pestaña |
| Menú desplegable | `Escape` para cerrar, `↑↓` para navegar ítems |

---

## Checklist rápido

Antes de entregar cualquier componente, verificar:

- [ ] ¿Tiene estructura semántica correcta?
- [ ] ¿Todos los inputs tienen label asociado?
- [ ] ¿Los botones de solo ícono tienen `aria-label`?
- [ ] ¿Los mensajes de error usan `role="alert"` o `aria-live`?
- [ ] ¿El contraste de texto cumple WCAG AA?
- [ ] ¿El focus visible es perceptible en todos los interactivos?
- [ ] ¿Las imágenes tienen `alt` apropiado?
- [ ] ¿El orden de tabulación es lógico?
- [ ] ¿Los modales/drawers tienen focus trap y devuelven foco al cerrar?
