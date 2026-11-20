const Nodo = require('./Nodo');

// INSTRUCCIÓN 1: Implementar Pila con apilar, desapilar, verTope, estaVacia, tamanio
// INSTRUCCIÓN 1: "Decide si la construyes con nodos o con un arreglo y justifica"
// → Se usa nodos en vez de arreglo porque pop() en arreglo es O(1),
//   pero mantener consistencia con Cola (que SÍ necesita nodos para O(1))
//   hace que todo el motor use la misma base: Nodo.
// REQ. TÉCNICO: Clase Pila; principio LIFO
class Pila {
  constructor() {
    this.tope = null;
    this.cantidad = 0;
  }

  // CRITERIO: Todas las operaciones de Pila son O(1)
  // → Apilar al inicio es O(1) porque solo cambiamos una referencia.
  //   Si apiláramos al final, necesitaríamos recorrer toda la lista: O(n).
  apilar(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;  // el antiguo tope queda "debajo"
    this.tope = nuevo;
    this.cantidad++;
  }

  // CRITERIO: Todas las operaciones de Pila son O(1)
  // → Desapilar también es O(1): solo movemos el tope un nodo hacia abajo.
  //   El nodo anterior queda sin referencia → el garbage collector lo libera.
  // CRITERIO: Desapilar con pila vacía no produce errores → retorna null
  desapilar() {
    if (this.estaVacia()) return null;
    const dato = this.tope.dato;
    this.tope = this.tope.siguiente;
    this.cantidad--;
    return dato;
  }

  verTope() {
    return this.tope ? this.tope.dato : null;
  }

  estaVacia() {
    return this.cantidad === 0;
  }

  tamanio() {
    return this.cantidad;
  }
}

module.exports = Pila;
