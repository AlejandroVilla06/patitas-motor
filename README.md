# Patitas Motor — v1.0

Motor de registros clínicos para la clínica veterinaria **Patitas**, construido íntegramente con estructuras de datos propias (lista enlazada, cola, pila) en Node.js puro, sin dependencias externas.

Desarrollado como proyecto integrador del Trayecto Algoritmia 2 de Riwi (MR1–MR12).

---

## Inicio rápido

```bash
# Clonar y ejecutar — sin instalar nada
git clone <url-del-repo>
cd patitas-motor
node demo.js                        # motor completo en 5 secciones
node --test pruebas/todo.js         # 24 pruebas unitarias
```

---

## Qué hace el motor

| Capacidad | Dónde se ve |
|---|---|
| Catálogo de servicios anidado con jerarquía, conteo y profundidad | `demo.js` sección 1 |
| Simulación de mañana: urgencias primero, FIFO dentro de cada tipo | `demo.js` sección 2 |
| Corrección de errores de recepción con deshacer / rehacer | `demo.js` sección 3 |
| Historiales clínicos por mascota | `demo.js` sección 4 |
| Búsqueda de servicio, ruta completa y precio de paquete (10% dto.) | `demo.js` sección 5 |

---

## Estructura del proyecto

```
patitas-motor/
├── demo.js                          # punto de entrada: motor completo
├── src/
│   ├── estructuras/
│   │   ├── Nodo.js                  # nodo con dato + siguiente
│   │   ├── ListaEnlazada.js         # lista enlazada simple con métodos recursivos
│   │   ├── Cola.js                  # cola FIFO con nodos
│   │   └── Pila.js                  # pila LIFO con nodos
│   ├── dominio/
│   │   ├── RegistroClinico.js       # Map mascota → ListaEnlazada
│   │   ├── Recepcion.js             # dos colas: urgencias y generales
│   │   ├── Editor.js                # agregar/eliminar con deshacer/rehacer
│   │   └── catalogo.js              # árbol de servicios + funciones recursivas
│   ├── reporte.js                   # reporte v0.1 (3 mascotas de ejemplo)
│   └── simulacion.js                # simulación v0.2 (mañana completa)
├── pruebas/
│   ├── todo.js                      # MR12: 24 pruebas, normal + borde por estructura
│   ├── catalogo.js                  # MR9: 6 pruebas node:test del catálogo
│   ├── nodos.js                     # MR1: enlace manual y enlace perdido
│   ├── lista.js                     # MR2: 6 casos de inserción
│   ├── casos-borde.js               # MR3: 6 casos borde (eliminar, buscar)
│   ├── cola.js                      # MR5: FIFO + benchmark vs Array
│   ├── editor.js                    # MR7: secuencia de 8 pasos deshacer/rehacer
│   └── recepcion.js                 # MR8: urgencias primero, sala vacía
└── bitacora.md                      # diseño y decisiones de los 12 retos
```

---

## Comandos

| Comando | Qué hace |
|---|---|
| `node demo.js` | Motor completo: catálogo, simulación, corrección, historiales, búsqueda |
| `node --test pruebas/todo.js` | 24 pruebas unitarias (normal + borde, todas las estructuras) |
| `node --test pruebas/catalogo.js` | 6 pruebas del catálogo recursivo (MR9) |
| `node src/reporte.js` | Reporte clínico v0.1 (3 mascotas fijas) |
| `node src/simulacion.js` | Simulación v0.2 con verificación de historiales |
| `node src/dominio/catalogo.js` | Listado del catálogo con conteo y profundidad |
| `node pruebas/nodos.js` | Enlace manual de nodos y enlace perdido |
| `node pruebas/lista.js` | Casos de inserción en lista enlazada |
| `node pruebas/casos-borde.js` | Casos borde: eliminar, buscar, insertar después |
| `node pruebas/cola.js` | FIFO + benchmark Cola vs Array (100.000 turnos) |
| `node pruebas/editor.js` | Secuencia de 8 pasos de deshacer/rehacer |
| `node pruebas/recepcion.js` | Prioridad de urgencias y sala vacía |

---

## Estructuras de datos

### Nodo (`src/estructuras/Nodo.js`)
Bloque mínimo: `dato` + puntero `siguiente`. Base de Lista, Cola y Pila.

### ListaEnlazada (`src/estructuras/ListaEnlazada.js`)
Lista enlazada simple con cabeza y cola propias para inserción O(1) en ambos extremos.

Métodos recursivos añadidos en MR11: `tamanioRecursivo()`, `costoTotalRecursivo()`, `buscarRecursivo(condicion)`, `imprimirAlReves()`.

### Cola (`src/estructuras/Cola.js`)
Cola FIFO con nodos. `encolar` y `desencolar` son O(1). Usada dos veces por `Recepcion`.

### Pila (`src/estructuras/Pila.js`)
Pila LIFO con nodos. `apilar` y `desapilar` son O(1). Usada dos veces por `Editor`.

### RegistroClinico (`src/dominio/RegistroClinico.js`)
`Map<mascota, ListaEnlazada>`. Cada mascota tiene su historial independiente.

### Recepcion (`src/dominio/Recepcion.js`)
Dos colas internas: `urgencias` y `generales`. `llamarSiguiente()` vacía urgencias antes de pasar a generales.

### Editor (`src/dominio/Editor.js`)
Envuelve `RegistroClinico` con dos pilas (`pilaDeshacer`, `pilaRehacer`). Cada acción se guarda como objeto reversible; una acción nueva vacía la pila de rehacer.

### Catálogo (`src/dominio/catalogo.js`)
Árbol de categorías con `nombre`, `servicios[]` y `subcategorias[]`. Todas las funciones son recursivas y no modifican los datos.

---

## Tabla de complejidades

| Operación | Estructura | Tiempo | Memoria | Notas |
|---|---|---|---|---|
| `agregarAlFinal` | ListaEnlazada | O(1) | O(1) | puntero `cola` propio |
| `agregarAlInicio` | ListaEnlazada | O(1) | O(1) | |
| `buscar(condicion)` | ListaEnlazada | O(n) | O(1) | iterativa |
| `insertarDespuesDe` | ListaEnlazada | O(n) | O(1) | búsqueda lineal |
| `eliminar(condicion)` | ListaEnlazada | O(n) | O(1) | guarda anterior |
| `obtenerTamanio()` | ListaEnlazada | O(1) | O(1) | contador almacenado |
| `tamanioRecursivo()` | ListaEnlazada | O(n) | O(n) pila | falla con >~10.000 nodos |
| `costoTotalRecursivo()` | ListaEnlazada | O(n) | O(n) pila | ídem |
| `buscarRecursivo()` | ListaEnlazada | O(n) | O(n) pila | ídem |
| `imprimirAlReves()` | ListaEnlazada | O(n) | O(n) pila | adecuada para historiales pequeños |
| `encolar` | Cola | O(1) | O(1) | |
| `desencolar` | Cola | O(1) | O(1) | vs O(n) de `Array.shift()` |
| `apilar` | Pila | O(1) | O(1) | |
| `desapilar` | Pila | O(1) | O(1) | |
| `registrarAtencion` | RegistroClinico | O(1) | O(1) | `Map.has` + `agregarAlFinal` |
| `obtenerHistorial` | RegistroClinico | O(1) | O(1) | `Map.get` |
| `registrarLlegada` | Recepcion | O(1) | O(1) | encolar en la cola correcta |
| `llamarSiguiente` | Recepcion | O(1) | O(1) | desencolar urgencias primero |
| `agregar` | Editor | O(1) amort. | O(1) | apilar + registrar |
| `eliminar` | Editor | O(n) | O(1) | búsqueda en historial |
| `deshacer` / `rehacer` | Editor | O(n) | O(1) | O(n) por `_insertarEn` |
| `contarServicios` | Catálogo | O(n) | O(d) pila | n = servicios, d = profundidad |
| `listarCatalogo` | Catálogo | O(n) | O(d) pila | |
| `profundidad` | Catálogo | O(n) | O(d) pila | |
| `buscarServicio` | Catálogo | O(n) | O(d) pila | retorno anticipado |
| `rutaDeServicio` | Catálogo | O(n) | O(d) pila | construye ruta al volver |
| `precioPaquete` | Catálogo | O(n) | O(d) pila | descuento único al final |
| `serviciosEnRango` | Catálogo | O(n) | O(d) pila | filtra en cualquier profundidad |

> **d** = profundidad del árbol (3 en el catálogo actual). **n** = nodos o servicios totales.

---

## Requisitos

- Node.js ≥ 18 (se usa `node:test` y `node:assert`)
- Sin dependencias externas — `npm install` no es necesario

---

## Autor

[AlejandroVilla06](https://github.com/AlejandroVilla06) — Riwi Medellín, Cohorte 8
