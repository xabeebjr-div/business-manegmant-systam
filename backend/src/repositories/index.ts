import {
  InMemoryAuditLogRepository,
  InMemoryCustomerRepository,
  InMemoryOrderRepository,
  InMemoryProductRepository,
  InMemoryUserRepository,
} from './inMemory';
import { seed } from '../seed';

/**
 * The only place that knows which implementation is used.
 * To add a database later, implement the interfaces in ./types and swap them here.
 */
export const repositories = {
  users: new InMemoryUserRepository(),
  customers: new InMemoryCustomerRepository(),
  products: new InMemoryProductRepository(),
  orders: new InMemoryOrderRepository(),
  auditLogs: new InMemoryAuditLogRepository(),
};

/** Wipes all in-memory data and reloads the seed data (startup and tests). */
export async function reset(): Promise<void> {
  Object.values(repositories).forEach((r) => r.clear());
  await seed(repositories);
}
