const request = require('supertest');
const app = require('../server');

describe('Pruebas de la API D’bowleria', () => {
    test('GET /api/pedidos sin token debe devolver 401 Unauthorized', async () => {
        const res = await request(app).get('/api/pedidos');
        expect(res.statusCode).toEqual(401);
    });

    test('POST /api/pedidos con datos incompletos debe fallar validación (400)', async () => {
        const res = await request(app)
            .post('/api/pedidos')
            .send({ nombreCliente: '' });
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('errores');
    });

    test('GET /api/ruta-inexistente debe devolver 404', async () => {
        const res = await request(app).get('/api/ruta-inexistente');
        expect(res.statusCode).toEqual(404);
    });
});