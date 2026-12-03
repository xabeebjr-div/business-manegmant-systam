import { Async, PageHeader, TableCard } from '../components/ui';
import { formatMoney } from '../lib/format';
import { useCustomerReport, useSalesReport } from '../lib/hooks';

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export default function ReportsPage() {
  const sales = useSalesReport();
  const customers = useCustomerReport();

  return (
    <div className="space-y-8">
      <PageHeader title="Reports" />

      <section>
        <h2 className="mb-3 font-semibold">Sales summary</h2>
        <Async query={sales}>
          {(s) => (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Metric label="Total sales" value={formatMoney(s.totalSales)} />
              <Metric label="Orders" value={s.orderCount} />
              <Metric label="Average paid order" value={formatMoney(s.averageOrderValue)} />
              <Metric label="Paid / pending / cancelled" value={`${s.paidOrders} / ${s.pendingOrders} / ${s.cancelledOrders}`} />
            </div>
          )}
        </Async>
        <p className="mt-2 text-xs text-slate-500">Total sales counts paid orders only, including 5% tax.</p>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Top customers</h2>
        <Async
          query={customers}
          isEmpty={(rows) => rows.length === 0}
          emptyTitle="No paid orders yet"
          emptyHint="Customers appear here once an order is marked paid."
        >
          {(rows) => (
            <TableCard>
              <thead>
                <tr>
                  <th className="th">Customer</th>
                  <th className="th">Paid orders</th>
                  <th className="th">Total spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.customerId}>
                    <td className="td font-medium">{r.name}</td>
                    <td className="td">{r.orderCount}</td>
                    <td className="td">{formatMoney(r.totalSpent)}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Async>
      </section>
    </div>
  );
}
