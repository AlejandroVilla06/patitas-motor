/**
 * demo.js — Patitas v1.0
 * Muestra el motor completo en un solo comando: node demo.js
 *
 * Secciones:
 *   1. Catálogo y jerarquía
 *   2. Simulación de la mañana con urgencias
 *   3. Corrección con deshacer y rehacer
 *   4. Historiales finales
 *   5. Búsqueda de un servicio, su ruta y precio de paquete
 */

'use strict';

const Recepcion  = require('./src/dominio/Recepcion');
const Editor     = require('./src/dominio/Editor');
const {
  catalogo,
  listarCatalogo,
  contarServicios,
  profundidad,
  buscarServicio,
  rutaDeServicio,
  precioPaquete,
} = require('./src/dominio/catalogo');

// ─── utilidades ────────────────────────────────────────────────────────────
function titulo(n, texto) {
  const linea = '═'.repeat(50);
  console.log(`\n╔${linea}╗`);
  console.log(`║  ${n}. ${texto.padEnd(47)}║`);
  console.log(`╚${linea}╝\n`);
}

function minutosAHora(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. CATÁLOGO Y JERARQUÍA
// ═══════════════════════════════════════════════════════════════════════════
titulo(1, 'Catálogo y jerarquía');

listarCatalogo(catalogo);
console.log(`\nTotal de servicios : ${contarServicios(catalogo)}`);
console.log(`Profundidad        : ${profundidad(catalogo)} niveles`);

// ═══════════════════════════════════════════════════════════════════════════
// 2. SIMULACIÓN DE LA MAÑANA CON URGENCIAS
// ═══════════════════════════════════════════════════════════════════════════
titulo(2, 'Simulación de la mañana con urgencias');

const llegadas = [
  { mascota: 'Toby',  tipo: 'General',  motivo: 'Control de vacunas',       horaLlegada: 480 },
  { mascota: 'Max',   tipo: 'General',  motivo: 'Revisión de piel',         horaLlegada: 485 },
  { mascota: 'Luna',  tipo: 'Urgencia', motivo: 'Intoxicación',             horaLlegada: 490 },
  { mascota: 'Simón', tipo: 'General',  motivo: 'Corte de uñas',            horaLlegada: 500 },
  { mascota: 'Kira',  tipo: 'Urgencia', motivo: 'Herida en pata',           horaLlegada: 505 },
  { mascota: 'Nala',  tipo: 'General',  motivo: 'Desparasitación',          horaLlegada: 520 },
  { mascota: 'Rocky', tipo: 'Urgencia', motivo: 'Dificultad para respirar', horaLlegada: 540 },
];

const DURACION = 20;
const recepcion = new Recepcion();
const editor    = new Editor();
const resultados = [];
let indiceLlegada   = 0;
let consultorioLibreEn = llegadas[0].horaLlegada;

// Error simulado: la atención de Kira se anota primero en el historial de Luna
const ERROR_SIMULADO = { mascota: 'Kira', registradaEn: 'Luna' };
const eventosError   = [];

function registrarAtencion(atencion) {
  if (atencion.mascota === ERROR_SIMULADO.mascota) {
    const destino = ERROR_SIMULADO.registradaEn;
    editor.agregar(destino, atencion);
    eventosError.push(
      `  ⚠  Atención de ${atencion.mascota} registrada por error en historial de ${destino}.`,
    );
    const ajena = editor.obtenerHistorial(destino)
      .buscar(a => a.mascota !== destino);
    if (ajena) {
      eventosError.push(`  🔍 Error detectado: historial de ${destino} contiene atención de ${ajena.mascota}.`);
      editor.deshacer();
      eventosError.push(`  ↩  Deshacer aplicado — atención de ${ajena.mascota} eliminada de ${destino}.`);
    }
  }
  editor.agregar(atencion.mascota, atencion);
}

while (indiceLlegada < llegadas.length || recepcion.hayPacientes()) {
  while (
    indiceLlegada < llegadas.length &&
    llegadas[indiceLlegada].horaLlegada <= consultorioLibreEn
  ) {
    recepcion.registrarLlegada(llegadas[indiceLlegada]);
    indiceLlegada++;
  }

  if (recepcion.hayPacientes()) {
    const turno = recepcion.llamarSiguiente();
    const horaAtencion = consultorioLibreEn;
    const espera = horaAtencion - turno.horaLlegada;
    resultados.push({ ...turno, horaAtencion, espera });
    registrarAtencion({ mascota: turno.mascota, tipo: turno.tipo, motivo: turno.motivo, horaAtencion, espera });
    consultorioLibreEn = horaAtencion + DURACION;
  } else if (indiceLlegada < llegadas.length) {
    consultorioLibreEn = llegadas[indiceLlegada].horaLlegada;
  }
}

console.log('  Turno | Mascota | Tipo     | Llegada | Atención | Espera');
console.log('  ------|---------|----------|---------|----------|-------');
resultados.forEach((r, i) => {
  console.log(
    `  ${String(i + 1).padStart(5)} | ${r.mascota.padEnd(7)} | ${r.tipo.padEnd(8)} | ` +
    `${minutosAHora(r.horaLlegada).padStart(7)} | ${minutosAHora(r.horaAtencion).padStart(8)} | ` +
    `${String(r.espera).padStart(4)} min`,
  );
});

const urgencias = resultados.filter(r => r.tipo === 'Urgencia');
const generales = resultados.filter(r => r.tipo === 'General');
const promU = urgencias.reduce((s, r) => s + r.espera, 0) / urgencias.length;
const promG = generales.reduce((s, r) => s + r.espera, 0) / generales.length;
console.log(`\n  Espera promedio urgencias : ${promU.toFixed(2)} min (${urgencias.length} pacientes)`);
console.log(`  Espera promedio generales : ${promG.toFixed(2)} min (${generales.length} pacientes)`);

// ═══════════════════════════════════════════════════════════════════════════
// 3. CORRECCIÓN CON DESHACER Y REHACER
// ═══════════════════════════════════════════════════════════════════════════
titulo(3, 'Corrección con deshacer y rehacer');

eventosError.forEach(e => console.log(e));

// Demostración adicional de rehacer
const edDemo = new Editor();
edDemo.agregar('Demo', { motivo: 'Paso A' });
edDemo.agregar('Demo', { motivo: 'Paso B' });
const antes = edDemo.obtenerHistorial('Demo').obtenerTamanio();
edDemo.deshacer();
const despues = edDemo.obtenerHistorial('Demo').obtenerTamanio();
edDemo.rehacer();
const restaurado = edDemo.obtenerHistorial('Demo').obtenerTamanio();

console.log(`\n  Demostración deshacer / rehacer:`);
console.log(`    Atenciones antes de deshacer : ${antes}`);
console.log(`    Atenciones tras deshacer     : ${despues}`);
console.log(`    Atenciones tras rehacer      : ${restaurado}`);
console.log(`    ✓ Estado restaurado correctamente: ${restaurado === antes}`);

// ═══════════════════════════════════════════════════════════════════════════
// 4. HISTORIALES FINALES
// ═══════════════════════════════════════════════════════════════════════════
titulo(4, 'Historiales finales');

for (const mascota of resultados.map(r => r.mascota)) {
  const historial = editor.obtenerHistorial(mascota);
  if (!historial) continue;
  console.log(`  ── ${mascota} (${historial.obtenerTamanio()} atención/es) ──`);
  historial.recorrer(a => {
    console.log(`    ${minutosAHora(a.horaAtencion)} | ${a.tipo} | ${a.motivo} | espera ${a.espera} min`);
  });
  console.log();
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. BÚSQUEDA DE UN SERVICIO, SU RUTA Y PRECIO DE PAQUETE
// ═══════════════════════════════════════════════════════════════════════════
titulo(5, 'Búsqueda de servicio, ruta y precio de paquete');

const ejemplos = ['Consulta general', 'Gata', 'Triple felina', 'Con anestesia', 'Peluquería'];

for (const nombre of ejemplos) {
  const servicio = buscarServicio(catalogo, nombre);
  if (servicio) {
    const ruta    = rutaDeServicio(catalogo, nombre);
    console.log(`  ✓ "${nombre}"`);
    console.log(`    Precio : $${servicio.precio.toLocaleString('es-CO')}`);
    console.log(`    Ruta   : ${ruta.join(' → ')}`);
  } else {
    console.log(`  ✗ "${nombre}" — no existe en el catálogo`);
  }
}

const cirugias = catalogo.subcategorias[1];
console.log(`\n  Paquete Cirugías (10% dto): $${precioPaquete(cirugias).toLocaleString('es-CO')}`);
console.log(`  Paquete completo  (10% dto): $${precioPaquete(catalogo).toLocaleString('es-CO')}`);

console.log('\n═══════════════════════════════════════════════════════');
console.log('  Patitas v1.0 — motor OK');
console.log('═══════════════════════════════════════════════════════\n');
