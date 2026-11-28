const express = require('express');
const path = require('path');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const conversionRoutes = require('./routes/conversionRoutes');
const { notFoundHandler, globalErrorHandler } = require('./middlewares/errorHandler.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 1. Servir archivos estáticos compilados de React + Vite
const distPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(distPath));

// 2. Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/conversion', conversionRoutes);

// 3. Fallback para navegación SPA de React Router
app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
        return next();
    }
    res.sendFile(path.join(distPath, 'index.html'), (err) => {
        if (err) next(err);
    });
});

// 4. Middlewares de manejo de errores
app.use(notFoundHandler);
app.use(globalErrorHandler);

app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});