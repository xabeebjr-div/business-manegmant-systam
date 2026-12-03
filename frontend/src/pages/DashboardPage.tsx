import { Link } from 'react-router-dom';
import { Async, PageHeader, StatusBadge, TableCard } from '../components/ui';
import { formatDate, formatMoney, shortDay } from '../lib/format';
import { useDashboard } from '../lib/hooks';

function Stat({
  label,
  value,
  note,
  icon,
  accent,
}: {
  label: string;
  value: number;
  note?: string;
  icon: 'customers' | 'products' | 'orders';
  accent: string;
}) {
  const iconPath = {
    customers: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    products: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    orders: <><path d="M5 4h14l1 17H4L5 4Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2M8 12h8" /></>,
  }[icon];

  return (
    <div className="card group flex min-w-0 items-start justify-between gap-3 transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/[0.06]">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value.toLocaleString()}</p>
        <p className={`mt-2 text-xs font-medium ${note ? 'text-amber-700' : 'text-slate-400'}`}>
          {note ?? 'In your workspace'}
        </p>
      </div>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          {iconPath}
        </svg>
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const query = useDashboard();

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="A clear overview of your business, all in one place." />
      <Async query={query}>
        {(d) => {
          const max = Math.max(...d.salesByDay.map((sale) => sale.total), 1);
          const totalSales = d.salesByDay.reduce((sum, sale) => sum + sale.total, 0);

          return (
            <div className="space-y-6 sm:space-y-8">
              <section aria-label="Business summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Stat label="Customers" value={d.counts.customers} icon="customers" accent="bg-blue-50 text-blue-700" />
                <Stat
                  label="Products"
                  value={d.counts.products}
                  note={d.counts.lowStockProducts ? `${d.counts.lowStockProducts} products running low` : undefined}
                  icon="products"
                  accent="bg-violet-50 text-violet-700"
                />
                <Stat label="Orders" value={d.counts.orders} icon="orders" accent="bg-amber-50 text-amber-700" />
              </section>

              <section className="card overflow-hidden">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-slate-900">Sales overview</h2>
                    <p className="mt-1 text-sm text-slate-500">Paid orders over the last 7 days</p>
                  </div>
                  <div className="rounded-xl bg-teal-50 px-3.5 py-2 text-right">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-teal-800/70">7-day total</p>
                    <p className="mt-0.5 text-lg font-bold tracking-tight text-teal-900">{formatMoney(totalSales)}</p>
                  </div>
                </div>
                <div className="relative flex h-48 w-full items-end gap-2 border-b border-slate-100 bg-[linear-gradient(to_bottom,transparent_24%,#f1f5f9_25%,transparent_26%,transparent_49%,#f1f5f9_50%,transparent_51%,transparent_74%,#f1f5f9_75%,transparent_76%)] px-1 sm:h-56 sm:gap-4 sm:px-3" role="img" aria-label="Bar chart of paid sales per day">
                  {d.salesByDay.map((sale) => (
                    <div key={sale.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                      <span className="max-w-full truncate text-[10px] font-medium text-slate-500 sm:text-xs">
                        {sale.total ? formatMoney(sale.total) : ''}
                      </span>
                      <div
                        className="w-full max-w-14 rounded-t-md bg-gradient-to-t from-teal-700 to-teal-500 transition-all duration-300 hover:from-teal-800 hover:to-teal-600"
                        style={{ height: `${(sale.total / max) * 100}%`, minHeight: sale.total ? 8 : 3 }}
                        title={`${sale.date}: ${formatMoney(sale.total)}`}
                      />
                      <span className="pb-2 text-[10px] font-medium text-slate-400 sm:text-xs">{shortDay(sale.date)}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-slate-900">Recent orders</h2>
                    <p className="mt-1 text-sm text-slate-500">The latest activity from your customers</p>
                  </div>
                  <Link to="/orders" className="rounded-lg px-3 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50">
                    View all orders <span aria-hidden="true">→</span>
                  </Link>
                </div>
                {d.recentOrders.length === 0 ? (
                  <div className="card py-10 text-center">
                    <p className="font-medium text-slate-800">No orders yet</p>
                    <p className="mt-1 text-sm text-slate-500">New orders will show up here.</p>
                    <Link to="/orders/new" className="btn btn-primary mt-4">Create an order</Link>
                  </div>
                ) : (
                  <TableCard>
                    <thead>
                      <tr>
                        <th className="th">Customer</th>
                        <th className="th">Date</th>
                        <th className="th">Total</th>
                        <th className="th">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {d.recentOrders.map((order) => (
                        <tr key={order.id} className="transition hover:bg-slate-50/80">
                          <td className="td font-medium text-slate-900">{order.customerName}</td>
                          <td className="td">{formatDate(order.createdAt)}</td>
                          <td className="td font-semibold text-slate-900">{formatMoney(order.total)}</td>
                          <td className="td"><StatusBadge status={order.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </TableCard>
                )}
              </section>
            </div>
          );
        }}
      </Async>
    </div>
  );
}
