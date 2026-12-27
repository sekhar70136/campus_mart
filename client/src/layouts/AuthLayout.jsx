import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function AuthLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (user) return <Navigate to="/products" replace />;

  return (
    <main className="min-h-screen grid place-items-center bg-brand-50 px-4 py-8">
      <div className={pathname === '/register' ? 'w-full max-w-2xl' : 'w-full max-w-md'}>
        <div className="mb-6 text-center text-3xl font-bold tracking-tight text-brand-600">
          Campus<span className="text-accent-blue">Mart</span>
        </div>
        <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:p-8">
          <Outlet />
        </section>
      </div>
    </main>
  );
}
