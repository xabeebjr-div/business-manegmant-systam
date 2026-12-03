import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { calcTotals, orderInputSchema, type OrderInput } from '@mba/shared';
import { ErrorBanner, ErrorState, PageHeader, SelectField, Spinner, TextField } from '../components/ui';
import { formatMoney } from '../lib/format';
import { useCreateOrder, useCustomers, useProducts } from '../lib/hooks';

export default function OrderNewPage() {
  const navigate = useNavigate();
  const customers = useCustomers('', 1, 100);
  const products = useProducts();
  const create = useCreateOrder();

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OrderInput>({
    resolver: zodResolver(orderInputSchema),
    defaultValues: { customerId: '', items: [{ productId: '', quantity: 1 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const items = watch('items');

  if (customers.isLoading || products.isLoading) return <Spinner />;
  if (customers.isError) return <ErrorState error={customers.error} onRetry={() => customers.refetch()} />;
  if (products.isError) return <ErrorState error={products.error} onRetry={() => products.refetch()} />;

  const customerList = customers.data?.data ?? [];
  const productList = products.data ?? [];
  const priceOf = new Map(productList.map((p) => [p.id, p.price]));
  const totals = calcTotals(
    (items ?? []).map((i) => ({
      unitPrice: priceOf.get(i.productId) ?? 0,
      quantity: Number.isFinite(i.quantity) ? i.quantity : 0,
    })),
  );

  const onSubmit = async (values: OrderInput) => {
    try {
      await create.mutateAsync(values);
      navigate('/orders');
    } catch {
      /* shown in the banner */
    }
  };

  return (
    <div>
      <PageHeader title="New order" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="card max-w-3xl space-y-5">
        <ErrorBanner error={create.error} />
        <SelectField label="Customer" error={errors.customerId?.message} {...register('customerId')}>
          <option value="">Select a customer…</option>
          {customerList.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>

        <div className="space-y-3">
          <h2 className="font-semibold">Items</h2>
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-[1fr_6rem_auto] items-start gap-3">
              <SelectField
                label="Product"
                error={errors.items?.[index]?.productId?.message}
                {...register(`items.${index}.productId`)}
              >
                <option value="">Select a product…</option>
                {productList.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stock === 0}>
                    {p.name} — {formatMoney(p.price)} ({p.stock} in stock)
                  </option>
                ))}
              </SelectField>
              <TextField
                label="Quantity"
                type="number"
                min={1}
                error={errors.items?.[index]?.quantity?.message}
                {...register(`items.${index}.quantity`, { valueAsNumber: true })}
              />
              <button
                type="button"
                className="btn btn-secondary mt-6"
                disabled={fields.length === 1}
                onClick={() => remove(index)}
              >
                Remove
              </button>
            </div>
          ))}
          {(errors.items?.message ?? errors.items?.root?.message) && (
            <p className="field-error">{errors.items?.message ?? errors.items?.root?.message}</p>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => append({ productId: '', quantity: 1 })}>
            Add item
          </button>
        </div>

        <dl className="ml-auto max-w-xs space-y-1 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatMoney(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Tax (5%)</dt>
            <dd>{formatMoney(totals.tax)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatMoney(totals.total)}</dd>
          </div>
        </dl>

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Creating…' : 'Create order'}
          </button>
          <Link to="/orders" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
