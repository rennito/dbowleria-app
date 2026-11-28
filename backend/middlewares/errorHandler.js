const notFoundHandler = (req, res, next) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.originalUrl}` });
};

const globalErrorHandler = (err, req, res, next) => {
    console.error('[ERROR LOG]:', err.stack);

    // Previene Error: Headers Already Sent
    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        error: err.message || 'Error interno del servidor en D’bowleria'
    });
};

module.exports = { notFoundHandler, globalErrorHandler };