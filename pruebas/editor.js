const Editor = require('../src/dominio/Editor');

const editor = new Editor();
const mascota = 'Luna';

function estadoPilas() {
  const deshacer = [];
  const rehacer = [];
  let nodo = editor.pilaDeshacer.tope;
  while (nodo) {
    const a = nodo.dato;
    deshacer.push(`${a.tipo}(${a.atencion})`);
    nodo = nodo.siguiente;
  }
  nodo = editor.pilaRehacer.tope;
  while (nodo) {
    const a = nodo.dato;
    rehacer.push(`${a.tipo}(${a.atencion})`);
    nodo = nodo.siguiente;
  }
  return { deshacer, rehacer };
}

function historial() {
  const h = editor.obtenerHistorial(mascota);
  return h ? h.aArreglo() : [];
}

function paso(num, descripcion) {
  const pilas = estadoPilas();
  console.log(`\n--- Paso ${num}: ${descripcion} ---`);
  console.log(`  Historial:     [${historial().join(', ')}]`);
  console.log(`  Pila deshacer: [${pilas.deshacer.join(', ')}]  (tope a la izq)`);
  console.log(`  Pila rehacer:  [${pilas.rehacer.join(', ')}]  (tope a la izq)`);
}

console.log('=== Prueba Editor: secuencia de 8 pasos ===');

// Paso 1: agregar A
editor.agregar(mascota, 'A');
paso(1, 'agregar A');

// Paso 2: agregar B
editor.agregar(mascota, 'B');
paso(2, 'agregar B');

// Paso 3: eliminar A
editor.eliminar(mascota, d => d === 'A');
paso(3, 'eliminar A');

// Paso 4: deshacer (revierte eliminar A → A vuelve)
editor.deshacer();
paso(4, 'deshacer → revierte eliminar A');

// Paso 5: deshacer (revierte agregar B → B se quita)
editor.deshacer();
paso(5, 'deshacer → revierte agregar B');

// Paso 6: rehacer (re-aplica agregar B → B vuelve)
editor.rehacer();
paso(6, 'rehacer → re-aplica agregar B');

// Paso 7: agregar C (vacía la pila de rehacer)
editor.agregar(mascota, 'C');
paso(7, 'agregar C → rehacer se vacía');

// Paso 8: rehacer (pila vacía, no hace nada)
const resultado = editor.rehacer();
paso(8, `rehacer → ${resultado === null ? 'NO hace nada (pila vacía) ✓' : '✗ HIZO ALGO'}`);

// Verificaciones finales
console.log('\n=== Verificaciones ===\n');

const histFinal = historial();
const esperado = ['A', 'B', 'C'];
const histOk = JSON.stringify(histFinal) === JSON.stringify(esperado);
console.log(`  Historial final: [${histFinal.join(', ')}] ${histOk ? '✓' : '✗'} (esperado: [${esperado.join(', ')}])`);
console.log(`  Rehacer vacío después de acción nueva: ${editor.pilaRehacer.estaVacia() ? '✓' : '✗'}`);
console.log(`  Rehacer con pila vacía no falla: ${resultado === null ? '✓' : '✗'}`);

// Deshacer con pila vacía
while (!editor.pilaDeshacer.estaVacia()) editor.deshacer();
const deshacerVacio = editor.deshacer();
console.log(`  Deshacer con pila vacía no falla: ${deshacerVacio === null ? '✓' : '✗'}`);
