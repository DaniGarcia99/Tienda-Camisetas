// data/productos.js
// CRUD síncrono y básico sobre productos.json

const fs = require('fs');
const path = require('path');

const ruta = path.join(__dirname, 'productos.json');

function leer() {
    if (!fs.existsSync(ruta)) return [];
    return JSON.parse(fs.readFileSync(ruta, 'utf-8'));
}

function guardar(datos) {
    fs.writeFileSync(
        ruta,
        JSON.stringify(datos, null, 2),
        'utf-8'
    );
}

// READ (todos)
function getAll() {
    return leer();
}

// READ (uno)
function getById(id) {
    return leer().find(item => item.id === Number(id)) || null;
}

// Valores únicos de un campo (devuelve un Set)
// Ejemplo: getDistinct('estilo')
function getDistinct(campo) {
    return new Set(
        leer().map(item => item[campo])
    );
}

// Todos los colores posibles del catálogo
function getColores() {
    return new Set(
        leer().map(item => item.color)
    );
}

// CREATE
function create(nuevo) {
    const datos = leer();

    const id = datos.length
        ? Math.max(...datos.map(i => i.id)) + 1
        : 1;

    const item = { id, ...nuevo };

    datos.push(item);
    guardar(datos);

    return item;
}

// UPDATE
function update(id, cambios) {
    const datos = leer();

    const i = datos.findIndex(
        item => item.id === Number(id)
    );

    if (i === -1) return null;

    datos[i] = {
        ...datos[i],
        ...cambios,
        id: datos[i].id
    };

    guardar(datos);

    return datos[i];
}

// DELETE
function remove(id) {
    const datos = leer();

    const filtrados = datos.filter(
        item => item.id !== Number(id)
    );

    if (filtrados.length === datos.length) {
        return false;
    }

    guardar(filtrados);

    return true;
}

  // Todas las camisetas de un estilo concreto
  function getByEstilo(estilo) {
    return leer().filter((item) => item.estilo === estilo);
  }

  // Todas las camisetas de un color concreto
  function getByColor(color) {
    return leer().filter((item) => item.color === color);
  }

module.exports = {
    getAll,
    getById,
    getDistinct,
    getColores,
    create,
    update,
    remove,
    getByEstilo,
    getByColor
};

/* ---------- Ejemplos de uso ----------

// app.js

const productos = require('./data/productos');

// Obtener todos los productos
const lista = productos.getAll();

// Obtener un producto por id
const producto = productos.getById(3);

// Obtener todos los colores disponibles
const colores = productos.getColores();

// Obtener todos los estilos disponibles
const estilos = productos.getDistinct('estilo');

// Crear un producto
const nuevoProducto = productos.create({
    nombre: 'Camiseta Básica',
    precio: 19.95,
    color: 'Azul',
    estilo: 'Casual'
});

// Actualizar un producto
const actualizado = productos.update(3, {
    precio: 24.95
});

// Eliminar un producto
const eliminado = productos.remove(5);

*/
