import bcrypt from 'bcryptjs';
import { calcTotals, type OrderStatus } from '@mba/shared';
import { config } from './config';
import type { CustomerRepository, OrderRepository, ProductRepository, UserRepository } from './repositories/types';

export const DEMO_PASSWORD = 'Test1234';

interface SeedTargets {
  users: UserRepository;
  customers: CustomerRepository;
  products: ProductRepository;
  orders: OrderRepository;
}

let hashPromise: Promise<string> | undefined;
const demoHash = () => (hashPromise ??= bcrypt.hash(DEMO_PASSWORD, config.bcryptRounds));

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

const CUSTOMERS = [
  { id: 'c1', name: 'Amina Hassan', phone: '+252 61 111 0001', email: 'amina@example.com', address: 'Main Road, Bosaso' },
  { id: 'c2', name: 'Bilal Yusuf', phone: '+252 61 111 0002', email: 'bilal@example.com', address: 'Port Area, Bosaso' },
  { id: 'c3', name: 'Deeqa Warsame', phone: '+252 61 111 0003', email: 'deeqa@example.com', address: 'Airport Road, Bosaso' },
  { id: 'c4', name: 'Elmi Farah', phone: '+252 61 111 0004', email: 'elmi@example.com', address: 'Market Street, Garowe' },
  { id: 'c5', name: 'Fartun Abdi', phone: '+252 61 111 0005', email: 'fartun@example.com', address: 'Hodan, Mogadishu' },
];

const PRODUCTS = [
  { id: 'p1', name: 'Wireless Mouse', sku: 'WM-100', price: 24.99, stock: 40, lowStockThreshold: 10 },
  { id: 'p2', name: 'Mechanical Keyboard', sku: 'KB-200', price: 79.5, stock: 8, lowStockThreshold: 10 },
  { id: 'p3', name: 'USB-C Hub', sku: 'HB-300', price: 39, stock: 25, lowStockThreshold: 5 },
  { id: 'p4', name: '27" Monitor', sku: 'MN-400', price: 219, stock: 5, lowStockThreshold: 5 },
  { id: 'p5', name: 'Laptop Stand', sku: 'LS-500', price: 29.99, stock: 60, lowStockThreshold: 15 },
];

const ORDERS: { id: string; customerId: string; status: OrderStatus; days: number; lines: [string, number][] }[] = [
  { id: 'o1', customerId: 'c1', status: 'paid', days: 5, lines: [['p1', 2], ['p3', 1]] },
  { id: 'o2', customerId: 'c2', status: 'paid', days: 2, lines: [['p4', 1], ['p5', 2]] },
  { id: 'o3', customerId: 'c1', status: 'pending', days: 0, lines: [['p2', 1]] },
];

export async function seed(repos: SeedTargets): Promise<void> {
  const passwordHash = await demoHash();
  await repos.users.create({ id: 'u1', name: 'Admin User', email: 'admin@test.com', passwordHash, role: 'admin' });
  await repos.users.create({ id: 'u2', name: 'Staff User', email: 'staff@test.com', passwordHash, role: 'staff' });

  for (const c of CUSTOMERS) await repos.customers.create(c);
  for (const p of PRODUCTS) await repos.products.create(p);

  for (const o of ORDERS) {
    const lines = o.lines.map(([productId, quantity]) => {
      const p = PRODUCTS.find((x) => x.id === productId)!;
      return { product: p, quantity };
    });
    const totals = calcTotals(lines.map((l) => ({ unitPrice: l.product.price, quantity: l.quantity })));
    await repos.orders.create({
      id: o.id,
      customerId: o.customerId,
      status: o.status,
      createdAt: daysAgo(o.days),
      items: lines.map((l, i) => ({
        productId: l.product.id,
        productName: l.product.name,
        quantity: l.quantity,
        unitPrice: l.product.price,
        lineTotal: totals.lineTotals[i],
      })),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
    });
  }
}
