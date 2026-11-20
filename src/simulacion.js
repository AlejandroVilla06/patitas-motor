const Recepcion = require('./Recepcion');

const llegadas = [
  { mascota: 'Toby',  tipo: 'General',  motivo: 'Control de vacunas',       horaLlegada: 480 }, // 8:00
  { mascota: 'Max',   tipo: 'General',  motivo: 'Revisión de piel',         horaLlegada: 485 }, // 8:05
  { mascota: 'Luna',  tipo: 'Urgencia', motivo: 'Intoxicación',             horaLlegada: 490 }, // 8:10
  { mascota: 'Simón', tipo: 'General',  motivo: 'Corte de uñas',            horaLlegada: 500 }, // 8:20
  { mascota: 'Kira',  tipo: 'Urgencia', motivo: 'Herida en pata',           horaLlegada: 505 }, // 8:25
  { mascota: 'Nala',  tipo: 'General',  motivo: 'Desparasitación',          horaLlegada: 520 }, // 8:40
  { mascota: 'Rocky', tipo: 'Urgencia', motivo: 'Dificultad para respirar', horaLlegada: 540 }, // 9:00
];

const DURACION = 20;

function minutosAHora(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

const recepcion = new Recepcion();
const resultados = [];
let indiceLlegada = 0;
let consultorioLibreEn = llegadas[0].horaLlegada;

while (indiceLlegada < llegadas.length || recepcion.hayPacientes()) {
  // Registrar todas las llegadas hasta el momento actual
  while (indiceLlegada < llegadas.length && llegadas[indiceLlegada].horaLlegada <= consultorioLibreEn) {
    recepcion.registrarLlegada(llegadas[indiceLlegada]);
    indiceLlegada++;
  }

  if (recepcion.hayPacientes()) {
    const turno = recepcion.llamarSiguiente();
    const horaAtencion = consultorioLibreEn;
    const espera = horaAtencion - turno.horaLlegada;

    resultados.push({
      mascota: turno.mascota,
      tipo: turno.tipo,
      motivo: turno.motivo,
      horaLlegada: turno.horaLlegada,
      horaAtencion,
      espera,
    });

    consultorioLibreEn = horaAtencion + DURACION;
  } else if (indiceLlegada < llegadas.length) {
    // Nadie esperando, avanzar al siguiente que llega
    consultorioLibreEn = llegadas[indiceLlegada].horaLlegada;
  }
}

console.log('=== Reporte de atención — Mañana del sábado ===\n');
console.log('  Turno | Mascota | Tipo     | Llegada | Atención | Espera');
console.log('  ------|---------|----------|---------|----------|-------');
resultados.forEach((r, i) => {
  console.log(
    `  ${String(i + 1).padStart(5)} | ${r.mascota.padEnd(7)} | ${r.tipo.padEnd(8)} | ${minutosAHora(r.horaLlegada).padStart(7)} | ${minutosAHora(r.horaAtencion).padStart(8)} | ${String(r.espera).padStart(4)} min`
  );
});

const urgencias = resultados.filter(r => r.tipo === 'Urgencia');
const generales = resultados.filter(r => r.tipo === 'General');

const promedioUrgencias = urgencias.reduce((sum, r) => sum + r.espera, 0) / urgencias.length;
const promedioGenerales = generales.reduce((sum, r) => sum + r.espera, 0) / generales.length;

console.log('\n=== Promedios de espera ===\n');
console.log(`  Urgencias: ${promedioUrgencias.toFixed(2)} min (${urgencias.length} pacientes)`);
console.log(`  Generales: ${promedioGenerales.toFixed(2)} min (${generales.length} pacientes)`);

console.log('\n=== Verificación contra cálculo manual ===\n');
const esperadoManual = [
  { mascota: 'Toby',  espera: 0 },
  { mascota: 'Luna',  espera: 10 },
  { mascota: 'Kira',  espera: 15 },
  { mascota: 'Rocky', espera: 0 },
  { mascota: 'Max',   espera: 75 },
  { mascota: 'Simón', espera: 80 },
  { mascota: 'Nala',  espera: 80 },
];

let todoCoincide = true;
for (const manual of esperadoManual) {
  const prog = resultados.find(r => r.mascota === manual.mascota);
  const ok = prog && prog.espera === manual.espera;
  if (!ok) todoCoincide = false;
  console.log(`  ${manual.mascota}: manual=${manual.espera} min, programa=${prog ? prog.espera : '?'} min ${ok ? '✓' : '✗'}`);
}
console.log(`\n  Resultado: ${todoCoincide ? '✓ Coincide con el cálculo manual' : '✗ HAY DIFERENCIAS — revisar'}`);
