import {
  calcTotals,
  type Order,
  type OrderDto,
  type OrderInput,
  type OrderItem,
  type OrderStatus,
  type Product,
} from '@mba/shared';
import { AppError, notFound } from '../errors';
import { repositories } from '../repositories';
import { auditService } from './auditService';

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['cancelled'],
  cancelled: [],
};

export async function toOrderDtos(orders: Order[]): Promise<OrderDto[]> {
  const customers = await repositories.customers.findAll();
  const names = new Map(customers.map((c) => [c.id, c.name]));
  return orders.map((o) => ({ ...o, customerName: names.get(o.customerId) ?? 'Deleted customer' }));
}

export const sortNewestFirst = (orders: Order[]) =>
  [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const orderService = {
  async list(status?: OrderStatus): Promise<OrderDto[]> {
    const all = await repositories.orders.findAll();
    return toOrderDtos(sortNewestFirst(status ? all.filter((o) => o.status === status) : all));
  },

  async get(id: string): Promise<OrderDto> {
    const order = await repositories.orders.findById(id);
    if (!order) throw notFound('Order');
    return (await toOrderDtos([order]))[0];
  },

  async create(input: OrderInput, userId: string): Promise<OrderDto> {
    const customer = await repositories.customers.findById(input.customerId);
    if (!customer) throw new AppError(404, 'CUSTOMER_NOT_FOUND', 'Customer not found');

    // Merge duplicate product lines, then validate everything before touching stock.
    const qtyByProduct = new Map<string, number>();
    for (const i of input.items) qtyByProduct.set(i.productId, (qtyByProduct.get(i.productId) ?? 0) + i.quantity);

    const lines: { product: Product; quantity: number }[] = [];
    for (const [productId, quantity] of qtyByProduct) {
      const product = await repositories.products.findById(productId);
      if (!product) throw new AppError(404, 'PRODUCT_NOT_FOUND', `Product ${productId} not found`);
      if (product.stock < quantity) {
        throw new AppError(409, 'INSUFFICIENT_STOCK', `Not enough stock for ${product.name}`, {
          productId,
          available: product.stock,
          requested: quantity,
        });
      }
      lines.push({ product, quantity });
    }

    const totals = calcTotals(lines.map((l) => ({ unitPrice: l.product.price, quantity: l.quantity })));
    const items: OrderItem[] = lines.map((l, i) => ({
      productId: l.product.id,
      productName: l.product.name,
      quantity: l.quantity,
      unitPrice: l.product.price,
      lineTotal: totals.lineTotals[i],
    }));

    for (const l of lines) await repositories.products.update(l.product.id, { stock: l.product.stock - l.quantity });

    const order = await repositories.orders.create({
      customerId: customer.id,
      items,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      status: 'pending',
    });
    await auditService.record(userId, 'create', 'order', order.id);
    return { ...order, customerName: customer.name };
  },

  async updateStatus(id: string, status: OrderStatus, userId: string): Promise<OrderDto> {
    const order = await repositories.orders.findById(id);
    if (!order) throw notFound('Order');
    if (order.status === status) return this.get(id);
    if (!TRANSITIONS[order.status].includes(status)) {
      throw new AppError(409, 'INVALID_STATUS_TRANSITION', `Cannot change an order from ${order.status} to ${status}`);
    }
    if (status === 'cancelled') {
      for (const item of order.items) {
        const product = await repositories.products.findById(item.productId);
        if (product) await repositories.products.update(product.id, { stock: product.stock + item.quantity });
      }
    }
    await repositories.orders.update(id, { status });
    await auditService.record(userId, 'update', 'order', id);
    return this.get(id);
  },
};
