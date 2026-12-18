# Patitas Motor

Clinical records engine for Patitas veterinary clinic, built with linked lists, queues and stacks in Node.js as part of Riwi's Algoritmia 2 track. Current version: **v0.2** (full reception simulation).

## Quick start

```bash
# Run the clinical report (3 pets, costs, last vaccination)
node src/reporte.js

# Run the full morning simulation (v0.2): reception queues, urgencies,
# per-pet histories, a reception mistake fixed with undo, empty-room check
node src/simulacion.js

# Print the recursive service catalog (MR9): hierarchy, prices, count and depth
node src/catalogo.js

# Run tests
node --test pruebas/catalogo.js # MR9: original catalog + Ophthalmology extension
node pruebas/nodos.js        # Manual node linking
node pruebas/lista.js        # LinkedList insertion (6 cases)
node pruebas/casos-borde.js  # Search, insert, delete edge cases
node pruebas/cola.js         # Queue FIFO + benchmark
node pruebas/editor.js       # Stack + undo/redo (8-step sequence)
node pruebas/recepcion.js    # Reception: urgencies first, empty room
```

## Structure

```
patitas-motor/
├── src/
│   ├── Nodo.js              # Node class (dato + siguiente)
│   ├── ListaEnlazada.js     # LinkedList (head/tail, O(1) insert)
│   ├── RegistroClinico.js   # Map-based multi-pet registry
│   ├── Cola.js              # Queue (FIFO), O(1) operations
│   ├── Pila.js              # Stack (LIFO), O(1) operations
│   ├── Recepcion.js         # Two queues: urgencies are called first
│   ├── Editor.js            # Add/remove with undo/redo (two stacks)
│   ├── reporte.js           # Clinical report with totals (v0.1)
│   ├── simulacion.js        # Full morning simulation (v0.2)
│   └── catalogo.js          # MR9: recursive service count, listing and depth
├── pruebas/
│   ├── nodos.js             # MR1: manual linking + broken link
│   ├── lista.js             # MR2: 6 insertion test cases
│   ├── casos-borde.js       # MR3: 6 edge cases (delete/search)
│   ├── cola.js              # MR5: queue operations + benchmark
│   ├── editor.js            # MR7: undo/redo sequence
│   ├── recepcion.js         # MR8: reception priority + empty room
│   └── catalogo.js          # MR9: recursive catalog assertions
├── bitacora.md              # Development log & diagrams
└── README.md
```

## Techniques

| Concept | Where |
|---------|-------|
| Singly linked list | `Nodo.js`, `ListaEnlazada.js` |
| O(1) head/tail insertion | `agregarAlInicio`, `agregarAlFinal` |
| Conditional search | `buscar(condicion)` |
| Insert after condition | `insertarDespuesDe(condicion, dato)` |
| Delete with prev tracking | `eliminar(condicion)` |
| Composition (class uses class) | `RegistroClinico` uses `ListaEnlazada` |
| Map as index | `historiales = new Map()` |
| Queue (FIFO) | `Cola.js`, used twice by `Recepcion.js` |
| Priority by two queues | `Recepcion.llamarSiguiente()` |
| Stack (LIFO) | `Pila.js`, used twice by `Editor.js` |
| Undo / redo | `Editor.deshacer()`, `Editor.rehacer()` |
| Safe call with empty room | `llamarSiguienteSeguro()` in `simulacion.js` |
| Recursive tree traversal | `contarServicios`, `listarCatalogo`, `profundidad` in `catalogo.js` |

## MR9 catalog checks

The original catalog has **9 services** and **3 category levels**, counting the root as level 1. Services themselves are not category levels. Listing uses two spaces per level and includes every service price.

`pruebas/catalogo.js` adds Oftalmología with one service inside Especializada on an isolated copy: the same functions then count **10 services** and **4 levels**, and print the new branch. The original data stays unchanged. See `bitacora.md` for the recursive design and the Cirugías call-stack trace.

## MiniReto 10: Buscar, rutas, paquete y rangos

`src/catalogo.js` añade cuatro funciones recursivas sin cambiar las de MR9 ni la salida de `node src/catalogo.js`.

### Uso rápido

```js
const { catalogo, buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango } = require('./src/catalogo');

buscarServicio(catalogo, 'Gata');          // { nombre: 'Gata', precio: 280000 }
rutaDeServicio(catalogo, 'Gata');          // ['Patitas', 'Cirugías', 'Esterilización', 'Gata']
precioPaquete(catalogo.subcategorias[1]);  // 702000 (Cirugías: 780000 - 10%)
precioPaquete(catalogo);                   // 1170000 (1300000 - 10%)
serviciosEnRango(catalogo, 80000, 150000); // 5 servicios
```

### Semántica

| Función | Devuelve |
|---|---|
| `buscarServicio(categoria, nombre)` | El servicio, o `null`. Se detiene en la primera coincidencia |
| `rutaDeServicio(categoria, nombre)` | Arreglo nuevo con la categoría raíz, las intermedias y el servicio, o `null` |
| `precioPaquete(categoria)` | Suma de todos los precios con un único 10% de descuento al final; categoría vacía: 0 |
| `serviciosEnRango(categoria, minimo, maximo)` | Servicios con `minimo <= precio <= maximo` a cualquier profundidad; sin coincidencias: `[]` |

Ninguna función modifica el catálogo. Los ejemplos de MR10 se verificaron directamente desde Node.js, sin agregar archivos de pruebas: búsqueda y ruta de Gata, Peluquería inexistente, paquete de Cirugías por 702000, cinco servicios entre 80000 y 150000 y categoría vacía. `node --test pruebas/catalogo.js` ejecuta únicamente las seis pruebas anteriores de MR9.

## MiniReto 11: El historial, de forma recursiva

`ListaEnlazada` añade cuatro métodos recursivos sin cambiar los existentes. Cada uno usa una función auxiliar local que recibe un nodo y tiene `null` como caso base.

| Método | Devuelve |
|---|---|
| `tamanioRecursivo()` | Número de atenciones |
| `costoTotalRecursivo()` | Suma de `dato.costo` |
| `buscarRecursivo(condicion)` | Primer dato que cumple la condición, o `null` |
| `imprimirAlReves()` | Imprime con `console.log` cada atención, de la más reciente a la más antigua |

En la ejecución con 100000 nodos, `tamanioRecursivo()` lanzó `RangeError: Maximum call stack size exceeded`: la pila crece O(n). Por eso `obtenerTamanio()`, `recorrer` y `buscar` siguen siendo las versiones oficiales; `imprimirAlReves()` usa la pila de llamadas sin crear arreglos ni pilas explícitas y es adecuada para historiales pequeños. La tabla de complejidad y la decisión por operación están en `bitacora.md`. No se agregaron archivos de pruebas de MR11.
