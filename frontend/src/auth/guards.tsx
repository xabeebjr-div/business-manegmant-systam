import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '../components/ui';
import { useAuth } from './AuthContext';

/** Redirects to /login when there is no signed-in user. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') {
    return (
      <div className="card text-center">
        <h1 className="text-lg font-semibold">Admins only</h1>
        <p className="mt-1 text-sm text-slate-600">Ask an admin to change your role if you need access to Settings.</p>
      </div>
    );
  }
  return <>{children}</>;
}
