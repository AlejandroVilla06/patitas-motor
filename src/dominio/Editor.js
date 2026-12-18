const Pila = require('../estructuras/Pila');
const RegistroClinico = require('./RegistroClinico');

// INSTRUCCIÓN 2: Editor envuelve RegistroClinico con agregar, eliminar, deshacer, rehacer
// REQ. TÉCNICO: Patrón de acciones reversibles con dos pilas
// REQ. TÉCNICO: Reutilización de RegistroClinico y ListaEnlazada
class Editor {
  constructor() {
    this.registro = new RegistroClinico();
    this.pilaDeshacer = new Pila();
    this.pilaRehacer = new Pila();
  }

  // INSTRUCCIÓN 2: agregar(mascota, atencion)
  agregar(mascota, atencion) {
    this.registro.registrarAtencion(mascota, atencion);

    // INSTRUCCIÓN 3: Cada acción se guarda como un objeto que describe qué se hizo
    // → Guardamos la acción como un objeto que sabe cómo deshacerse a sí misma.
    //   "Agregar" se deshace eliminando lo mismo que se agregó.
    this.pilaDeshacer.apilar({
      tipo: 'agregar',
      mascota,
      atencion,
    });

    // INSTRUCCIÓN 4: Cualquier acción nueva vacía la pila de rehacer
    // → Regla del editor: cualquier acción nueva invalida el futuro.
    //   Si deshiciste 3 veces y luego hacés algo nuevo, ya no podés rehacer.
    this._vaciarRehacer();
  }

  // INSTRUCCIÓN 2: eliminar(mascota, condicion)
  eliminar(mascota, condicion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (!historial) return null;

    // Se registra la posición original para poder restaurarla al deshacer.
    let recorridos = 0;
    let indice = -1;
    const eliminado = historial.eliminar((d) => {
      const coincide = condicion(d);
      if (coincide) indice = recorridos;
      recorridos++;
      return coincide;
    });
    if (!eliminado) return null;

    // INSTRUCCIÓN 3: La acción describe qué se hizo y cómo revertirlo
    // → "Eliminar" se deshace re-agregando el dato que se quitó.
    //   Por eso guardamos el dato completo: sin él, no hay forma de restaurar.
    this.pilaDeshacer.apilar({
      tipo: 'eliminar',
      mascota,
      atencion: eliminado,
      indice,
    });

    this._vaciarRehacer();
    return eliminado;
  }

  // INSTRUCCIÓN 2: deshacer()
  // CRITERIO: Deshacer revierte exactamente la última acción
  // CRITERIO: Deshacer con pila vacía no produce errores → retorna null
  deshacer() {
    if (this.pilaDeshacer.estaVacia()) return null;

    const accion = this.pilaDeshacer.desapilar();

    // → Invertimos la acción: lo que se agregó se elimina, lo que se eliminó se agrega.
    if (accion.tipo === 'agregar') {
      const historial = this.registro.obtenerHistorial(accion.mascota);
      historial.eliminar(d => d === accion.atencion);
    } else {
      // Restaura la atención eliminada en su posición original.
      this._insertarEn(accion.mascota, accion.indice, accion.atencion);
    }

    // INSTRUCCIÓN 3: Al deshacer, la acción pasa a la pila de rehacer
    // → Si cambias de opinión, podés recuperarla.
    this.pilaRehacer.apilar(accion);
    return accion;
  }

  // INSTRUCCIÓN 2: rehacer()
  // CRITERIO: Rehacer la vuelve a aplicar
  // CRITERIO: Rehacer con pila vacía no produce errores → retorna null
  rehacer() {
    if (this.pilaRehacer.estaVacia()) return null;

    const accion = this.pilaRehacer.desapilar();

    // → Rehacer re-aplica la acción original tal cual era.
    if (accion.tipo === 'agregar') {
      this.registro.registrarAtencion(accion.mascota, accion.atencion);
    } else {
      const historial = this.registro.obtenerHistorial(accion.mascota);
      let recorridos = 0;
      historial.eliminar(() => recorridos++ === accion.indice);
    }

    // → Vuelve a deshacer: está de nuevo "hecha", así que se puede deshacer otra vez.
    // CRITERIO: Después de una acción nueva, rehacer no tiene efecto
    // → NO vaciamos rehacer acá — eso solo pasa con acciones NUEVAS (INSTRUCCIÓN 4).
    this.pilaDeshacer.apilar(accion);
    return accion;
  }

  _insertarEn(mascota, indice, atencion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (indice === 0) {
      historial.agregarAlInicio(atencion);
    } else {
      let recorridos = 0;
      historial.insertarDespuesDe(() => recorridos++ === indice - 1, atencion);
    }
  }

  _vaciarRehacer() {
    while (!this.pilaRehacer.estaVacia()) {
      this.pilaRehacer.desapilar();
    }
  }

  obtenerHistorial(mascota) {
    return this.registro.obtenerHistorial(mascota);
  }
}

module.exports = Editor;
