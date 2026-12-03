import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AuditLog,
  Customer,
  CustomerInput,
  CustomerReportRow,
  DashboardData,
  OrderDto,
  OrderInput,
  OrderStatus,
  Paginated,
  ProductDto,
  ProductInput,
  Role,
  SafeUser,
  SalesReport,
} from '@mba/shared';
import { api } from './api';

type Envelope<T> = { data: T };

function useApiMutation<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation<R, Error, V>({ mutationFn: fn, onSuccess: () => qc.invalidateQueries() });
}

// ---- customers
export const useCustomers = (search: string, page: number, limit = 10) =>
  useQuery({
    queryKey: ['customers', { search, page, limit }],
    queryFn: () =>
      api.get<Paginated<Customer>>(
        `/customers?${new URLSearchParams({ search, page: String(page), limit: String(limit) })}`,
      ),
    placeholderData: keepPreviousData,
  });
export const useCustomer = (id?: string) =>
  useQuery({
    queryKey: ['customers', id],
    queryFn: async () => (await api.get<Envelope<Customer>>(`/customers/${id}`)).data,
    enabled: !!id,
  });
export const useCreateCustomer = () =>
  useApiMutation((v: CustomerInput) => api.post<Envelope<Customer>>('/customers', v));
export const useUpdateCustomer = () =>
  useApiMutation((v: { id: string; input: CustomerInput }) => api.put<Envelope<Customer>>(`/customers/${v.id}`, v.input));
export const useDeleteCustomer = () => useApiMutation((id: string) => api.delete<void>(`/customers/${id}`));

// ---- products
export const useProducts = () =>
  useQuery({
    queryKey: ['products'],
    queryFn: async () => (await api.get<Envelope<ProductDto[]>>('/products')).data,
  });
export const useCreateProduct = () =>
  useApiMutation((v: ProductInput) => api.post<Envelope<ProductDto>>('/products', v));
export const useUpdateProduct = () =>
  useApiMutation((v: { id: string; input: ProductInput }) => api.put<Envelope<ProductDto>>(`/products/${v.id}`, v.input));
export const useDeleteProduct = () => useApiMutation((id: string) => api.delete<void>(`/products/${id}`));

// ---- orders
export const useOrders = () =>
  useQuery({
    queryKey: ['orders'],
    queryFn: async () => (await api.get<Envelope<OrderDto[]>>('/orders')).data,
  });
export const useCreateOrder = () => useApiMutation((v: OrderInput) => api.post<Envelope<OrderDto>>('/orders', v));
export const useUpdateOrderStatus = () =>
  useApiMutation((v: { id: string; status: OrderStatus }) =>
    api.patch<Envelope<OrderDto>>(`/orders/${v.id}/status`, { status: v.status }),
  );

// ---- reports
export const useDashboard = () =>
  useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get<Envelope<DashboardData>>('/reports/dashboard')).data,
  });
export const useSalesReport = () =>
  useQuery({
    queryKey: ['reports', 'sales'],
    queryFn: async () => (await api.get<Envelope<SalesReport>>('/reports/sales')).data,
  });
export const useCustomerReport = () =>
  useQuery({
    queryKey: ['reports', 'customers'],
    queryFn: async () => (await api.get<Envelope<CustomerReportRow[]>>('/reports/customers')).data,
  });

// ---- admin
export const useUsers = () =>
  useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get<Envelope<SafeUser[]>>('/users')).data,
  });
export const useUpdateUserRole = () =>
  useApiMutation((v: { id: string; role: Role }) => api.patch<Envelope<SafeUser>>(`/users/${v.id}/role`, { role: v.role }));
export const useAuditLogs = () =>
  useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => (await api.get<Envelope<AuditLog[]>>('/audit-logs?limit=100')).data,
  });
