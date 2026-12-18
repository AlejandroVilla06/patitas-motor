# Bitácora — Motor Patitas

## MiniReto 1: La consulta cero — el repositorio y el nodo

### Diagrama de nodos y flechas

```
 cabeza
   │
   ▼
┌─────────┐     ┌─────────┐     ┌─────────┐
│ nodo1   │     │ nodo2   │     │ nodo3   │
│ 02/02   │────▶│ 15/03   │────▶│ 20/05   │────▶ null
│ Vacuna  │     │ Control │     │ Dental  │
│ $85.000 │     │ $40.000 │     │$150.000 │
└─────────┘     └─────────┘     └─────────┘
```

Cada nodo tiene dos propiedades:
- `dato`: el objeto de la atención (fecha, motivo, veterinario, costo)
- `siguiente`: referencia al próximo nodo (o `null` si es el último)

### Enlace perdido: ¿qué pasa si `nodo1.siguiente = null`?

```
 cabeza
   │
   ▼
┌─────────┐     ┌─────────┐     ┌─────────┐
│ nodo1   │     │ nodo2   │     │ nodo3   │
│ 02/02   │──▶ null   │ 15/03   │────▶│ 20/05   │────▶ null
│ Vacuna  │     │ Control │     │ Dental  │
└─────────┘     └─────────┘     └─────────┘
                 ↑ inalcanzable desde cabeza
```

Al asignar `nodo1.siguiente = null`, el recorrido desde `cabeza` solo encuentra el primer nodo y se detiene. Los nodos 2 y 3 **siguen existiendo en memoria** pero son **inalcanzables** desde la cabeza — como sacar una hoja de la carpeta: todo lo que viene después se pierde para el recorrido. Esta es exactamente la fragilidad que describía la directora de Patitas.

## MiniReto 2: El historial clínico como lista enlazada

### Diagramas previos: qué referencias cambian

#### agregarAlFinal en lista vacía

```
Antes:  cabeza → null, cola → null, tamanio = 0

Después:
  cabeza ──▶ ┌───┐ ◀── cola
              │ A │──▶ null
              └───┘
  tamanio = 1 (cabeza y cola son el mismo nodo)
```

#### agregarAlFinal en lista con 1 nodo

```
Antes:
  cabeza ──▶ ┌───┐ ◀── cola
              │ A │──▶ null
              └───┘

Después:
  cabeza ──▶ ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │──▶ null
              └───┘     └───┘
  tamanio = 2 (cola se mueve al nuevo)
```

#### agregarAlFinal en lista con varios

```
Antes:
  cabeza ──▶ ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │──▶ null
              └───┘     └───┘

Después:
  cabeza ──▶ ┌───┐     ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │────▶│ C │──▶ null
              └───┘     └───┘     └───┘
  tamanio = 3 (cola.siguiente = nuevo, cola = nuevo)
```

#### agregarAlInicio en lista vacía

```
Igual que agregarAlFinal en vacía: cabeza y cola apuntan al mismo nodo.
```

#### agregarAlInicio en lista con 1 nodo

```
Antes:
  cabeza ──▶ ┌───┐ ◀── cola
              │ A │──▶ null
              └───┘

Después:
  cabeza ──▶ ┌───┐     ┌───┐ ◀── cola
              │ Z │────▶│ A │──▶ null
              └───┘     └───┘
  tamanio = 2 (cabeza se mueve al nuevo)
```

#### agregarAlInicio en lista con varios

```
Antes:
  cabeza ──▶ ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │──▶ null
              └───┘     └───┘

Después:
  cabeza ──▶ ┌───┐     ┌───┐     ┌───┐ ◀── cola
              │ Z │────▶│ A │────▶│ B │──▶ null
              └───┘     └───┘     └───┘
  tamanio = 3 (nuevo.siguiente = cabeza, cabeza = nuevo)
```

### Complejidad de cada método

| Método | Tiempo | Espacio | Justificación |
|--------|--------|---------|---------------|
| agregarAlFinal | O(1) | O(1) | Solo cambia cola.siguiente y cola, sin recorrer |
| agregarAlInicio | O(1) | O(1) | Solo cambia nuevo.siguiente y cabeza, sin recorrer |
| recorrer | O(n) | O(1) | Visita cada nodo una vez |
| aArreglo | O(n) | O(n) | Visita cada nodo y crea un arreglo de n elementos |
| estaVacia | O(1) | O(1) | Compara tamanio con 0 |
| obtenerTamanio | O(1) | O(1) | Devuelve el contador |

## MiniReto 3: Corregir el historial sin romper la cadena

### Dibujos de los 3 casos de eliminación

#### Caso 1: Eliminar la cabeza

```
Antes:
  cabeza ──▶ ┌───┐     ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │────▶│ C │──▶ null
              └───┘     └───┘     └───┘

Después:  cabeza = cabeza.siguiente
  cabeza ──▶ ┌───┐     ┌───┐ ◀── cola
              │ B │────▶│ C │──▶ null
              └───┘     └───┘
```

#### Caso 2: Eliminar un nodo intermedio

```
Antes:
  cabeza ──▶ ┌───┐     ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │────▶│ C │──▶ null
              └───┘     └───┘     └───┘

Después:  anterior.siguiente = anterior.siguiente.siguiente
  cabeza ──▶ ┌───┐              ┌───┐ ◀── cola
              │ A │─────────────▶│ C │──▶ null
              └───┘              └───┘
```

#### Caso 3: Eliminar la cola

```
Antes:
  cabeza ──▶ ┌───┐     ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │────▶│ C │──▶ null
              └───┘     └───┘     └───┘

Después:  anterior.siguiente = null, cola = anterior
  cabeza ──▶ ┌───┐     ┌───┐ ◀── cola
              │ A │────▶│ B │──▶ null
              └───┘     └───┘
```

**¿Por qué eliminar la cola requiere recorrer la lista?** En una lista simplemente enlazada, cada nodo solo conoce al siguiente, no al anterior. Para eliminar la cola necesitamos actualizar el `siguiente` del nodo **anterior** a `null`, y la única forma de llegar a él es recorrer desde la cabeza hasta encontrar el nodo cuyo `siguiente` es la cola.

### Complejidad de las operaciones nuevas

| Método | Tiempo | Espacio | Justificación |
|--------|--------|---------|---------------|
| buscar | O(n) | O(1) | Recorre hasta encontrar o llegar al final |
| insertarDespuesDe | O(n) | O(1) | Recorre hasta el nodo que cumple, inserta en O(1) |
| eliminar (cabeza) | O(1) | O(1) | Solo cambia la referencia de cabeza |
| eliminar (intermedio/cola) | O(n) | O(1) | Necesita encontrar el nodo anterior |

## MiniReto 4: Patitas v0.1 — historiales completos

### Tabla comparativa: ListaEnlazada vs Arreglo

| Operación | ListaEnlazada | Arreglo | Cuándo gana la lista |
|-----------|---------------|---------|----------------------|
| Agregar al final | O(1) con cola | O(1) amortizado | Siempre constante, sin redimensión |
| Agregar al inicio | O(1) | O(n) | No desplaza elementos |
| Eliminar al inicio | O(1) | O(n) | No desplaza elementos |
| Buscar por valor | O(n) | O(n) | Igual — ambos recorren |
| Acceso por índice | O(n) | O(1) | Pierde — no hay acceso directo |

**Conclusión**: la lista enlazada gana cuando las operaciones frecuentes son insertar/eliminar al inicio o en posiciones conocidas. El arreglo gana cuando necesitamos acceso aleatorio por índice. Para historiales clínicos (agregar al final cronológicamente, recorrer completo, buscar por condición), ambos funcionan bien, pero la lista nos enseña cómo funcionan las referencias y la memoria.

## MiniReto 5: La sala de espera — una cola de turnos

### Diagrama de la cola con frente y final

#### Después de encolar Lola, Toby, Mía

```
  frente ──▶ ┌──────┐     ┌──────┐     ┌──────┐ ◀── final
              │ Lola │────▶│ Toby │────▶│ Mía  │──▶ null
              └──────┘     └──────┘     └──────┘
  cantidad = 3
```

#### Después de desencolar una vez (sale Lola — FIFO)

```
  frente ──▶ ┌──────┐     ┌──────┐ ◀── final
              │ Toby │────▶│ Mía  │──▶ null
              └──────┘     └──────┘
  cantidad = 2
  Devuelve: Lola (el primero que llegó)
```

### Medición: Cola con nodos vs Array con push/shift (100.000 turnos)

| Implementación | Tiempo |
|----------------|--------|
| Cola (nodos) | ~13 ms |
| Array (push+shift) | ~1.569 s |

**121× más rápido con nodos.**

### Complejidades comparadas

| Operación | Cola (nodos) | Array |
|-----------|-------------|-------|
| encolar | O(1) | O(1) push |
| desencolar | O(1) | O(n) shift |
| verFrente | O(1) | O(1) arr[0] |
| estaVacia | O(1) | O(1) .length |
| tamanio | O(1) | O(1) .length |

**¿Por qué `shift()` es O(n)?** Porque después de sacar el primer elemento, JavaScript mueve TODOS los demás una posición hacia adelante. Con nodos, desencolar solo cambia la referencia del frente: O(1).

## MiniReto 6: Urgencias primero — cálculo manual

### Datos de la mañana del sábado

| Hora  | Mascota | Tipo     | Motivo                    |
|-------|---------|----------|---------------------------|
| 8:00  | Toby    | General  | Control de vacunas        |
| 8:05  | Max     | General  | Revisión de piel          |
| 8:10  | Luna    | Urgencia | Intoxicación              |
| 8:20  | Simón   | General  | Corte de uñas             |
| 8:25  | Kira    | Urgencia | Herida en pata            |
| 8:40  | Nala    | General  | Desparasitación           |
| 9:00  | Rocky   | Urgencia | Dificultad para respirar  |

### Traza manual (1 consultorio, 20 min por atención)

**Regla**: urgencias antes que generales; dentro de cada tipo, orden de llegada. Solo se atiende a quien ya llegó.

| Turno | Hora atención | Mascota | Tipo     | En espera al momento                          | Razón                                    |
|-------|---------------|---------|----------|-----------------------------------------------|------------------------------------------|
| 1     | 8:00          | Toby    | General  | Solo Toby                                     | Único en la sala, consultorio libre      |
| 2     | 8:20          | Luna    | Urgencia | Max(G), Luna(U), Simón(G, justo llega)        | Luna es urgencia, prioridad sobre Max    |
| 3     | 8:40          | Kira    | Urgencia | Max(G), Simón(G), Kira(U), Nala(G, justo llega) | Kira es urgencia                      |
| 4     | 9:00          | Rocky   | Urgencia | Max(G), Simón(G), Nala(G), Rocky(U, justo llega) | Rocky es urgencia                     |
| 5     | 9:20          | Max     | General  | Max(G), Simón(G), Nala(G)                     | Sin urgencias, Max llegó primero (8:05)  |
| 6     | 9:40          | Simón   | General  | Simón(G), Nala(G)                              | Simón llegó antes (8:20)                 |
| 7     | 10:00         | Nala    | General  | Nala(G)                                        | Última                                   |

### Tiempos de espera

| Mascota | Llegada | Atención | Espera (min) | Tipo     |
|---------|---------|----------|--------------|----------|
| Toby    | 8:00    | 8:00     | 0            | General  |
| Luna    | 8:10    | 8:20     | 10           | Urgencia |
| Kira    | 8:25    | 8:40     | 15           | Urgencia |
| Rocky   | 9:00    | 9:00     | 0            | Urgencia |
| Max     | 8:05    | 9:20     | 75           | General  |
| Simón   | 8:20    | 9:40     | 80           | General  |
| Nala    | 8:40    | 10:00    | 80           | General  |

### Promedios

- **Urgencias**: (10 + 15 + 0) / 3 = **8.33 min**
- **Generales**: (0 + 75 + 80 + 80) / 4 = **58.75 min**

## MiniReto 7: Deshacer y rehacer — la pila

### Decisión de diseño: ¿nodos o arreglo?

Se usa **nodos** (reutilizando `Nodo.js`). `Array.pop()` es O(1) amortizado, pero con nodos mantenemos consistencia con Cola y el resto del motor. Todas las operaciones de Pila son O(1) porque siempre operamos sobre el tope (inicio de la lista).

### Patrón de acciones reversibles

Cada acción se guarda como un objeto `{tipo, mascota, atencion}` que describe qué se hizo. Para deshacer, se invierte: `agregar` → se elimina, `eliminar` → se re-agrega (por eso guardamos el dato eliminado). Rehacer re-aplica la acción original.

**Regla clave**: cualquier acción nueva vacía la pila de rehacer — igual que Ctrl+Z/Ctrl+Y en cualquier editor.

### Traza de la secuencia de 8 pasos (mascota: Luna)

| Paso | Acción | Historial | Pila deshacer (tope→) | Pila rehacer (tope→) |
|------|--------|-----------|-----------------------|----------------------|
| 1 | agregar A | [A] | [agregar(A)] | [] |
| 2 | agregar B | [A, B] | [agregar(B), agregar(A)] | [] |
| 3 | eliminar A | [B] | [eliminar(A), agregar(B), agregar(A)] | [] |
| 4 | deshacer | [B, A] | [agregar(B), agregar(A)] | [eliminar(A)] |
| 5 | deshacer | [A] | [agregar(A)] | [agregar(B), eliminar(A)] |
| 6 | rehacer | [A, B] | [agregar(B), agregar(A)] | [eliminar(A)] |
| 7 | agregar C | [A, B, C] | [agregar(C), agregar(B), agregar(A)] | [] ← vaciada |
| 8 | rehacer | [A, B, C] | sin cambio | [] ← vacía, no hace nada |

### Verificaciones

- ✓ Todas las operaciones de Pila son O(1) (operar sobre tope = cambio de referencia)
- ✓ Deshacer revierte exactamente la última acción
- ✓ Rehacer la vuelve a aplicar
- ✓ Después de acción nueva (paso 7), rehacer no tiene efecto (paso 8)
- ✓ Deshacer/rehacer con pila vacía retorna null, sin errores

---

## MiniReto 8: Patitas v0.2, la recepción completa

### Qué integra la simulación

`node src/simulacion.js` usa las seis piezas del motor juntas: `Recepcion` (dos `Cola`) decide quién pasa; `Editor` guarda cada atención en el historial de su mascota (`RegistroClinico` con una `ListaEnlazada` por mascota) y deja cada acción en una `Pila` para poder deshacer.

### Tabla de estructuras del motor

| Estructura | Principio | Uso en Patitas | Operaciones y complejidad |
|---|---|---|---|
| `Nodo` | Secuencial (pieza base) | Guarda un dato y la referencia al siguiente | Crear: O(1) |
| `ListaEnlazada` | Secuencial | Historial clínico de cada mascota | `agregarAlInicio`, `agregarAlFinal`: O(1) (guarda cabeza y cola). `buscar`, `eliminar`, `insertarDespuesDe`, `recorrer`: O(n). `obtenerTamanio`, `estaVacia`: O(1) |
| `Cola` | FIFO (el primero en llegar es el primero en salir) | Sala de espera: una cola de urgencias y una de generales | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio`: O(1) |
| `Pila` | LIFO (el último en entrar es el primero en salir) | Pilas de deshacer y de rehacer del `Editor` | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`: O(1) |
| `RegistroClinico` | Índice por mascota (`Map`) | Una lista enlazada por mascota | Buscar el historial de una mascota: O(1) en promedio. Registrar: O(1) |
| `Recepcion` | Dos FIFO con prioridad | Las urgencias se llaman antes que los generales | `registrarLlegada`, `llamarSiguiente`, `hayPacientes`: O(1) |
| `Editor` | LIFO sobre acciones | Agregar, eliminar, deshacer y rehacer atenciones | `agregar`: O(1) para registrar, más vaciar la pila de rehacer, O(r) con r acciones pendientes de rehacer. `eliminar`: O(n), busca en la lista. `deshacer` de un agregar: O(n), porque busca la atención para quitarla. `deshacer` de un eliminar: O(1), la vuelve a agregar al final. `rehacer`: O(1) si re-agrega y O(n) si re-elimina |

Cálculo: las operaciones de `Cola` y `Pila` solo cambian una o dos referencias, por eso no dependen de cuántos elementos haya. Las de `ListaEnlazada` que buscan tienen que caminar nodo por nodo desde la cabeza.

### El error de recepción que se simula

Kira (urgencia) es atendida y la recepcionista anota su atención en el historial de **Luna** por equivocación.

| Paso | Acción | Historial de Luna | Historial de Kira | Pila de deshacer (tope →) |
|---|---|---|---|---|
| 1 | Se atiende a Luna y se registra | [Luna] | (vacío) | [agregar Luna] |
| 2 | Se atiende a Kira y se anota **mal** en Luna | [Luna, **Kira**] | (vacío) | [agregar Kira→Luna, agregar Luna] |
| 3 | Se detecta: el historial de Luna tiene una atención cuya mascota no es Luna | [Luna, Kira] | (vacío) | igual |
| 4 | `deshacer()` | [Luna] | (vacío) | [agregar Luna] |
| 5 | Se registra bien la atención de Kira | [Luna] | [Kira] | [agregar Kira, agregar Luna] |

La detección es una búsqueda en la lista de Luna con la condición "esta atención es de otra mascota" (`buscarAtencionAjena`). Se hace antes de deshacer para no deshacer a ciegas.

### Cálculo manual de la mañana (sigue siendo el del MR6)

Con un consultorio y 20 minutos por atención, el orden es Toby, Luna, Kira, Rocky, Max, Simón, Nala. Las esperas son 0, 10, 15, 0, 75, 80 y 80 minutos. La simulación del MR8 no cambia esos números: las primeras 28 líneas de su salida son idénticas a las del MR6.

### Casos borde de la simulación

| Caso | Qué pasa |
|---|---|
| Llamar al siguiente con la sala vacía | `llamarSiguienteSeguro()` imprime "Sala vacía" y devuelve `null`, sin error |
| Deshacer con la pila vacía | `Editor.deshacer()` devuelve `null`, sin error (MR7) |
| Una mascota con una sola atención | Su historial tiene un elemento |

### Verificaciones

- `node src/simulacion.js` termina sin errores (exit 0).
- Las siete atenciones quedan en el historial de su mascota y ningún historial tiene una atención ajena.
- `node pruebas/recepcion.js`: 6 de 6 casos.
- Las pruebas anteriores (`nodos`, `lista`, `casos-borde`, `cola`, `editor`) siguen pasando.

## MiniReto 9: El catálogo de servicios anidado

### Diseño previo a la implementación

Una categoría tiene `nombre`, `servicios` y `subcategorias`. Cada subcategoría tiene la misma forma: podemos resolver el mismo problema sobre un árbol más pequeño.

| Función | Caso base implícito | Reducción | Combinación |
|---|---|---|---|
| `contarServicios(categoria)` | Sin subcategorías, devuelve la cantidad de servicios propios | Llamar a la función sobre cada subcategoría con `for...of` | Sumar los resultados a los servicios propios |
| `listarCatalogo(categoria, nivel = 0)` | Sin subcategorías, imprime solo la categoría y sus servicios | Visitar cada subcategoría con `nivel + 1` | Imprimir en orden: categoría, servicios propios y cada rama; no necesita devolver un valor |
| `profundidad(categoria)` | Sin subcategorías, devuelve 1 | Calcular la profundidad de cada subcategoría | Devolver 1 más la mayor profundidad hija (inicialmente 0) |

El caso base es implícito porque el `for...of` no entra si `subcategorias` está vacío. La raíz cuenta como un nivel: el catálogo original tiene 3; al agregar Oftalmología dentro de Especializada tiene 4. Los servicios no cuentan como niveles de categorías.

Para listar usamos dos espacios por nivel con `" ".repeat(nivel * 2)` y los servicios un paso más adentro que su categoría. No hay ciclos con una profundidad fija.

### Traza de la pila: contarServicios sobre Cirugías

```text
contarServicios(Cirugías)          total = 0; queda esperando a sus hijas
  contarServicios(Esterilización) total = 2; sin hijas, retorna 2
contarServicios(Cirugías)          retoma: total = 0 + 2
  contarServicios(Limpieza dental) total = 1; sin hijas, retorna 1
contarServicios(Cirugías)          retoma: total = 2 + 1; retorna 3
```

Cada hija termina y sale de la pila antes de visitar la siguiente. La llamada de Cirugías conserva su acumulador mientras espera.

### Comprobaciones previstas

- Catálogo original: 9 servicios, profundidad 3 y listado completo con precios.
- Copia con Oftalmología y un servicio: 10 servicios, profundidad 4 y listado con la nueva rama, usando las mismas funciones.
- Categoría hoja: contar sus servicios, imprimirlos y devolver profundidad 1.
- La ampliación de prueba no modifica el catálogo original.

### Evidencia de ejecución

- RED: `node --test pruebas/catalogo.js` falló con `MODULE_NOT_FOUND` antes de crear el módulo.
- GREEN: los 6 tests de MR9 pasaron, incluida la salida exacta del programa, stderr vacío y exit 0.
- Los 6 scripts de pruebas anteriores terminaron con exit 0 y sin verificaciones negativas en su salida.
- `node src/simulacion.js` terminó con exit 0 y confirmó las siete atenciones en sus historiales correctos.
- Revisión del código: aprobada por el usuario. Sustentación omitida al solicitar commit y push.

## MiniReto 10: Buscar, rutas, paquete y rangos

### Diseño previo a la implementación

| Función | Caso base implícito | Reducción | Combinación |
|---|---|---|---|
| `buscarServicio(categoria, nombre)` | Sin coincidencia ni subcategorías, devuelve `null` | Revisar servicios propios y luego cada subcategoría | Retorno anticipado: devuelve el primer servicio hallado |
| `rutaDeServicio(categoria, nombre)` | Sin coincidencia, devuelve `null` | Pedir la ruta a cada subcategoría | Anteponer el nombre de la categoría a la ruta de la hija |
| `precioPaquete(categoria)` | Categoría vacía suma 0 | `sumarPrecios` recorre cada subcategoría | Sumar todo sin descuento y aplicar 10% una sola vez |
| `serviciosEnRango(categoria, minimo, maximo)` | Sin servicios en rango, `[]` | Filtrar propios y recorrer cada subcategoría | Concatenar los resultados; límites inclusivos |

### Por qué el descuento va una sola vez

Si cada categoría aplicara 10% a su resultado, el descuento se repetiría por nivel. En Cirugías:

```text
Esterilización: 630000 * 0.9 = 567000
Limpieza dental: 150000 * 0.9 = 135000
Cirugías: (567000 + 135000) * 0.9 = 631800   ← incorrecto
Correcto: (630000 + 150000) * 0.9 = 780000 * 0.9 = 702000
```

Por eso `sumarPrecios` suma sin descuento y `precioPaquete` descuenta al final. Catálogo completo: 1300000 → 1170000.

### Comprobaciones del reto

Los ejemplos se ejecutan directamente desde Node.js, sin agregar archivos de pruebas de MR10:

- Búsqueda y ruta de Consulta general y Gata; Peluquería devuelve `null`.
- Paquete de Cirugías: 702000, con el descuento aplicado una sola vez.
- Rango 80000–150000: cinco servicios; rango sin coincidencias: `[]`.
- Categoría vacía: búsqueda y ruta devuelven `null`, paquete 0 y rango `[]`.
- Salida de `node src/catalogo.js` idéntica a la versión anterior.

| Función | Primer nivel | Nivel profundo | Sin coincidencia o categoría vacía |
|---|---|---|---|
| `buscarServicio` | Consulta general: 60000 | Gata: 280000 | Peluquería: `null` |
| `rutaDeServicio` | Patitas → Consultas → Consulta general | Patitas → Cirugías → Esterilización → Gata | Peluquería: `null` |
| `precioPaquete` | Consultas: 351000 | Esterilización: 567000 | Categoría vacía: 0 |
| `serviciosEnRango` | 60000–60000: Consulta general | 280000–280000: Gata | 1–2: `[]` |

`precioPaquete` recibe una categoría, no un nombre de servicio: se comprueba una categoría vacía, sin inventar un contrato para categorías inexistentes.

### Evidencia de ejecución

- Los ejemplos del reto se verificaron con llamadas directas desde Node.js y finalizaron con exit 0.
- `node --test pruebas/catalogo.js`: seis pruebas anteriores de MR9 aprobadas, cero fallos.
- Las seis pruebas automatizadas que se habían agregado para MR10 se retiraron por indicación del usuario: no forman parte del entregable pedido. El registro anterior de 12 pruebas correspondía a ese estado previo, no al actual.
- El usuario solicitó preparar el commit local después de verificar instrucciones, objetivo, requisitos y criterios. Sustentación no realizada. El push queda pendiente de autorización.

## MiniReto 11: El historial, de forma recursiva

### Diseño

Una lista enlazada es un nodo seguido de otra lista más pequeña. Los cuatro métodos son aditivos en `ListaEnlazada`; no cambian los existentes, `Nodo` ni `RegistroClinico`. Cada uno delega en una función auxiliar local (no exportada) que recibe un nodo.

| Método | Caso base (`nodo === null`) | Paso recursivo |
|---|---|---|
| `tamanioRecursivo()` | 0 | `1 + contarDesde(nodo.siguiente)` |
| `costoTotalRecursivo()` | 0 | `nodo.dato.costo + sumarCostosDesde(nodo.siguiente)` |
| `buscarRecursivo(condicion)` | `null` | Devuelve `nodo.dato` si cumple; si no, sigue con `nodo.siguiente` |
| `imprimirAlReves()` | No imprime nada | Recurre primero con `nodo.siguiente` y luego hace `console.log(nodo.dato)` |

`imprimirAlReves()` imprime cada objeto de atención con `console.log(nodo.dato)`, del último nodo de la lista al primero. Como el historial se arma con `agregarAlFinal`, eso equivale a de la más reciente a la más antigua. No hay formato propio.

### Por qué la pila de llamadas invierte el orden

El `console.log` está después de la llamada recursiva. Con Lola (A = 02/02, B = 15/03, C = 20/05):

```text
imprimirDesde(A)            baja; A queda esperando en la pila
  imprimirDesde(B)          baja; B queda esperando
    imprimirDesde(C)        baja; C queda esperando
      imprimirDesde(null)   caso base: retorna sin imprimir
    imprimirDesde(C)        retoma e imprime C (20/05)
  imprimirDesde(B)          retoma e imprime B (15/03)
imprimirDesde(A)            retoma e imprime A (02/02)
```

Cada llamada pendiente es un marco en la pila: guarda "su" nodo hasta que la llamada siguiente termina. Al volver, los marcos salen en orden LIFO, el último en entrar es el primero en imprimir. Es el trabajo de una pila explícita, pero hecho por la pila de llamadas, sin arreglos ni pilas propias.

### Comparación con las versiones iterativas

Con los historiales reales de `src/reporte.js` (Lola, Toby y Mía), verificados desde Node sin agregar archivos de pruebas:

| Comprobación | Referencia iterativa | Resultado |
|---|---|---|
| `tamanioRecursivo()` | `obtenerTamanio()` | Igual en las 3 mascotas |
| `costoTotalRecursivo()` | Acumulación de `a.costo` con `recorrer` | Igual en las 3 mascotas |
| `buscarRecursivo(vacunación)` | `buscar(vacunación)` | Mismo objeto |
| `buscarRecursivo(sin coincidencia)` | `buscar(sin coincidencia)` | Ambos `null` |
| `imprimirAlReves()` | `aArreglo()` invertido | Mismos objetos, en orden inverso; la lista no cambia |
| Lista vacía | n/a | 0, 0, `null` y sin salida |

Nota: `obtenerTamanio()` devuelve el contador `tamanio`; no recorre nada y es O(1). Para comparar un recorrido contado se usa el análisis de `contarDesde` frente a un `while` equivalente (O(n) tiempo, O(1) memoria).

### Desbordamiento con 100.000 atenciones

Se creó una lista con 100000 atenciones y se ejecutó `tamanioRecursivo()` en un proceso hijo aislado:

```text
RangeError: Maximum call stack size exceeded
```

Causa: la recursión mantiene un marco por nodo pendiente, porque cada llamada espera el resultado de la siguiente para sumar 1. La profundidad es n y la memoria de pila es O(n). La pila de llamadas tiene un tamaño máximo fijo; con 100000 nodos se superó. El `while` no tiene ese límite porque usa un contador y un puntero (O(1)). No se buscó el límite exacto.

### Tabla de complejidad

| Operación | Iterativa: tiempo | Iterativa: memoria | Recursiva: tiempo | Recursiva: memoria |
|---|---|---|---|---|
| Tamaño | O(1) con `obtenerTamanio()` (contador); O(n) si se cuenta con `while` | O(1) | O(n) | O(n) pila |
| Costo total | O(n) con `recorrer` | O(1) | O(n) | O(n) pila |
| Buscar | O(n) con `buscar` | O(1) | O(n) | O(n) pila |
| Imprimir al revés | O(n) con arreglo auxiliar (`aArreglo()` y recorrer al revés); O(n²) con punteros y sin estructuras | O(n) con arreglo; O(1) con punteros | O(n) | O(n) pila |

En `buscarRecursivo` el peor caso (sin coincidencia o última) recorre n nodos; con coincidencia temprana se detiene antes. Para imprimir al revés no existe un método iterativo en el motor: la fila es la base teórica, no una comparación medida.

### Versión oficial por operación

| Operación | Oficial | Justificación |
|---|---|---|
| Tamaño | `obtenerTamanio()` (contador almacenado) | O(1) y sin riesgo de pila; `tamanioRecursivo()` es un ejercicio y falló con 100000 nodos |
| Costo total | Iterativa con `recorrer` | Mismo O(n) tiempo, O(1) memoria y sin límite de pila |
| Buscar | `buscar` (iterativa) | Mismo resultado con memoria constante |
| Imprimir al revés | `imprimirAlReves()` (recursiva) | Evita arreglo o pila propia y es breve; solo es adecuada para historiales pequeños, porque su profundidad también es n. Con historiales muy largos habría que cambiar de enfoque |

Los métodos recursivos quedan disponibles, pero no sustituyen a los existentes.

### Evidencia de ejecución

- RED: antes de cambiar `ListaEnlazada.js`, la comprobación falló en las cuatro operaciones con `is not a function` (16 verificaciones fallidas; solo la estructura intacta pasó).
- GREEN: las 17 verificaciones pasaron, incluida la lista vacía. La comprobación se ejecutó desde un archivo temporal, sin generar archivos de pruebas en el repositorio.
- Desbordamiento: `RangeError: Maximum call stack size exceeded` (proceso hijo, exit 0, stderr vacío).
- Los 6 scripts de `pruebas/`, `node src/reporte.js`, `node src/simulacion.js` y `node src/catalogo.js` terminaron con exit 0 y stderr vacío. `node --test pruebas/catalogo.js`: 6 pruebas, 0 fallos. La salida "Error detectado" de la simulación es parte del escenario.
- No se agregaron archivos de pruebas de MR11.
- El usuario solicitó crear el commit local. Sustentación no realizada; se retiraron los comentarios temporales de MR11. El push queda pendiente.

## MiniReto 12: Patitas v1.0 — lanzamiento

### Objetivo

Mostrar el motor completo con un solo comando y dejar documentación suficiente para que otro desarrollador continúe el proyecto.

### Cambios realizados

#### T1 — Reorganización de módulos

`src/` se dividió en dos subcarpetas con responsabilidades claras:

```
src/
├── estructuras/   # Nodo, ListaEnlazada, Cola, Pila
└── dominio/       # RegistroClinico, Recepcion, Editor, catalogo
```

Todos los `require()` en `src/` y `pruebas/` se actualizaron. Criterio de división: las estructuras genéricas (no saben nada de veterinaria) van en `estructuras/`; las clases que modelan conceptos del negocio van en `dominio/`. Esta separación sigue el principio de responsabilidad única y facilita reutilizar las estructuras en otro proyecto sin arrastrar lógica de Patitas.

#### T2 — pruebas/todo.js

24 pruebas con `node:test` + `assert/strict`, al menos un caso normal y uno borde por cada estructura:

| Estructura | Casos normales | Casos borde |
|---|---|---|
| Nodo | guarda dato y siguiente | dato null |
| ListaEnlazada | orden y tamaño al agregar al final | eliminar en vacía; eliminar único nodo |
| Cola | FIFO respeta llegada | desencolar en vacía |
| Pila | LIFO — último en salir primero | desapilar en vacía |
| RegistroClinico | historiales separados por mascota | mascota inexistente → null |
| Recepcion | urgencias antes que generales | sala vacía → null |
| Editor | deshacer revierte; rehacer restaura | deshacer en vacía; acción nueva vacía rehacer |
| Catálogo | buscar servicio anidado; paquete; rango | servicio inexistente; categoría vacía; sin rango |

Resultado: 24/24 OK, exit 0.

#### T3 — demo.js

Archivo raíz que corre el motor completo sin argumentos:

```
node demo.js
```

Cinco secciones numeradas con encabezados visuales:

1. **Catálogo y jerarquía** — `listarCatalogo`, `contarServicios`, `profundidad`
2. **Simulación de la mañana** — 7 pacientes, urgencias primero, tabla con llegada/atención/espera y promedios
3. **Corrección con deshacer/rehacer** — error de recepción detectado y revertido; demo de rehacer
4. **Historiales finales** — una línea por atención de cada mascota
5. **Búsqueda de servicio** — `buscarServicio`, `rutaDeServicio`, `precioPaquete` sobre 5 ejemplos

`node demo.js` termina con exit 0 y sin stderr.

#### T4 — README como documentación de producto

README reescrito con:
- Descripción del motor y contexto del proyecto
- Inicio rápido (clone + node demo.js)
- Tabla de capacidades
- Árbol de directorios completo
- Tabla de comandos
- Descripción de cada estructura de datos
- Tabla completa de complejidades (tiempo y memoria) para cada operación

### Resumen de los 12 retos y estructura elegida

| MR | Título | Estructura central | Decisión clave |
|---|---|---|---|
| 1 | La consulta cero | Nodo | `dato + siguiente`; demostrar el enlace perdido |
| 2 | Historial como lista | ListaEnlazada | Puntero `cola` propio → inserción O(1) en ambos extremos |
| 3 | Buscar, insertar, eliminar | ListaEnlazada | Guardar `anterior` para eliminar sin recorrer dos veces |
| 4 | Registro clínico | RegistroClinico + Map | `Map<mascota, ListaEnlazada>` → acceso O(1) por clave |
| 5 | Cola de turnos | Cola | Nodos en vez de Array: `desencolar` O(1) vs O(n) de `shift()` |
| 6 | Urgencias primero | Recepcion | Dos colas internas; `llamarSiguiente` vacía urgencias antes |
| 7 | Deshacer y rehacer | Pila | Dos pilas de acciones reversibles; acción nueva vacía rehacer |
| 8 | Simulación v0.2 | Editor + Recepcion | Integración: error de recepción corregido con `deshacer()` |
| 9 | Catálogo recursivo | Árbol de categorías | `contarServicios`, `listarCatalogo`, `profundidad` — caso base implícito en `for...of` vacío |
| 10 | Buscar, rutas, paquete | Catálogo | `buscarServicio`, `rutaDeServicio`, `precioPaquete` — descuento único al final para no repetirlo por nivel |
| 11 | Historial recursivo | ListaEnlazada | Cuatro métodos recursivos añadidos; `imprimirAlReves` usa la pila de llamadas; versiones iterativas siguen siendo las oficiales |
| 12 | Lanzamiento v1.0 | Todo el motor | Reorganización estructuras/dominio, `demo.js`, `pruebas/todo.js`, README con tabla de complejidades |

### Justificación de las estructuras elegidas

**Lista enlazada** sobre Array para los historiales: inserción en cola O(1) con puntero `cola` propio. Array necesita reasignación interna al crecer. La búsqueda es O(n) en ambas, pero la lista no tiene índice y no lo necesita: siempre se busca por condición.

**Cola con nodos** sobre Array: `desencolar` es O(1) con un puntero `frente`; `Array.shift()` mueve todos los elementos (O(n)). El benchmark de MR5 confirmó la diferencia con 100.000 turnos.

**Pila con nodos** sobre Array: `pop()` de Array también es O(1), pero usar nodos mantiene consistencia con Cola (misma base `Nodo`) y hace explícito el principio LIFO en la implementación.

**Map para RegistroClinico** sobre búsqueda lineal: acceso O(1) por mascota. Con una lista de mascotas el acceso sería O(m) donde m = número de mascotas.

**Árbol de objetos planos** para el catálogo: cada categoría tiene `nombre`, `servicios[]` y `subcategorias[]`. La recursión es natural porque cada subcategoría tiene la misma forma. No se usó una clase `Categoria` porque los objetos literales son suficientes y más legibles en este contexto.

### Evidencia de ejecución

- `node demo.js`: exit 0, stderr vacío, 5 secciones completas.
- `node --test pruebas/todo.js`: 24 pruebas, 0 fallos.
- `node --test pruebas/catalogo.js`: 6 pruebas, 0 fallos.
- Todos los scripts de `pruebas/` y `src/` preexistentes: exit 0, comportamiento sin cambios.
- Commits: 4 commits de MR12 en `master` (reorganización, pruebas, demo, README).
