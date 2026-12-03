import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import type { OrderStatus } from '@mba/shared';
import { Async, ErrorBanner, PageHeader, StatusBadge, TableCard } from '../components/ui';
import { formatDate, formatMoney } from '../lib/format';
import { useOrders, useUpdateOrderStatus } from '../lib/hooks';

export default function OrdersPage() {
  const query = useOrders();
  const setStatus = useUpdateOrderStatus();
  const [openId, setOpenId] = useState<string | null>(null);

  const change = (id: string, status: OrderStatus) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order? Stock will be returned.')) return;
    setStatus.mutate({ id, status });
  };

  return (
    <div>
      <PageHeader
        title="Orders"
        actions={
          <Link to="/orders/new" className="btn btn-primary">
            New order
          </Link>
        }
      />
      <ErrorBanner error={setStatus.error} />
      <Async
        query={query}
        isEmpty={(o) => o.length === 0}
        emptyTitle="No orders yet"
        emptyHint="Create an order to see it here."
        emptyAction={
          <Link to="/orders/new" className="btn btn-primary">
            New order
          </Link>
        }
      >
        {(orders) => (
          <TableCard>
            <thead>
              <tr>
                <th className="th">Order</th>
                <th className="th">Customer</th>
                <th className="th">Date</th>
                <th className="th">Total</th>
                <th className="th">Status</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr>
                    <td className="td">
                      <button
                        type="button"
                        className="font-mono text-teal-800 hover:underline"
                        aria-expanded={openId === o.id}
                        onClick={() => setOpenId(openId === o.id ? null : o.id)}
                      >
                        #{o.id.slice(0, 8)}
                      </button>
                    </td>
                    <td className="td">{o.customerName}</td>
                    <td className="td">{formatDate(o.createdAt)}</td>
                    <td className="td">{formatMoney(o.total)}</td>
                    <td className="td">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="td space-x-2 text-right">
                      {o.status === 'pending' && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={setStatus.isPending}
                          onClick={() => change(o.id, 'paid')}
                        >
                          Mark paid
                        </button>
                      )}
                      {o.status !== 'cancelled' && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={setStatus.isPending}
                          onClick={() => change(o.id, 'cancelled')}
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                  {openId === o.id && (
                    <tr className="bg-slate-50">
                      <td className="td" colSpan={6}>
                        <ul className="space-y-1">
                          {o.items.map((i) => (
                            <li key={i.productId} className="flex justify-between">
                              <span>
                                {i.quantity} × {i.productName} @ {formatMoney(i.unitPrice)}
                              </span>
                              <span>{formatMoney(i.lineTotal)}</span>
                            </li>
                          ))}
                        </ul>
                        <dl className="mt-3 ml-auto max-w-xs space-y-1 border-t border-slate-200 pt-2">
                          <div className="flex justify-between">
                            <dt>Subtotal</dt>
                            <dd>{formatMoney(o.subtotal)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>Tax (5%)</dt>
                            <dd>{formatMoney(o.tax)}</dd>
                          </div>
                          <div className="flex justify-between font-semibold">
                            <dt>Total</dt>
                            <dd>{formatMoney(o.total)}</dd>
                          </div>
                        </dl>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </TableCard>
        )}
      </Async>
    </div>
  );
}
