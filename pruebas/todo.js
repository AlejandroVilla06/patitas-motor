/**
 * pruebas/todo.js — MR12
 * Caso normal + caso borde por cada estructura del motor Patitas.
 * Ejecutar: node --test pruebas/todo.js
 */

const { test } = require('node:test');
const assert   = require('node:assert/strict');

const Nodo           = require('../src/estructuras/Nodo');
const ListaEnlazada  = require('../src/estructuras/ListaEnlazada');
const Cola           = require('../src/estructuras/Cola');
const Pila           = require('../src/estructuras/Pila');
const RegistroClinico = require('../src/dominio/RegistroClinico');
const Recepcion      = require('../src/dominio/Recepcion');
const Editor         = require('../src/dominio/Editor');
const { catalogo, contarServicios, buscarServicio, precioPaquete, serviciosEnRango } =
  require('../src/dominio/catalogo');

// ─────────────────────────────────────────────
// NODO
// ─────────────────────────────────────────────
test('Nodo — normal: guarda dato y siguiente arranca en null', () => {
  const n = new Nodo(42);
  assert.equal(n.dato, 42);
  assert.equal(n.siguiente, null);
});

test('Nodo — borde: dato puede ser null sin romper la clase', () => {
  const n = new Nodo(null);
  assert.equal(n.dato, null);
  assert.equal(n.siguiente, null);
});

// ─────────────────────────────────────────────
// LISTA ENLAZADA
// ─────────────────────────────────────────────
test('ListaEnlazada — normal: agregar al final mantiene orden y tamaño', () => {
  const l = new ListaEnlazada();
  l.agregarAlFinal('A');
  l.agregarAlFinal('B');
  l.agregarAlFinal('C');
  assert.deepEqual(l.aArreglo(), ['A', 'B', 'C']);
  assert.equal(l.obtenerTamanio(), 3);
  assert.equal(l.cola.dato, 'C');
});

test('ListaEnlazada — borde: eliminar en lista vacía devuelve null', () => {
  const l = new ListaEnlazada();
  assert.equal(l.eliminar(() => true), null);
  assert.equal(l.obtenerTamanio(), 0);
});

test('ListaEnlazada — borde: eliminar único nodo deja lista vacía', () => {
  const l = new ListaEnlazada();
  l.agregarAlFinal('X');
  l.eliminar(d => d === 'X');
  assert.equal(l.estaVacia(), true);
  assert.equal(l.cabeza, null);
  assert.equal(l.cola,   null);
});

// ─────────────────────────────────────────────
// COLA
// ─────────────────────────────────────────────
test('Cola — normal: FIFO respeta el orden de llegada', () => {
  const c = new Cola();
  c.encolar('primero');
  c.encolar('segundo');
  c.encolar('tercero');
  assert.equal(c.desencolar(), 'primero');
  assert.equal(c.desencolar(), 'segundo');
  assert.equal(c.tamanio(),    1);
});

test('Cola — borde: desencolar en cola vacía devuelve null', () => {
  const c = new Cola();
  assert.equal(c.desencolar(), null);
  assert.equal(c.estaVacia(),  true);
});

// ─────────────────────────────────────────────
// PILA
// ─────────────────────────────────────────────
test('Pila — normal: LIFO — el último apilado es el primero en salir', () => {
  const p = new Pila();
  p.apilar('A');
  p.apilar('B');
  p.apilar('C');
  assert.equal(p.desapilar(), 'C');
  assert.equal(p.verTope(),   'B');
  assert.equal(p.tamanio(),   2);
});

test('Pila — borde: desapilar con pila vacía devuelve null', () => {
  const p = new Pila();
  assert.equal(p.desapilar(), null);
  assert.equal(p.estaVacia(), true);
});

// ─────────────────────────────────────────────
// REGISTRO CLÍNICO
// ─────────────────────────────────────────────
test('RegistroClinico — normal: varias mascotas mantienen historiales separados', () => {
  const r = new RegistroClinico();
  r.registrarAtencion('Lola', { motivo: 'Vacunación' });
  r.registrarAtencion('Toby', { motivo: 'Control'    });
  r.registrarAtencion('Lola', { motivo: 'Dental'     });

  assert.equal(r.obtenerHistorial('Lola').obtenerTamanio(), 2);
  assert.equal(r.obtenerHistorial('Toby').obtenerTamanio(), 1);
  assert.deepEqual(r.mascotas(), ['Lola', 'Toby']);
});

test('RegistroClinico — borde: obtenerHistorial de mascota inexistente devuelve null', () => {
  const r = new RegistroClinico();
  assert.equal(r.obtenerHistorial('Fantasma'), null);
});

// ─────────────────────────────────────────────
// RECEPCION
// ─────────────────────────────────────────────
test('Recepcion — normal: urgencias se atienden antes que generales', () => {
  const rec = new Recepcion();
  rec.registrarLlegada({ mascota: 'Toby', tipo: 'General'  });
  rec.registrarLlegada({ mascota: 'Luna', tipo: 'Urgencia' });
  rec.registrarLlegada({ mascota: 'Kira', tipo: 'Urgencia' });
  rec.registrarLlegada({ mascota: 'Max',  tipo: 'General'  });

  const orden = [];
  while (rec.hayPacientes()) orden.push(rec.llamarSiguiente().mascota);
  assert.deepEqual(orden, ['Luna', 'Kira', 'Toby', 'Max']);
});

test('Recepcion — borde: llamarSiguiente con sala vacía devuelve null', () => {
  const rec = new Recepcion();
  assert.equal(rec.hayPacientes(),    false);
  assert.equal(rec.llamarSiguiente(), null);
});

// ─────────────────────────────────────────────
// EDITOR (deshacer / rehacer)
// ─────────────────────────────────────────────
test('Editor — normal: agregar + deshacer revierte el historial', () => {
  const ed = new Editor();
  ed.agregar('Nala', { motivo: 'Vacunación' });
  ed.agregar('Nala', { motivo: 'Control'    });
  assert.equal(ed.obtenerHistorial('Nala').obtenerTamanio(), 2);

  ed.deshacer();
  assert.equal(ed.obtenerHistorial('Nala').obtenerTamanio(), 1);
});

test('Editor — normal: deshacer + rehacer restaura el estado', () => {
  const ed = new Editor();
  ed.agregar('Rocky', { motivo: 'Dental' });
  ed.deshacer();
  ed.rehacer();
  assert.equal(ed.obtenerHistorial('Rocky').obtenerTamanio(), 1);
});

test('Editor — borde: deshacer con pila vacía devuelve null sin error', () => {
  const ed = new Editor();
  assert.equal(ed.deshacer(), null);
});

test('Editor — borde: acción nueva vacía la pila de rehacer', () => {
  const ed = new Editor();
  ed.agregar('Mía', { motivo: 'A' });
  ed.deshacer();                          // queda en pila rehacer
  ed.agregar('Mía', { motivo: 'B' });    // debe vaciar rehacer
  assert.equal(ed.rehacer(), null);
});

// ─────────────────────────────────────────────
// CATÁLOGO (funciones recursivas)
// ─────────────────────────────────────────────
test('catalogo — normal: buscarServicio encuentra un servicio anidado', () => {
  const s = buscarServicio(catalogo, 'Gata');
  assert.ok(s !== null);
  assert.equal(s.nombre, 'Gata');
  assert.equal(s.precio, 280000);
});

test('catalogo — normal: precioPaquete aplica 10% una sola vez', () => {
  const cirugias = catalogo.subcategorias[1]; // Cirugías: 630000 + 150000 = 780000
  assert.equal(precioPaquete(cirugias), 702000);
});

test('catalogo — normal: serviciosEnRango devuelve servicios dentro del rango', () => {
  const resultado = serviciosEnRango(catalogo, 80000, 150000);
  assert.ok(resultado.length > 0);
  for (const s of resultado) {
    assert.ok(s.precio >= 80000 && s.precio <= 150000,
      `${s.nombre} ($${s.precio}) fuera de rango`);
  }
});

test('catalogo — borde: buscarServicio inexistente devuelve null', () => {
  assert.equal(buscarServicio(catalogo, 'Peluquería'), null);
});

test('catalogo — borde: precioPaquete en categoría vacía devuelve 0', () => {
  const vacia = { nombre: 'Vacía', servicios: [], subcategorias: [] };
  assert.equal(precioPaquete(vacia), 0);
});

test('catalogo — borde: serviciosEnRango sin coincidencias devuelve []', () => {
  assert.deepEqual(serviciosEnRango(catalogo, 1, 2), []);
});

test('catalogo — borde: contarServicios no modifica el catálogo original', () => {
  const antes = JSON.stringify(catalogo);
  contarServicios(catalogo);
  assert.equal(JSON.stringify(catalogo), antes);
});
