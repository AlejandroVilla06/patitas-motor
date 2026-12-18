const Recepcion = require('../src/dominio/Recepcion');

let todoCorrecto = true;
function verificar(descripcion, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado);
  if (!ok) todoCorrecto = false;
  console.log(`  ${ok ? '✓' : '✗'} ${descripcion}: esperado ${JSON.stringify(esperado)}, obtenido ${JSON.stringify(obtenido)}`);
}

console.log('=== Recepcion: urgencias primero, FIFO dentro de cada tipo ===\n');
const recepcion = new Recepcion();

verificar('sala vacía: hayPacientes', recepcion.hayPacientes(), false);
verificar('sala vacía: llamarSiguiente', recepcion.llamarSiguiente(), null);

// Llegan en este orden: General, General, Urgencia, Urgencia
recepcion.registrarLlegada({ mascota: 'Toby', tipo: 'General' });
recepcion.registrarLlegada({ mascota: 'Max', tipo: 'General' });
recepcion.registrarLlegada({ mascota: 'Luna', tipo: 'Urgencia' });
recepcion.registrarLlegada({ mascota: 'Kira', tipo: 'Urgencia' });

verificar('con pacientes: hayPacientes', recepcion.hayPacientes(), true);
// Las urgencias pasan primero (Luna antes que Kira, por orden de llegada) y después los generales (Toby antes que Max)
const orden = [];
while (recepcion.hayPacientes()) orden.push(recepcion.llamarSiguiente().mascota);
verificar('orden de atención', orden, ['Luna', 'Kira', 'Toby', 'Max']);

// Después de atender a todos, la sala vuelve a estar vacía
verificar('al terminar: hayPacientes', recepcion.hayPacientes(), false);
verificar('al terminar: llamarSiguiente', recepcion.llamarSiguiente(), null);

console.log(`\n  Resultado: ${todoCorrecto ? '✓ Todas las pruebas pasaron' : '✗ HAY FALLAS — revisar'}`);
process.exitCode = todoCorrecto ? 0 : 1;
