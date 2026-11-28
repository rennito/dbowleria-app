const { body, param, query, validationResult } = require('express-validator');

const ESTADOS_VALIDOS = ['Pendiente', 'En Preparación', 'Entregado'];

// Middleware auxiliar para responder con 400 si hay errores de validación
const manejarErroresValidacion = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errores: errors.array() });
    }
    next();
};

// Validación al crear un pedido desde el cliente (POST /api/pedidos)
const validarPedido = [
    body('nombreCliente').notEmpty().withMessage('El nombre del cliente es obligatorio').trim(),
    body('whatsapp').isLength({ min: 10, max: 15 }).withMessage('El WhatsApp debe tener entre 10 y 15 dígitos'),
    body('direccion').notEmpty().withMessage('La dirección de entrega es obligatoria'),
    body('total').isFloat({ gt: 0 }).withMessage('El total debe ser mayor a 0'),
    body('items').isArray({ min: 1 }).withMessage('El pedido debe contener al menos un bowl'),
    manejarErroresValidacion
];

// Middleware de validación para ruta protegida GET /api/pedidos (filtros y paginación)
const validarConsultaPedidos = [
    query('page').optional().isInt({ min: 1 }).withMessage('El parámetro page debe ser un entero mayor a 0'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('El parámetro limit debe ser un entero entre 1 y 50'),
    query('estado')
        .optional({ values: 'falsy' })
        .isIn(ESTADOS_VALIDOS)
        .withMessage(`Filtro de estado inválido. Usa: ${ESTADOS_VALIDOS.join(', ')}`),
    manejarErroresValidacion
];

// Middleware de validación para ruta protegida PATCH /api/pedidos/:id/estado
const validarCambioEstado = [
    param('id').isInt({ gt: 0 }).withMessage('El ID del pedido debe ser un número entero válido'),
    query('estado')
        .notEmpty().withMessage('El parámetro estado es obligatorio')
        .isIn(ESTADOS_VALIDOS).withMessage(`Estado no válido. Usa: ${ESTADOS_VALIDOS.join(', ')}`),
    manejarErroresValidacion
];

module.exports = {
    validarPedido,
    validarConsultaPedidos,
    validarCambioEstado
};