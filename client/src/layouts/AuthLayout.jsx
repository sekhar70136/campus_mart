import { Navigate, Outlet } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';

export default function AuthLayout() {
  const { user } = useAuth();
  if (user) return <Navigate to="/products" replace />;
  return (
    <main className="min-h-screen bg-[#f6f6ee] grid lg:grid-cols-2 p-3 sm:p-5">
      <section className="relative overflow-hidden rounded-[2rem] bg-brand-500 text-white p-7 sm:p-12 lg:p-16">
        <div className="flex gap-3 items-center font-bold text-2xl tracking-tight">
          <ShoppingBag className="text-lime-200" /> CampusMart
        </div>
        <div className="mt-8 lg:mt-16 relative z-10">
          <h1 className="text-3xl sm:text-5xl xl:text-6xl font-bold tracking-tight">
            One campus.<br /><span className="text-lime-200">Second chances.</span>
          </h1>
          <p className="mt-5 text-teal-50 max-w-sm leading-relaxed">
            Find a used textbook, pass on a bike, or furnish your hostel room. Buy and sell with students nearby.
          </p>
        </div>
        <img className="hidden lg:block absolute bottom-0 left-0 w-full max-h-[45%] object-fill"
          src="/campus.svg" alt="" />
      </section>
      <section className="flex items-center justify-center px-4 py-10 sm:px-12">
        <div className="w-full max-w-md"><Outlet /></div>
      </section>
    </main>
  );
}
