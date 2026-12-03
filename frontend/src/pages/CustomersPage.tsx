import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Async, ErrorBanner, PageHeader, Pager, TableCard } from '../components/ui';
import { useCustomers, useDeleteCustomer } from '../lib/hooks';
import { useDebounced } from '../lib/useDebounced';

export default function CustomersPage() {
  const [input, setInput] = useState('');
  const search = useDebounced(input, 300);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [search]);

  const query = useCustomers(search, page);
  const del = useDeleteCustomer();

  return (
    <div>
      <PageHeader
        title="Customers"
        actions={
          <Link to="/customers/new" className="btn btn-primary">
            New customer
          </Link>
        }
      />
      <input
        className="input mb-4 max-w-sm"
        type="search"
        placeholder="Search by name or phone"
        aria-label="Search customers"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <ErrorBanner error={del.error} />
      <Async
        query={query}
        isEmpty={(r) => r.data.length === 0}
        emptyTitle={search ? 'No customers match your search' : 'No customers yet'}
        emptyHint={search ? 'Try a different name or phone number.' : 'Add your first customer to get started.'}
      >
        {(r) => (
          <>
            <TableCard>
              <thead>
                <tr>
                  <th className="th">Name</th>
                  <th className="th">Phone</th>
                  <th className="th">Email</th>
                  <th className="th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {r.data.map((c) => (
                  <tr key={c.id}>
                    <td className="td font-medium">
                      <Link to={`/customers/${c.id}`} className="text-teal-800 hover:underline">
                        {c.name}
                      </Link>
                    </td>
                    <td className="td">{c.phone}</td>
                    <td className="td">{c.email || '—'}</td>
                    <td className="td text-right">
                      <button
                        type="button"
                        className="text-sm text-red-600 hover:underline disabled:opacity-50"
                        disabled={del.isPending}
                        onClick={() => window.confirm(`Delete ${c.name}?`) && del.mutate(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
            <Pager page={r.meta.page} totalPages={r.meta.totalPages} onChange={setPage} />
          </>
        )}
      </Async>
    </div>
  );
}
