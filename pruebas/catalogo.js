const assert = require('node:assert/strict');
const { test } = require('node:test');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { catalogo, contarServicios, listarCatalogo, profundidad } = require('../src/dominio/catalogo');

const lineasOriginales = [
  'Patitas',
  '  Consultas',
  '    Consulta general: $60000',
  '    Consulta a domicilio: $90000',
  '    Especializada',
  '      Dermatología: $110000',
  '      Cardiología: $130000',
  '  Cirugías',
  '    Esterilización',
  '      Gata: $280000',
  '      Perra: $350000',
  '    Limpieza dental',
  '      Con anestesia: $150000',
  '  Vacunas',
  '    Rabia: $45000',
  '    Triple felina: $85000',
];

function capturarListado(categoria, nivel = 0) {
  const lineas = [];
  const anterior = console.log;
  console.log = linea => lineas.push(linea);
  try {
    assert.equal(listarCatalogo(categoria, nivel), undefined);
  } finally {
    console.log = anterior;
  }
  return lineas;
}

test('cuenta los 9 servicios originales y los 3 de Cirugías sin modificar datos', () => {
  const antes = JSON.stringify(catalogo);
  assert.equal(contarServicios(catalogo), 9);
  assert.equal(contarServicios(catalogo.subcategorias[1]), 3);
  assert.equal(JSON.stringify(catalogo), antes);
});

test('imprime toda la jerarquía original con sangría y precios exactos', () => {
  const antes = JSON.stringify(catalogo);
  assert.deepEqual(capturarListado(catalogo), lineasOriginales);
  assert.equal(JSON.stringify(catalogo), antes);
});

test('calcula 3 niveles contando la raíz, sin modificar datos', () => {
  const antes = JSON.stringify(catalogo);
  assert.equal(profundidad(catalogo), 3);
  assert.equal(JSON.stringify(catalogo), antes);
});

test('las mismas tres funciones incorporan Oftalmología sin cambiar el original', () => {
  const antes = JSON.stringify(catalogo);
  const ampliado = structuredClone(catalogo);
  ampliado.subcategorias[0].subcategorias[0].subcategorias.push({
    nombre: 'Oftalmología',
    servicios: [{ nombre: 'Consulta oftalmológica', precio: 120000 }],
    subcategorias: [],
  });
  const antesAmpliado = JSON.stringify(ampliado);
  assert.equal(contarServicios(ampliado), 10);
  assert.equal(profundidad(ampliado), 4);
  const esperado = [...lineasOriginales];
  esperado.splice(7, 0, '      Oftalmología', '        Consulta oftalmológica: $120000');
  assert.deepEqual(capturarListado(ampliado), esperado);
  assert.equal(JSON.stringify(ampliado), antesAmpliado);
  assert.equal(JSON.stringify(catalogo), antes);
});

test('el caso base funciona sin subcategorías, con o sin servicios', () => {
  const hoja = { nombre: 'Hoja', servicios: [], subcategorias: [] };
  assert.equal(contarServicios(hoja), 0);
  assert.equal(profundidad(hoja), 1);
  assert.deepEqual(capturarListado(hoja), ['Hoja']);
  hoja.servicios.push({ nombre: 'Control', precio: 40000 });
  assert.equal(contarServicios(hoja), 1);
  assert.equal(profundidad(hoja), 1);
  assert.deepEqual(capturarListado(hoja, 2), ['    Hoja', '      Control: $40000']);
});

test('la ejecución directa imprime el original y termina sin errores', () => {
  const resultado = spawnSync(process.execPath, [path.join(__dirname, '../src/dominio/catalogo.js')], {
    encoding: 'utf8',
  });
  assert.equal(resultado.status, 0);
  assert.equal(resultado.stderr, '');
  assert.equal(resultado.stdout, [...lineasOriginales, 'Servicios: 9', 'Profundidad: 3', ''].join('\n'));
});
