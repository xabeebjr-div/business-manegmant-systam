import { round2, type CustomerReportRow, type DashboardData, type SalesReport } from '@mba/shared';
import { repositories } from '../repositories';
import { sortNewestFirst, toOrderDtos } from './orderService';

export const reportService = {
  async sales(): Promise<SalesReport> {
    const orders = await repositories.orders.findAll();
    const paid = orders.filter((o) => o.status === 'paid');
    const totalSales = round2(paid.reduce((sum, o) => sum + o.total, 0));
    return {
      totalSales,
      orderCount: orders.length,
      paidOrders: paid.length,
      pendingOrders: orders.filter((o) => o.status === 'pending').length,
      cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
      averageOrderValue: paid.length ? round2(totalSales / paid.length) : 0,
    };
  },

  /** Top customers by spend on paid orders. */
  async customers(limit = 10): Promise<CustomerReportRow[]> {
    const [orders, customers] = await Promise.all([repositories.orders.findAll(), repositories.customers.findAll()]);
    const names = new Map(customers.map((c) => [c.id, c.name]));
    const byCustomer = new Map<string, CustomerReportRow>();
    for (const o of orders.filter((x) => x.status === 'paid')) {
      const row = byCustomer.get(o.customerId) ?? {
        customerId: o.customerId,
        name: names.get(o.customerId) ?? 'Deleted customer',
        orderCount: 0,
        totalSpent: 0,
      };
      row.orderCount += 1;
      row.totalSpent = round2(row.totalSpent + o.total);
      byCustomer.set(o.customerId, row);
    }
    return [...byCustomer.values()].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, limit);
  },

  async dashboard(): Promise<DashboardData> {
    const [customers, products, orders] = await Promise.all([
      repositories.customers.findAll(),
      repositories.products.findAll(),
      repositories.orders.findAll(),
    ]);

    const days = Array.from({ length: 7 }, (_, i) =>
      new Date(Date.now() - (6 - i) * 86_400_000).toISOString().slice(0, 10),
    );
    const totals = new Map(days.map((d) => [d, 0]));
    for (const o of orders.filter((x) => x.status === 'paid')) {
      const key = o.createdAt.slice(0, 10);
      if (totals.has(key)) totals.set(key, round2(totals.get(key)! + o.total));
    }

    return {
      counts: {
        customers: customers.length,
        products: products.length,
        orders: orders.length,
        lowStockProducts: products.filter((p) => p.stock <= p.lowStockThreshold).length,
      },
      recentOrders: await toOrderDtos(sortNewestFirst(orders).slice(0, 5)),
      salesByDay: days.map((date) => ({ date, total: totals.get(date) ?? 0 })),
    };
  },
};

