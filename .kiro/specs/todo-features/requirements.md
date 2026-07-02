# Requirements Document

## Introduction

Este documento describe las extensiones a implementar sobre la TODO app web existente (vanilla JS, sin frameworks ni herramientas de build). La app ya cuenta con una lista de tareas con filtros básicos, persistencia en localStorage y un formulario de contacto accesible. Las nuevas funcionalidades son: sistema de categorías por tarea, filtros por categoría, persistencia de categorías en localStorage, toggle de modo oscuro/claro con preferencia guardada, y exportación de tareas a JSON.

## Glossary

- **App**: La aplicación web de lista de tareas (archivos `index.html`, `style.css`, `app.js`).
- **Tarea**: Objeto con identificador único, texto, estado de completado y categoría.
- **Categoría**: Clasificación opcional asignada a una tarea. Valores posibles: `trabajo`, `personal`, `urgente`, o sin categoría (ninguna).
- **FiltroCategoria**: Componente de la interfaz que permite mostrar solo las tareas de una categoría específica o todas.
- **FiltroEstado**: Filtro existente que permite mostrar tareas según su estado (`todas`, `pendientes`, `completadas`).
- **Toggle_Tema**: Control de interfaz que alterna entre modo oscuro y modo claro.
- **Tema**: Modo visual activo de la App, puede ser `oscuro` o `claro`.
- **Exportador**: Módulo responsable de generar y descargar el archivo JSON con las tareas.
- **LocalStorage**: Almacenamiento persistente del navegador utilizado por la App.

---

## Requirements

### Requisito 1: Sistema de categorías

**Historia de usuario:** Como usuario, quiero asignar una categoría a cada tarea al crearla, para organizar mis tareas según su naturaleza.

#### Criterios de aceptación

1. WHEN el usuario agrega una tarea, THE App SHALL permitir seleccionar una categoría entre `trabajo`, `personal` y `urgente`, o dejar la tarea sin categoría.
2. WHEN una tarea tiene categoría asignada, THE App SHALL mostrar una etiqueta visual con el nombre de la categoría junto al texto de esa tarea en la lista.
3. IF el usuario agrega una tarea sin seleccionar categoría, THEN THE App SHALL guardar la tarea sin etiqueta de categoría y no mostrar ninguna etiqueta junto a su texto.
4. THE App SHALL representar cada categoría con un color distintivo: `urgente` en rojo, `trabajo` en azul y `personal` en verde.
5. WHEN una tarea no tiene categoría asignada, THE App SHALL mostrar dicha tarea sin ninguna etiqueta de categoría visible.

---

### Requisito 2: Filtros por categoría

**Historia de usuario:** Como usuario, quiero filtrar la lista de tareas por categoría, para concentrarme en un tipo de tarea a la vez.

#### Criterios de aceptación

1. WHEN la App se inicializa, THE App SHALL mostrar controles de filtro por categoría con las opciones: `Todas`, `Trabajo`, `Personal` y `Urgente`, con `Todas` seleccionado por defecto.
2. WHEN el usuario selecciona un filtro de categoría distinto de `Todas`, THE App SHALL mostrar únicamente las tareas cuya categoría coincida exactamente con la seleccionada, respetando el FiltroEstado activo.
3. WHEN el usuario selecciona la opción `Todas` del FiltroCategoria, THE App SHALL mostrar tareas de cualquier categoría, respetando el FiltroEstado activo.
4. THE App SHALL aplicar el FiltroCategoria y el FiltroEstado de forma combinada, de modo que solo se muestren las tareas que cumplan ambos criterios simultáneamente.
5. WHEN el usuario selecciona un filtro de categoría, THE App SHALL aplicar al botón correspondiente un estilo visualmente distinguible (por ejemplo, borde o color de texto resaltado) que indique cuál es el filtro activo, equivalente al tratamiento visual del FiltroEstado activo.
6. WHEN la combinación de FiltroCategoria y FiltroEstado activos no produce ninguna tarea coincidente, THE App SHALL mostrar el mensaje de lista vacía existente en lugar de una lista en blanco sin indicación.

---

### Requisito 3: Persistencia de categorías en localStorage

**Historia de usuario:** Como usuario, quiero que las categorías de mis tareas se guarden entre sesiones, para no perder la organización al recargar la página.

#### Criterios de aceptación

1. WHEN se crea o edita una tarea, THE App SHALL incluir la propiedad `categoria` dentro del objeto de tarea persistido en LocalStorage.
2. WHEN se carga la App, THE App SHALL leer la propiedad `categoria` de cada tarea almacenada en LocalStorage y mostrarla en la interfaz asociada a su tarea correspondiente.
3. IF los datos de LocalStorage no contienen la propiedad `categoria` en una tarea (datos migrados desde versión anterior), THEN THE App SHALL asignar `null` a dicha propiedad al cargar.
4. WHEN la categoría de una tarea cambia, THE App SHALL actualizar la entrada correspondiente en LocalStorage en un plazo máximo de 300 ms.
5. WHEN se elimina una tarea, THE App SHALL eliminar también su entrada en LocalStorage para que no persistan datos huérfanos entre sesiones.

---

### Requisito 4: Modo oscuro/claro con toggle

**Historia de usuario:** Como usuario, quiero alternar entre modo oscuro y claro, para adaptar la interfaz a mi preferencia de lectura.

#### Criterios de aceptación

1. THE App SHALL mostrar un control Toggle_Tema que sea operable por teclado, tenga un indicador visual de estado activo, y exponga un `aria-label` que describa la acción disponible (por ejemplo, "Cambiar a modo claro" o "Cambiar a modo oscuro").
2. WHEN el usuario activa el Toggle_Tema, THE App SHALL cambiar el Tema activo al contrario del actual sin recargar la página.
3. WHEN el Tema cambia, THE App SHALL actualizar todas las variables CSS de color en un plazo máximo de 100 ms para reflejar la paleta correspondiente al nuevo Tema.
4. WHEN el usuario cambia el Tema, THE App SHALL guardar la preferencia en LocalStorage bajo la clave `todo_tema`.
5. WHEN la App se inicializa, THE App SHALL leer la clave `todo_tema` de LocalStorage y aplicar el Tema guardado; IF no existe la clave o el valor almacenado no es reconocido, THEN THE App SHALL aplicar el Tema oscuro por defecto.
6. THE App SHALL mantener el color primario `#a855f7` en ambos temas.

---

### Requisito 5: Exportación a JSON

**Historia de usuario:** Como usuario, quiero descargar mis tareas como archivo JSON, para tener una copia de seguridad o migrar los datos a otra herramienta.

#### Criterios de aceptación

1. THE App SHALL mostrar un botón de exportación en la interfaz, identificado con el texto "Exportar JSON".
2. WHEN el usuario pulsa el botón de exportación, THE Exportador SHALL generar un archivo JSON descargable que contenga el array completo de tareas actualmente en el estado en memoria, donde cada objeto de tarea incluya todos sus campos definidos: `id`, `texto`, `completada` y `categoria`.
3. THE Exportador SHALL producir el JSON con formato legible (indentado con 2 espacios).
4. THE Exportador SHALL asignar al archivo el nombre `tareas.json`.
5. WHEN el usuario pulsa el botón de exportación y no hay tareas, THE Exportador SHALL descargar igualmente el archivo JSON con un array vacío (`[]`).
6. IF la descarga del archivo falla, THEN THE App SHALL mostrar un mensaje de error al usuario y mantener el estado en memoria sin cambios.
