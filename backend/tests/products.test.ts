import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

let token: string;
beforeEach(async () => {
  await reset();
  token = await login('staff@test.com');
});

const sample = { name: 'Test Widget', sku: 'TW-1', price: 10, stock: 3, lowStockThreshold: 5 };

describe('products', () => {
  it('lists products with a low-stock flag', async () => {
    const res = await request(app).get('/api/products').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(5);
    const byId = Object.fromEntries(res.body.data.map((p: { id: string; lowStock: boolean }) => [p.id, p.lowStock]));
    expect(byId.p1).toBe(false);
    expect(byId.p2).toBe(true);
  });

  it('supports create, update and delete', async () => {
    const created = await request(app).post('/api/products').set(bearer(token)).send(sample);
    expect(created.status).toBe(201);
    expect(created.body.data.lowStock).toBe(true);
    const id = created.body.data.id as string;

    const updated = await request(app).put(`/api/products/${id}`).set(bearer(token)).send({ ...sample, stock: 50 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.stock).toBe(50);
    expect(updated.body.data.lowStock).toBe(false);

    const deleted = await request(app).delete(`/api/products/${id}`).set(bearer(token));
    expect(deleted.status).toBe(204);
    const again = await request(app).delete(`/api/products/${id}`).set(bearer(token));
    expect(again.status).toBe(404);
  });

  it('rejects duplicate SKUs and invalid prices', async () => {
    const dup = await request(app).post('/api/products').set(bearer(token)).send({ ...sample, sku: 'wm-100' });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('SKU_TAKEN');

    const bad = await request(app).post('/api/products').set(bearer(token)).send({ ...sample, price: -1 });
    expect(bad.status).toBe(400);
  });
});
