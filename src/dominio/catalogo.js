const catalogo = {
  nombre: 'Patitas',
  servicios: [],
  subcategorias: [
    {
      nombre: 'Consultas',
      servicios: [
        { nombre: 'Consulta general', precio: 60000 },
        { nombre: 'Consulta a domicilio', precio: 90000 },
      ],
      subcategorias: [
        {
          nombre: 'Especializada',
          servicios: [
            { nombre: 'Dermatología', precio: 110000 },
            { nombre: 'Cardiología', precio: 130000 },
          ],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Cirugías',
      servicios: [],
      subcategorias: [
        {
          nombre: 'Esterilización',
          servicios: [
            { nombre: 'Gata', precio: 280000 },
            { nombre: 'Perra', precio: 350000 },
          ],
          subcategorias: [],
        },
        {
          nombre: 'Limpieza dental',
          servicios: [{ nombre: 'Con anestesia', precio: 150000 }],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Vacunas',
      servicios: [
        { nombre: 'Rabia', precio: 45000 },
        { nombre: 'Triple felina', precio: 85000 },
      ],
      subcategorias: [],
    },
  ],
};

function contarServicios(categoria) {
  let total = categoria.servicios.length;
  for (const subcategoria of categoria.subcategorias) {
    total += contarServicios(subcategoria);
  }
  return total;
}

function listarCatalogo(categoria, nivel = 0) {
  const sangria = ' '.repeat(nivel * 2);
  console.log(`${sangria}${categoria.nombre}`);
  for (const servicio of categoria.servicios) {
    console.log(`${sangria}  ${servicio.nombre}: $${servicio.precio}`);
  }
  for (const subcategoria of categoria.subcategorias) {
    listarCatalogo(subcategoria, nivel + 1);
  }
}

function profundidad(categoria) {
  let mayorProfundidad = 0;
  for (const subcategoria of categoria.subcategorias) {
    mayorProfundidad = Math.max(mayorProfundidad, profundidad(subcategoria));
  }
  return 1 + mayorProfundidad;
}

// MR10: caso base implícito: sin servicio coincidente ni subcategorías, el for...of no entra y devuelve null.
// MR10: retorno anticipado: apenas aparece el servicio se devuelve; no se revisan servicios ni ramas posteriores.
function buscarServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) return servicio;
  }
  for (const subcategoria of categoria.subcategorias) {
    const encontrado = buscarServicio(subcategoria, nombre);
    if (encontrado !== null) return encontrado;
  }
  return null;
}

// MR10: la ruta se construye al volver de la recursión: cada categoría antepone su nombre a la ruta de su hija.
// MR10: el arreglo es nuevo en cada llamada, así que quien lo reciba no puede alterar el catálogo.
function rutaDeServicio(categoria, nombre) {
  for (const servicio of categoria.servicios) {
    if (servicio.nombre === nombre) return [categoria.nombre, servicio.nombre];
  }
  for (const subcategoria of categoria.subcategorias) {
    const ruta = rutaDeServicio(subcategoria, nombre);
    if (ruta !== null) return [categoria.nombre, ...ruta];
  }
  return null;
}

// MR10: auxiliar recursiva: suma precios sin descuento; el descuento no puede aplicarse aquí o se repetiría por nivel.
function sumarPrecios(categoria) {
  let total = 0;
  for (const servicio of categoria.servicios) {
    total += servicio.precio;
  }
  for (const subcategoria of categoria.subcategorias) {
    total += sumarPrecios(subcategoria);
  }
  return total;
}

// MR10: cobrar nueve décimos equivale a descontar 10% una sola vez sobre la suma final.
function precioPaquete(categoria) {
  return (sumarPrecios(categoria) * 9) / 10;
}

// MR10: los límites son inclusivos y se filtra en cualquier profundidad; el orden es propios y luego cada rama.
function serviciosEnRango(categoria, minimo, maximo) {
  const resultado = [];
  for (const servicio of categoria.servicios) {
    if (servicio.precio >= minimo && servicio.precio <= maximo) resultado.push(servicio);
  }
  for (const subcategoria of categoria.subcategorias) {
    resultado.push(...serviciosEnRango(subcategoria, minimo, maximo));
  }
  return resultado;
}

if (require.main === module) {
  listarCatalogo(catalogo);
  console.log(`Servicios: ${contarServicios(catalogo)}`);
  console.log(`Profundidad: ${profundidad(catalogo)}`);
}

module.exports = {
  catalogo, contarServicios, listarCatalogo, profundidad,
  buscarServicio, rutaDeServicio, precioPaquete, serviciosEnRango,
};
