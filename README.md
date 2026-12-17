# Patitas Motor

Clinical records engine for Patitas veterinary clinic, built with linked lists, queues and stacks in Node.js as part of Riwi's Algoritmia 2 track. Current version: **v0.2** (full reception simulation).

## Quick start

```bash
# Run the clinical report (3 pets, costs, last vaccination)
node src/reporte.js

# Run the full morning simulation (v0.2): reception queues, urgencies,
# per-pet histories, a reception mistake fixed with undo, empty-room check
node src/simulacion.js

# Run tests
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
│   └── simulacion.js        # Full morning simulation (v0.2)
├── pruebas/
│   ├── nodos.js             # MR1: manual linking + broken link
│   ├── lista.js             # MR2: 6 insertion test cases
│   ├── casos-borde.js       # MR3: 6 edge cases (delete/search)
│   ├── cola.js              # MR5: queue operations + benchmark
│   ├── editor.js            # MR7: undo/redo sequence
│   └── recepcion.js         # MR8: reception priority + empty room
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
