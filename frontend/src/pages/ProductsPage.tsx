import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { productInputSchema, type ProductDto, type ProductInput } from '@mba/shared';
import { Async, ErrorBanner, PageHeader, TableCard, TextField } from '../components/ui';
import { formatMoney } from '../lib/format';
import { useCreateProduct, useDeleteProduct, useProducts, useUpdateProduct } from '../lib/hooks';

function ProductForm({ product, onDone }: { product?: ProductDto; onDone: () => void }) {
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema),
    defaultValues: product
      ? {
          name: product.name,
          sku: product.sku,
          price: product.price,
          stock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
        }
      : { name: '', sku: '', price: 0, stock: 0, lowStockThreshold: 5 },
  });

  const onSubmit = async (values: ProductInput) => {
    try {
      if (product) await update.mutateAsync({ id: product.id, input: values });
      else await create.mutateAsync(values);
      onDone();
    } catch {
      /* shown in the banner */
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card mb-6 space-y-4">
      <h2 className="font-semibold">{product ? `Edit ${product.name}` : 'New product'}</h2>
      <ErrorBanner error={product ? update.error : create.error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name" error={errors.name?.message} {...register('name')} />
        <TextField label="SKU" error={errors.sku?.message} {...register('sku')} />
        <TextField
          label="Price"
          type="number"
          step="0.01"
          error={errors.price?.message}
          {...register('price', { valueAsNumber: true })}
        />
        <TextField label="Stock" type="number" error={errors.stock?.message} {...register('stock', { valueAsNumber: true })} />
        <TextField
          label="Low-stock threshold"
          type="number"
          error={errors.lowStockThreshold?.message}
          {...register('lowStockThreshold', { valueAsNumber: true })}
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save product'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ProductsPage() {
  const query = useProducts();
  const del = useDeleteProduct();
  const [editing, setEditing] = useState<ProductDto | 'new' | null>(null);

  return (
    <div>
      <PageHeader
        title="Products"
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
            New product
          </button>
        }
      />
      {editing && (
        <ProductForm
          key={editing === 'new' ? 'new' : editing.id}
          product={editing === 'new' ? undefined : editing}
          onDone={() => setEditing(null)}
        />
      )}
      <ErrorBanner error={del.error} />
      <Async
        query={query}
        isEmpty={(p) => p.length === 0}
        emptyTitle="No products yet"
        emptyHint="Add a product to start tracking stock."
      >
        {(products) => (
          <TableCard>
            <thead>
              <tr>
                <th className="th">Name</th>
                <th className="th">SKU</th>
                <th className="th">Price</th>
                <th className="th">Stock</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="td font-medium">{p.name}</td>
                  <td className="td">{p.sku}</td>
                  <td className="td">{formatMoney(p.price)}</td>
                  <td className="td">
                    {p.stock}
                    {p.lowStock && (
                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        Low stock
                      </span>
                    )}
                  </td>
                  <td className="td space-x-3 text-right">
                    <button type="button" className="text-sm text-teal-800 hover:underline" onClick={() => setEditing(p)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-sm text-red-600 hover:underline"
                      onClick={() => window.confirm(`Delete ${p.name}?`) && del.mutate(p.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </Async>
    </div>
  );
}
