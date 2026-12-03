import request from 'supertest';
import { reset } from '../src/repositories';
import { app, bearer, login } from './helpers';

let token: string;
beforeEach(async () => {
  await reset();
  token = await login('staff@test.com');
});

describe('reports', () => {
  it('summarises sales from paid orders', async () => {
    const orders = await request(app).get('/api/orders').set(bearer(token));
    const paidTotal = orders.body.data
      .filter((o: { status: string }) => o.status === 'paid')
      .reduce((sum: number, o: { total: number }) => sum + o.total, 0);

    const res = await request(app).get('/api/reports/sales').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data.totalSales).toBeCloseTo(paidTotal, 2);
    expect(res.body.data).toMatchObject({ orderCount: 3, paidOrders: 2, pendingOrders: 1, cancelledOrders: 0 });
  });

  it('ranks customers by spend and reacts to newly paid orders', async () => {
    const before = await request(app).get('/api/reports/customers').set(bearer(token));
    expect(before.body.data[0]).toMatchObject({ customerId: 'c2', name: 'Bilal Yusuf' });
    expect(before.body.data[0].totalSpent).toBeCloseTo(292.93, 2);
    expect(before.body.data).toHaveLength(2);

    await request(app).patch('/api/orders/o3/status').set(bearer(token)).send({ status: 'paid' });
    const after = await request(app).get('/api/reports/customers').set(bearer(token));
    const amina = after.body.data.find((r: { customerId: string }) => r.customerId === 'c1');
    expect(amina.orderCount).toBe(2);
  });

  it('serves dashboard data', async () => {
    const res = await request(app).get('/api/reports/dashboard').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data.counts).toEqual({ customers: 5, products: 5, orders: 3, lowStockProducts: 2 });
    expect(res.body.data.recentOrders).toHaveLength(3);
    expect(res.body.data.salesByDay).toHaveLength(7);
  });
});
