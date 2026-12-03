import type { AuditLog, Customer, Order, Product, User } from '@mba/shared';

/** Data needed to create a record; id/createdAt are generated unless supplied (seed data). */
export type NewRecord<T> = Omit<T, 'id' | 'createdAt'> & { id?: string; createdAt?: string };
export type Patch<T> = Partial<Omit<T, 'id' | 'createdAt'>>;

export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<User | undefined>;
  create(data: NewRecord<User>): Promise<User>;
  update(id: string, patch: Patch<User>): Promise<User | undefined>;
}

export interface CustomerRepository {
  findAll(): Promise<Customer[]>;
  search(opts: { search?: string; page: number; limit: number }): Promise<{ items: Customer[]; total: number }>;
  findById(id: string): Promise<Customer | undefined>;
  create(data: NewRecord<Customer>): Promise<Customer>;
  update(id: string, patch: Patch<Customer>): Promise<Customer | undefined>;
  delete(id: string): Promise<boolean>;
}

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | undefined>;
  findBySku(sku: string): Promise<Product | undefined>;
  create(data: NewRecord<Product>): Promise<Product>;
  update(id: string, patch: Patch<Product>): Promise<Product | undefined>;
  delete(id: string): Promise<boolean>;
}

export interface OrderRepository {
  findAll(): Promise<Order[]>;
  findById(id: string): Promise<Order | undefined>;
  findByCustomerId(customerId: string): Promise<Order[]>;
  create(data: NewRecord<Order>): Promise<Order>;
  update(id: string, patch: Patch<Order>): Promise<Order | undefined>;
}

export interface AuditLogRepository {
  /** Newest first. */
  findAll(): Promise<AuditLog[]>;
  create(data: Omit<AuditLog, 'id' | 'timestamp'>): Promise<AuditLog>;
}
