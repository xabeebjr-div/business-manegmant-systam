import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

let token: string;
beforeEach(async () => {
  await reset();
  token = await login('staff@test.com');
});

const sample = { name: 'Test Customer', phone: '+252 61 555 0100', email: 't@example.com', address: 'Bosaso' };

describe('customers', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/customers');
    expect(res.status).toBe(401);
  });

  it('supports full CRUD', async () => {
    const created = await request(app).post('/api/customers').set(bearer(token)).send(sample);
    expect(created.status).toBe(201);
    const id = created.body.data.id as string;

    const fetched = await request(app).get(`/api/customers/${id}`).set(bearer(token));
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.name).toBe('Test Customer');

    const updated = await request(app)
      .put(`/api/customers/${id}`)
      .set(bearer(token))
      .send({ ...sample, name: 'Renamed Customer' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.name).toBe('Renamed Customer');

    const deleted = await request(app).delete(`/api/customers/${id}`).set(bearer(token));
    expect(deleted.status).toBe(204);

    const gone = await request(app).get(`/api/customers/${id}`).set(bearer(token));
    expect(gone.status).toBe(404);
    expect(gone.body.error.code).toBe('CUSTOMER_NOT_FOUND');
  });

  it('validates input', async () => {
    const res = await request(app).post('/api/customers').set(bearer(token)).send({ name: 'A', phone: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('searches by name and phone', async () => {
    const byName = await request(app).get('/api/customers?search=amina').set(bearer(token));
    expect(byName.body.data.map((c: { id: string }) => c.id)).toEqual(['c1']);

    const byPhone = await request(app).get('/api/customers?search=0002').set(bearer(token));
    expect(byPhone.body.data.map((c: { id: string }) => c.id)).toEqual(['c2']);
  });

  it('paginates', async () => {
    const res = await request(app).get('/api/customers?limit=2&page=2').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta).toEqual({ page: 2, limit: 2, total: 5, totalPages: 3 });
  });

  it('refuses to delete a customer that has orders', async () => {
    const res = await request(app).delete('/api/customers/c1').set(bearer(token));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CUSTOMER_HAS_ORDERS');
  });
});
