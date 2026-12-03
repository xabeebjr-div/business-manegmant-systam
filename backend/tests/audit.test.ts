import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

beforeEach(async () => {
  await reset();
});

const customer = { name: 'Audited Customer', phone: '+252 61 000 0000', email: '', address: '' };

describe('audit log', () => {
  it('records create, update and delete with user, entity and id', async () => {
    const staff = await login('staff@test.com');
    const admin = await login('admin@test.com');

    const created = await request(app).post('/api/customers').set(bearer(staff)).send(customer);
    const id = created.body.data.id as string;
    await request(app).put(`/api/customers/${id}`).set(bearer(staff)).send({ ...customer, name: 'Audited Again' });
    await request(app).delete(`/api/customers/${id}`).set(bearer(staff));

    const res = await request(app).get('/api/audit-logs').set(bearer(admin));
    expect(res.status).toBe(200);
    const mine = res.body.data.filter((l: { entityId: string }) => l.entityId === id);
    expect(mine.map((l: { action: string }) => l.action)).toEqual(['delete', 'update', 'create']); // newest first
    expect(mine[0]).toMatchObject({ userId: 'u2', entity: 'customer' });
    expect(mine[0].timestamp).toEqual(expect.any(String));
    expect(mine[0].id).toEqual(expect.any(String));
  });

  it('logs product, order and status changes', async () => {
    const staff = await login('staff@test.com');
    const admin = await login('admin@test.com');
    const order = await request(app)
      .post('/api/orders')
      .set(bearer(staff))
      .send({ customerId: 'c3', items: [{ productId: 'p5', quantity: 1 }] });
    await request(app).patch(`/api/orders/${order.body.data.id}/status`).set(bearer(staff)).send({ status: 'paid' });

    const res = await request(app).get('/api/audit-logs').set(bearer(admin));
    const actions = res.body.data
      .filter((l: { entityId: string }) => l.entityId === order.body.data.id)
      .map((l: { action: string; entity: string }) => `${l.action}:${l.entity}`);
    expect(actions).toEqual(['update:order', 'create:order']);
  });

  it('is admin only', async () => {
    const staff = await login('staff@test.com');
    const res = await request(app).get('/api/audit-logs').set(bearer(staff));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');

    const anon = await request(app).get('/api/audit-logs');
    expect(anon.status).toBe(401);
  });
});
