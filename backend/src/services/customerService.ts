import type { Customer, CustomerInput, CustomerQuery, Paginated } from '@mba/shared';
import { AppError, notFound } from '../errors';
import { repositories } from '../repositories';
import { auditService } from './auditService';

export const customerService = {
  async list({ search, page, limit }: CustomerQuery): Promise<Paginated<Customer>> {
    const { items, total } = await repositories.customers.search({ search, page, limit });
    return { data: items, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  },

  async get(id: string): Promise<Customer> {
    const customer = await repositories.customers.findById(id);
    if (!customer) throw notFound('Customer');
    return customer;
  },

  async create(input: CustomerInput, userId: string): Promise<Customer> {
    const customer = await repositories.customers.create(input);
    await auditService.record(userId, 'create', 'customer', customer.id);
    return customer;
  },

  async update(id: string, input: CustomerInput, userId: string): Promise<Customer> {
    const customer = await repositories.customers.update(id, input);
    if (!customer) throw notFound('Customer');
    await auditService.record(userId, 'update', 'customer', id);
    return customer;
  },

  async remove(id: string, userId: string): Promise<void> {
    await this.get(id);
    if ((await repositories.orders.findByCustomerId(id)).length > 0) {
      throw new AppError(409, 'CUSTOMER_HAS_ORDERS', 'Cannot delete a customer that has orders');
    }
    await repositories.customers.delete(id);
    await auditService.record(userId, 'delete', 'customer', id);
  },
};
