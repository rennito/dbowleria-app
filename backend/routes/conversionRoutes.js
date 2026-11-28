const express = require('express');
const router = express.Router();

const MONEDAS_PERMITIDAS = ['USD', 'EUR'];

/**
 * GET /api/conversion?monto=250&moneda=USD
 * Consulta la API externa de Frankfurter para convertir un monto de MXN a USD o EUR.
 */
router.get('/', async (req, res, next) => {
    try {
        const monto = Number(req.query.monto);
        const moneda = (req.query.moneda || 'USD').toUpperCase();

        // 1. Validación de parámetros
        if (!Number.isFinite(monto) || monto <= 0) {
            return res.status(400).json({
                error: 'El parámetro "monto" es obligatorio y debe ser un número mayor a 0'
            });
        }

        if (!MONEDAS_PERMITIDAS.includes(moneda)) {
            return res.status(400).json({
                error: `Moneda destino no soportada. Valores permitidos: ${MONEDAS_PERMITIDAS.join(', ')}`
            });
        }

        // 2. Consumo de la API externa con timeout de 5 segundos
        const url = `https://api.frankfurter.app/latest?amount=${encodeURIComponent(monto)}&from=MXN&to=${encodeURIComponent(moneda)}`;
        const respuesta = await fetch(url, {
            signal: AbortSignal.timeout(5000)
        });

        if (!respuesta.ok) {
            return res.status(502).json({
                error: 'No se pudo obtener el tipo de cambio desde el servicio externo'
            });
        }

        // 3. Validación de la respuesta recibida
        const data = await respuesta.json();
        const montoConvertido = data?.rates?.[moneda];

        if (typeof montoConvertido !== 'number') {
            return res.status(502).json({
                error: 'Respuesta inesperada de la API externa de conversión'
            });
        }

        // 4. Respuesta estructurada al frontend
        res.json({
            monedaBase: 'MXN',
            montoOriginal: monto,
            monedaDestino: moneda,
            montoConvertido: Number(montoConvertido.toFixed(2)),
            fechaReferencia: data.date
        });
    } catch (error) {
        if (error.name === 'TimeoutError' || error.name === 'AbortError') {
            return res.status(504).json({
                error: 'Tiempo de espera agotado al consultar la API externa'
            });
        }
        next(error);
    }
});

module.exports = router;