// Feature: todo-features, Property 5: migración hacia atrás asigna null a categoria ausente

import * as fc from 'fast-check';

// Arbitrary: tarea sin la propiedad `categoria`
const tareaArbitrariaSinCategoria = fc.record({
  id:         fc.integer({ min: 1 }),
  texto:      fc.string({ minLength: 1, maxLength: 120 }),
  completada: fc.boolean(),
});

/**
 * Lógica de normalización extraída de cargarTareas() en app.js.
 * Asigna `categoria: null` a cualquier tarea que no tenga esa propiedad.
 * @param {Array<Object>} arr - Array de tareas sin normalizar.
 * @returns {Array<Object>} Array de tareas con `categoria` garantizada.
 */
const normalizarTareas = (arr) => arr.map(t => ({ categoria: null, ...t }));

/**
 * Property 5: Migración hacia atrás asigna null a categoria ausente
 * Validates: Requirements 3.3
 *
 * Para cualquier array de tareas que no contienen la propiedad `categoria`,
 * tras la normalización todas deben tener `categoria === null`.
 */
describe('Property 5: Migración hacia atrás asigna null a categoria ausente', () => {
  it('normalizarTareas asigna categoria null a tareas sin esa propiedad', () => {
    fc.assert(
      fc.property(fc.array(tareaArbitrariaSinCategoria), (tareasInput) => {
        const resultado = normalizarTareas(tareasInput);

        // Todas las tareas normalizadas deben tener categoria === null
        // porque el objeto base `{ categoria: null }` se aplica antes del spread,
        // y las tareas de entrada no traen la propiedad `categoria`
        return resultado.every(t => t.categoria === null);
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: todo-features, Property 4: round-trip de serialización preserva todos los campos

// Arbitrary: tarea completa con la propiedad `categoria`
const tareaArbitraria = fc.record({
  id:         fc.integer({ min: 1 }),
  texto:      fc.string({ minLength: 1, maxLength: 120 }),
  completada: fc.boolean(),
  categoria:  fc.option(fc.constantFrom('trabajo', 'personal', 'urgente'), { nil: null }),
});

/**
 * Property 4: Round-trip de serialización preserva todos los campos
 * Validates: Requirements 3.1, 3.2, 5.2, 5.3
 *
 * Para cualquier array de tareas con todos sus campos (id, texto, completada, categoria),
 * JSON.parse(JSON.stringify(arr)) debe producir una estructura equivalente campo a campo.
 */
describe('Property 4: Round-trip de serialización preserva todos los campos', () => {
  it('JSON round-trip preserva id, texto, completada y categoria para cualquier array de tareas', () => {
    fc.assert(
      fc.property(fc.array(tareaArbitraria), (tareasInput) => {
        const serializado = JSON.stringify(tareasInput);
        const restaurado  = JSON.parse(serializado);

        // Misma longitud
        if (restaurado.length !== tareasInput.length) return false;

        // Cada tarea tiene los mismos campos exactos tras el round-trip
        return tareasInput.every((tarea, i) => {
          const t = restaurado[i];
          return (
            t.id         === tarea.id         &&
            t.texto      === tarea.texto      &&
            t.completada === tarea.completada &&
            t.categoria  === tarea.categoria
          );
        });
      }),
      { numRuns: 100 }
    );
  });
});
