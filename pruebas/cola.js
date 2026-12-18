const Cola = require('../src/estructuras/Cola');

const sala = new Cola();

// Registrar 5 turnos
const turnos = [
  { mascota: 'Lola', tutor: 'Ana', horaLlegada: '08:00', motivo: 'Vacunación' },
  { mascota: 'Toby', tutor: 'Carlos', horaLlegada: '08:10', motivo: 'Control' },
  { mascota: 'Mía', tutor: 'Laura', horaLlegada: '08:15', motivo: 'Dental' },
  { mascota: 'Max', tutor: 'Pedro', horaLlegada: '08:20', motivo: 'Piel' },
  { mascota: 'Luna', tutor: 'María', horaLlegada: '08:30', motivo: 'Desparasitación' },
];

console.log('=== Encolando 5 turnos ===\n');
for (const turno of turnos) {
  sala.encolar(turno);
  console.log(`  Encolado: ${turno.mascota} (${turno.horaLlegada}) — ${turno.motivo}`);
}
console.log(`\n  En espera: ${sala.tamanio()}`);
console.log(`  Siguiente: ${sala.verFrente().mascota}`);

console.log('\n=== Atendiendo en orden FIFO ===\n');
let orden = 1;
let todoCorrecto = true;
while (!sala.estaVacia()) {
  const turno = sala.desencolar();
  const esperado = turnos[orden - 1].mascota;
  const ok = turno.mascota === esperado;
  if (!ok) todoCorrecto = false;
  console.log(`  ${orden}. ${turno.mascota} (llegó ${turno.horaLlegada}) ${ok ? '✓' : '✗'}`);
  orden++;
}
console.log(`\n  Orden FIFO correcto: ${todoCorrecto ? '✓ SÍ' : '✗ NO'}`);

console.log('\n=== Cola vacía ===\n');
const resultado = sala.desencolar();
console.log(`  desencolar() en vacía: ${resultado} ${resultado === null ? '✓' : '✗'}`);
console.log(`  frente: ${sala.frente} ${sala.frente === null ? '✓' : '✗'}`);
console.log(`  final: ${sala.final} ${sala.final === null ? '✓' : '✗'}`);
console.log(`  tamaño: ${sala.tamanio()} ${sala.tamanio() === 0 ? '✓' : '✗'}`);

console.log('\n=== Comparación: Cola con nodos vs Array con push/shift (100.000 turnos) ===\n');

const N = 100000;

// Cola con nodos
console.time('  Cola (nodos) encolar+desencolar');
const colaNodos = new Cola();
for (let i = 0; i < N; i++) colaNodos.encolar(i);
while (!colaNodos.estaVacia()) colaNodos.desencolar();
console.timeEnd('  Cola (nodos) encolar+desencolar');

// Arreglo con push/shift
console.time('  Array (push+shift)');
const arr = [];
for (let i = 0; i < N; i++) arr.push(i);
while (arr.length > 0) arr.shift();
console.timeEnd('  Array (push+shift)');

console.log('\n=== Complejidades ===\n');
console.log('  | Operación   | Cola (nodos) | Array         |');
console.log('  |-------------|-------------|---------------|');
console.log('  | encolar     | O(1)        | O(1) push     |');
console.log('  | desencolar  | O(1)        | O(n) shift    |');
console.log('  | verFrente   | O(1)        | O(1) arr[0]   |');
console.log('  | estaVacia   | O(1)        | O(1) .length  |');
console.log('  | tamanio     | O(1)        | O(1) .length  |');
console.log('\n  shift() es O(n) porque mueve todos los elementos una posición.');
console.log('  Con nodos, desencolar solo cambia la referencia del frente: O(1).');
