// ── Estado ──────────────────────────────────────────────────────────────────

/** @type {Array<{id: number, texto: string, completada: boolean}>} */
let tareas = [];

/** @type {'todas'|'pendientes'|'completadas'} */
let filtroActivo = 'todas';

// ── Elementos del DOM ────────────────────────────────────────────────────────

const formTarea     = document.getElementById('formTarea');
const inputTarea    = document.getElementById('inputTarea');
const listaTareas   = document.getElementById('listaTareas');
const mensajeError  = document.getElementById('mensajeError');
const contadorEl    = document.getElementById('contador');
const listaVaciaEl  = document.getElementById('listaVacia');
const btnLimpiar    = document.getElementById('btnLimpiar');
const botonesF      = document.querySelectorAll('.filtro');

// ── Persistencia ─────────────────────────────────────────────────────────────

/**
 * Guarda el estado actual de las tareas en localStorage.
 * @returns {void}
 */
function guardarTareas() {
  localStorage.setItem('todo_tareas', JSON.stringify(tareas));
}

/**
 * Carga las tareas guardadas desde localStorage.
 * @returns {void}
 */
function cargarTareas() {
  try {
    const datos = localStorage.getItem('todo_tareas');
    tareas = datos ? JSON.parse(datos) : [];
  } catch (e) {
    tareas = [];
    mostrarError('Error: no se pudieron recuperar las tareas guardadas.');
  }
}

// ── Lógica principal ─────────────────────────────────────────────────────────

/**
 * Genera un identificador único basado en la marca de tiempo.
 * @returns {number} Identificador único.
 */
function generarId() {
  return Date.now();
}

/**
 * Agrega una nueva tarea a la lista.
 * @param {string} texto - Texto de la tarea a agregar.
 * @returns {void}
 */
function agregarTarea(texto) {
  const textoLimpio = texto.trim();

  if (!textoLimpio) {
    mostrarError('Error: el campo no puede estar vacío.');
    return;
  }

  if (textoLimpio.length > 120) {
    mostrarError('Error: la tarea no puede superar los 120 caracteres.');
    return;
  }

  limpiarError();

  const nuevaTarea = {
    id: generarId(),
    texto: textoLimpio,
    completada: false,
  };

  tareas.unshift(nuevaTarea);
  guardarTareas();
  renderizar();
}

/**
 * Alterna el estado completado/pendiente de una tarea.
 * @param {number} id - Identificador de la tarea.
 * @returns {void}
 */
function toggleTarea(id) {
  const tarea = tareas.find(t => t.id === id);
  if (!tarea) {
    mostrarError('Error: no se encontró la tarea especificada.');
    return;
  }
  tarea.completada = !tarea.completada;
  guardarTareas();
  renderizar();
}

/**
 * Elimina una tarea por su identificador.
 * @param {number} id - Identificador de la tarea a eliminar.
 * @returns {void}
 */
function eliminarTarea(id) {
  tareas = tareas.filter(t => t.id !== id);
  guardarTareas();
  renderizar();
}

/**
 * Elimina todas las tareas marcadas como completadas.
 * @returns {void}
 */
function limpiarCompletadas() {
  tareas = tareas.filter(t => !t.completada);
  guardarTareas();
  renderizar();
}

/**
 * Cambia el filtro activo y vuelve a renderizar la lista.
 * @param {'todas'|'pendientes'|'completadas'} filtro - Nombre del filtro.
 * @returns {void}
 */
function cambiarFiltro(filtro) {
  filtroActivo = filtro;

  botonesF.forEach(btn => {
    btn.classList.toggle('activo', btn.dataset.filtro === filtro);
  });

  renderizar();
}

/**
 * Devuelve las tareas filtradas según el filtro activo.
 * @returns {Array<{id: number, texto: string, completada: boolean}>}
 */
function obtenerTareasFiltradas() {
  switch (filtroActivo) {
    case 'pendientes':
      return tareas.filter(t => !t.completada);
    case 'completadas':
      return tareas.filter(t => t.completada);
    default:
      return tareas;
  }
}

// ── Renderizado ───────────────────────────────────────────────────────────────

/**
 * Actualiza el contador de tareas pendientes en el encabezado.
 * @returns {void}
 */
function actualizarContador() {
  const pendientes = tareas.filter(t => !t.completada).length;
  contadorEl.textContent = pendientes === 1
    ? '1 tarea pendiente'
    : `${pendientes} tareas pendientes`;
}

/**
 * Crea el elemento HTML para una tarea individual.
 * @param {{id: number, texto: string, completada: boolean}} tarea - Objeto tarea.
 * @returns {HTMLLIElement} Elemento de lista listo para insertar.
 */
function crearElementoTarea(tarea) {
  const li = document.createElement('li');
  li.classList.add('tarea');
  if (tarea.completada) li.classList.add('completada');
  li.dataset.id = tarea.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = tarea.completada;
  checkbox.id = `tarea-${tarea.id}`;
  checkbox.setAttribute('aria-label', `Marcar como ${tarea.completada ? 'pendiente' : 'completada'}`);
  checkbox.addEventListener('change', () => toggleTarea(tarea.id));

  const label = document.createElement('label');
  label.htmlFor = `tarea-${tarea.id}`;
  label.textContent = tarea.texto;

  const btnEliminar = document.createElement('button');
  btnEliminar.classList.add('btn-eliminar');
  btnEliminar.setAttribute('aria-label', 'Eliminar tarea');
  btnEliminar.textContent = '✕';
  btnEliminar.addEventListener('click', () => eliminarTarea(tarea.id));

  li.appendChild(checkbox);
  li.appendChild(label);
  li.appendChild(btnEliminar);

  return li;
}

/**
 * Re-renderiza la lista completa de tareas en el DOM.
 * @returns {void}
 */
function renderizar() {
  const tareasFiltradas = obtenerTareasFiltradas();

  listaTareas.innerHTML = '';

  if (tareasFiltradas.length === 0) {
    listaVaciaEl.hidden = false;
  } else {
    listaVaciaEl.hidden = true;
    tareasFiltradas.forEach(tarea => {
      listaTareas.appendChild(crearElementoTarea(tarea));
    });
  }

  actualizarContador();
}

// ── Mensajes de error ─────────────────────────────────────────────────────────

/**
 * Muestra un mensaje de error en el formulario.
 * @param {string} mensaje - Texto del error a mostrar.
 * @returns {void}
 */
function mostrarError(mensaje) {
  mensajeError.textContent = mensaje;
}

/**
 * Limpia el mensaje de error del formulario.
 * @returns {void}
 */
function limpiarError() {
  mensajeError.textContent = '';
}

// ── Eventos ───────────────────────────────────────────────────────────────────

formTarea.addEventListener('submit', e => {
  e.preventDefault();
  agregarTarea(inputTarea.value);
  inputTarea.value = '';
  inputTarea.focus();
});

btnLimpiar.addEventListener('click', limpiarCompletadas);

botonesF.forEach(btn => {
  btn.addEventListener('click', () => cambiarFiltro(btn.dataset.filtro));
});

// ── Inicialización ────────────────────────────────────────────────────────────

cargarTareas();
renderizar();

// ── Formulario de contacto ────────────────────────────────────────────────────

const formContacto       = document.getElementById('formContacto');
const contactoNombre     = document.getElementById('contactoNombre');
const contactoEmail      = document.getElementById('contactoEmail');
const contactoMensaje    = document.getElementById('contactoMensaje');
const mensajeContadorEl  = document.getElementById('mensajeContador');
const contactoConfirm    = document.getElementById('contactoConfirmacion');
const btnResetContacto   = document.getElementById('btnResetContacto');

/**
 * Valida un campo requerido y actualiza su estado ARIA.
 * @param {HTMLInputElement|HTMLTextAreaElement} campo - Campo a validar.
 * @param {string} idError - ID del elemento que muestra el error.
 * @param {string} mensajeVacio - Mensaje cuando el campo está vacío.
 * @param {Function|null} validacionExtra - Función adicional de validación, retorna string o null.
 * @returns {boolean} true si el campo es válido.
 */
function validarCampo(campo, idError, mensajeVacio, validacionExtra = null) {
  const errorEl = document.getElementById(idError);
  const valor   = campo.value.trim();

  if (!valor) {
    errorEl.textContent = mensajeVacio;
    campo.setAttribute('aria-invalid', 'true');
    return false;
  }

  if (validacionExtra) {
    const errorExtra = validacionExtra(valor);
    if (errorExtra) {
      errorEl.textContent = errorExtra;
      campo.setAttribute('aria-invalid', 'true');
      return false;
    }
  }

  errorEl.textContent = '';
  campo.setAttribute('aria-invalid', 'false');
  return true;
}

/**
 * Valida el formato de una dirección de correo electrónico.
 * @param {string} valor - Valor del campo de email.
 * @returns {string|null} Mensaje de error o null si es válido.
 */
function validarFormatoEmail(valor) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(valor) ? null : 'Error: el formato del correo no es válido.';
}

/**
 * Limpia todos los errores y estados aria-invalid del formulario de contacto.
 * @returns {void}
 */
function limpiarErroresContacto() {
  ['contactoNombre', 'contactoEmail', 'contactoMensaje'].forEach(id => {
    const campo   = document.getElementById(id);
    const errorId = `${id}-error`;
    const errorEl = document.getElementById(errorId);
    if (campo)   campo.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  });
}

/**
 * Muestra la confirmación de envío y oculta el formulario temporalmente.
 * @returns {void}
 */
function mostrarConfirmacion() {
  formContacto.hidden = true;
  contactoConfirm.hidden = false;

  // Mover foco a la confirmación para que el lector de pantalla lo anuncie
  contactoConfirm.setAttribute('tabindex', '-1');
  contactoConfirm.focus();

  // Restaurar formulario tras 5 segundos
  setTimeout(() => {
    contactoConfirm.hidden = true;
    formContacto.hidden = false;
    formContacto.reset();
    limpiarErroresContacto();
    mensajeContadorEl.textContent = '0';
    contactoNombre.focus();
  }, 5000);
}

// Contador de caracteres del textarea en tiempo real
contactoMensaje.addEventListener('input', () => {
  mensajeContadorEl.textContent = contactoMensaje.value.length;
});

// Validación en tiempo real al salir de cada campo (blur)
contactoNombre.addEventListener('blur', () => {
  validarCampo(
    contactoNombre,
    'contactoNombre-error',
    'Error: el nombre es obligatorio.'
  );
});

contactoEmail.addEventListener('blur', () => {
  validarCampo(
    contactoEmail,
    'contactoEmail-error',
    'Error: el correo electrónico es obligatorio.',
    validarFormatoEmail
  );
});

contactoMensaje.addEventListener('blur', () => {
  validarCampo(
    contactoMensaje,
    'contactoMensaje-error',
    'Error: el mensaje es obligatorio.'
  );
});

// Limpiar errores al resetear el formulario
btnResetContacto.addEventListener('click', () => {
  limpiarErroresContacto();
  mensajeContadorEl.textContent = '0';
});

// Envío del formulario de contacto
formContacto.addEventListener('submit', e => {
  e.preventDefault();

  const nombreValido  = validarCampo(
    contactoNombre,
    'contactoNombre-error',
    'Error: el nombre es obligatorio.'
  );
  const emailValido   = validarCampo(
    contactoEmail,
    'contactoEmail-error',
    'Error: el correo electrónico es obligatorio.',
    validarFormatoEmail
  );
  const mensajeValido = validarCampo(
    contactoMensaje,
    'contactoMensaje-error',
    'Error: el mensaje es obligatorio.'
  );

  if (!nombreValido || !emailValido || !mensajeValido) {
    // Mover foco al primer campo inválido para guiar al usuario
    const primerInvalido = formContacto.querySelector('[aria-invalid="true"]');
    if (primerInvalido) primerInvalido.focus();
    return;
  }

  mostrarConfirmacion();
});
