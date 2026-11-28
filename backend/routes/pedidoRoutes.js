const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');
const {
    validarPedido,
    validarConsultaPedidos,
    validarCambioEstado
} = require('../middlewares/validator');

// 1. CREAR PEDIDO (Con validación con express-validator y transacción en MySQL)
router.post('/', validarPedido, async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { nombreCliente, whatsapp, direccion, referencia, total, items } = req.body;

        const [pedidoResult] = await connection.query(
            'INSERT INTO pedidos (nombre_cliente, whatsapp, direccion, referencia, total, estado) VALUES (?, ?, ?, ?, ?, ?)',
            [nombreCliente, whatsapp, direccion, referencia || '', total, 'Pendiente']
        );

        const pedidoId = pedidoResult.insertId;

        for (const item of items) {
            await connection.query(
                'INSERT INTO detalle_pedidos (pedido_id, base, proteina, salsa, toppings, precio) VALUES (?, ?, ?, ?, ?, ?)',
                [pedidoId, item.base, item.proteina, item.salsa, item.toppings, item.precio]
            );
        }

        await connection.commit();
        res.status(201).json({ mensaje: '¡Pedido guardado con éxito!', idPedido: pedidoId });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
});

// 2. LISTAR PEDIDOS CON FILTROS Y PAGINACIÓN (Protegido con JWT, rol admin y validación de query)
router.get('/', verificarToken, esAdmin, validarConsultaPedidos, async (req, res, next) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const estado = req.query.estado; // Filtro opcional: ?estado=Pendiente
        const offset = (page - 1) * limit;

        let query = 'SELECT * FROM pedidos';
        let params = [];

        if (estado) {
            query += ' WHERE estado = ?';
            params.push(estado);
        }

        query += ' ORDER BY fecha_creacion DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [pedidos] = await pool.query(query, params);

        for (let pedido of pedidos) {
            const [items] = await pool.query('SELECT * FROM detalle_pedidos WHERE pedido_id = ?', [pedido.id]);
            pedido.items = items;
        }

        res.json({
            paginaActual: page,
            resultadosPorPagina: limit,
            datos: pedidos
        });
    } catch (error) {
        next(error);
    }
});

// 3. ACTUALIZAR ESTADO DEL PEDIDO (Protegido con JWT, rol admin y validación de params/query)
router.patch('/:id/estado', verificarToken, esAdmin, validarCambioEstado, async (req, res, next) => {
    try {
        const { id } = req.params;
        const { estado } = req.query;

        const [result] = await pool.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Pedido no encontrado' });
        }

        res.json({ mensaje: 'Estado actualizado correctamente' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;