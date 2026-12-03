import { randomUUID } from 'node:crypto';
import type { AuditLog, Customer, Order, Product, User } from '@mba/shared';
import type {
  AuditLogRepository,
  CustomerRepository,
  NewRecord,
  OrderRepository,
  Patch,
  ProductRepository,
  UserRepository,
} from './types';

const clone = <T>(v: T): T => structuredClone(v);
const now = () => new Date().toISOString();

/** Shared Map-backed storage. Always returns copies so callers cannot mutate stored state. */
abstract class MemoryStore<T extends { id: string }> {
  protected readonly items = new Map<string, T>();

  async findAll(): Promise<T[]> {
    return [...this.items.values()].map(clone);
  }
  async findById(id: string): Promise<T | undefined> {
    const v = this.items.get(id);
    return v ? clone(v) : undefined;
  }
  async delete(id: string): Promise<boolean> {
    return this.items.delete(id);
  }
  clear(): void {
    this.items.clear();
  }
  protected insert(item: T): T {
    this.items.set(item.id, item);
    return clone(item);
  }
  protected patch(id: string, patch: object): T | undefined {
    const current = this.items.get(id);
    if (!current) return undefined;
    const next = { ...current, ...patch, id: current.id } as T;
    this.items.set(id, next);
    return clone(next);
  }
}

export class InMemoryUserRepository extends MemoryStore<User> implements UserRepository {
  async findByEmail(email: string) {
    const e = email.toLowerCase();
    const found = [...this.items.values()].find((u) => u.email.toLowerCase() === e);
    return found ? clone(found) : undefined;
  }
  async create(data: NewRecord<User>) {
    return this.insert({ ...data, id: data.id ?? randomUUID(), createdAt: data.createdAt ?? now() });
  }
  async update(id: string, patch: Patch<User>) {
    return this.patch(id, patch);
  }
}

export class InMemoryCustomerRepository extends MemoryStore<Customer> implements CustomerRepository {
  async search({ search, page, limit }: { search?: string; page: number; limit: number }) {
    const q = search?.trim().toLowerCase();
    let list = [...this.items.values()];
    if (q) {
      const qCompact = q.replace(/\s/g, '');
      list = list.filter(
        (c) => c.name.toLowerCase().includes(q) || c.phone.replace(/\s/g, '').toLowerCase().includes(qCompact),
      );
    }
    list.sort((a, b) => a.name.localeCompare(b.name));
    const items = list.slice((page - 1) * limit, page * limit).map(clone);
    return { items, total: list.length };
  }
  async create(data: NewRecord<Customer>) {
    return this.insert({ ...data, id: data.id ?? randomUUID(), createdAt: data.createdAt ?? now() });
  }
  async update(id: string, patch: Patch<Customer>) {
    return this.patch(id, patch);
  }
}

export class InMemoryProductRepository extends MemoryStore<Product> implements ProductRepository {
  async findBySku(sku: string) {
    const s = sku.toLowerCase();
    const found = [...this.items.values()].find((p) => p.sku.toLowerCase() === s);
    return found ? clone(found) : undefined;
  }
  async create(data: NewRecord<Product>) {
    return this.insert({ ...data, id: data.id ?? randomUUID(), createdAt: data.createdAt ?? now() });
  }
  async update(id: string, patch: Patch<Product>) {
    return this.patch(id, patch);
  }
}

export class InMemoryOrderRepository extends MemoryStore<Order> implements OrderRepository {
  async findByCustomerId(customerId: string) {
    return [...this.items.values()].filter((o) => o.customerId === customerId).map(clone);
  }
  async create(data: NewRecord<Order>) {
    return this.insert({ ...data, id: data.id ?? randomUUID(), createdAt: data.createdAt ?? now() });
  }
  async update(id: string, patch: Patch<Order>) {
    return this.patch(id, patch);
  }
}

export class InMemoryAuditLogRepository implements AuditLogRepository {
  private logs: AuditLog[] = [];

  async findAll() {
    return [...this.logs].reverse().map(clone);
  }
  async create(data: Omit<AuditLog, 'id' | 'timestamp'>) {
    const log: AuditLog = { ...data, id: randomUUID(), timestamp: now() };
    this.logs.push(log);
    return clone(log);
  }
  clear(): void {
    this.logs = [];
  }
}
