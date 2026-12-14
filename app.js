const express = require('express');
const path = require('path');
const session = require('express-session');
const productos = require('./data/jsonStoreSync');

const app = express();
const PORT = process.env.PORT || 3000;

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

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});