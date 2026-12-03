import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

let token: string;
beforeEach(async () => {
  await reset();
  token = await login('staff@test.com');
});

const stockOf = async (id: string) => {
  const res = await request(app).get('/api/products').set(bearer(token));
  return res.body.data.find((p: { id: string }) => p.id === id).stock as number;
};

describe('orders', () => {
  it('calculates subtotal, 5% tax and total', async () => {
    const product = await request(app)
      .post('/api/products')
      .set(bearer(token))
      .send({ name: 'Round Number', sku: 'RN-1', price: 100, stock: 10, lowStockThreshold: 1 });

    const res = await request(app)
      .post('/api/orders')
      .set(bearer(token))
      .send({ customerId: 'c3', items: [{ productId: product.body.data.id, quantity: 2 }] });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ subtotal: 200, tax: 10, total: 210, status: 'pending', customerName: 'Deeqa Warsame' });
    expect(res.body.data.items[0]).toMatchObject({ quantity: 2, unitPrice: 100, lineTotal: 200, productName: 'Round Number' });
  });

  it('handles multiple items and rounding', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set(bearer(token))
      .send({
        customerId: 'c3',
        items: [
          { productId: 'p1', quantity: 2 }, // 49.98
          { productId: 'p3', quantity: 1 }, // 39.00
        ],
      });
    expect(res.status).toBe(201);
    expect(res.body.data.subtotal).toBeCloseTo(88.98, 2);
    expect(res.body.data.tax).toBeCloseTo(4.45, 2);
    expect(res.body.data.total).toBeCloseTo(93.43, 2);
    expect(await stockOf('p1')).toBe(38);
  });

  it('rejects orders that exceed stock and leaves stock untouched', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set(bearer(token))
      .send({ customerId: 'c3', items: [{ productId: 'p1', quantity: 1 }, { productId: 'p4', quantity: 6 }] });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_STOCK');
    expect(await stockOf('p1')).toBe(40);
  });

  it('validates the payload and referenced records', async () => {
    const empty = await request(app).post('/api/orders').set(bearer(token)).send({ customerId: 'c1', items: [] });
    expect(empty.status).toBe(400);

    const noCustomer = await request(app)
      .post('/api/orders')
      .set(bearer(token))
      .send({ customerId: 'nope', items: [{ productId: 'p1', quantity: 1 }] });
    expect(noCustomer.status).toBe(404);
    expect(noCustomer.body.error.code).toBe('CUSTOMER_NOT_FOUND');
  });

  it('changes status, restores stock on cancel and blocks invalid transitions', async () => {
    const created = await request(app)
      .post('/api/orders')
      .set(bearer(token))
      .send({ customerId: 'c3', items: [{ productId: 'p5', quantity: 4 }] });
    const id = created.body.data.id as string;
    expect(await stockOf('p5')).toBe(56);

    const paid = await request(app).patch(`/api/orders/${id}/status`).set(bearer(token)).send({ status: 'paid' });
    expect(paid.status).toBe(200);
    expect(paid.body.data.status).toBe('paid');

    const cancelled = await request(app).patch(`/api/orders/${id}/status`).set(bearer(token)).send({ status: 'cancelled' });
    expect(cancelled.body.data.status).toBe('cancelled');
    expect(await stockOf('p5')).toBe(60);

    const revive = await request(app).patch(`/api/orders/${id}/status`).set(bearer(token)).send({ status: 'paid' });
    expect(revive.status).toBe(409);
    expect(revive.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('lists and fetches orders', async () => {
    const list = await request(app).get('/api/orders').set(bearer(token));
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(3);

    const one = await request(app).get('/api/orders/o1').set(bearer(token));
    expect(one.body.data.customerName).toBe('Amina Hassan');

    const missing = await request(app).get('/api/orders/nope').set(bearer(token));
    expect(missing.status).toBe(404);
  });
});
