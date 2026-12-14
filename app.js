const express = require('express');
const path = require('path');
const session = require('express-session');
const productos = require('./data/jsonStoreSync');

const app = express();
const PORT = process.env.PORT || 3000;

// Credenciales del administrador
const ADMIN_USER = 'admin';
const ADMIN_PASS = '1234';

// Configuración de motor de plantillas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares de archivos estáticos y lectura de formularios
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Configuración de sesiones
app.use(session({
  secret: 'camisetas-shop-secreto-2026',
  resave: false,
  saveUninitialized: false
}));

// Variables globales disponibles en todas las vistas EJS
app.use((req, res, next) => {
  res.locals.admin = Boolean(req.session.admin);
  res.locals.estilos = Array.from(productos.getDistinct('estilo'));
  res.locals.rutaActual = req.path;
  next();
});

// HU15: Middleware de protección para acciones exclusivas de administrador
function requiereAdmin(req, res, next) {
  if (req.session && req.session.admin) {
    return next();
  }
  return res.status(403).render('error', {
    titulo: 'Acceso denegado - CamisetasShop',
    mensaje: 'Debes iniciar sesión como administrador para realizar esta acción.'
  });
}

// HU1: Página de inicio (camisetas en oferta)
app.get('/', (req, res) => {
  const ofertas = productos.getAll().filter(c => c.oferta === true);
  res.render('index', {
    titulo: 'CamisetasShop - Ofertas',
    camisetas: ofertas
  });
});

// HU8: Página Sobre nosotros
app.get('/sobre-nosotros', (req, res) => {
  res.render('sobre-nosotros', {
    titulo: 'Sobre nosotros - CamisetasShop'
  });
});

// HU2 y HU3: Listado de camisetas por estilo con filtro opcional por color
app.get('/estilo/:estilo', (req, res) => {
  const estilo = req.params.estilo.toLowerCase();
  const camisetasEstilo = productos.getByEstilo(estilo);

  // HU9: Si no existen camisetas de ese estilo, mostramos error 404 claro
  if (camisetasEstilo.length === 0) {
    return res.status(404).render('error', {
      titulo: 'Estilo no encontrado - CamisetasShop',
      mensaje: `El estilo "${req.params.estilo}" no existe en nuestro catálogo.`
    });
  }

  // HU3: Colores únicos disponibles SOLO dentro de ese estilo
  const coloresDisponibles = Array.from(new Set(camisetasEstilo.map(c => c.color)));
  const colorSeleccionado = req.query.color || '';

  const camisetasFiltradas = colorSeleccionado
    ? camisetasEstilo.filter(c => c.color === colorSeleccionado)
    : camisetasEstilo;

  res.render('estilo', {
    titulo: `Estilo ${estilo} - CamisetasShop`,
    estilo,
    camisetas: camisetasFiltradas,
    colores: coloresDisponibles,
    colorSeleccionado
  });
});

// HU4, HU5, HU6, HU7: Ficha detalle de una camiseta
app.get('/camiseta/:id', (req, res) => {
  const camiseta = productos.getById(req.params.id);

  // HU9: Si la camiseta no existe, mostramos error 404 claro
  if (!camiseta) {
    return res.status(404).render('error', {
      titulo: 'Camiseta no encontrada - CamisetasShop',
      mensaje: 'La camiseta que buscas no existe o ha sido retirada del catálogo.'
    });
  }

  res.render('detalle', {
    titulo: `${camiseta.nombre} - CamisetasShop`,
    camiseta
  });
});

// HU10: Formulario de inicio de sesión
app.get('/login', (req, res) => {
  if (req.session.admin) {
    return res.redirect('/');
  }
  res.render('login', {
    titulo: 'Acceso administrador - CamisetasShop',
    error: false
  });
});

// HU10 y HU11: Procesar inicio de sesión y avisar si fallan las credenciales
app.post('/login', (req, res) => {
  const { usuario, password } = req.body;

  if (usuario === ADMIN_USER && password === ADMIN_PASS) {
    req.session.admin = true;
    return res.redirect('/');
  }

  res.status(401).render('login', {
    titulo: 'Acceso administrador - CamisetasShop',
    error: true
  });
});

// HU12: Cerrar sesión de administrador
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// HU13, HU14 y HU15: Eliminar camiseta (solo administrador autenticado) y volver a inicio
app.post('/camiseta/:id/eliminar', requiereAdmin, (req, res) => {
  productos.remove(req.params.id);
  res.redirect('/');
});

// HU9: Ruta no encontrada (404 general)
app.use((req, res) => {
  res.status(404).render('error', {
    titulo: 'Página no encontrada - CamisetasShop',
    mensaje: 'La página que intentas visitar no existe.'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});