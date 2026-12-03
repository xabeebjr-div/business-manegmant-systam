import type { Product, ProductDto, ProductInput } from '@mba/shared';
import { AppError, notFound } from '../errors';
import { repositories } from '../repositories';
import { auditService } from './auditService';

export const toProductDto = (p: Product): ProductDto => ({ ...p, lowStock: p.stock <= p.lowStockThreshold });

async function assertSkuFree(sku: string, ownId?: string) {
  const existing = await repositories.products.findBySku(sku);
  if (existing && existing.id !== ownId) throw new AppError(409, 'SKU_TAKEN', `SKU ${sku} is already in use`);
}

export const productService = {
  async list(search?: string): Promise<ProductDto[]> {
    const q = search?.trim().toLowerCase();
    let products = await repositories.products.findAll();
    if (q) products = products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    return products.sort((a, b) => a.name.localeCompare(b.name)).map(toProductDto);
  },

  async create(input: ProductInput, userId: string): Promise<ProductDto> {
    await assertSkuFree(input.sku);
    const product = await repositories.products.create(input);
    await auditService.record(userId, 'create', 'product', product.id);
    return toProductDto(product);
  },

  async update(id: string, input: ProductInput, userId: string): Promise<ProductDto> {
    if (!(await repositories.products.findById(id))) throw notFound('Product');
    await assertSkuFree(input.sku, id);
    const product = await repositories.products.update(id, input);
    await auditService.record(userId, 'update', 'product', id);
    return toProductDto(product!);
  },

  async remove(id: string, userId: string): Promise<void> {
    if (!(await repositories.products.delete(id))) throw notFound('Product');
    await auditService.record(userId, 'delete', 'product', id);
  },
};
